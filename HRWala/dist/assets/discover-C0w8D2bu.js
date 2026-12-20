import "./content-VQND7BZ9.js";
/* empty css               */ var e = window.HRWALA,
  t = (e, t = document) => t.querySelector(e),
  n = (e, t = document) => [...t.querySelectorAll(e)],
  r = (e) =>
    String(e ?? ``).replace(
      /[&<>"']/g,
      (e) => ({ "&": `&amp;`, "<": `&lt;`, ">": `&gt;`, '"': `&quot;`, "'": `&#39;` })[e],
    ),
  i = document.body.dataset.page === `jobs`,
  a = (e) => (/^(assets\/|https:\/\/)/.test(e || ``) ? r(e) : ``),
  o = {
    people: `<circle cx="9" cy="7" r="3"/><path d="M3 21v-4a6 6 0 0 1 12 0v4M17 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v2"/>`,
    shield: `<path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6z"/><path d="m8 12 3 3 5-6"/>`,
    briefcase: `<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V3h8v4M3 12c5 4 13 4 18 0M12 12v4"/>`,
    grid: `<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>`,
  },
  s = (e) =>
    `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${o[e]}</svg>`,
  c = `<a class="brand" href="index.html" aria-label="HR Wala.net Discover"><span class="brand-mark" aria-hidden="true">hr</span><span class="brand-name">HR <b>Wala</b><small>.net</small></span></a>`;
((t(`#header`).innerHTML =
  `<header class="site-header"><div class="wrap header-inner">${c}<nav class="desktop-nav" id="main-nav" aria-label="Main navigation"><a href="index.html" class="${i ? `` : `active`}" ${i ? `` : `aria-current="page"`}>Discover</a><a href="job-portal.html" class="${i ? `active` : ``}" ${i ? `aria-current="page"` : ``}>Job Portal <span aria-hidden="true"> ↗</span></a></nav><button class="menu-button" aria-label="Open menu" aria-controls="main-nav" aria-expanded="false">☰</button></div></header>`),
  (t(`#footer`).innerHTML =
    `<footer class="site-footer"><div class="wrap"><div class="footer-grid"><div class="footer-brand">${c}<span class="footer-promise">PEOPLE. POSSIBILITIES. PROGRESS.</span><p>People-first HR support for stronger teams, trusted standards and connected workplaces.</p></div><div class="footer-col"><h4>Explore</h4><a href="index.html">Discover HRWala</a><a href="job-portal.html">Find opportunities</a><a href="index.html#team">Meet the team</a><a href="index.html#partners">Our partners</a></div><div class="footer-col"><h4>Your Space</h4><a href="index.html#contact">Contact our team</a><a href="job-portal.html">Career opportunities</a><button data-profile>Your local profile</button><button data-privacy>Privacy &amp; data</button></div><div class="footer-col"><h4>Contact</h4><a href="https://wa.me/923008523878" target="_blank" rel="noopener noreferrer">+92 300 8523878</a><a href="https://wa.me/923055243737" target="_blank" rel="noopener noreferrer">+92 305 5243737</a><a href="mailto:hello@hrwala.net">hello@hrwala.net</a></div></div><div class="footer-bottom"><span>© 2015 HRWala.net. All rights reserved.</span><span>Built around people. Designed for progress.</span><button class="plain" data-privacy>Privacy notice</button></div></div></footer>`),
  t(`.menu-button`).addEventListener(`click`, (e) => {
    let n = t(`#main-nav`).classList.toggle(`open`);
    (e.currentTarget.setAttribute(`aria-expanded`, n),
      e.currentTarget.setAttribute(`aria-label`, n ? `Close menu` : `Open menu`));
  }));
var l = (e, t) => {
    try {
      return JSON.parse(localStorage.getItem(e)) ?? t;
    } catch {
      return t;
    }
  },
  u = (e, t) => {
    try {
      return (localStorage.setItem(e, JSON.stringify(t)), !0);
    } catch {
      return (f(`Browser storage is unavailable. Changes cannot be saved on this device.`), !1);
    }
  },
  d;
function f(e) {
  ((t(`#toast`).textContent = e),
    t(`#toast`).classList.add(`show`),
    clearTimeout(d),
    (d = setTimeout(() => t(`#toast`).classList.remove(`show`), 4500)));
}
var p = t(`#detail-dialog`);
function m(e) {
  ((t(`#detail-content`).innerHTML = e), p.showModal(), document.body.classList.add(`modal-open`));
}
function h(e) {
  e.close();
}
n(`dialog`).forEach((e) => {
  ((t(`.dialog-close`, e).onclick = () => h(e)),
    e.addEventListener(`click`, (t) => {
      if (t.target === e) {
        let n = e.getBoundingClientRect();
        (t.clientX < n.left || t.clientX > n.right || t.clientY < n.top || t.clientY > n.bottom) &&
          h(e);
      }
    }),
    e.addEventListener(`close`, () => {
      document.body.classList.remove(`modal-open`);
    }));
});
function g(e, t, n = `text/plain`) {
  let r = URL.createObjectURL(new Blob([t], { type: n })),
    i = document.createElement(`a`);
  ((i.href = r),
    (i.download = e),
    document.body.append(i),
    i.click(),
    i.remove(),
    setTimeout(() => URL.revokeObjectURL(r), 2e3));
}
function _() {
  (m(
    `<div class="eyebrow">PREVIEW PRIVACY NOTICE</div><h2>Your information stays in your hands.</h2><p>This static preview has no account server, live vacancy database, analytics or payment processing. Saved jobs and your optional local profile are stored in this browser only. They do not sync between devices.</p><p>With no contact endpoint configured, the enquiry form creates a text file on your device; nothing is sent. If an endpoint is configured, the form sends the fields you submit to that endpoint. The site owner must publish its approved privacy policy before accepting live enquiries.</p><p>You can clear saved jobs and your profile below. Downloaded files are not deleted.</p><button class="button outline" id="clear-data">Clear this site’s local data</button>`,
  ),
    (t(`#clear-data`).onclick = () => {
      try {
        (localStorage.removeItem(`hrwala.profile`),
          localStorage.removeItem(`hrwala.saved`),
          (x = []),
          i && T(),
          f(`Local profile and saved jobs cleared.`),
          p.close());
      } catch {
        f(`Could not access browser storage.`);
      }
    }));
}
n(`[data-privacy]`).forEach((e) => (e.onclick = _));
function v() {
  let e = l(`hrwala.profile`, {});
  (m(
    `<div class="eyebrow">YOUR PROFESSIONAL SPACE</div><h2>Introduce yourself.</h2><p>A local profile preview for candidates, employees and employers. This is not a registered account.</p><form id="profile-form"><label>I am a<select name="role">${[`Candidate`, `Employee`, `Employer`].map((t) => `<option ${t === e.role ? `selected` : ``}>${t}</option>`).join(``)}</select></label><div class="two-col"><label>Full name<input name="name" value="${r(e.name)}" required maxlength="100" autocomplete="name"></label><label>Email<input name="email" type="email" value="${r(e.email)}" required autocomplete="email"></label></div><label>Professional headline<input name="headline" value="${r(e.headline)}" placeholder="e.g. People & Culture Specialist" required maxlength="150"></label><label>Location<input name="location" value="${r(e.location)}" placeholder="City, country" maxlength="100"></label><label>A short introduction<textarea name="bio" rows="3" maxlength="1000">${r(e.bio)}</textarea></label><p class="form-note">Saved only in this browser. Avoid adding sensitive personal information to this demo.</p><button class="button primary" type="submit">Save local profile ↗</button></form>`,
  ),
    (t(`#profile-form`).onsubmit = (e) => {
      (e.preventDefault(),
        u(`hrwala.profile`, Object.fromEntries(new FormData(e.currentTarget))) &&
          (y(), f(`Profile saved in this browser.`)));
    }));
}
function y() {
  let e = l(`hrwala.profile`, null);
  e
    ? (m(
        `<div class="eyebrow">LOCAL PROFILE · ${r(e.role)}</div><h2>${r(e.name)}</h2><p>${r(e.headline)}</p><div class="profile-summary"><p>${r(e.location)}</p><p>${r(e.email)}</p><p>${r(e.bio)}</p></div><p class="form-note">This profile is visible only on this device. No public account has been created.</p><div class="profile-actions"><button class="button primary" id="edit-profile">Edit profile</button><button class="button outline" id="export-profile">Download profile</button><button class="button outline" id="delete-profile">Delete local profile</button></div>`,
      ),
      (t(`#edit-profile`).onclick = v),
      (t(`#export-profile`).onclick = () =>
        g(`HRWala-Profile.json`, JSON.stringify(e, null, 2), `application/json`)),
      (t(`#delete-profile`).onclick = () => {
        try {
          (localStorage.removeItem(`hrwala.profile`), p.close(), f(`Local profile deleted.`));
        } catch {
          f(`Could not delete local profile.`);
        }
      }))
    : v();
}
n(`[data-profile]`).forEach((e) => (e.onclick = y));
var b = matchMedia(`(prefers-reduced-motion: reduce)`),
  x = l(`hrwala.saved`, []);
Array.isArray(x) || (x = []);
function S(e) {
  let n = t(`#contact-interest`);
  (n && (n.value = e), p.close(), (location.hash = `contact`));
}
if (!i) {
  ((t(`#service-grid`).innerHTML = e.services
    .map(
      (e, t) =>
        `<article class="service-card"><div class="service-icon">${s(e.icon)}</div><h3>${r(e.title)}</h3><p>${r(e.text)}</p>${t === 2 ? `<a class="text-link" href="job-portal.html">Explore opportunities ↗</a>` : t === 3 ? `<a class="text-link" href="#software">Explore the platform ↗</a>` : `<button class="text-link" data-service="${t}">Explore this solution ↗</button>`}</article>`,
    )
    .join(``)),
    (t(`#video-grid`).innerHTML = e.services
      .map(
        (e, t) =>
          `<article class="video-card"><button class="video-open" type="button" data-preview="${t}" aria-label="Play ${r(e.title)} preview"><img class="video-poster" src="${a(e.poster)}" alt="" loading="lazy"><span class="video-wash" aria-hidden="true"></span><div class="video-overlay" aria-hidden="true"><span class="video-overline">${String(t + 1).padStart(2, `0`)} / ${r(e.tag)}</span><div class="video-caption"><span class="play-icon">&#9654;</span><h3>${r(e.title)}</h3><small>${r(e.tag)}</small></div></div></button><button class="sound-toggle" type="button" aria-label="Turn sound on for ${r(e.title)} preview" aria-pressed="false">&#9835;</button></article>`,
      )
      .join(``)),
    n(`.video-card`).forEach((n) => {
      let r = t(`.video-open`, n),
        i = t(`.play-icon`, n),
        o = t(`.sound-toggle`, n),
        s = e.services[Number(r.dataset.preview)],
        c = null,
        l = !0,
        u = () => {
          (r.setAttribute(`aria-label`, `${c.paused ? `Play` : `Pause`} ${s.title} preview`),
            (i.textContent = c.paused ? `▶` : `Ⅱ`));
        };
      ((r.onclick = () => {
        (c ||
          ((c = document.createElement(`video`)),
          (c.className = `video-media`),
          (c.muted = l),
          (c.loop = !0),
          (c.playsInline = !0),
          (c.preload = `none`),
          (c.src = a(s.video)),
          c.setAttribute(`aria-hidden`, `true`),
          n.insertBefore(c, r),
          c.addEventListener(`play`, u),
          c.addEventListener(`pause`, u)),
          c.paused ? c.play().catch(() => {}) : c.pause());
      }),
        (o.onclick = () => {
          ((l = !l),
            c && (c.muted = l),
            o.setAttribute(`aria-pressed`, String(!l)),
            o.setAttribute(
              `aria-label`,
              `${l ? `Turn sound on` : `Turn sound off`} for ${s.title} preview`,
            ),
            o.classList.toggle(`is-on`, !l));
        }));
    }),
    n(`[data-service]`).forEach(
      (n) =>
        (n.onclick = () => {
          let i = e.services[+n.dataset.service];
          (m(
            `<div class="eyebrow">${r(i.tag)}</div><h2>${r(i.title)}</h2><p>${r(i.detail)}</p><button class="button primary" id="enquire-service">Start a conversation ↗</button>`,
          ),
            (t(`#enquire-service`).onclick = () => S(i.title)));
        }),
    ));
  function i(i = `All`) {
    ((t(`#modules`).innerHTML = e.modules
      .map((e, t) => ({ m: e, i: t }))
      .filter(({ m: e }) => i === `All` || e[3] === i)
      .map(
        ({ m: e, i: t }) =>
          `<button class="module-card" data-module="${t}"><span class="module-number">${String(t + 1).padStart(2, `0`)} <span>↗</span></span><h4>${r(e[0])}</h4><p>${r(e[1])}</p></button>`,
      )
      .join(``)),
      n(`[data-module]`).forEach(
        (n) =>
          (n.onclick = () => {
            let i = e.modules[+n.dataset.module];
            (m(
              `<div class="eyebrow">HRIS / ${r(i[3])}</div><h2>${r(i[0])}</h2><p>${r(i[2])}</p><button class="button primary" id="enquire-module">Discuss this function ↗</button>`,
            ),
              (t(`#enquire-module`).onclick = () => S(`HR Wala Software`)));
          }),
      ));
  }
  (i(),
    n(`[data-module-filter]`).forEach(
      (e) =>
        (e.onclick = () => {
          (n(`[data-module-filter]`).forEach((t) => {
            (t.classList.toggle(`selected`, t === e), t.setAttribute(`aria-pressed`, t === e));
          }),
            i(e.dataset.moduleFilter));
        }),
    ),
    (t(`#team-grid`).innerHTML = e.team
      .map(
        (e, t) =>
          `<button class="team-card" data-team="${t}" aria-label="View ${r(e.name)} profile"><div class="team-photo">${e.image ? `<img src="${a(e.image)}" alt="${r(e.name)}" loading="lazy">` : `<svg viewBox="0 0 200 180" aria-hidden="true"><circle cx="100" cy="56" r="38" fill="currentColor"/><path d="M14 190v-30a86 86 0 0 1 172 0v30" fill="currentColor"/></svg><span>PORTRAIT PLACEHOLDER</span>`}<span class="team-plus">↗</span></div><div class="team-info"><h3>${r(e.name)}</h3><p>${r(e.role)}</p><small>${e.image ? `View profile ↗` : `Name & biography to be supplied`}</small></div></button>`,
      )
      .join(``)),
    n(`[data-team]`).forEach(
      (t) =>
        (t.onclick = () => {
          let n = e.team[+t.dataset.team];
          m(
            `<div class="eyebrow">OUR PEOPLE</div><h2>${r(n.name)}</h2><p><strong>${r(n.role)}</strong></p><p>${r(n.bio)}</p>`,
          );
        }),
    ));
  let o = e.partners
    .map(
      (e, t) =>
        `<div class="partner-logo">${e.logo ? `<img src="${a(e.logo)}" alt="${r(e.name)}" loading="lazy">` : `<i aria-hidden="true">${[`◇`, `◈`, `▧`, `✧`][t % 4]}</i> ${r(e.name)}`}</div>`,
    )
    .join(``);
  ((t(`#partner-track`).innerHTML =
    `<div style="display:flex;gap:24px">${o}</div><div style="display:flex;gap:24px" aria-hidden="true">${o}</div>`),
    n(`[data-interest]`).forEach(
      (e) =>
        (e.onclick = () => {
          t(`#contact-interest`).value = e.dataset.interest;
        }),
    ));
  let c = t(`#contact-form`);
  (e.contactEndpoint &&
    ((t(`#contact-note`).textContent =
      `Your submitted details will be sent to the configured HR Wala enquiry service.`),
    (t(`#contact-submit`).innerHTML = `Send enquiry <span>↗</span>`)),
    (c.onsubmit = async (n) => {
      n.preventDefault();
      let r = Object.fromEntries(new FormData(c));
      if (!e.contactEndpoint) {
        (g(
          `HRWala-Enquiry.txt`,
          Object.entries(r).map(([e, t]) => e.toUpperCase() + `: ` + t).join(`

`),
        ),
          (t(`#contact-status`).textContent =
            `Enquiry downloaded. It has not been sent to HR Wala.`));
        return;
      }
      let i = t(`#contact-submit`);
      ((i.disabled = !0), (t(`#contact-status`).textContent = `Sending your enquiry…`));
      try {
        if (
          !e.contactEndpoint.startsWith(`https://`) ||
          !(
            await fetch(e.contactEndpoint, {
              method: `POST`,
              headers: { "Content-Type": `application/json` },
              body: JSON.stringify(r),
            })
          ).ok
        )
          throw Error();
        ((t(`#contact-status`).textContent =
          `Your enquiry was received by the configured service.`),
          c.reset());
      } catch {
        t(`#contact-status`).textContent =
          `Could not send your enquiry. Please try again; your details remain in the form.`;
      } finally {
        i.disabled = !1;
      }
    }));
  let l = [
      {
        t: `Job Portal`,
        h: `Find Talent<br>Find Opportunity<br><em>Meet Here</em>`,
        p: `Verified jobs and qualified candidates<br>Where employers and careers connect.`,
      },
      {
        t: `Hospitality Talent`,
        h: `Hoteliers<br>Star Performers<br><em>Get Connected</em>`,
        p: `First ever dedicated hospitality people<br>Job Portal connecting people with hoteliers`,
      },
      {
        t: `Brand Standards`,
        h: `Service Industry<br>Serving People<br><em>One Partner</em>`,
        p: `From hotels to hospitals to retail.<br>HR built around your brand standards.`,
      },
      {
        t: `HR Certifications`,
        h: `Get Certified<br>Get Noticed<br><em>Get Ahead</em>`,
        p: `Recognized credentials for working professionals.<br>Your next career step starts here.`,
      },
      {
        t: `HR All-in-One`,
        h: `Hire Smarter<br>Manage Better<br><em>Grow Faster</em>`,
        p: `Recruitment, payroll and HR in one place.<br>Everything your people need.`,
      },
      {
        t: `Your Advisor`,
        h: `Expert HR Advice<br>Compliant Workplaces<br><em>Confident Leaders</em>`,
        p: `Strategy, policies and labor law support.<br>Build an organization that lasts.`,
      },
      {
        t: `Head Hunting`,
        h: `Right People<br>Right Roles<br><em>Real Growth</em>`,
        p: `Executive search and talent acquisition.<br>Your next great hire starts here.`,
      },
      {
        t: `HRwala Software`,
        h: `Simplify HR<br>Automate Payroll<br><em>Empower People</em>`,
        p: `One system for every employee record.<br>Less paperwork, more progress.`,
      },
    ],
    u = 0,
    d = b.matches,
    f,
    p = t(`.hero-rotating`);
  function h(e) {
    ((u = e),
      (t(`.hero-tagline span`).textContent = l[e].t),
      (t(`.hero-copy h1`).innerHTML = l[e].h),
      (t(`.hero-rotating>p`).innerHTML = l[e].p));
  }
  function _() {
    return !d && !b.matches && !document.hidden;
  }
  function v() {
    (clearTimeout(f), _() && (f = setTimeout(x, 4e3)));
  }
  function y() {
    (clearTimeout(f),
      p.classList.remove(`is-fading`),
      t(`.hero-tagline`).classList.remove(`is-fading`),
      v());
  }
  function x() {
    _() &&
      (p.classList.add(`is-fading`),
      t(`.hero-tagline`).classList.add(`is-fading`),
      (f = setTimeout(() => {
        _() &&
          (h((u + 1) % l.length),
          p.classList.remove(`is-fading`),
          t(`.hero-tagline`).classList.remove(`is-fading`),
          (f = setTimeout(v, 1e3)));
      }, 1e3)));
  }
  function C() {
    (t(`.hero-art`).classList.toggle(`paused`, d), y());
  }
  (document.addEventListener(`visibilitychange`, y),
    C(),
    document.addEventListener(`visibilitychange`, () =>
      t(`.hero-art`).classList.toggle(`paused`, document.hidden || b.matches),
    ),
    b.addEventListener(`change`, () => {
      b.matches && ((d = !0), C());
    }));
}
var C = !1;
function w() {
  let n = (t(`#job-query`)?.value || ``).trim().toLowerCase(),
    r = t(`#job-location`)?.value || ``,
    i = t(`#job-mode`)?.value || ``,
    a = t(`#job-type`)?.value || ``,
    o = t(`#job-level`)?.value || ``;
  return e.jobs.filter(
    (e) =>
      (!n ||
        [e.title, e.company, e.category, ...e.requirements].join(` `).toLowerCase().includes(n)) &&
      (!r || e.location === r) &&
      (!i || e.mode === i) &&
      (!a || e.type === a) &&
      (!o || e.level === o) &&
      (!C || x.includes(e.id)),
  );
}
function T() {
  let e = w();
  ((t(`#job-count`).textContent =
    `${e.length} ${C ? `saved ` : ``}opportunit${e.length === 1 ? `y` : `ies`}`),
    (t(`#saved-count`).textContent = x.length),
    (t(`#job-list`).innerHTML = e.length
      ? e
          .map(
            (e) =>
              `<article class="job-card"><div class="job-top"><div class="company-mark" aria-hidden="true">${r(e.company.slice(-1))}</div><div class="job-heading"><h3>${r(e.title)}</h3><p>${r(e.company)} · ${r(e.location)}</p></div><button class="save-job ${x.includes(e.id) ? `saved` : ``}" data-save="${e.id}" aria-label="${x.includes(e.id) ? `Unsave` : `Save`} ${r(e.title)}" aria-pressed="${x.includes(e.id)}">${x.includes(e.id) ? `★` : `☆`}</button></div><div class="job-tags"><span>${r(e.type)}</span><span>${r(e.mode)}</span><span>${r(e.level)}</span><span>Sample listing</span></div><div class="job-bottom"><span>${r(e.salary)} <small>/ month</small></span><button class="text-link" data-job="${e.id}">View opportunity ↗</button></div></article>`,
          )
          .join(``)
      : `<div class="empty-state"><h3>A little room for possibility.</h3><p>No listings match these filters. Try another search or reset your filters.</p><button class="button outline" id="empty-reset">Reset filters</button></div>`),
    n(`[data-save]`).forEach(
      (e) =>
        (e.onclick = () => {
          let t = +e.dataset.save,
            n = x.includes(t) ? x.filter((e) => e !== t) : [...x, t];
          u(`hrwala.saved`, n) && ((x = n), T());
        }),
    ),
    n(`[data-job]`).forEach((e) => (e.onclick = () => D(+e.dataset.job))),
    t(`#empty-reset`) && (t(`#empty-reset`).onclick = E));
}
function E() {
  ([`job-query`, `job-location`, `job-mode`, `job-type`, `job-level`].forEach(
    (e) => (t(`#` + e).value = ``),
  ),
    (C = !1),
    t(`#saved-toggle`).setAttribute(`aria-pressed`, `false`),
    T());
}
function D(n) {
  let i = e.jobs.find((e) => e.id === n);
  (m(
    `<div class="eyebrow">ILLUSTRATIVE LISTING · ${r(i.company)}</div><h2>${r(i.title)}</h2><div class="job-tags"><span>${r(i.location)}</span><span>${r(i.mode)}</span><span>${r(i.type)}</span></div><p>${r(i.description)}</p><h3>What this example role involves</h3><ul>${i.requirements.map((e) => `<li>${r(e)}</li>`).join(``)}</ul><p><strong>${r(i.salary)} / month</strong><br><small>Illustrative compensation, not a published offer.</small></p><div class="profile-summary"><p>This is a sample vacancy. Applications are not sent or stored. You can prepare a local professional profile to explore the experience.</p></div><button class="button primary" id="prepare-profile">Prepare my local profile ↗</button>`,
  ),
    (t(`#prepare-profile`).onclick = () => {
      (p.close(), y());
    }));
}
i &&
  (T(),
  (t(`#job-search`).onsubmit = (e) => {
    (e.preventDefault(), T());
  }),
  [`job-location`, `job-mode`, `job-type`, `job-level`].forEach((e) => (t(`#` + e).onchange = T)),
  (t(`#job-query`).oninput = T),
  (t(`#reset-filters`).onclick = E),
  (t(`#saved-toggle`).onclick = (e) => {
    ((C = !C), e.currentTarget.setAttribute(`aria-pressed`, C), T());
  }),
  n(`[data-query]`).forEach(
    (e) =>
      (e.onclick = () => {
        ((t(`#job-query`).value = e.dataset.query), T());
      }),
  ));
