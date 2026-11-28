import { createServer } from 'node:http';
import { createReadStream, existsSync, mkdirSync, readFileSync, writeFileSync, renameSync, chmodSync } from 'node:fs';
import { extname, join, resolve, basename, sep } from 'node:path';
import { randomUUID, randomBytes, scrypt as scryptCallback, createHmac, timingSafeEqual, createHash } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCallback);
const root = process.cwd();
try {
  const envText = readFileSync(join(root, '.env'), 'utf8');
  for (const line of envText.split(/\r?\n/)) {
    const entry = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (entry && process.env[entry[1]] === undefined) process.env[entry[1]] = entry[2].replace(/^(['"])(.*)\1$/, '$2');
  }
} catch {}
const dataDir = resolve(process.env.HRWALA_DATA_DIR || join(root, 'data'));
const userFile = join(dataDir, 'users.json');
const jobsFile = join(dataDir, 'jobs.json');
const applicationsFile = join(dataDir, 'applications.json');
const cvDir = join(dataDir, 'private-cvs');
const production = process.env.NODE_ENV === 'production';
const secret = process.env.HRWALA_SESSION_SECRET || (!production ? 'dev-only-' + randomBytes(32).toString('hex') : '');
if (!secret) throw new Error('Set HRWALA_SESSION_SECRET in the server environment before starting in production.');
const port = Number(process.env.PORT || 8787);
mkdirSync(cvDir, { recursive: true, mode: 0o700 });
if (!existsSync(userFile)) writeFileSync(userFile, '[]', { mode: 0o600 });
if (!existsSync(jobsFile)) writeFileSync(jobsFile, JSON.stringify([
  { id: 'design-01', title: 'Senior UI/UX Designer', company: 'Design Studio', city: 'Lahore', type: 'Full-time · Hybrid', salary: 'PKR 180,000–250,000 / mo', industry: 'Design & Creative', description: 'Shape clear, accessible experiences for products used across Pakistan.', createdAt: '', status: 'Open' },
  { id: 'dev-02', title: 'Frontend Developer', company: 'TechVenture', city: 'Islamabad', type: 'Full-time · Remote', salary: 'PKR 150,000–220,000 / mo', industry: 'IT & Software', description: 'Build and maintain responsive web applications with a product team.', createdAt: '', status: 'Open' },
  { id: 'hr-03', title: 'HR Business Partner', company: 'People & Co.', city: 'Karachi', type: 'Full-time · Onsite', salary: 'PKR 120,000–180,000 / mo', industry: 'HR & Recruitment', description: 'Partner with managers on people strategy, hiring, and development.', createdAt: '', status: 'Open' },
  { id: 'marketing-04', title: 'Digital Marketing Executive', company: 'Growth Collective', city: 'Lahore', type: 'Full-time · Hybrid', salary: 'PKR 70,000–100,000 / mo', industry: 'Sales & Marketing', description: 'Plan campaigns, create performance reports, and grow digital reach.', createdAt: '', status: 'Open' },
], null, 2), { mode: 0o600 });
if (!existsSync(applicationsFile)) writeFileSync(applicationsFile, '[]', { mode: 0o600 });

function loadUsers() { try { return JSON.parse(readFileSync(userFile, 'utf8')); } catch { return []; } }
function loadJson(file) { try { return JSON.parse(readFileSync(file, 'utf8')); } catch { return []; } }
function saveUsers(users) {
  const tmp = `${userFile}.${randomUUID()}.tmp`;
  writeFileSync(tmp, JSON.stringify(users, null, 2), { mode: 0o600 });
  renameSync(tmp, userFile);
  try { chmodSync(userFile, 0o600); } catch {}
}
function saveJson(file, value) {
  const tmp = `${file}.${randomUUID()}.tmp`;
  writeFileSync(tmp, JSON.stringify(value, null, 2), { mode: 0o600 });
  renameSync(tmp, file);
  try { chmodSync(file, 0o600); } catch {}
}
const rate = new Map();
function tooMany(req, key) {
  const ip = req.socket.remoteAddress || 'unknown';
  const id = `${ip}:${key}`;
  const now = Date.now();
  const entry = rate.get(id) || { count: 0, start: now };
  if (now - entry.start > 10 * 60_000) { entry.count = 0; entry.start = now; }
  entry.count++;
  rate.set(id, entry);
  return entry.count > 12;
}
function send(res, status, body, headers = {}) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', ...headers });
  res.end(JSON.stringify(body));
}
async function readBody(req, limit = 6_500_000) {
  let size = 0; const chunks = [];
  for await (const chunk of req) { size += chunk.length; if (size > limit) throw Object.assign(new Error('Request is too large.'), { status: 413 }); chunks.push(chunk); }
  try { return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'); }
  catch { throw Object.assign(new Error('Invalid request body.'), { status: 400 }); }
}
function makeCookie(id, role) {
  const payload = Buffer.from(JSON.stringify({ id, role, exp: Date.now() + 7 * 86400_000 })).toString('base64url');
  const sig = createHmac('sha256', secret).update(payload).digest('base64url');
  return `hrwala_session=${payload}.${sig}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${production ? '; Secure' : ''}`;
}
function getSession(req) {
  const raw = (req.headers.cookie || '').split(';').map(x => x.trim()).find(x => x.startsWith('hrwala_session='))?.slice('hrwala_session='.length);
  if (!raw) return null;
  const [payload, sig] = raw.split('.');
  if (!payload || !sig) return null;
  const expected = createHmac('sha256', secret).update(payload).digest();
  let received; try { received = Buffer.from(sig, 'base64url'); } catch { return null; }
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return null;
  try { const data = JSON.parse(Buffer.from(payload, 'base64url').toString()); return data.exp > Date.now() ? data : null; } catch { return null; }
}
function publicUser(user) {
  const { passwordHash, passwordSalt, cvData, ...safe } = user;
  if (safe.profile?.cvFile) { safe.profile = { ...safe.profile }; delete safe.profile.cvFile; }
  return safe;
}
async function hashPassword(password, salt = randomBytes(16).toString('hex')) {
  const key = await scrypt(password, salt, 64);
  return { passwordHash: Buffer.from(key).toString('hex'), passwordSalt: salt };
}
async function verifyPassword(password, user) {
  const key = await scrypt(password, user.passwordSalt, 64);
  const candidate = Buffer.from(key).toString('hex');
  const a = Buffer.from(candidate, 'hex'); const b = Buffer.from(user.passwordHash, 'hex');
  return a.length === b.length && timingSafeEqual(a, b);
}
function safeEqual(a = '', b = '') {
  const left = createHash('sha256').update(String(a)).digest();
  const right = createHash('sha256').update(String(b)).digest();
  return timingSafeEqual(left, right) && String(a).length === String(b).length;
}
function validatePassword(p) { return typeof p === 'string' && p.length >= 10 && p.length <= 200; }
function saveCv(data, name = 'resume.pdf') {
  if (!data) return null;
  const match = /^data:(application\/pdf|application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document);base64,([\s\S]+)$/.exec(data);
  if (!match) throw Object.assign(new Error('CV must be a PDF or DOCX file.'), { status: 400 });
  const bytes = Buffer.from(match[2], 'base64');
  if (bytes.length > 4 * 1024 * 1024) throw Object.assign(new Error('CV must be 4 MB or smaller.'), { status: 400 });
  const ext = match[1] === 'application/pdf' ? '.pdf' : '.docx';
  const file = `${randomUUID()}${ext}`;
  writeFileSync(join(cvDir, file), bytes, { mode: 0o600, flag: 'wx' });
  return { cvName: basename(String(name).slice(0, 120)), cvFile: file, cvType: match[1] };
}
const adminEmail = (process.env.HRWALA_ADMIN_EMAIL || 'hrwala.net@gmail.com').trim().toLowerCase();

async function api(req, res, url) {
  if (!url.pathname.startsWith('/api/')) return false;
  const session = getSession(req);
  if (req.method === 'GET' && url.pathname === '/api/auth/session') {
    if (!session) { send(res, 200, { user: null }); return true; }
    if (session.role === 'admin') { send(res, 200, { user: { id: 'admin', email: adminEmail, role: 'admin', profileComplete: true } }); return true; }
    const user = loadUsers().find(x => x.id === session.id);
    send(res, user ? 200 : 401, { user: user ? publicUser(user) : null }); return true;
  }
  if (req.method === 'POST' && url.pathname === '/api/auth/signup') {
    if (tooMany(req, 'signup')) { send(res, 429, { error: 'Too many attempts. Please try again later.' }); return true; }
    const body = await readBody(req);
    const role = body.role === 'employer' ? 'employer' : body.role === 'candidate' ? 'candidate' : null;
    const email = String(body.email || '').trim().toLowerCase();
    const password = String(body.password || '');
    if (!role || !/^\S+@\S+\.\S+$/.test(email)) { send(res, 400, { error: 'Enter a valid email and choose a candidate or employer account.' }); return true; }
    if (!validatePassword(password)) { send(res, 400, { error: 'Use a password with at least 10 characters.' }); return true; }
    if ((role === 'candidate' && !String(body.fullName || '').trim()) || (role === 'employer' && !String(body.companyName || '').trim())) { send(res, 400, { error: role === 'candidate' ? 'Enter your full name.' : 'Enter your company name.' }); return true; }
    const users = loadUsers();
    if (users.some(x => x.email === email) || email === adminEmail) { send(res, 409, { error: 'An account with this email already exists. Log in instead.' }); return true; }
    const credentials = await hashPassword(password);
    let cv = {};
    if (role === 'candidate' && body.cvData) cv = saveCv(body.cvData, body.cvName) || {};
    const user = {
      id: randomUUID(), role, email, ...credentials, profileComplete: false,
      fullName: role === 'candidate' ? String(body.fullName).trim().slice(0, 120) : '',
      companyName: role === 'employer' ? String(body.companyName).trim().slice(0, 160) : '',
      createdAt: new Date().toISOString(), profile: { ...cv },
    };
    users.push(user); saveUsers(users);
    send(res, 201, { user: publicUser(user) }, { 'Set-Cookie': makeCookie(user.id, user.role) }); return true;
  }
  if (req.method === 'POST' && url.pathname === '/api/auth/login') {
    if (tooMany(req, 'login')) { send(res, 429, { error: 'Too many attempts. Please try again later.' }); return true; }
    const body = await readBody(req);
    const email = String(body.email || '').trim().toLowerCase(); const password = String(body.password || '');
    if (email === adminEmail) {
      const expected = process.env.HRWALA_ADMIN_PASSWORD;
      if (!expected) { send(res, 503, { error: 'Admin sign-in is not configured on the server yet.' }); return true; }
      if (!safeEqual(password, expected)) { send(res, 401, { error: 'Email or password is incorrect.' }); return true; }
      send(res, 200, { user: { id: 'admin', email: adminEmail, role: 'admin', profileComplete: true } }, { 'Set-Cookie': makeCookie('admin', 'admin') }); return true;
    }
    const user = loadUsers().find(x => x.email === email);
    if (!user || !(await verifyPassword(password, user))) { send(res, 401, { error: 'Email or password is incorrect.' }); return true; }
    send(res, 200, { user: publicUser(user) }, { 'Set-Cookie': makeCookie(user.id, user.role) }); return true;
  }
  if (req.method === 'POST' && url.pathname === '/api/auth/logout') {
    send(res, 200, { ok: true }, { 'Set-Cookie': `hrwala_session=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${production ? '; Secure' : ''}` }); return true;
  }
  if (req.method === 'POST' && url.pathname === '/api/profile') {
    if (!session || session.role === 'admin') { send(res, 401, { error: 'Please log in first.' }); return true; }
    const body = await readBody(req);
    const users = loadUsers(); const index = users.findIndex(x => x.id === session.id);
    if (index < 0) { send(res, 401, { error: 'Your session expired. Please log in again.' }); return true; }
    const user = users[index]; const profile = { ...(user.profile || {}) };
    if (user.role === 'candidate') {
      const required = ['fullName', 'phone', 'city', 'qualification'];
      for (const key of required) if (!String(body[key] || user[key] || '').trim()) { send(res, 400, { error: 'Complete your name, phone, city and highest qualification.' }); return true; }
      user.fullName = String(body.fullName || '').trim().slice(0, 120);
      for (const key of ['phone', 'city', 'gender', 'dateOfBirth', 'nationality', 'institute', 'qualification', 'company', 'jobTitle', 'yearsExperience']) profile[key] = String(body[key] || '').trim().slice(0, 500);
      profile.skills = String(body.skills || '').split(',').map(s => s.trim()).filter(Boolean).slice(0, 30);
    } else {
      const required = ['companyName', 'phone', 'industry', 'city'];
      for (const key of required) if (!String(body[key] || '').trim()) { send(res, 400, { error: 'Complete your company name, phone, industry and city.' }); return true; }
      user.companyName = String(body.companyName).trim().slice(0, 160);
      for (const key of ['phone', 'industry', 'city', 'website', 'about', 'companySize']) profile[key] = String(body[key] || '').trim().slice(0, 1200);
    }
    if (body.cvData) Object.assign(profile, saveCv(body.cvData, body.cvName));
    user.profile = profile; user.profileComplete = true; user.updatedAt = new Date().toISOString();
    users[index] = user; saveUsers(users);
    send(res, 200, { user: publicUser(user) }); return true;
  }
  if (req.method === 'GET' && url.pathname === '/api/jobs') {
    send(res, 200, { jobs: loadJson(jobsFile).filter(job => job.status !== 'Closed') }); return true;
  }
  if (req.method === 'POST' && url.pathname === '/api/jobs') {
    if (!session || session.role !== 'employer') { send(res, 403, { error: 'An employer account is required to post a job.' }); return true; }
    const users = loadUsers(); const employer = users.find(x => x.id === session.id);
    if (!employer?.profileComplete) { send(res, 403, { error: 'Complete your company profile before posting a job.' }); return true; }
    const body = await readBody(req);
    for (const key of ['title', 'industry', 'city', 'description']) if (!String(body[key] || '').trim()) { send(res, 400, { error: 'Complete the job title, industry, city and description.' }); return true; }
    const jobs = loadJson(jobsFile);
    const job = { id: randomUUID(), title: String(body.title).trim().slice(0, 160), company: employer.companyName, city: String(body.city).trim().slice(0, 120), type: String(body.type || 'Full-time').slice(0, 80), salary: String(body.salary || 'Salary not listed').trim().slice(0, 100), industry: String(body.industry).trim().slice(0, 120), description: String(body.description).trim().slice(0, 5000), createdAt: new Date().toISOString(), status: 'Open', employerId: employer.id };
    jobs.unshift(job); saveJson(jobsFile, jobs); send(res, 201, { job }); return true;
  }
  if (req.method === 'POST' && url.pathname === '/api/applications') {
    if (!session || session.role !== 'candidate') { send(res, 403, { error: 'A candidate account is required to apply.' }); return true; }
    const users = loadUsers(); const candidate = users.find(x => x.id === session.id);
    if (!candidate?.profileComplete) { send(res, 403, { error: 'Complete your candidate profile before applying.' }); return true; }
    const body = await readBody(req); const job = loadJson(jobsFile).find(x => x.id === body.jobId && x.status === 'Open');
    if (!job) { send(res, 404, { error: 'This job is no longer available.' }); return true; }
    const applications = loadJson(applicationsFile);
    if (applications.some(x => x.jobId === job.id && x.candidateId === candidate.id)) { send(res, 409, { error: 'You have already applied for this job.' }); return true; }
    const application = { id: randomUUID(), jobId: job.id, candidateId: candidate.id, employerId: job.employerId || null, candidateName: candidate.fullName, candidateEmail: candidate.email, title: job.title, company: job.company, city: job.city, coverNote: String(body.coverNote || '').trim().slice(0, 3000), status: 'Applied', appliedAt: new Date().toISOString() };
    applications.unshift(application); saveJson(applicationsFile, applications); send(res, 201, { application }); return true;
  }
  if (req.method === 'GET' && url.pathname === '/api/applications') {
    if (!session || session.role === 'admin') { send(res, 401, { error: 'Please log in first.' }); return true; }
    const applications = loadJson(applicationsFile);
    send(res, 200, { applications: applications.filter(x => session.role === 'employer' ? x.employerId === session.id : x.candidateId === session.id) }); return true;
  }
  if (req.method === 'GET' && url.pathname === '/api/admin/stats') {
    if (!session || session.role !== 'admin') { send(res, 403, { error: 'Admin access required.' }); return true; }
    const users = loadUsers();
    send(res, 200, { candidates: users.filter(x => x.role === 'candidate').length, employers: users.filter(x => x.role === 'employer').length, profilesComplete: users.filter(x => x.profileComplete).length, jobs: loadJson(jobsFile).filter(x => x.status === 'Open').length, applications: loadJson(applicationsFile).length, cvs: users.filter(x => x.profile?.cvFile).length, pendingVerification: users.filter(x => x.role === 'employer' && x.profileComplete && x.verificationStatus !== 'Approved').length }); return true;
  }
  if (req.method === 'GET' && url.pathname === '/api/admin/data') {
    if (!session || session.role !== 'admin') { send(res, 403, { error: 'Admin access required.' }); return true; }
    const section = url.searchParams.get('section') || 'overview'; const users = loadUsers();
    const rows = section === 'employers' || section === 'verification' ? users.filter(x => x.role === 'employer') : section === 'employees' || section === 'candidates' ? users.filter(x => x.role === 'candidate') : section === 'jobs' ? loadJson(jobsFile) : section === 'applications' || section === 'activity' ? loadJson(applicationsFile) : [];
    send(res, 200, { rows: rows.map(x => section === 'employers' || section === 'verification' || section === 'employees' || section === 'candidates' ? publicUser(x) : x) }); return true;
  }
  if (req.method === 'POST' && url.pathname.startsWith('/api/admin/users/') && url.pathname.endsWith('/status')) {
    if (!session || session.role !== 'admin') { send(res, 403, { error: 'Admin access required.' }); return true; }
    const id = url.pathname.split('/')[4]; const body = await readBody(req); const allowed = ['Active', 'Pending', 'Suspended', 'Approved', 'Needs information'];
    if (!allowed.includes(body.status)) { send(res, 400, { error: 'Choose a valid account status.' }); return true; }
    const users = loadUsers(); const user = users.find(x => x.id === id);
    if (!user) { send(res, 404, { error: 'Account not found.' }); return true; }
    if (user.role === 'employer') user.verificationStatus = body.status;
    else user.status = body.status;
    user.updatedAt = new Date().toISOString(); saveUsers(users); send(res, 200, { user: publicUser(user) }); return true;
  }
  if (req.method === 'POST' && url.pathname.startsWith('/api/admin/jobs/') && url.pathname.endsWith('/status')) {
    if (!session || session.role !== 'admin') { send(res, 403, { error: 'Admin access required.' }); return true; }
    const id = url.pathname.split('/')[4]; const body = await readBody(req); const allowed = ['Open', 'Paused', 'Closed'];
    if (!allowed.includes(body.status)) { send(res, 400, { error: 'Choose Open, Paused or Closed.' }); return true; }
    const jobs = loadJson(jobsFile); const job = jobs.find(x => x.id === id);
    if (!job) { send(res, 404, { error: 'Job listing not found.' }); return true; }
    job.status = body.status; job.updatedAt = new Date().toISOString(); saveJson(jobsFile, jobs); send(res, 200, { job }); return true;
  }
  send(res, 404, { error: 'API route not found.' }); return true;
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    if (await api(req, res, url)) return;
    if (!production) {
      const vite = await import('vite');
      if (!server.vite) server.vite = await vite.createServer({ server: { middlewareMode: true }, appType: 'spa' });
      server.vite.middlewares(req, res, () => send(res, 404, { error: 'Not found.' }));
      return;
    }
    const dist = resolve(root, 'dist');
    let pathname = decodeURIComponent(url.pathname);
    let file = resolve(dist, `.${pathname}`);
    if (file !== dist && !file.startsWith(dist + sep)) { send(res, 400, { error: 'Invalid path.' }); return; }
    if (!existsSync(file) || pathname.endsWith('/')) file = join(dist, 'index.html');
    const type = file.endsWith('.html') ? 'text/html; charset=utf-8' : file.endsWith('.js') ? 'text/javascript; charset=utf-8' : file.endsWith('.css') ? 'text/css; charset=utf-8' : file.endsWith('.svg') ? 'image/svg+xml' : file.endsWith('.png') ? 'image/png' : file.endsWith('.jpg') || file.endsWith('.jpeg') ? 'image/jpeg' : 'application/octet-stream';
    res.writeHead(200, { 'Content-Type': type, 'X-Content-Type-Options': 'nosniff' });
    createReadStream(file).pipe(res);
  } catch (error) {
    if (res.headersSent) { res.destroy(); return; }
    send(res, error.status || 500, { error: error.status ? error.message : 'Something went wrong.' });
  }
});
server.listen(port, '0.0.0.0', () => console.log(`HRWala app listening on ${port}`));
