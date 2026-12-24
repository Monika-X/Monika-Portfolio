/* ==========================================================================
   MONIKA G. — Portfolio Interactions (Pure Vanilla JavaScript)
   Zero dependencies · Accessible · Respects prefers-reduced-motion
   ========================================================================== */

(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.documentElement.classList.add('js-ready');

  /* ------------------------------------------------------------------------
     0. Light / Dark Theme Toggle (Persistence + OS Preference + Smooth Fade)
     ------------------------------------------------------------------------ */
  const themeToggle = document.getElementById('themeToggle');
  const themeMeta = document.querySelector('meta[name="theme-color"]');
  const colorSchemeQuery = window.matchMedia('(prefers-color-scheme: dark)');
  let transitionTimer = null;

  const getStoredTheme = () => {
    try {
      const value = localStorage.getItem('theme');
      return value === 'light' || value === 'dark' ? value : null;
    } catch {
      return null;
    }
  };

  const applyTheme = (theme, { persist = false, animate = false } = {}) => {
    const root = document.documentElement;
    if (animate && !prefersReducedMotion) {
      root.classList.add('theme-transitioning');
      window.clearTimeout(transitionTimer);
      transitionTimer = window.setTimeout(() => {
        root.classList.remove('theme-transitioning');
      }, 380);
    }

    root.setAttribute('data-theme', theme);
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#171917' : '#F5F3EE');
    }

    if (themeToggle) {
      const label = theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme';
      themeToggle.setAttribute('aria-label', label);
      themeToggle.setAttribute('title', label);
    }

    if (persist) {
      try {
        localStorage.setItem('theme', theme);
      } catch {
        // Ignore storage errors (e.g., private browsing restrictions)
      }
    }
  };

  // Sync button label & meta with the theme applied by the inline <head> script
  const initialTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  applyTheme(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next, { persist: true, animate: true });
    });
  }

  // Respect OS theme changes only when the user has not explicitly picked a theme
  const handleSystemThemeChange = (event) => {
    if (!getStoredTheme()) {
      applyTheme(event.matches ? 'dark' : 'light', { animate: true });
    }
  };
  if (typeof colorSchemeQuery.addEventListener === 'function') {
    colorSchemeQuery.addEventListener('change', handleSystemThemeChange);
  } else if (typeof colorSchemeQuery.addListener === 'function') {
    colorSchemeQuery.addListener(handleSystemThemeChange);
  }

  /* ------------------------------------------------------------------------
     1. Dynamic Footer Year & Live Chennai IST Clock
     ------------------------------------------------------------------------ */
  const yearEl = document.getElementById('currentYear');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  const clockEl = document.getElementById('chennaiClock');
  if (clockEl) {
    const updateClock = () => {
      try {
        const formatted = new Intl.DateTimeFormat('en-IN', {
          timeZone: 'Asia/Kolkata',
          hour: '2-digit',
          minute: '2-digit',
          hour12: false
        }).format(new Date());
        clockEl.textContent = `IST ${formatted}`;
      } catch {
        clockEl.textContent = 'IST';
      }
    };
    updateClock();
    window.setInterval(updateClock, 30000);
  }

  /* ------------------------------------------------------------------------
     2. Sticky Header State & Scroll Progress Hairline
     ------------------------------------------------------------------------ */
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgress');
  const navLinks = Array.from(document.querySelectorAll('.site-nav__link'));
  const setActiveLink = (id) => {
    navLinks.forEach((link) => {
      const isMatch = link.dataset.nav === id;
      link.classList.toggle('is-active', isMatch);
      if (isMatch) {
        link.setAttribute('aria-current', 'page');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };
  let ticking = false;

  const updateScrollUI = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 18);
    }

    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) {
      const ratio = docHeight > 0 ? Math.min(Math.max(scrollY / docHeight, 0), 1) : 0;
      progressBar.style.transform = `scaleX(${ratio})`;
    }

    if (docHeight > 0 && scrollY >= docHeight - 60) {
      setActiveLink('contact');
    } else if (scrollY < 40) {
      setActiveLink('home');
    }
    ticking = false;
  };

  window.addEventListener('scroll', () => {
    if (!ticking) {
      window.requestAnimationFrame(updateScrollUI);
      ticking = true;
    }
  }, { passive: true });
  updateScrollUI();

  /* ------------------------------------------------------------------------
     3. Active Navigation Highlighting via IntersectionObserver
     ------------------------------------------------------------------------ */
  const observedSections = ['home', 'about', 'experience', 'projects', 'skills', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window && observedSections.length && navLinks.length) {
    const navObserver = new IntersectionObserver((entries) => {
      const scrollY = window.scrollY || window.pageYOffset;
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0 && scrollY >= docHeight - 60) {
        setActiveLink('contact');
        return;
      }
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
      if (visible[0]) {
        setActiveLink(visible[0].target.id);
      }
    }, {
      rootMargin: '-28% 0px -52% 0px',
      threshold: [0.1, 0.25, 0.5]
    });

    observedSections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------------
     4. Accessible Mobile Menu Drawer
     ------------------------------------------------------------------------ */
  const menuToggle = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');
  const mobileLinks = Array.from(document.querySelectorAll('.mobile-menu__link'));

  const setMenuState = (open) => {
    if (!menuToggle || !mobileMenu) return;

    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation menu' : 'Open navigation menu');
    mobileMenu.setAttribute('aria-hidden', String(!open));
    document.body.classList.toggle('menu-open', open);

    if (open) {
      mobileMenu.hidden = false;
      window.requestAnimationFrame(() => {
        mobileMenu.classList.add('is-open');
        if (mobileLinks[0]) mobileLinks[0].focus();
      });
    } else {
      mobileMenu.classList.remove('is-open');
      const delay = prefersReducedMotion ? 0 : 320;
      window.setTimeout(() => {
        if (!mobileMenu.classList.contains('is-open')) {
          mobileMenu.hidden = true;
        }
      }, delay);
    }
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenuState(!isExpanded);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 860 && menuToggle.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
      }
    });
  }

  /* ------------------------------------------------------------------------
     5. Subtle Section Scroll Reveals
     ------------------------------------------------------------------------ */
  const revealItems = Array.from(document.querySelectorAll('.reveal'));
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealItems.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -8% 0px',
      threshold: 0.08
    });

    revealItems.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------------
     6. Hero Architectural Specimen — Subtle Pointer Parallax
     ------------------------------------------------------------------------ */
  const specimen = document.getElementById('heroSpecimen');
  const glyph = document.getElementById('specimenGlyph');
  const layers = document.getElementById('specimenLayers');

  if (specimen && glyph && layers && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    specimen.addEventListener('pointermove', (event) => {
      const rect = specimen.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;

      glyph.style.transform = `translate(calc(-10% + ${x * -14}px), calc(-6% + ${y * -12}px))`;
      layers.style.transform = `translate(${x * 10}px, ${y * 8}px)`;
    });

    specimen.addEventListener('pointerleave', () => {
      glyph.style.transform = 'translate(-10%, -6%)';
      layers.style.transform = 'translate(0px, 0px)';
    });
  }

  /* ------------------------------------------------------------------------
     7. Project 01 Interactive Preview — Social Feed (Twitter Clone)
     ------------------------------------------------------------------------ */
  const socialTabButtons = Array.from(document.querySelectorAll('[data-social-tab]'));
  const socialPanels = Array.from(document.querySelectorAll('[data-social-panel]'));
  const socialComposer = document.getElementById('socialComposer');
  const socialInput = document.getElementById('socialInput');
  const socialFeed = document.getElementById('socialFeed');

  const switchSocialTab = (target) => {
    socialPanels.forEach((panel) => {
      panel.hidden = panel.dataset.socialPanel !== target;
    });
    document.querySelectorAll('.mockup__tab[data-social-tab]').forEach((btn) => {
      const active = btn.dataset.socialTab === target;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  };

  socialTabButtons.forEach((btn) => {
    btn.addEventListener('click', () => switchSocialTab(btn.dataset.socialTab));
  });

  const bindSocialPostEvents = (post) => {
    const likeBtn = post.querySelector('[data-like-btn]');
    const likeLabel = post.querySelector('[data-like-label]');
    const followBtn = post.querySelector('[data-follow-btn]');
    const replyToggle = post.querySelector('[data-comment-toggle]');
    const replyBox = post.querySelector('.social-reply-box');

    if (likeBtn && likeLabel) {
      likeBtn.addEventListener('click', () => {
        const liked = likeBtn.getAttribute('aria-pressed') === 'true';
        likeBtn.setAttribute('aria-pressed', String(!liked));
        likeBtn.classList.toggle('is-active', !liked);
        likeLabel.textContent = !liked ? 'Liked' : 'Like';
      });
    }

    if (followBtn) {
      followBtn.addEventListener('click', () => {
        const following = followBtn.getAttribute('aria-pressed') === 'true';
        followBtn.setAttribute('aria-pressed', String(!following));
        followBtn.classList.toggle('is-following', !following);
        followBtn.textContent = !following ? 'Following' : 'Follow';
      });
    }

    if (replyToggle && replyBox) {
      replyToggle.addEventListener('click', () => {
        const open = replyToggle.getAttribute('aria-expanded') === 'true';
        replyToggle.setAttribute('aria-expanded', String(!open));
        replyBox.hidden = open;
      });
    }
  };

  if (socialFeed) {
    socialFeed.querySelectorAll('.social-post').forEach(bindSocialPostEvents);
  }

  if (socialComposer && socialInput && socialFeed) {
    socialComposer.addEventListener('submit', (event) => {
      event.preventDefault();
      const text = socialInput.value.trim();
      if (!text) return;

      const article = document.createElement('article');
      article.className = 'social-post';

      const head = document.createElement('div');
      head.className = 'social-post__head';

      const author = document.createElement('div');
      author.className = 'social-post__author';

      const avatar = document.createElement('span');
      avatar.className = 'social-avatar';
      avatar.setAttribute('aria-hidden', 'true');
      avatar.textContent = 'MG';

      const meta = document.createElement('div');
      const strong = document.createElement('strong');
      strong.textContent = 'Preview Post';
      const handle = document.createElement('span');
      handle.textContent = 'just now · local state';
      meta.append(strong, handle);
      author.append(avatar, meta);
      head.append(author);

      const body = document.createElement('p');
      body.className = 'social-post__text';
      body.textContent = text;

      const actions = document.createElement('div');
      actions.className = 'social-post__actions';
      actions.innerHTML = `
        <button class="social-action" type="button" data-like-btn aria-pressed="false">
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M8 13.5S2.5 10.2 2.5 5.9A3 3 0 0 1 8 4.2a3 3 0 0 1 5.5 1.7c0 4.3-5.5 7.6-5.5 7.6Z" stroke="currentColor" stroke-width="1.4"/>
          </svg>
          <span data-like-label>Like</span>
        </button>
      `;

      article.append(head, body, actions);
      bindSocialPostEvents(article);
      socialFeed.prepend(article);

      while (socialFeed.children.length > 4) {
        socialFeed.lastElementChild.remove();
      }
      socialInput.value = '';
    });
  }

  /* ------------------------------------------------------------------------
     8. Project 02 Interactive Preview — React To-Do List Demo
     ------------------------------------------------------------------------ */
  const todoForm = document.getElementById('todoForm');
  const todoInput = document.getElementById('todoInput');
  const todoList = document.getElementById('todoList');
  const todoSummary = document.getElementById('todoSummary');
  const todoClearBtn = document.getElementById('todoClearBtn');

  let todoNextId = 4;
  let editingId = null;
  let todos = [
    { id: 1, text: 'Sketch responsive grid layout', done: true },
    { id: 2, text: 'Build add, edit, and delete task state', done: false },
    { id: 3, text: 'Test mobile keyboard accessibility', done: false }
  ];

  const renderTodos = () => {
    if (!todoList || !todoSummary) return;

    const openCount = todos.filter((t) => !t.done).length;
    todoSummary.textContent = `${openCount} open`;

    todoList.innerHTML = '';

    if (!todos.length) {
      const empty = document.createElement('li');
      empty.className = 'todo-empty';
      empty.textContent = 'All clear — add a task above to test again.';
      todoList.append(empty);
      return;
    }

    todos.forEach((task) => {
      const li = document.createElement('li');
      li.className = `todo-item${task.done ? ' is-done' : ''}`;

      const main = document.createElement('div');
      main.className = 'todo-item__main';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.className = 'todo-check';
      checkbox.checked = task.done;
      checkbox.setAttribute('aria-label', `Mark "${task.text}" as ${task.done ? 'incomplete' : 'complete'}`);
      checkbox.addEventListener('change', () => {
        task.done = checkbox.checked;
        renderTodos();
      });

      main.append(checkbox);

      if (editingId === task.id) {
        const editInput = document.createElement('input');
        editInput.type = 'text';
        editInput.className = 'todo-edit-input';
        editInput.value = task.text;
        editInput.maxLength = 72;
        editInput.setAttribute('aria-label', 'Edit task name');

        const commitEdit = () => {
          const updated = editInput.value.trim();
          if (updated) task.text = updated;
          editingId = null;
          renderTodos();
        };

        editInput.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commitEdit();
          } else if (e.key === 'Escape') {
            editingId = null;
            renderTodos();
          }
        });

        main.append(editInput);

        const actions = document.createElement('div');
        actions.className = 'todo-item__actions';

        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'todo-btn';
        saveBtn.textContent = 'Save';
        saveBtn.addEventListener('click', commitEdit);

        actions.append(saveBtn);
        li.append(main, actions);
        todoList.append(li);
        window.requestAnimationFrame(() => editInput.focus());
        return;
      }

      const span = document.createElement('span');
      span.className = 'todo-text';
      span.textContent = task.text;
      main.append(span);

      const actions = document.createElement('div');
      actions.className = 'todo-item__actions';

      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'todo-btn';
      editBtn.textContent = 'Edit';
      editBtn.addEventListener('click', () => {
        editingId = task.id;
        renderTodos();
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'todo-btn todo-btn--delete';
      deleteBtn.textContent = 'Delete';
      deleteBtn.addEventListener('click', () => {
        todos = todos.filter((item) => item.id !== task.id);
        renderTodos();
      });

      actions.append(editBtn, deleteBtn);
      li.append(main, actions);
      todoList.append(li);
    });
  };

  if (todoForm && todoInput && todoList) {
    renderTodos();

    todoForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const value = todoInput.value.trim();
      if (!value) return;
      todos.unshift({ id: todoNextId++, text: value, done: false });
      todoInput.value = '';
      renderTodos();
    });
  }

  if (todoClearBtn) {
    todoClearBtn.addEventListener('click', () => {
      todos = todos.filter((task) => !task.done);
      renderTodos();
    });
  }

  /* ------------------------------------------------------------------------
     9. Project 03 Interactive Preview — MongoDB CRUD Console
     ------------------------------------------------------------------------ */
  const mongoTabs = Array.from(document.querySelectorAll('[data-crud-op]'));
  const mongoCommand = document.getElementById('mongoCommand');
  const mongoOutput = document.getElementById('mongoOutput');
  const mongoStatus = document.getElementById('mongoStatus');
  const mongoFootNote = document.getElementById('mongoFootNote');
  const mongoRunBtn = document.getElementById('mongoRunBtn');
  const mongoResetBtn = document.getElementById('mongoResetBtn');

  const initialDocs = () => ([
    { _id: 'rec_01', title: 'Portfolio Layout', stack: 'HTML / CSS / JS', status: 'active' },
    { _id: 'rec_02', title: 'Task Tracker', stack: 'React.js', status: 'active' }
  ]);

  let dbDocs = initialDocs();
  let currentOp = 'read';
  let insertCounter = 3;

  const commands = {
    read: 'db.records.find({ status: "active" })',
    create: 'db.records.insertOne({ title: "REST Service", status: "active" })',
    update: 'db.records.updateOne({ _id: "rec_02" }, { $set: { status: "reviewed" } })',
    delete: 'db.records.deleteOne({ _id: "rec_01" })'
  };

  const highlightJson = (obj) => {
    const raw = JSON.stringify(obj, null, 2)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    return raw.replace(
      /("(?:\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b)/g,
      (match) => {
        if (/^"/.test(match)) {
          return /:$/.test(match)
            ? `<span class="json-key">${match}</span>`
            : `<span class="json-str">${match}</span>`;
        }
        return `<span class="json-bool">${match}</span>`;
      }
    );
  };

  const renderMongoPreview = (payload, statusText, noteText) => {
    if (!mongoOutput) return;
    mongoOutput.innerHTML = highlightJson(payload);
    if (mongoStatus) mongoStatus.textContent = statusText;
    if (mongoFootNote) mongoFootNote.textContent = noteText;
  };

  const selectMongoTab = (op) => {
    currentOp = op;
    mongoTabs.forEach((tab) => {
      const active = tab.dataset.crudOp === op;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });
    if (mongoCommand) mongoCommand.textContent = commands[op];
    renderMongoPreview(
      op === 'read' ? dbDocs : { ready: true, operation: op.toUpperCase(), collectionCount: dbDocs.length },
      'READY',
      'Click Run to execute simulated operation'
    );
  };

  const runMongoOperation = () => {
    if (currentOp === 'read') {
      const activeDocs = dbDocs.filter((d) => d.status === 'active');
      renderMongoPreview(activeDocs, `200 OK · ${activeDocs.length} docs`, 'Filtered by status: "active" on local demo store');
      return;
    }

    if (currentOp === 'create') {
      const id = `rec_0${insertCounter++}`;
      const doc = { _id: id, title: 'REST Service', stack: 'Node.js / Express', status: 'active' };
      dbDocs.push(doc);
      renderMongoPreview({ acknowledged: true, insertedId: id, total: dbDocs.length }, '201 CREATED', `Inserted ${id} into simulated collection`);
      return;
    }

    if (currentOp === 'update') {
      const target = dbDocs.find((d) => d._id === 'rec_02');
      if (target) {
        target.status = target.status === 'reviewed' ? 'active' : 'reviewed';
        renderMongoPreview(
          { acknowledged: true, matchedCount: 1, modifiedCount: 1, document: target },
          '200 UPDATED',
          `Updated rec_02 status to "${target.status}"`
        );
      } else {
        renderMongoPreview(
          { acknowledged: true, matchedCount: 0, modifiedCount: 0 },
          '404 NOT FOUND',
          'Record rec_02 not found — click Reset to restore'
        );
      }
      return;
    }

    if (currentOp === 'delete') {
      const index = dbDocs.findIndex((d) => d._id === 'rec_01');
      if (index !== -1) {
        dbDocs.splice(index, 1);
        renderMongoPreview(
          { acknowledged: true, deletedCount: 1, remaining: dbDocs.length },
          '200 DELETED',
          'Removed rec_01 from simulated collection'
        );
      } else {
        renderMongoPreview(
          { acknowledged: true, deletedCount: 0, remaining: dbDocs.length },
          'NO CHANGE',
          'rec_01 already removed — click Reset to restore'
        );
      }
    }
  };

  if (mongoTabs.length && mongoOutput) {
    mongoTabs.forEach((tab) => {
      tab.addEventListener('click', () => selectMongoTab(tab.dataset.crudOp));
    });
    if (mongoRunBtn) mongoRunBtn.addEventListener('click', runMongoOperation);
    if (mongoResetBtn) {
      mongoResetBtn.addEventListener('click', () => {
        dbDocs = initialDocs();
        insertCounter = 3;
        selectMongoTab('read');
        renderMongoPreview(dbDocs, '200 OK', 'Simulated collection reset to initial documents');
      });
    }
    renderMongoPreview(dbDocs, '200 OK', 'Showing local simulated document state');
  }

  /* ------------------------------------------------------------------------
     10. Copy Email Button with Clipboard API + Fallback
     ------------------------------------------------------------------------ */
  const copyBtn = document.getElementById('copyEmailBtn');
  const copyLabel = document.getElementById('copyEmailLabel');
  const copyStatus = document.getElementById('copyStatus');
  let copyTimeoutId = null;

  const fallbackCopy = (text) => {
    const temp = document.createElement('textarea');
    temp.value = text;
    temp.setAttribute('readonly', '');
    temp.style.position = 'fixed';
    temp.style.opacity = '0';
    document.body.append(temp);
    temp.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch {
      ok = false;
    }
    temp.remove();
    return ok;
  };

  if (copyBtn && copyLabel) {
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email || '';
      let copied = false;

      if (navigator.clipboard && window.isSecureContext) {
        try {
          await navigator.clipboard.writeText(email);
          copied = true;
        } catch {
          copied = fallbackCopy(email);
        }
      } else {
        copied = fallbackCopy(email);
      }

      if (copied) {
        copyBtn.classList.add('is-copied');
        copyLabel.textContent = 'Email Copied';
        if (copyStatus) copyStatus.textContent = `${email} copied to clipboard.`;
      } else {
        copyLabel.textContent = 'Select email above';
        if (copyStatus) copyStatus.textContent = 'Could not copy automatically. Please copy the displayed email address.';
      }

      window.clearTimeout(copyTimeoutId);
      copyTimeoutId = window.setTimeout(() => {
        copyBtn.classList.remove('is-copied');
        copyLabel.textContent = 'Copy Email';
        if (copyStatus) copyStatus.textContent = '';
      }, 2600);
    });
  }
})();
