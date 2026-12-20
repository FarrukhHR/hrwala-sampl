import "./content-VQND7BZ9.js";
/* empty css               */ document.addEventListener(`DOMContentLoaded`, () => {
  if (document.body.dataset.page !== `jobs`) return;
  let e = (e, t = document) => t.querySelector(e),
    t = (e, t = document) => [...t.querySelectorAll(e)],
    n = (e, t) => {
      try {
        let n = localStorage.getItem(e);
        return n ? JSON.parse(n) : t;
      } catch {
        return t;
      }
    },
    r = (e, t) => {
      try {
        return (localStorage.setItem(e, JSON.stringify(t)), !0);
      } catch {
        return !1;
      }
    },
    i = (e) =>
      String(e ?? ``).replace(
        /[&<>"']/g,
        (e) => ({ "&": `&amp;`, "<": `&lt;`, ">": `&gt;`, '"': `&quot;`, "'": `&#39;` })[e],
      ),
    a = `<a class="brand" href="index.html" aria-label="HR Wala.net Discover"><span class="brand-mark" aria-hidden="true">hr</span><span class="brand-name">HR <b>Wala</b><small>.net</small></span></a>`;
  ((e(`#header`).innerHTML = `
    <header class="site-header"><div class="wrap header-inner">${a}<nav class="desktop-nav" id="main-nav" aria-label="Main navigation"><a href="index.html">Discover</a><a href="jobs.html" class="active" aria-current="page">Job Portal <span aria-hidden="true"> ↗</span></a></nav><button class="menu-button" aria-label="Open menu" aria-controls="main-nav" aria-expanded="false">☰</button></div></header>
  `),
    (e(`#footer`).innerHTML = `
    <footer class="site-footer"><div class="wrap"><div class="footer-grid"><div class="footer-brand">${a}<span class="footer-promise">PEOPLE. POSSIBILITIES. PROGRESS.</span><p>People-first HR support for stronger teams, trusted standards and connected workplaces.</p></div><div class="footer-col"><h4>Explore</h4><a href="index.html">Discover HRWala</a><a href="jobs.html">Find opportunities</a><a href="index.html#team">Meet the team</a><a href="index.html#partners">Our partners</a></div><div class="footer-col"><h4>Your Space</h4><a href="index.html#contact">Contact our team</a><a href="jobs.html">Career opportunities</a><button data-profile>Your local profile</button><button data-privacy>Privacy &amp; data</button></div><div class="footer-col"><h4>Contact</h4><a href="https://wa.me/923008523878" target="_blank" rel="noopener noreferrer">+92 300 8523878</a><a href="https://wa.me/923055243737" target="_blank" rel="noopener noreferrer">+92 305 5243737</a><a href="mailto:hello@hrwala.net">hello@hrwala.net</a></div></div><div class="footer-bottom"><span>© 2015 HRWala.net. All rights reserved.</span><span>Built around people. Designed for progress.</span><button class="plain" data-privacy>Privacy notice</button></div></div></footer>
  `));
  let o = document.getElementById(`toast`),
    s,
    c = (e) => {
      ((o.textContent = e),
        o.classList.add(`show`),
        clearTimeout(s),
        (s = setTimeout(() => o.classList.remove(`show`), 4500)));
    },
    l = document.getElementById(`detail-dialog`),
    u = document.getElementById(`detail-content`),
    d = (e) => {
      ((u.innerHTML = e), l.showModal(), document.body.classList.add(`modal-open`));
    },
    f = (e) => e.close();
  t(`dialog`).forEach((t) => {
    ((e(`.dialog-close`, t).onclick = () => f(t)),
      t.addEventListener(`click`, (e) => {
        if (e.target === t) {
          let n = t.getBoundingClientRect();
          (e.clientX < n.left ||
            e.clientX > n.right ||
            e.clientY < n.top ||
            e.clientY > n.bottom) &&
            f(t);
        }
      }),
      t.addEventListener(`close`, () => document.body.classList.remove(`modal-open`)));
  });
  let p = (e, t, n = `text/plain`) => {
      let r = URL.createObjectURL(new Blob([t], { type: n })),
        i = document.createElement(`a`);
      ((i.href = r),
        (i.download = e),
        document.body.append(i),
        i.click(),
        i.remove(),
        setTimeout(() => URL.revokeObjectURL(r), 2e3));
    },
    m = () => {
      (d(`
      <div class="eyebrow">PREVIEW PRIVACY NOTICE</div>
      <h2>Your information stays in your hands.</h2>
      <p>This static preview has no account server, live vacancy database, analytics or payment processing. Saved jobs and your optional local profile are stored in this browser only. They do not sync between devices.</p>
      <p>With no contact endpoint configured, the enquiry form creates a text file on your device; nothing is sent. If an endpoint is configured, the form sends the fields you submit to that endpoint. The site owner must publish its approved privacy policy before accepting live enquiries.</p>
      <p>You can clear saved jobs and your profile below. Downloaded files are not deleted.</p>
      <button class="button outline" id="clear-data" type="button">Clear this site’s local data</button>
    `),
        (e(`#clear-data`).onclick = () => {
          try {
            (localStorage.removeItem(`hrwala.profile`),
              localStorage.removeItem(`hrwala.saved`),
              (_ = []),
              j(),
              c(`Local profile and saved jobs cleared.`),
              l.close());
          } catch {
            c(`Could not access browser storage.`);
          }
        }));
    },
    h = () => {
      let t = n(`hrwala.profile`, {});
      (d(`
      <div class="eyebrow">YOUR PROFESSIONAL SPACE</div>
      <h2>Introduce yourself.</h2>
      <p>A local profile preview for candidates, employees and employers. This is not a registered account.</p>
      <form id="profile-form"><label>I am a<select name="role">${[`Candidate`, `Employee`, `Employer`].map((e) => `<option ${e === t.role ? `selected` : ``}>${e}</option>`).join(``)}</select></label><div class="two-col"><label>Full name<input name="name" value="${i(t.name)}" required maxlength="100" autocomplete="name"></label><label>Email<input name="email" type="email" value="${i(t.email)}" required autocomplete="email"></label></div><label>Professional headline<input name="headline" value="${i(t.headline)}" placeholder="e.g. People &amp; Culture Specialist" required maxlength="150"></label><label>Location<input name="location" value="${i(t.location)}" placeholder="City, country" maxlength="100"></label><label>A short introduction<textarea name="bio" rows="3" maxlength="1000">${i(t.bio)}</textarea></label><p class="form-note">Saved only in this browser. Avoid adding sensitive personal information to this demo.</p><button class="button primary" type="submit">Save local profile ↗</button></form>
    `),
        (e(`#profile-form`).onsubmit = (e) => {
          e.preventDefault();
          let t = Object.fromEntries(new FormData(e.currentTarget));
          r(`hrwala.profile`, t) && (g(), c(`Profile saved in this browser.`));
        }));
    },
    g = () => {
      let t = n(`hrwala.profile`, null);
      t
        ? (d(`
      <div class="eyebrow">LOCAL PROFILE · ${i(t.role)}</div>
      <h2>${i(t.name)}</h2>
      <p>${i(t.headline)}</p>
      <div class="profile-summary"><p>${i(t.location)}</p><p>${i(t.email)}</p><p>${i(t.bio)}</p></div>
      <p class="form-note">This profile is visible only on this device. No public account has been created.</p>
      <div class="profile-actions"><button class="button primary" id="edit-profile" type="button">Edit profile</button><button class="button outline" id="export-profile" type="button">Download profile</button><button class="button outline" id="delete-profile" type="button">Delete local profile</button></div>
    `),
          (e(`#edit-profile`).onclick = h),
          (e(`#export-profile`).onclick = () =>
            p(`HRWala-Profile.json`, JSON.stringify(t, null, 2), `application/json`)),
          (e(`#delete-profile`).onclick = () => {
            try {
              (localStorage.removeItem(`hrwala.profile`), l.close(), c(`Local profile deleted.`));
            } catch {
              c(`Could not delete local profile.`);
            }
          }))
        : h();
    };
  (e(`.menu-button`).addEventListener(`click`, (t) => {
    let n = e(`#main-nav`).classList.toggle(`open`);
    (t.currentTarget.setAttribute(`aria-expanded`, String(n)),
      t.currentTarget.setAttribute(`aria-label`, n ? `Close menu` : `Open menu`));
  }),
    t(`[data-profile]`).forEach((e) => {
      e.onclick = g;
    }),
    t(`[data-privacy]`).forEach((e) => {
      e.onclick = m;
    }));
  let _ = n(`hrwala.saved`, []);
  Array.isArray(_) || (_ = []);
  let v = window.HRWALA?.jobs || [],
    y = e(`#job-query`),
    b = e(`#job-location`),
    x = e(`#job-mode`),
    S = e(`#job-type`),
    C = e(`#job-level`),
    w = e(`#saved-toggle`),
    T = e(`#job-list`),
    E = e(`#job-count`),
    D = e(`#saved-count`),
    O = !1,
    k = () => {
      let e = (y?.value || ``).trim().toLowerCase(),
        t = b?.value || ``,
        n = x?.value || ``,
        r = S?.value || ``,
        i = C?.value || ``;
      return v.filter((a) => {
        let o = [a.title, a.company, a.category, ...(a.requirements || [])].join(` `).toLowerCase();
        return (
          (!e || o.includes(e)) &&
          (!t || a.location === t) &&
          (!n || a.mode === n) &&
          (!r || a.type === r) &&
          (!i || a.level === i) &&
          (!O || _.includes(a.id))
        );
      });
    },
    A = () => {
      (y && (y.value = ``),
        b && (b.value = ``),
        x && (x.value = ``),
        S && (S.value = ``),
        C && (C.value = ``),
        (O = !1),
        w && w.setAttribute(`aria-pressed`, `false`),
        j());
    };
  function j() {
    let n = k();
    ((E.textContent = `${n.length} ${O ? `saved ` : ``}opportunit${n.length === 1 ? `y` : `ies`}`),
      (D.textContent = String(_.length)),
      n.length
        ? ((T.innerHTML = n
            .map((e) => {
              let t = _.includes(e.id);
              return `
          <article class="job-card">
            <div class="job-top">
              <div class="company-mark" aria-hidden="true">${i(e.company.slice(-1))}</div>
              <div class="job-heading">
                <h3>${i(e.title)}</h3>
                <p>${i(e.company)} · ${i(e.location)}</p>
              </div>
              <button class="save-job ${t ? `saved` : ``}" data-save="${e.id}" aria-label="${t ? `Unsave` : `Save`} ${i(e.title)}" aria-pressed="${t}" type="button">${t ? `★` : `☆`}</button>
            </div>
            <div class="job-tags">
              <span>${i(e.type)}</span>
              <span>${i(e.mode)}</span>
              <span>${i(e.level)}</span>
              <span>Sample listing</span>
            </div>
            <div class="job-bottom">
              <span>${i(e.salary)} <small>/ month</small></span>
              <button class="text-link" data-job="${e.id}" type="button">View opportunity ↗</button>
            </div>
          </article>
        `;
            })
            .join(``)),
          t(`[data-save]`).forEach((e) => {
            e.onclick = () => {
              let t = Number(e.dataset.save),
                n = _.includes(t) ? _.filter((e) => e !== t) : [..._, t];
              r(`hrwala.saved`, n) && ((_ = n), j());
            };
          }),
          t(`[data-job]`).forEach((t) => {
            t.onclick = () => {
              let n = Number(t.dataset.job),
                r = v.find((e) => e.id === n);
              r &&
                (d(`
          <div class="eyebrow">ILLUSTRATIVE LISTING · ${i(r.company)}</div>
          <h2>${i(r.title)}</h2>
          <div class="job-tags"><span>${i(r.location)}</span><span>${i(r.mode)}</span><span>${i(r.type)}</span></div>
          <p>${i(r.description)}</p>
          <h3>What this example role involves</h3>
          <ul>${(r.requirements || []).map((e) => `<li>${i(e)}</li>`).join(``)}</ul>
          <p><strong>${i(r.salary)} / month</strong><br><small>Illustrative compensation, not a published offer.</small></p>
          <div class="profile-summary"><p>This is a sample vacancy. Applications are not sent or stored. You can prepare a local professional profile to explore the experience.</p></div>
          <button class="button primary" id="prepare-profile" type="button">Prepare my local profile ↗</button>
        `),
                (e(`#prepare-profile`).onclick = () => {
                  (l.close(), document.body.classList.remove(`modal-open`), g());
                }));
            };
          }))
        : ((T.innerHTML = `
        <div class="empty-state">
          <h3>A little room for possibility.</h3>
          <p>No listings match these filters. Try another search or reset your filters.</p>
          <button class="button outline" id="empty-reset" type="button">Reset filters</button>
        </div>
      `),
          (e(`#empty-reset`).onclick = A)));
  }
  (e(`#job-search`).addEventListener(`submit`, (e) => {
    (e.preventDefault(), j());
  }),
    y?.addEventListener(`input`, j),
    [b, x, S, C].forEach((e) => e && e.addEventListener(`change`, j)),
    (e(`#reset-filters`).onclick = A),
    (w.onclick = () => {
      ((O = !O), w.setAttribute(`aria-pressed`, String(O)), j());
    }),
    t(`[data-query]`).forEach((e) => {
      e.onclick = () => {
        (y && (y.value = e.dataset.query || ``), j());
      };
    }),
    j());
});
