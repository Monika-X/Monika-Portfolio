/* ==========================================================================
   MONIKA G. — Neo-Editorial Motion & Interaction Engine (Vanilla JS)
   Zero dependencies · Single rAF loop · Full prefers-reduced-motion support
   ========================================================================== */

(() => {
  'use strict';

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(pointer: fine)').matches;
  document.documentElement.classList.add('js-ready');

  /* ------------------------------------------------------------------------
     1. Dual-Theme Switch (localStorage + OS preference + smooth crossfade)
     ------------------------------------------------------------------------ */
  const themeBtn = document.getElementById('themeToggle');
  const themeLabel = document.getElementById('themeLabel');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const osDark = window.matchMedia('(prefers-color-scheme: dark)');
  let themeTimer = null;

  const readSavedTheme = () => {
    try {
      const v = localStorage.getItem('monika-theme') || localStorage.getItem('theme');
      return v === 'light' || v === 'dark' ? v : null;
    } catch {
      return null;
    }
  };

  const setTheme = (theme, { persist = false, animate = false } = {}) => {
    const root = document.documentElement;
    if (animate && !reduced) {
      root.classList.add('theme-shifting');
      window.clearTimeout(themeTimer);
      themeTimer = window.setTimeout(() => root.classList.remove('theme-shifting'), 400);
    }
    root.setAttribute('data-theme', theme);
    if (themeMeta) themeMeta.setAttribute('content', theme === 'dark' ? '#0E1522' : '#F1EFE9');
    if (themeLabel) themeLabel.textContent = theme === 'dark' ? 'Dark' : 'Light';
    if (themeBtn) {
      const label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
      themeBtn.setAttribute('aria-label', label);
      themeBtn.setAttribute('title', label);
    }
    if (persist) {
      try { localStorage.setItem('monika-theme', theme); } catch {}
    }
  };

  setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light');

  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      setTheme(next, { persist: true, animate: true });
    });
  }

  const onOsChange = (e) => {
    if (!readSavedTheme()) setTheme(e.matches ? 'dark' : 'light', { animate: true });
  };
  if (osDark.addEventListener) osDark.addEventListener('change', onOsChange);
  else if (osDark.addListener) osDark.addListener(onOsChange);

  /* ------------------------------------------------------------------------
     2. Footer Year & Live Chennai IST Clock
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  const clockEls = [document.getElementById('chennaiClock'), document.getElementById('curtainClock')].filter(Boolean);
  if (clockEls.length) {
    const tickClock = () => {
      let text = 'IST';
      try {
        text = `IST ${new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false
        }).format(new Date())}`;
      } catch {}
      clockEls.forEach((el) => { el.textContent = text; });
    };
    tickClock();
    window.setInterval(tickClock, 30000);
  }

  /* ------------------------------------------------------------------------
     3. Sliding Navigation Indicator & Active Section Code
     ------------------------------------------------------------------------ */
  const nav = document.getElementById('siteNav');
  const navIndicator = document.getElementById('navIndicator');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sectionCodeEl = document.getElementById('sectionCode');

  const moveIndicator = (link) => {
    if (!nav || !navIndicator || !link) return;
    const navRect = nav.getBoundingClientRect();
    const linkRect = link.getBoundingClientRect();
    if (!navRect.width || !linkRect.width) return;
    navIndicator.style.width = `${linkRect.width}px`;
    navIndicator.style.transform = `translateX(${linkRect.left - navRect.left - nav.clientLeft}px)`;
  };

  let activeId = 'home';
  const setActiveNav = (id, code) => {
    if (sectionCodeEl && code) sectionCodeEl.textContent = code;
    if (id === 'education') return; // Keep nav pill cleanly resting on nearest primary link
    activeId = id;
    let target = null;
    navLinks.forEach((link) => {
      const match = link.dataset.nav === id;
      link.classList.toggle('is-active', match);
      if (match) {
        link.setAttribute('aria-current', 'page');
        target = link;
      } else {
        link.removeAttribute('aria-current');
      }
    });
    if (target) moveIndicator(target);
  };

  const trackedSections = Array.from(document.querySelectorAll('main > section[id]'));
  if ('IntersectionObserver' in window && trackedSections.length) {
    const spy = new IntersectionObserver((entries) => {
      const y = window.scrollY || 0;
      const maxY = document.documentElement.scrollHeight - window.innerHeight;
      if (maxY > 0 && y >= maxY - 80) {
        setActiveNav('contact', '§06');
        return;
      }
      if (y < 40) {
        setActiveNav('home', '§00');
        return;
      }
      const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (vis[0]) setActiveNav(vis[0].target.id, vis[0].target.dataset.code);
    }, { rootMargin: '-25% 0px -50% 0px', threshold: [0.1, 0.25, 0.5] });

    trackedSections.forEach((sec) => spy.observe(sec));
  }

  window.addEventListener('resize', () => {
    const current = navLinks.find((l) => l.dataset.nav === activeId);
    if (current) moveIndicator(current);
  });
  window.addEventListener('load', () => {
    const current = navLinks.find((l) => l.dataset.nav === activeId) || navLinks[0];
    if (current) moveIndicator(current);
  });
  if (navLinks[0]) window.requestAnimationFrame(() => moveIndicator(navLinks[0]));

  /* ------------------------------------------------------------------------
     4. Full-Screen Mobile Index Curtain
     ------------------------------------------------------------------------ */
  const menuBtn = document.getElementById('menuToggle');
  const menuLabel = document.getElementById('menuBtnLabel');
  const curtain = document.getElementById('menuCurtain');
  const curtainLinks = Array.from(document.querySelectorAll('.curtain-link'));

  const setMenu = (open) => {
    if (!menuBtn || !curtain) return;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    if (menuLabel) menuLabel.textContent = open ? 'Close' : 'Menu';
    curtain.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('menu-open', open);

    if (open) {
      curtain.hidden = false;
      window.requestAnimationFrame(() => {
        curtain.classList.add('is-open');
        if (curtainLinks[0]) curtainLinks[0].focus();
      });
    } else {
      curtain.classList.remove('is-open');
      window.setTimeout(() => {
        if (!curtain.classList.contains('is-open')) curtain.hidden = true;
      }, reduced ? 0 : 460);
    }
  };

  if (menuBtn && curtain) {
    menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
    curtainLinks.forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuBtn.focus();
      }
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 900 && menuBtn.getAttribute('aria-expanded') === 'true') setMenu(false);
    });
  }

  /* ------------------------------------------------------------------------
     5. Staggered Scroll Reveals & Curtain Wipes
     ------------------------------------------------------------------------ */
  const reveals = Array.from(document.querySelectorAll('.reveal'));
  if (reduced || !('IntersectionObserver' in window)) {
    reveals.forEach((el) => el.classList.add('is-in'));
  } else {
    const revObs = new IntersectionObserver((entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          obs.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach((el) => revObs.observe(el));
  }

  /* ------------------------------------------------------------------------
     6. Unified Scroll-Linked Motion (Progress, Ribbon, Timeline Spine, Depth)
     ------------------------------------------------------------------------ */
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgress');
  const ribbonTrack = document.getElementById('ribbonTrack');
  const expTimeline = document.getElementById('expTimeline');
  const expSpineFill = document.getElementById('expSpineFill');
  const parallaxItems = finePointer && !reduced ? Array.from(document.querySelectorAll('[data-parallax]')) : [];

  let scrollQueued = false;
  const onScrollFrame = () => {
    scrollQueued = false;
    const y = window.scrollY || 0;
    const vh = window.innerHeight || 1;
    const maxY = document.documentElement.scrollHeight - vh;

    if (header) header.classList.toggle('is-scrolled', y > 16);
    if (progressBar) {
      const ratio = maxY > 0 ? Math.min(Math.max(y / maxY, 0), 1) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }
    if (maxY > 0 && y >= maxY - 80) setActiveNav('contact', '§06');

    if (!reduced) {
      // Scroll-linked horizontal discipline ribbon
      if (ribbonTrack) {
        const rect = ribbonTrack.parentElement.getBoundingClientRect();
        if (rect.bottom > 0 && rect.top < vh) {
          const p = (vh - rect.top) / (vh + rect.height);
          ribbonTrack.style.transform = `translate3d(${(p - 0.5) * -140}px, 0, 0)`;
        }
      }

      // Vertical Experience timeline spine progress
      if (expTimeline && expSpineFill) {
        const r = expTimeline.getBoundingClientRect();
        const prog = Math.min(Math.max((vh * 0.65 - r.top) / Math.max(r.height, 1), 0), 1);
        expSpineFill.style.transform = `scaleY(${prog})`;
      }

      // Restrained preview depth shift (±14px inside cropped stage)
      parallaxItems.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom > 0 && r.top < vh) {
          const centerDelta = (r.top + r.height * 0.5 - vh * 0.5) / vh;
          el.style.transform = `translate3d(0, ${centerDelta * -22}px, 0)`;
        }
      });
    }
  };

  window.addEventListener('scroll', () => {
    if (!scrollQueued) {
      scrollQueued = true;
      window.requestAnimationFrame(onScrollFrame);
    }
  }, { passive: true });
  onScrollFrame();

  /* ------------------------------------------------------------------------
     7. Hero Kinetic 5-Slice Monogram (rAF lerp that sleeps when settled)
     ------------------------------------------------------------------------ */
  const plate = document.getElementById('monogramPlate');
  const slices = Array.from(document.querySelectorAll('#monogramSlices .slice'));
  const datum = document.getElementById('monogramDatum');

  if (plate && slices.length && finePointer && !reduced) {
    let tx = 0, ty = 0, cx = 0, cy = 0, rafId = null;

    const step = () => {
      cx += (tx - cx) * 0.12;
      cy += (ty - cy) * 0.12;
      slices.forEach((s) => {
        const d = parseFloat(s.dataset.depth || '1');
        s.style.transform = `translate3d(${cx * 5 * d}px, ${cy * 14 * d}px, 0)`;
      });
      if (datum) datum.style.transform = `translateY(${cy * 36}px)`;

      if (Math.abs(tx - cx) > 0.002 || Math.abs(ty - cy) > 0.002) {
        rafId = window.requestAnimationFrame(step);
      } else {
        rafId = null;
      }
    };

    const wake = () => {
      if (!rafId) rafId = window.requestAnimationFrame(step);
    };

    plate.addEventListener('pointermove', (e) => {
      const r = plate.getBoundingClientRect();
      tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      wake();
    });

    plate.addEventListener('pointerleave', () => {
      tx = 0; ty = 0;
      wake();
    });
  }

  /* ------------------------------------------------------------------------
     8. Subtle Magnetic CTA Buttons (fine pointers only)
     ------------------------------------------------------------------------ */
  if (finePointer && !reduced) {
    document.querySelectorAll('[data-magnetic]').forEach((btn) => {
      btn.addEventListener('pointermove', (e) => {
        const r = btn.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width * 0.5) * 0.18;
        const y = (e.clientY - r.top - r.height * 0.5) * 0.24;
        btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      });
      btn.addEventListener('pointerleave', () => {
        btn.style.transform = 'translate3d(0, 0, 0)';
      });
    });
  }

  /* ------------------------------------------------------------------------
     9. Project 01 Preview — Twitter Clone Feed / Auth
     ------------------------------------------------------------------------ */
  const socialTabs = Array.from(document.querySelectorAll('[data-social-tab]'));
  const socialPanels = Array.from(document.querySelectorAll('[data-social-panel]'));
  const socialComposer = document.getElementById('socialComposer');
  const socialInput = document.getElementById('socialInput');
  const socialFeed = document.getElementById('socialFeed');

  const switchSocial = (target) => {
    socialPanels.forEach((p) => { p.hidden = p.dataset.socialPanel !== target; });
    document.querySelectorAll('.ui-tab[data-social-tab]').forEach((b) => {
      const active = b.dataset.socialTab === target;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', String(active));
    });
  };
  socialTabs.forEach((b) => b.addEventListener('click', () => switchSocial(b.dataset.socialTab)));

  const wireTweet = (el) => {
    const like = el.querySelector('[data-like-btn]');
    const likeLbl = el.querySelector('[data-like-label]');
    const follow = el.querySelector('[data-follow-btn]');
    const replyBtn = el.querySelector('[data-reply-btn]');
    const replyBox = el.querySelector('.tweet__reply');

    if (like && likeLbl) {
      like.addEventListener('click', () => {
        const on = like.getAttribute('aria-pressed') === 'true';
        like.setAttribute('aria-pressed', String(!on));
        like.classList.toggle('is-active', !on);
        likeLbl.textContent = !on ? 'Liked' : 'Like';
      });
    }
    if (follow) {
      follow.addEventListener('click', () => {
        const on = follow.getAttribute('aria-pressed') === 'true';
        follow.setAttribute('aria-pressed', String(!on));
        follow.classList.toggle('is-following', !on);
        follow.textContent = !on ? 'Following' : 'Follow';
      });
    }
    if (replyBtn && replyBox) {
      replyBtn.addEventListener('click', () => {
        const on = replyBtn.getAttribute('aria-expanded') === 'true';
        replyBtn.setAttribute('aria-expanded', String(!on));
        replyBox.hidden = on;
      });
    }
  };

  if (socialFeed) socialFeed.querySelectorAll('.tweet').forEach(wireTweet);

  if (socialComposer && socialInput && socialFeed) {
    socialComposer.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = socialInput.value.trim();
      if (!text) return;

      const card = document.createElement('article');
      card.className = 'tweet';
      card.innerHTML = `
        <div class="tweet__head">
          <div class="tweet__who">
            <span class="avatar avatar--cobalt" aria-hidden="true">MG</span>
            <div><strong>Preview Post</strong><span>just now · local state</span></div>
          </div>
        </div>
        <p class="tweet__copy"></p>
        <div class="tweet__actions">
          <button class="act-btn" type="button" data-like-btn aria-pressed="false">
            <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
              <path d="M8 13.4S2.5 10.1 2.5 5.9A3 3 0 0 1 8 4.2a3 3 0 0 1 5.5 1.7c0 4.2-5.5 7.5-5.5 7.5Z" stroke="currentColor" stroke-width="1.45"/>
            </svg>
            <span data-like-label>Like</span>
          </button>
        </div>
      `;
      card.querySelector('.tweet__copy').textContent = text;
      wireTweet(card);
      socialFeed.prepend(card);
      while (socialFeed.children.length > 4) socialFeed.lastElementChild.remove();
      socialInput.value = '';
    });
  }

  /* ------------------------------------------------------------------------
     10. Project 02 Preview — React To-Do List with Filters & Inline Edit
     ------------------------------------------------------------------------ */
  const todoForm = document.getElementById('todoForm');
  const todoInput = document.getElementById('todoInput');
  const todoList = document.getElementById('todoList');
  const todoSummary = document.getElementById('todoSummary');
  const todoClearBtn = document.getElementById('todoClearBtn');
  const filterBtns = Array.from(document.querySelectorAll('[data-todo-filter]'));

  let nextId = 4;
  let editId = null;
  let filter = 'all';
  let tasks = [
    { id: 1, text: 'Design typographic grid system', done: true },
    { id: 2, text: 'Implement add, edit, and delete state', done: false },
    { id: 3, text: 'Test keyboard navigation flow', done: false }
  ];

  const renderTasks = () => {
    if (!todoList || !todoSummary) return;
    const openCount = tasks.filter((t) => !t.done).length;
    todoSummary.textContent = `${openCount} open`;

    const shown = tasks.filter((t) => (
      filter === 'active' ? !t.done : filter === 'done' ? t.done : true
    ));
    todoList.innerHTML = '';

    if (!shown.length) {
      const li = document.createElement('li');
      li.className = 'todo-empty';
      li.textContent = filter === 'all' ? 'All clear — add a task above.' : `No ${filter} tasks right now.`;
      todoList.append(li);
      return;
    }

    shown.forEach((task) => {
      const li = document.createElement('li');
      li.className = `todo-row${task.done ? ' is-done' : ''}`;

      const main = document.createElement('div');
      main.className = 'todo-row__main';

      const cb = document.createElement('input');
      cb.type = 'checkbox';
      cb.className = 'todo-check';
      cb.checked = task.done;
      cb.setAttribute('aria-label', `Mark "${task.text}" as ${task.done ? 'incomplete' : 'complete'}`);
      cb.addEventListener('change', () => { task.done = cb.checked; renderTasks(); });
      main.append(cb);

      const actions = document.createElement('div');
      actions.className = 'todo-actions';

      if (editId === task.id) {
        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'todo-edit';
        input.value = task.text;
        input.maxLength = 72;
        input.setAttribute('aria-label', 'Edit task');

        const save = () => {
          const val = input.value.trim();
          if (val) task.text = val;
          editId = null;
          renderTasks();
        };
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') { e.preventDefault(); save(); }
          if (e.key === 'Escape') { editId = null; renderTasks(); }
        });
        main.append(input);

        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'mini-btn';
        saveBtn.textContent = 'Save';
        saveBtn.addEventListener('click', save);
        actions.append(saveBtn);

        li.append(main, actions);
        todoList.append(li);
        window.requestAnimationFrame(() => input.focus());
        return;
      }

      const txt = document.createElement('span');
      txt.className = 'todo-text';
      txt.textContent = task.text;
      main.append(txt);

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'mini-btn';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => { editId = task.id; renderTasks(); });

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'mini-btn mini-btn--del';
      delBtn.textContent = 'Del';
      delBtn.addEventListener('click', () => { tasks = tasks.filter((x) => x.id !== task.id); renderTasks(); });

      actions.append(editBtn, delBtn);
      li.append(main, actions);
      todoList.append(li);
    });
  };

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filter = btn.dataset.todoFilter;
      filterBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      renderTasks();
    });
  });

  if (todoForm && todoInput && todoList) {
    renderTasks();
    todoForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = todoInput.value.trim();
      if (!val) return;
      tasks.unshift({ id: nextId++, text: val, done: false });
      todoInput.value = '';
      renderTasks();
    });
  }
  if (todoClearBtn) {
    todoClearBtn.addEventListener('click', () => {
      tasks = tasks.filter((t) => !t.done);
      renderTasks();
    });
  }

  /* ------------------------------------------------------------------------
     11. Project 03 Preview — MongoDB CRUD Simulated Workbench
     ------------------------------------------------------------------------ */
  const mongoOps = Array.from(document.querySelectorAll('[data-crud-op]'));
  const mongoCmd = document.getElementById('mongoCommand');
  const mongoOut = document.getElementById('mongoOutput');
  const mongoStatus = document.getElementById('mongoStatus');
  const mongoNote = document.getElementById('mongoFootNote');
  const mongoRun = document.getElementById('mongoRunBtn');
  const mongoReset = document.getElementById('mongoResetBtn');

  const seedDocs = () => ([
    { _id: 'rec_01', title: 'Portfolio Layout', stack: 'HTML / CSS / JS', status: 'active' },
    { _id: 'rec_02', title: 'Task Tracker', stack: 'React.js', status: 'active' }
  ]);
  let docs = seedDocs();
  let op = 'read';
  let seq = 3;

  const queries = {
    read: 'db.records.find({ status: "active" })',
    create: 'db.records.insertOne({ title: "REST Service", status: "active" })',
    update: 'db.records.updateOne({ _id: "rec_02" }, { $set: { status: "reviewed" } })',
    delete: 'db.records.deleteOne({ _id: "rec_01" })'
  };

  const formatJson = (obj) => JSON.stringify(obj, null, 2)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/("(?:\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b)/g, (m) => {
      if (/^"/.test(m)) return /:$/.test(m) ? `<span class="j-key">${m}</span>` : `<span class="j-str">${m}</span>`;
      return `<span class="j-bool">${m}</span>`;
    });

  const paintMongo = (data, status, note) => {
    if (!mongoOut) return;
    mongoOut.innerHTML = formatJson(data);
    if (mongoStatus) mongoStatus.textContent = status;
    if (mongoNote) mongoNote.textContent = note;
  };

  const pickOp = (next) => {
    op = next;
    mongoOps.forEach((b) => {
      const on = b.dataset.crudOp === next;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    if (mongoCmd) mongoCmd.textContent = queries[next];
    paintMongo(
      next === 'read' ? docs : { ready: true, operation: next.toUpperCase(), recordsInStore: docs.length },
      'READY',
      'Click Execute to run simulated query'
    );
  };

  if (mongoOps.length && mongoOut) {
    mongoOps.forEach((b) => b.addEventListener('click', () => pickOp(b.dataset.crudOp)));
    if (mongoRun) {
      mongoRun.addEventListener('click', () => {
        if (op === 'read') {
          const act = docs.filter((d) => d.status === 'active');
          paintMongo(act, `200 OK · ${act.length} docs`, 'Filtered by status: "active" on simulated store');
        } else if (op === 'create') {
          const id = `rec_0${seq++}`;
          docs.push({ _id: id, title: 'REST Service', stack: 'Node.js / Express', status: 'active' });
          paintMongo({ acknowledged: true, insertedId: id, total: docs.length }, '201 CREATED', `Inserted ${id} into local collection`);
        } else if (op === 'update') {
          const target = docs.find((d) => d._id === 'rec_02');
          if (target) {
            target.status = target.status === 'reviewed' ? 'active' : 'reviewed';
            paintMongo({ acknowledged: true, matchedCount: 1, modifiedCount: 1, doc: target }, '200 UPDATED', `Toggled rec_02 status → "${target.status}"`);
          } else {
            paintMongo({ acknowledged: true, matchedCount: 0, modifiedCount: 0 }, '404 MISS', 'rec_02 removed — reset store to restore');
          }
        } else if (op === 'delete') {
          const i = docs.findIndex((d) => d._id === 'rec_01');
          if (i !== -1) {
            docs.splice(i, 1);
            paintMongo({ acknowledged: true, deletedCount: 1, remaining: docs.length }, '200 DELETED', 'Removed rec_01 from local collection');
          } else {
            paintMongo({ acknowledged: true, deletedCount: 0, remaining: docs.length }, 'NO CHANGE', 'rec_01 already deleted — reset store to restore');
          }
        }
      });
    }
    if (mongoReset) {
      mongoReset.addEventListener('click', () => {
        docs = seedDocs(); seq = 3; pickOp('read');
        paintMongo(docs, `200 OK · ${docs.length} docs`, 'Simulated collection restored');
      });
    }
    paintMongo(docs, `200 OK · ${docs.length} docs`, 'Showing local simulated document store');
  }

  /* ------------------------------------------------------------------------
     12. Copy Email Button (Clipboard API + fallback + live announcement)
     ------------------------------------------------------------------------ */
  const copyBtn = document.getElementById('copyEmailBtn');
  const copyLbl = document.getElementById('copyEmailLabel');
  const copyLive = document.getElementById('copyStatus');
  let copyTimer = null;

  const legacyCopy = (txt) => {
    const ta = document.createElement('textarea');
    ta.value = txt;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;opacity:0;';
    document.body.append(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch {}
    ta.remove();
    return ok;
  };

  if (copyBtn && copyLbl) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email || '';
      let ok = false;
      if (navigator.clipboard && window.isSecureContext) {
        try { await navigator.clipboard.writeText(email); ok = true; } catch { ok = legacyCopy(email); }
      } else {
        ok = legacyCopy(email);
      }

      copyBtn.classList.toggle('is-copied', ok);
      copyLbl.textContent = ok ? 'Email Copied' : 'Copy manually';
      if (copyLive) copyLive.textContent = ok ? `${email} copied to clipboard.` : 'Unable to copy automatically.';

      window.clearTimeout(copyTimer);
      copyTimer = window.setTimeout(() => {
        copyBtn.classList.remove('is-copied');
        copyLbl.textContent = 'Copy Email';
        if (copyLive) copyLive.textContent = '';
      }, 2500);
    });
  }
})();
