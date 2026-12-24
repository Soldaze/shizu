(() => {
  'use strict';

  const TRIGGER_LOCAL = new Date(2027, 0, 1, 0, 5, 0);
  const PHASE_0010_LOCAL = new Date(2027, 0, 1, 0, 10, 0);
  const BROKEN_FLAG_KEY = 'shizu_ny_0005_active';
  const PHASE_0010_DONE_KEY = 'shizu_ny_0010_done';

  const PROFILE_CONFIG = {
    ownerDiscordId: '648848722452545557',
    ownerName: 'Sol daze`',
    ownerAvatar: 'assets/soldaze-github.jpg',
    ownerStatus: '«Сегодня ночью я курю, похуй, что будет завтра»',
    membersApi: 'https://shizu.reineemedia.workers.dev/',
    downloadUrl: 'https://github.com/Soldaze/shizu/releases/download/game/shizu.zip',
    repoUrl: 'https://github.com/Soldaze/shizu',
    commitsApi: 'https://api.github.com/repos/Soldaze/shizu/commits?per_page=8',

    pinnedPost: {
      author: 'Sol daze`',
      tag: 'закреплено',
      date: '1 янв 2027 в 00:05',
      likes: 4,
      text: [
        'С наступившим, странник.',
        '',
        'Если ты видишь эту страницу — полночь уже прошла и старый дизайн отвалился.',
        'Ниже подтягиваются последние коммиты проекта, игру всё так же можно скачать слева, а в списке участников можно открыть профиль любого из ребят.',
        '',
        'Сюда я ещё допишу кое-что интересное.'
      ].join('\n')
    },
    fallbackCommits: [
      { sha: 'f847595', date: '24 дек 2026', message: 'Update README by removing links', url: 'https://github.com/Soldaze/shizu/commits/main' },
      { sha: '94ab273', date: '24 дек 2026', message: 'Point download URL to game release tag', url: 'https://github.com/Soldaze/shizu/commits/main' },
      { sha: '950d3c8', date: '24 дек 2026', message: 'Update README for Shizu site repository', url: 'https://github.com/Soldaze/shizu/commits/main' },
      { sha: '88b091a', date: '24 дек 2026', message: 'Initial commit: Shizu static site for GitHub Pages', url: 'https://github.com/Soldaze/shizu/commits/main' }
    ]
  };

  let triggered = false;
  let phase0010Started = false;
  let watchTimer = null;
  let watch0010Timer = null;

  function getPreviewMode() {
    try {
      const p = new URLSearchParams(location.search).get('ny');
      if (p === '1' || p === 'true') return 'animate';
      if (p === 'instant' || p === 'fast') return 'instant';
      if (p === '0010' || p === 'gojo') return 'phase0010';
      if (p === 'm3e') return 'm3e';
    } catch {}
    return null;
  }

  function isPastTrigger(now = new Date()) {
    return now.getTime() >= TRIGGER_LOCAL.getTime();
  }

  function isPastPhase0010(now = new Date()) {
    return now.getTime() >= PHASE_0010_LOCAL.getTime();
  }

  function hasAlreadyBroken() {
    try { return sessionStorage.getItem(BROKEN_FLAG_KEY) === '1'; } catch { return false; }
  }

  function markBroken() {
    try { sessionStorage.setItem(BROKEN_FLAG_KEY, '1'); } catch {}
  }

  function hasDone0010() {
    try { return sessionStorage.getItem(PHASE_0010_DONE_KEY) === '1'; } catch { return false; }
  }

  function markDone0010() {
    try { sessionStorage.setItem(PHASE_0010_DONE_KEY, '1'); } catch {}
  }

  function onPhase0010() {
    if (phase0010Started) return;
    phase0010Started = true;
    clearTimeout(watch0010Timer);
    if (!getPreviewMode()) markDone0010();
    window.dispatchEvent(new CustomEvent('shizu:phase-0010'));
    runHollowPurpleSequence();
  }

  function schedulePhase0010() {
    if (phase0010Started) return;
    const mode = getPreviewMode();
    if (mode === 'animate' || mode === 'instant') return;

    if (isPastPhase0010()) {
      setTimeout(onPhase0010, 650);
      return;
    }
    function tick0010() {
      if (phase0010Started) return;
      const left = PHASE_0010_LOCAL.getTime() - Date.now();
      if (left <= 0) {
        onPhase0010();
        return;
      }
      watch0010Timer = setTimeout(tick0010, Math.min(left, 15000));
    }
    tick0010();
  }

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }

  function safeUrl(raw) {
    if (!raw) return null;
    try {
      const u = new URL(raw, location.href);
      return (u.protocol === 'https:' || u.protocol === 'http:') ? u.href : null;
    } catch {
      return null;
    }
  }

  function initials(name) {
    if (!name) return '?';
    return name.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  }

  function formatRuDate(iso) {
    try {
      const d = new Date(iso);
      if (Number.isNaN(d.getTime())) return iso;
      return new Intl.DateTimeFormat('ru-RU', {
        day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit'
      }).format(d);
    } catch {
      return iso || '';
    }
  }

  function scrambleTextNodes() {
    const hexChars = '0123456789abcdefABCDEF#$%@!*░▒▓█/';
    const hashSnippets = ['0x9F2A', 'ERR_0101', '7f3c9b1', 'SIG_LOST', 'NULL_PTR', '00:05:00', '██▓▒░', '#DEAD'];
    const targets = document.querySelectorAll('.display, .hero__quote, .lead, .headline, .dev-name, .dev-role, .dev-description, .player-card__name, .player-card__server, #today-date, #today-time, #ny-value, .nav .btn');
    targets.forEach((node, idx) => {
      if (Math.random() < 0.35) {
        node.textContent = hashSnippets[(idx + Math.floor(Math.random() * hashSnippets.length)) % hashSnippets.length];
      } else {
        const src = node.textContent || 'ERR';
        const len = Math.min(28, Math.max(4, src.length));
        let out = '';
        for (let i = 0; i < len; i++) {
          out += src[i] === ' ' ? ' ' : hexChars[Math.floor(Math.random() * hexChars.length)];
        }
        node.textContent = out;
      }
    });
  }

  function spawnGlitchArtifacts() {
    const layer = el('div', 'ny-glitch-layer');
    layer.id = 'ny-glitch-layer';
    document.body.append(layer);

    const tags = ['0x0101', 'NULL', 'ERR_MEM', '░▒▓█', '404_SOON', 'ff00a2', 'SEGMENT_FAULT'];
    const cols = ['#ff2e43', '#00e5ff', '#cdbbff', '#f3c98a'];

    const timer = setInterval(() => {
      if (!document.body.contains(layer)) {
        clearInterval(timer);
        return;
      }
      layer.innerHTML = '';

      const holesCount = 4 + Math.floor(Math.random() * 5);
      for (let i = 0; i < holesCount; i++) {
        const h = el('div', 'ny-glitch-hole');
        h.style.left = `${Math.floor(Math.random() * 88)}vw`;
        h.style.top = `${Math.floor(Math.random() * 88)}vh`;
        h.style.width = `${36 + Math.floor(Math.random() * 180)}px`;
        h.style.height = `${18 + Math.floor(Math.random() * 110)}px`;
        layer.append(h);
      }

      const tearsCount = 3 + Math.floor(Math.random() * 4);
      for (let i = 0; i < tearsCount; i++) {
        const t = el('div', 'ny-glitch-tear');
        t.style.top = `${Math.floor(Math.random() * 96)}vh`;
        t.style.height = `${2 + Math.floor(Math.random() * 14)}px`;
        t.style.transform = `translateX(${(Math.random() - 0.5) * 40}px)`;
        layer.append(t);
      }

      const artCount = 5 + Math.floor(Math.random() * 5);
      for (let i = 0; i < artCount; i++) {
        const a = el('div', 'ny-glitch-artifact', tags[Math.floor(Math.random() * tags.length)]);
        a.style.left = `${Math.floor(Math.random() * 86)}vw`;
        a.style.top = `${Math.floor(Math.random() * 92)}vh`;
        a.style.color = cols[Math.floor(Math.random() * cols.length)];
        a.style.background = Math.random() < 0.5 ? '#000000' : '#1d1828';
        layer.append(a);
      }
    }, 85);

    return () => {
      clearInterval(timer);
      layer.remove();
    };
  }

  function isOwnerMember(m) {
    return m && (m.discordId === PROFILE_CONFIG.ownerDiscordId || m.name === PROFILE_CONFIG.ownerName);
  }

  function getMemberAvatar(m) {
    if (isOwnerMember(m)) {
      const discordUrl = safeUrl(m.discordProfile && m.discordProfile.avatar_url);
      return discordUrl || PROFILE_CONFIG.ownerAvatar;
    }
    const url = safeUrl((m.discordProfile && m.discordProfile.avatar_url) || m.avatar);
    if (url) return url;
    if (m.discordId) {
      try {
        return `https://cdn.discordapp.com/embed/avatars/${Number(BigInt(m.discordId) % 5n)}.png`;
      } catch {}
    }
    return null;
  }

  function getMemberDisplayName(m) {
    return (m.discordProfile && m.discordProfile.global_name) || m.name || 'Участник';
  }

  function getMemberUsername(m) {
    return (m.discordProfile && m.discordProfile.username) ? `@${m.discordProfile.username}` : '';
  }

  function buildWordmarkSvg() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 216 64');
    svg.setAttribute('class', 'ow-wordmark');
    svg.setAttribute('aria-hidden', 'true');

    const frame = document.createElementNS(ns, 'path');
    frame.setAttribute('d', 'M6 20V6H210V20M6 48V58H210V48');
    frame.setAttribute('fill', 'none');
    frame.setAttribute('stroke', 'currentColor');
    frame.setAttribute('stroke-width', '1');
    frame.setAttribute('vector-effect', 'non-scaling-stroke');
    svg.append(frame);

    const gLetters = document.createElementNS(ns, 'g');
    gLetters.setAttribute('fill', 'currentColor');
    gLetters.setAttribute('shape-rendering', 'crispEdges');

    const rects = [

      [26, 26, 16, 4], [22, 30, 4, 4], [26, 34, 12, 4], [38, 38, 4, 4], [22, 42, 16, 4],

      [50, 18, 4, 28], [54, 26, 12, 4], [66, 30, 4, 16],

      [86, 18, 4, 4], [82, 26, 8, 4], [86, 30, 4, 12], [82, 42, 12, 4],

      [104, 26, 20, 4], [116, 30, 4, 4], [112, 34, 4, 4], [108, 38, 4, 4], [104, 42, 20, 4],

      [134, 26, 4, 16], [150, 26, 4, 20], [138, 42, 12, 4]
    ];
    rects.forEach(([x, y, w, h]) => {
      const r = document.createElementNS(ns, 'rect');
      r.setAttribute('x', String(x));
      r.setAttribute('y', String(y));
      r.setAttribute('width', String(w));
      r.setAttribute('height', String(h));
      gLetters.append(r);
    });
    svg.append(gLetters);

    const gStar = document.createElementNS(ns, 'g');
    gStar.setAttribute('class', 'ow-wordmark-star');
    gStar.setAttribute('shape-rendering', 'crispEdges');
    [
      [176, 14, 3, 15], [170, 20, 15, 3],
      [172, 16, 3, 3], [180, 16, 3, 3],
      [172, 24, 3, 3], [180, 24, 3, 3]
    ].forEach(([x, y, w, h]) => {
      const r = document.createElementNS(ns, 'rect');
      r.setAttribute('x', String(x));
      r.setAttribute('y', String(y));
      r.setAttribute('width', String(w));
      r.setAttribute('height', String(h));
      gStar.append(r);
    });
    svg.append(gStar);

    return svg;
  }

  function buildThemeIconSvg(isDark) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', '15');
    svg.setAttribute('height', '15');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', '2');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    const path = document.createElementNS(ns, 'path');
    if (isDark) {
      path.setAttribute('d', 'M12 4v2M12 18v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z');
    } else {
      path.setAttribute('d', 'M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z');
    }
    svg.append(path);
    return svg;
  }

  function buildPostElement({ author, avatarUrl, tag, date, text, commitMsg, commitUrl, likes = 0, pinned = false, kind = 'post', online = false, isBot = false }) {
    const post = el('article', pinned ? 'ow-post ow-post--pinned' : 'ow-post');
    post.dataset.kind = kind;

    const avaWrap = el('div', online ? 'ow-post__ava-wrap is-online' : 'ow-post__ava-wrap');
    if (isBot || !avatarUrl) {
      avaWrap.append(el('div', 'ow-post__ava', isBot ? 'git' : initials(author)));
    } else {
      const img = el('img', 'ow-post__ava');
      img.src = avatarUrl;
      img.alt = '';
      img.loading = 'lazy';
      img.onerror = () => {
        img.replaceWith(el('div', 'ow-post__ava', initials(author)));
      };
      avaWrap.append(img);
    }
    post.append(avaWrap);

    const content = el('div');
    const head = el('div', 'ow-post__head');
    const left = el('div');
    left.append(el('span', 'ow-post__author', author));
    if (tag) left.append(el('span', 'ow-post__badge', tag));
    head.append(left, el('span', 'ow-post__date', date));
    content.append(head);

    if (text) content.append(el('div', 'ow-post__body', text));
    if (commitMsg) content.append(el('div', 'ow-post__commit', commitMsg));

    const actions = el('div', 'ow-post__actions');
    const actLeft = el('div');
    if (commitUrl) {
      const link = el('a', null, 'Открыть коммит');
      link.href = commitUrl;
      link.target = '_blank';
      link.rel = 'noopener';
      actLeft.append(link);
    } else {
      actLeft.textContent = pinned ? 'Запись на стене' : 'Локальная запись';
    }

    let count = likes;
    let liked = false;
    const likeBtn = el('button', 'ow-like-link', `Мне нравится (${count})`);
    likeBtn.type = 'button';
    likeBtn.addEventListener('click', () => {
      liked = !liked;
      count += liked ? 1 : -1;
      likeBtn.classList.toggle('is-liked', liked);
      likeBtn.textContent = `Мне нравится (${count})`;
    });

    actions.append(actLeft, likeBtn);
    content.append(actions);
    post.append(content);
    return post;
  }

  async function fetchMembers() {
    try {
      const res = await fetch(PROFILE_CONFIG.membersApi, { credentials: 'omit', signal: AbortSignal.timeout(8000) });
      if (res.ok) {
        const data = await res.json();
        if (data.members && data.members.length) return data.members;
      }
    } catch {}

    try {
      const local = await fetch('members.json');
      if (local.ok) {
        const data = await local.json();
        return data.members || [];
      }
    } catch {}

    return [];
  }

  async function fetchCommits() {
    try {
      const res = await fetch(PROFILE_CONFIG.commitsApi, {
        headers: { Accept: 'application/vnd.github+json' },
        signal: AbortSignal.timeout(7000)
      });
      if (res.ok) {
        const raw = await res.json();
        if (Array.isArray(raw) && raw.length) {
          return raw.map(c => ({
            sha: (c.sha || '').slice(0, 7),
            author: (c.commit && c.commit.author && c.commit.author.name) || PROFILE_CONFIG.ownerName,
            date: formatRuDate(c.commit && c.commit.author && c.commit.author.date),
            message: ((c.commit && c.commit.message) || '').split('\n')[0],
            url: c.html_url || PROFILE_CONFIG.repoUrl
          }));
        }
      }
    } catch {}

    return PROFILE_CONFIG.fallbackCommits.map(c => ({
      ...c,
      author: PROFILE_CONFIG.ownerName
    }));
  }

  function renderOldWall() {
    if (document.getElementById('oldweb-root')) return;

    document.documentElement.classList.remove('ny-breaking', 'ny-breaking--phase2');
    document.documentElement.classList.add('ny-oldweb');

    try {
      if (localStorage.getItem('shizu_ow_theme') === 'light') {
        document.documentElement.dataset.owTheme = 'light';
      }
    } catch {}

    const defaultOwner = {
      discordId: PROFILE_CONFIG.ownerDiscordId,
      name: PROFILE_CONFIG.ownerName,
      server: 'MavAlliance',
      role: 'Создатель и разработчик Shizu',
      tags: ['Создатель Shizu', 'Сценарий', 'Разработка'],
      desc: 'Весёлый, позитивный и разговорчивый парень, многое знает, но иногда абсолютно меланхоличный.'
    };

    let members = [defaultOwner];
    let commits = [];
    let currentView = 'profile';
    let currentKey = PROFILE_CONFIG.ownerDiscordId;
    const localPostsByProfile = new Map();

    const root = el('div', 'ow');
    root.id = 'oldweb-root';

    const wrap = el('div', 'ow-wrap');

    const header = el('header', 'ow-header');
    const wordmarkBtn = el('button', 'ow-wordmark-btn');
    wordmarkBtn.type = 'button';
    wordmarkBtn.setAttribute('aria-label', 'Shizu — моя страница');
    wordmarkBtn.append(buildWordmarkSvg());
    wordmarkBtn.addEventListener('click', () => openProfile(PROFILE_CONFIG.ownerDiscordId));

    const headerLinks = el('div', 'ow-header-links');
    const hHome = el('button', 'ow-header-link', 'моя страница');
    hHome.type = 'button';
    hHome.addEventListener('click', () => openProfile(PROFILE_CONFIG.ownerDiscordId));

    const hMembers = el('button', 'ow-header-link', 'участники');
    hMembers.type = 'button';
    hMembers.addEventListener('click', () => openDirectory());

    const hDl = el('a', 'ow-header-link', 'скачать игру');
    hDl.href = PROFILE_CONFIG.downloadUrl;
    hDl.rel = 'noopener';

    headerLinks.append(hHome, hMembers, hDl);
    if (getPreviewMode()) {
      const exitLink = el('a', 'ow-header-link', 'вернуть 2026');
      exitLink.href = location.pathname;
      headerLinks.append(exitLink);
    }

    header.append(wordmarkBtn, headerLinks);
    wrap.append(header);

    const body = el('div', 'ow-body');

    const sideNav = el('nav', 'ow-side-nav');
    sideNav.setAttribute('aria-label', 'Навигация');

    const navMyPage = el('button', 'ow-side-nav__item', 'Моя страница');
    navMyPage.type = 'button';
    navMyPage.addEventListener('click', () => openProfile(PROFILE_CONFIG.ownerDiscordId));

    const navMembers = el('button', 'ow-side-nav__item');
    navMembers.type = 'button';
    const navMembersCount = el('span', 'ow-side-nav__count', '1');
    navMembers.append(document.createTextNode('Участники'), navMembersCount);
    navMembers.addEventListener('click', () => openDirectory());

    const navDownload = el('a', 'ow-side-nav__item', 'Скачать игру');
    navDownload.href = PROFILE_CONFIG.downloadUrl;
    navDownload.rel = 'noopener';

    const navGithub = el('a', 'ow-side-nav__item', 'GitHub');
    navGithub.href = PROFILE_CONFIG.repoUrl;
    navGithub.target = '_blank';
    navGithub.rel = 'noopener';

    sideNav.append(navMyPage, navMembers, navDownload, navGithub);

    const sideCol = el('div', 'ow-side-col');
    const sideMeta = el('div', 'ow-side-meta');
    const sideOnlineVal = el('span', 'ow-side-meta__val', '1');
    const r1 = el('div', 'ow-side-meta__row');
    r1.append(el('span', null, 'В сети:'), sideOnlineVal);
    const r2 = el('div', 'ow-side-meta__row');
    r2.append(el('span', null, 'Релиз:'), el('span', 'ow-side-meta__val', 'v1.0'));
    const r3 = el('div', 'ow-side-meta__row');
    r3.append(el('span', null, 'Узел:'), el('span', 'ow-side-meta__val', '2008'));
    sideMeta.append(r1, r2, r3);
    sideCol.append(sideNav, sideMeta);

    const mainArea = el('main');
    body.append(sideCol, mainArea);
    wrap.append(body);

    const footer = el('footer', 'ow-footer');
    const fDl = el('a', null, 'Скачать shizu.zip');
    fDl.href = PROFILE_CONFIG.downloadUrl;
    fDl.rel = 'noopener';
    const fGh = el('a', null, 'GitHub');
    fGh.href = PROFILE_CONFIG.repoUrl;
    fGh.target = '_blank';
    fGh.rel = 'noopener';

    footer.append(
      el('span', null, 'shizu'),
      el('span', null, '2027'),
      fDl,
      fGh
    );

    const footerRight = el('div', 'ow-footer__right');
    const themeBtn = el('button', 'ow-theme-btn');
    themeBtn.type = 'button';
    themeBtn.title = 'Переключить тему';
    themeBtn.setAttribute('aria-label', 'Переключить светлую и тёмную тему');

    function syncThemeIcon() {
      const isLight = document.documentElement.dataset.owTheme === 'light';
      themeBtn.innerHTML = '';
      themeBtn.append(buildThemeIconSvg(!isLight));
    }
    syncThemeIcon();
    themeBtn.addEventListener('click', () => {
      const nextLight = document.documentElement.dataset.owTheme !== 'light';
      if (nextLight) {
        document.documentElement.dataset.owTheme = 'light';
      } else {
        delete document.documentElement.dataset.owTheme;
      }
      try { localStorage.setItem('shizu_ow_theme', nextLight ? 'light' : 'dark'); } catch {}
      syncThemeIcon();
    });

    const topLink = el('a', null, 'Наверх');
    topLink.href = '#oldweb-root';
    topLink.addEventListener('click', e => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    footerRight.append(themeBtn, topLink);
    footer.append(footerRight);
    wrap.append(footer);

    root.append(wrap);
    document.body.append(root);

    function syncNavState() {
      navMembersCount.textContent = String(members.length);
      sideOnlineVal.textContent = String(members.length);
      navMyPage.classList.toggle('is-active', currentView === 'profile' && currentKey === (members.find(isOwnerMember)?.discordId || PROFILE_CONFIG.ownerDiscordId));
      navMembers.classList.toggle('is-active', currentView === 'members');
    }

    function renderDirectory() {
      document.title = 'Участники — shizu';
      mainArea.innerHTML = '';

      const panel = el('section', 'ow-panel');
      const head = el('div', 'ow-panel-heading');
      head.append(document.createTextNode('Участники'), el('span', 'ow-panel-heading__meta', `${members.length} чел.`));
      const list = el('div', 'ow-directory');

      members.forEach(m => {
        const key = m.discordId || m.name;
        const displayName = getMemberDisplayName(m);
        const username = getMemberUsername(m);
        const avatarUrl = getMemberAvatar(m);

        const row = el('div', 'ow-dir-row');
        if (avatarUrl) {
          const img = el('img', 'ow-dir-ava');
          img.src = avatarUrl;
          img.alt = displayName;
          img.loading = 'lazy';
          img.onerror = () => img.replaceWith(el('div', 'ow-dir-ava', initials(displayName)));
          row.append(img);
        } else {
          row.append(el('div', 'ow-dir-ava', initials(displayName)));
        }

        const info = el('div');
        const nameBtn = el('button', 'ow-dir-name', displayName);
        nameBtn.type = 'button';
        nameBtn.addEventListener('click', () => openProfile(key));
        info.append(nameBtn);
        const subText = [username, m.server, m.role].filter(Boolean).join(' · ');
        if (subText) info.append(el('div', 'ow-dir-sub', subText));

        const openBtn = el('button', 'ow-btn', 'Открыть страницу');
        openBtn.type = 'button';
        openBtn.addEventListener('click', () => openProfile(key));

        row.append(info, openBtn);
        list.append(row);
      });

      panel.append(head, list);
      mainArea.append(panel);
    }

    function renderProfile() {
      const idx = Math.max(0, members.findIndex(m => (m.discordId || m.name) === currentKey));
      const member = members[idx] || defaultOwner;
      const key = member.discordId || member.name;
      const isOwner = isOwnerMember(member);
      const displayName = isOwner ? PROFILE_CONFIG.ownerName : getMemberDisplayName(member);
      const username = getMemberUsername(member);
      const avatarUrl = getMemberAvatar(member);
      const retroId = `id${String(idx + 1).padStart(6, '0')}`;

      document.title = `${displayName} — shizu`;
      mainArea.innerHTML = '';

      const grid = el('div', 'ow-profile-grid');

      const leftCol = el('div');

      const portraitPanel = el('div', 'ow-panel');
      const portraitBody = el('div', 'ow-panel-body');

      const portraitWrap = el('div', 'ow-portrait-wrap');
      if (avatarUrl) {
        const img = el('img', 'ow-portrait');
        img.src = avatarUrl;
        img.alt = displayName;
        img.onerror = () => {
          portraitWrap.innerHTML = '';
          portraitWrap.append(el('span', 'ow-portrait-fallback', initials(displayName)));
        };
        portraitWrap.append(img);
      } else {
        portraitWrap.append(el('span', 'ow-portrait-fallback', initials(displayName)));
      }
      portraitBody.append(portraitWrap);

      const onlineRow = el('div', 'ow-online-row');
      onlineRow.append(el('span', 'ow-online-dot'), document.createTextNode(isOwner ? 'В сети · 00:05' : 'Был(а) в сети 1 янв'));
      portraitBody.append(onlineRow);

      const actions = el('div', 'ow-actions-stack');
      if (isOwner) {
        const dlBtn = el('a', 'ow-btn ow-btn--primary ow-btn--block', 'Скачать shizu.zip');
        dlBtn.href = PROFILE_CONFIG.downloadUrl;
        dlBtn.rel = 'noopener';

        const ghBtn = el('a', 'ow-btn ow-btn--block', 'Репозиторий GitHub');
        ghBtn.href = PROFILE_CONFIG.repoUrl;
        ghBtn.target = '_blank';
        ghBtn.rel = 'noopener';

        actions.append(dlBtn, ghBtn);
      } else {
        const backBtn = el('button', 'ow-btn ow-btn--primary ow-btn--block', `← ${PROFILE_CONFIG.ownerName}`);
        backBtn.type = 'button';
        backBtn.addEventListener('click', () => openProfile(PROFILE_CONFIG.ownerDiscordId));
        actions.append(backBtn);

        if (member.discordId) {
          const dcBtn = el('a', 'ow-btn ow-btn--block', 'Профиль в Discord');
          dcBtn.href = `https://discord.com/users/${member.discordId}`;
          dcBtn.target = '_blank';
          dcBtn.rel = 'noopener';
          actions.append(dcBtn);
        }
      }
      portraitBody.append(actions);

      const ratingPct = isOwner ? 100 : Math.max(84, 98 - idx * 2);
      const rating = el('div', 'ow-rating');
      const rHead = el('div', 'ow-rating__head');
      rHead.append(el('span', null, 'Рейтинг'), el('span', 'ow-rating__val', `${ratingPct}%`));
      const rBar = el('div', 'ow-rating__bar');
      const rFill = el('div', 'ow-rating__fill');
      rFill.style.width = `${ratingPct}%`;
      rBar.append(rFill);
      rating.append(rHead, rBar);
      portraitBody.append(rating);

      portraitPanel.append(portraitBody);
      leftCol.append(portraitPanel);

      const audioPanel = el('div', 'ow-panel');
      const audioHead = el('div', 'ow-panel-heading');
      audioHead.append(document.createTextNode('Аудиозаписи'), el('span', 'ow-panel-heading__meta', '3'));
      const audioBody = el('div', 'ow-panel-body');
      const audioList = el('div', 'ow-audio-list');
      const owTracks = [
        ['PHARAOH — Надеюсь у тебя нет аллергии на клубнику', '2:48'],
        ['PHARAOH — Unplugged 2: Love Kills', '3:14'],
        ['PHARAOH — Клюква', '2:25']
      ];
      let activeTrack = 0;
      const trackEls = [];
      owTracks.forEach(([tName, tDur], tIdx) => {
        const row = el('button', tIdx === 0 ? 'ow-audio-item is-playing' : 'ow-audio-item');
        row.type = 'button';
        row.title = tName;
        const icon = el('span', 'ow-audio-play', tIdx === 0 ? '||' : '▶');
        row.append(icon, el('span', 'ow-audio-title', tName), el('span', 'ow-audio-dur', tDur));
        row.addEventListener('click', () => {
          const same = activeTrack === tIdx;
          activeTrack = same ? -1 : tIdx;
          trackEls.forEach((item, j) => {
            const on = j === activeTrack;
            item.row.classList.toggle('is-playing', on);
            item.icon.textContent = on ? '||' : '▶';
          });
        });
        trackEls.push({ row, icon });
        audioList.append(row);
      });
      audioBody.append(audioList);
      audioPanel.append(audioHead, audioBody);
      leftCol.append(audioPanel);

      const giftsPanel = el('div', 'ow-panel');
      const giftsHead = el('div', 'ow-panel-heading');
      giftsHead.append(document.createTextNode('Подарки'), el('span', 'ow-panel-heading__meta', '3'));
      const giftsBody = el('div', 'ow-panel-body');
      const giftsGrid = el('div', 'ow-gifts-grid');
      [
        ['✿', 'Сакура', 'Подарок на Новый год от Shizu'],
        ['💿', 'shizu.zip', 'Релизная сборка 1.0'],
        ['❄', '2027', 'С наступающим, странник']
      ].forEach(([sym, lbl, tip]) => {
        const g = el('div', 'ow-gift');
        g.title = tip;
        g.append(el('span', 'ow-gift__icon', sym), el('span', null, lbl));
        giftsGrid.append(g);
      });
      giftsBody.append(giftsGrid);
      giftsPanel.append(giftsHead, giftsBody);
      leftCol.append(giftsPanel);

      const membersCol = el('div', 'ow-members-col');
      const friendsPanel = el('div', 'ow-panel');
      const friendsHead = el('div', 'ow-panel-heading');
      friendsHead.append(document.createTextNode('Участники'), el('span', 'ow-panel-heading__meta', String(members.length)));
      const friendsBody = el('div', 'ow-panel-body');
      const friendsGrid = el('div', 'ow-friends-grid');

      members.forEach(m => {
        const mKey = m.discordId || m.name;
        const mName = getMemberDisplayName(m);
        const mAva = getMemberAvatar(m);
        const btn = el('button', mKey === key ? 'ow-friend is-current' : 'ow-friend');
        btn.type = 'button';
        btn.title = mName;

        const avaBox = el('div', 'ow-friend__ava');
        if (mAva) {
          const img = document.createElement('img');
          img.src = mAva;
          img.alt = '';
          img.loading = 'lazy';
          img.onerror = () => {
            avaBox.innerHTML = '';
            avaBox.textContent = initials(mName);
          };
          avaBox.append(img);
        } else {
          avaBox.textContent = initials(mName);
        }

        btn.append(avaBox, el('span', 'ow-friend__name', mName));
        btn.addEventListener('click', () => {
          openProfile(mKey);
          if (window.innerWidth <= 760) window.scrollTo({ top: 0, behavior: 'smooth' });
        });
        friendsGrid.append(btn);
      });

      friendsBody.append(friendsGrid);
      friendsPanel.append(friendsHead, friendsBody);
      membersCol.append(friendsPanel);

      const groupsPanel = el('div', 'ow-panel');
      const groupsHead = el('div', 'ow-panel-heading');
      groupsHead.append(document.createTextNode('Сообщества'), el('span', 'ow-panel-heading__meta', '3'));
      const groupsBody = el('div', 'ow-panel-body');
      const groupsList = el('div', 'ow-groups-list');
      [
        ['MA', 'MavAlliance', 'Друзья и общие вечера', 'https://cdn.discordapp.com/icons/833747114126999637/e19e7994590a1295d1138fd92a717ed9.webp?size=1024', true],
        ['DB', 'Движники DBD', 'Ночные катки и шутки', 'https://cdn.discordapp.com/icons/1347944337790603318/415afdd4f0fd0443245a05394e18e573.webp?size=1024', true],
        ['SH', 'Shizu — Новелла', 'Официальный релиз v1.0', 'assets/brand/shizu-icon.svg', false]
      ].forEach(([abbr, gName, gSub, iconSrc, isCover]) => {
        const row = el('div', 'ow-group-row');
        const ava = el('div', 'ow-group-ava');
        if (iconSrc) {
          const img = el('img', isCover ? 'ow-group-ava__cover' : 'ow-group-ava__icon');
          img.src = iconSrc;
          img.alt = gName;
          img.loading = 'lazy';
          img.onerror = () => {
            ava.innerHTML = '';
            ava.textContent = abbr;
          };
          ava.append(img);
        } else {
          ava.textContent = abbr;
        }
        const meta = el('div');
        meta.append(el('div', 'ow-group-name', gName), el('div', 'ow-group-sub', gSub));
        row.append(ava, meta);
        groupsList.append(row);
      });
      groupsBody.append(groupsList);
      groupsPanel.append(groupsHead, groupsBody);
      membersCol.append(groupsPanel);

      const relPanel = el('div', 'ow-panel');
      const relHead = el('div', 'ow-panel-heading');
      relHead.append(document.createTextNode('Архив релиза'), el('span', 'ow-panel-heading__meta', 'OK'));
      const relBody = el('div', 'ow-panel-body');
      const relTable = el('table', 'ow-info-table');
      [
        ['Файл:', 'shizu.zip'],
        ['Размер:', '140 МБ'],
        ['Система:', 'Windows x64'],
        ['Движок:', 'Ren\'Py 8.5.3']
      ].forEach(([k, v]) => {
        const tr = document.createElement('tr');
        tr.append(el('td', null, k), el('td', null, v));
        relTable.append(tr);
      });
      relBody.append(relTable);
      relPanel.append(relHead, relBody);
      membersCol.append(relPanel);

      const rightCol = el('div');

      const infoPanel = el('section', 'ow-panel');
      const infoHead = el('div', 'ow-panel-heading');
      infoHead.append(document.createTextNode('Анкета'), el('span', 'ow-panel-heading__meta', retroId));
      const infoBody = el('div', 'ow-panel-body');

      const pHead = el('div', 'ow-profile-header');
      const titleEl = el('h1', 'ow-profile-title', displayName);
      if (username) titleEl.append(el('span', 'ow-profile-handle', username));
      pHead.append(titleEl, el('span', 'ow-profile-id', member.server || 'shizu'));
      infoBody.append(pHead);

      const statusText = isOwner ? PROFILE_CONFIG.ownerStatus : (member.role || 'Участник Shizu');
      infoBody.append(el('div', 'ow-status-bar', statusText));

      const rows = isOwner
        ? [
            ['Проект:', 'Shizu (визуальная новелла)'],
            ['Сообщества:', 'MavAlliance · Движники DBD'],
            ['О себе:', member.desc || ''],
            ['Сборка:', 'shizu.zip (Windows, 140 МБ)']
          ]
        : [
            ['Сообщество:', member.server || '—'],
            ['Роль:', member.role || 'Участник'],
            ['Теги:', Array.isArray(member.tags) && member.tags.length ? member.tags.join(' · ') : '—'],
            ['О себе:', member.desc || '—']
          ];

      const table = el('table', 'ow-info-table');
      rows.filter(r => r[1]).forEach(([k, v]) => {
        const tr = document.createElement('tr');
        tr.append(el('td', null, k), el('td', null, v));
        table.append(tr);
      });
      infoBody.append(table);

      const extraWrap = el('div', 'ow-extra-info');
      extraWrap.hidden = true;
      const extraNote = el(
        'div',
        'ow-extra-note',
        [
          'Сейчас ты попал на праздничную ретро-версию сайта. Как ты мог заметить, ровно в 12 часов 5 минут он вдруг преобразился и заиграл красивой анимацией. Так и задумано: это мой маленький подарок тебе.',
          '',
          'Не знаю, что меня вдохновило. Просто решил, что будет здорово оформить всё в старом добром ретро-стиле, ведь он всегда был крутым и всегда будет крутым, сколько бы миллионов новых дизайнов ни вышло.',
          '',
          'Так что располагайся и лови настроение. Пусть в новом году у тебя будет больше приятных сюрпризов, тёплых моментов и поводов улыбаться. С праздником! 🎄'
        ].join('\n')
      );
      extraWrap.append(extraNote);

      const moreBtn = el('button', 'ow-more-btn', 'Показать подробную информацию');
      moreBtn.type = 'button';
      moreBtn.addEventListener('click', () => {
        extraWrap.hidden = !extraWrap.hidden;
        moreBtn.textContent = extraWrap.hidden ? 'Показать подробную информацию' : 'Скрыть подробную информацию';
      });
      infoBody.append(moreBtn, extraWrap);

      const counters = el('div', 'ow-counters');
      [
        [String(members.length), 'участников'],
        [String(commits.length || PROFILE_CONFIG.fallbackCommits.length), 'коммитов'],
        ['3', 'аудио'],
        ['3', 'подарка']
      ].forEach(([num, lbl]) => {
        const cell = el('div', 'ow-counter-cell');
        cell.append(el('span', 'ow-counter-cell__num', num), el('span', 'ow-counter-cell__lbl', lbl));
        counters.append(cell);
      });

      infoPanel.append(infoHead, infoBody, counters);
      rightCol.append(infoPanel);

      const wallPanel = el('section', 'ow-panel');
      const wallHead = el('div', 'ow-panel-heading');
      const wallTitle = el('span', null, 'Стена');
      const wallRight = el('div', 'ow-feed-tabs');
      const wallCount = el('span', 'ow-panel-heading__meta', '0');

      let activeFilter = 'all';
      const wallList = el('div');

      function updateWallCount() {
        const visible = [...wallList.children].filter(n => !n.hidden).length;
        wallCount.textContent = `${visible} записей`;
      }

      if (isOwner) {
        const tabBtns = [];
        [['all', 'Все'], ['commit', 'Коммиты']].forEach(([fKey, label], i) => {
          const b = el('button', i === 0 ? 'ow-feed-tab is-active' : 'ow-feed-tab', label);
          b.type = 'button';
          b.addEventListener('click', () => {
            activeFilter = fKey;
            tabBtns.forEach(t => t.classList.remove('is-active'));
            b.classList.add('is-active');
            [...wallList.children].forEach(node => {
              node.hidden = !(fKey === 'all' || node.dataset.kind === fKey);
            });
            updateWallCount();
          });
          tabBtns.push(b);
          wallRight.append(b);
        });
      }
      wallRight.append(wallCount);
      wallHead.append(wallTitle, wallRight);

      const form = el('form', 'ow-wall-form');
      const textarea = el('textarea', 'ow-textarea');
      textarea.placeholder = `Написать на стене у ${displayName}...`;
      textarea.maxLength = 400;
      const formRow = el('div', 'ow-wall-form__row');
      const hint = el('span', 'ow-wall-hint', isOwner ? 'Коммиты подтягиваются из GitHub' : 'Запись сохранится в текущей сессии');
      const submitBtn = el('button', 'ow-btn ow-btn--primary', 'Отправить');
      submitBtn.type = 'submit';
      formRow.append(hint, submitBtn);
      form.append(textarea, formRow);

      const ownerMember = members.find(isOwnerMember) || defaultOwner;
      const ownerAva = getMemberAvatar(ownerMember);

      const pinnedEl = buildPostElement(
        isOwner
          ? { ...PROFILE_CONFIG.pinnedPost, avatarUrl: ownerAva, pinned: true, online: true, kind: 'post' }
          : {
              author: PROFILE_CONFIG.ownerName,
              avatarUrl: ownerAva,
              tag: 'заметка',
              date: '1 янв 2027 в 00:05',
              text: member.desc || 'Участник визуальной новеллы Shizu.',
              likes: 1,
              pinned: true,
              online: true,
              kind: 'post'
            }
      );
      wallList.append(pinnedEl);

      (localPostsByProfile.get(key) || []).forEach(item => {
        wallList.append(buildPostElement(item));
      });

      if (isOwner) {
        commits.forEach(c => {
          const node = buildPostElement({
            author: c.author,
            tag: `commit ${c.sha}`,
            date: c.date,
            commitMsg: c.message,
            commitUrl: c.url,
            likes: 0,
            kind: 'commit',
            isBot: true
          });
          if (activeFilter !== 'all' && activeFilter !== 'commit') node.hidden = true;
          wallList.append(node);
        });
      }

      form.addEventListener('submit', e => {
        e.preventDefault();
        const val = textarea.value.trim();
        if (!val) return;
        const entry = {
          author: 'Странник',
          tag: 'локально',
          date: formatRuDate(new Date().toISOString()),
          text: val,
          likes: 0,
          kind: 'post',
          isBot: true
        };
        const arr = localPostsByProfile.get(key) || [];
        arr.unshift(entry);
        localPostsByProfile.set(key, arr);

        const node = buildPostElement(entry);
        if (activeFilter !== 'all') node.hidden = true;
        pinnedEl.after(node);
        textarea.value = '';
        hint.textContent = 'Запись добавлена на стену (только в этой вкладке)';
        updateWallCount();
      });

      wallPanel.append(wallHead, form, wallList);
      rightCol.append(wallPanel);

      grid.append(leftCol, rightCol, membersCol);
      mainArea.append(grid);
      updateWallCount();
    }

    function openProfile(key) {
      currentView = 'profile';
      currentKey = key;
      syncNavState();
      renderProfile();
    }

    function openDirectory() {
      currentView = 'members';
      syncNavState();
      renderDirectory();
    }

    syncNavState();
    renderProfile();

    fetchMembers().then(loaded => {
      if (!loaded.length) return;

      const ownerIdx = loaded.findIndex(isOwnerMember);
      if (ownerIdx > 0) {
        const [ownerItem] = loaded.splice(ownerIdx, 1);
        loaded.unshift(ownerItem);
      }
      members = loaded;
      const owner = members.find(isOwnerMember);
      if (owner && currentKey === PROFILE_CONFIG.ownerDiscordId) {
        currentKey = owner.discordId || owner.name;
      }
      syncNavState();
      if (currentView === 'members') renderDirectory();
      else renderProfile();
    });

    fetchCommits().then(loaded => {
      commits = loaded;
      if (currentView === 'profile' && isOwnerMember(members.find(m => (m.discordId || m.name) === currentKey) || defaultOwner)) {
        renderProfile();
      }
    });
  }

  function svgUse(id) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const use = document.createElementNS(ns, 'use');
    use.setAttribute('href', `#${id}`);
    svg.append(use);
    return svg;
  }

  function buildExpressiveShapeSvg(kind = 'cookie', cls = 'm3e-cookie-svg') {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 200 200');
    svg.setAttribute('class', cls);
    svg.setAttribute('aria-hidden', 'true');

    const path = document.createElementNS(ns, 'path');
    path.setAttribute('fill', 'currentColor');

    if (kind === 'circle') {
      path.setAttribute('d', 'M100 10 A90 90 0 1 1 99.9 10 Z');
    } else if (kind === 'clover') {

      const pts = 4;
      let d = '';
      for (let i = 0; i < pts; i++) {
        const a1 = (Math.PI * 2 * i) / pts - Math.PI / 4;
        const aMid = a1 + Math.PI / pts;
        const a2 = a1 + (Math.PI * 2) / pts;
        const rIn = 62;
        const rCtrl = 126;
        const x1 = 100 + Math.cos(a1) * rIn;
        const y1 = 100 + Math.sin(a1) * rIn;
        const cx = 100 + Math.cos(aMid) * rCtrl;
        const cy = 100 + Math.sin(aMid) * rCtrl;
        const x2 = 100 + Math.cos(a2) * rIn;
        const y2 = 100 + Math.sin(a2) * rIn;
        if (i === 0) d += `M ${x1.toFixed(1)} ${y1.toFixed(1)} `;
        d += `Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)} `;
      }
      path.setAttribute('d', d + 'Z');
    } else if (kind === 'burst') {

      const pts = 14;
      let d = '';
      for (let i = 0; i < pts; i++) {
        const a1 = (Math.PI * 2 * i) / pts;
        const aMid = (Math.PI * 2 * (i + 0.5)) / pts;
        const a2 = (Math.PI * 2 * (i + 1)) / pts;
        const rIn = 76;
        const rCtrl = 106;
        const x1 = 100 + Math.cos(a1) * rIn;
        const y1 = 100 + Math.sin(a1) * rIn;
        const cx = 100 + Math.cos(aMid) * rCtrl;
        const cy = 100 + Math.sin(aMid) * rCtrl;
        const x2 = 100 + Math.cos(a2) * rIn;
        const y2 = 100 + Math.sin(a2) * rIn;
        if (i === 0) d += `M ${x1.toFixed(1)} ${y1.toFixed(1)} `;
        d += `Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)} `;
      }
      path.setAttribute('d', d + 'Z');
    } else {

      const pts = 10;
      let d = '';
      for (let i = 0; i < pts; i++) {
        const a1 = (Math.PI * 2 * i) / pts;
        const aMid = (Math.PI * 2 * (i + 0.5)) / pts;
        const a2 = (Math.PI * 2 * (i + 1)) / pts;
        const rIn = 82;
        const rCtrl = 104;
        const x1 = 100 + Math.cos(a1) * rIn;
        const y1 = 100 + Math.sin(a1) * rIn;
        const cx = 100 + Math.cos(aMid) * rCtrl;
        const cy = 100 + Math.sin(aMid) * rCtrl;
        const x2 = 100 + Math.cos(a2) * rIn;
        const y2 = 100 + Math.sin(a2) * rIn;
        if (i === 0) d += `M ${x1.toFixed(1)} ${y1.toFixed(1)} `;
        d += `Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)} `;
      }
      path.setAttribute('d', d + 'Z');
    }

    svg.append(path);
    return svg;
  }

  function buildPlayIconSvg(isPlaying) {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', '20');
    svg.setAttribute('height', '20');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('fill', 'currentColor');
    path.setAttribute('d', isPlaying ? 'M7 5h3.5v14H7V5Zm6.5 0H17v14h-3.5V5Z' : 'M8 5.5v13l10-6.5-10-6.5Z');
    svg.append(path);
    return svg;
  }

  function formatSec(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${m}:${String(r).padStart(2, '0')}`;
  }

  function createWavyScrubberCard() {
    const card = el('div', 'm3e-scrubber-card');
    const totalSec = 136;
    let currentSec = 54;
    let playing = true;
    let dragging = false;

    const playBtn = el('button', 'm3e-play-fab');
    playBtn.type = 'button';
    playBtn.setAttribute('aria-label', 'Пауза / Воспроизведение');
    playBtn.append(buildPlayIconSvg(true));

    const body = el('div', 'm3e-scrubber-body');
    const head = el('div', 'm3e-scrubber-head');
    head.append(
      el('span', null, 'Shizu — Main Menu Theme'),
      el('span', 'm3e-scrubber-sub', 'M3 Expressive Wave')
    );

    const canvas = document.createElement('canvas');
    canvas.className = 'm3e-wavy-canvas';

    const times = el('div', 'm3e-scrubber-times');
    const curTimeEl = el('span', null, formatSec(currentSec));
    const totTimeEl = el('span', null, formatSec(totalSec));
    times.append(curTimeEl, totTimeEl);

    body.append(head, canvas, times);
    card.append(playBtn, body);

    playBtn.addEventListener('click', () => {
      playing = !playing;
      playBtn.classList.toggle('is-paused', !playing);
      playBtn.innerHTML = '';
      playBtn.append(buildPlayIconSvg(playing));
    });

    function scrubFromClientX(clientX) {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width) return;
      const ratio = Math.max(0.02, Math.min(0.98, (clientX - rect.left) / rect.width));
      currentSec = ratio * totalSec;
      curTimeEl.textContent = formatSec(currentSec);
    }

    canvas.addEventListener('pointerdown', e => {
      dragging = true;
      canvas.setPointerCapture(e.pointerId);
      scrubFromClientX(e.clientX);
    });
    canvas.addEventListener('pointermove', e => {
      if (dragging) scrubFromClientX(e.clientX);
    });
    canvas.addEventListener('pointerup', () => { dragging = false; });
    canvas.addEventListener('pointercancel', () => { dragging = false; });

    const ctx = canvas.getContext('2d');
    let lastTs = performance.now();
    let phase = 0;
    let currentAmp = 3.4;

    function drawWave(now) {
      if (!document.body.contains(canvas)) return;
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      if (playing && !dragging) {
        currentSec += dt;
        if (currentSec >= totalSec) currentSec = 0;
        curTimeEl.textContent = formatSec(currentSec);
        phase += dt * 4.2;
      }

      const targetAmp = playing ? 3.4 : 0;
      currentAmp += (targetAmp - currentAmp) * Math.min(1, dt * 12);
      if (currentAmp < 0.03) currentAmp = 0;

      if (ctx) {
        const rect = canvas.getBoundingClientRect();
        const w = rect.width || 260;
        const h = rect.height || 26;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
          canvas.width = Math.floor(w * dpr);
          canvas.height = Math.floor(h * dpr);
        }
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.clearRect(0, 0, w, h);

        const styles = getComputedStyle(document.documentElement);
        const primary = styles.getPropertyValue('--m3-primary').trim() || '#D0BCFF';
        const trackCol = styles.getPropertyValue('--m3-outline-variant').trim() || '#49454F';

        const padX = 6;
        const usableW = Math.max(20, w - padX * 2);
        const progress = currentSec / totalSec;
        const thumbX = padX + usableW * progress;
        const cy = h / 2;
        const gap = 7;

        const waveEnd = Math.max(padX, thumbX - gap);
        if (waveEnd > padX + 2) {
          ctx.beginPath();
          if (currentAmp === 0) {
            ctx.moveTo(padX, cy);
            ctx.lineTo(waveEnd, cy);
          } else {
            for (let x = padX; x <= waveEnd; x += 2) {
              const y = cy + Math.sin(x * 0.145 - phase) * currentAmp;
              if (x === padX) ctx.moveTo(x, y);
              else ctx.lineTo(x, y);
            }
          }
          ctx.strokeStyle = primary;
          ctx.lineWidth = 3.6;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.stroke();
        }

        ctx.fillStyle = primary;
        ctx.beginPath();
        ctx.roundRect(thumbX - 2, cy - 9, 4, 18, 2);
        ctx.fill();

        const trackStart = Math.min(w - padX, thumbX + gap);
        if (w - padX - trackStart > 2) {
          ctx.beginPath();
          ctx.moveTo(trackStart, cy);
          ctx.lineTo(w - padX, cy);
          ctx.strokeStyle = trackCol;
          ctx.lineWidth = 3.6;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
      }

      requestAnimationFrame(drawWave);
    }

    requestAnimationFrame(drawWave);
    return card;
  }

  function buildChevronSvg() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('width', '18');
    svg.setAttribute('height', '18');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    const p = document.createElementNS(ns, 'path');
    p.setAttribute('d', 'M6 9l6 6 6-6');
    p.setAttribute('fill', 'none');
    p.setAttribute('stroke', 'currentColor');
    p.setAttribute('stroke-width', '2.2');
    p.setAttribute('stroke-linecap', 'round');
    p.setAttribute('stroke-linejoin', 'round');
    svg.append(p);
    return svg;
  }

  function enterM3ExpressiveSite(animate) {
    const oldRoot = document.getElementById('oldweb-root');
    if (oldRoot) oldRoot.remove();
    const prevM3e = document.getElementById('m3e-root');
    if (prevM3e) prevM3e.remove();

    const prevBg = document.getElementById('m3e-bg');
    if (prevBg) prevBg.remove();

    const docEl = document.documentElement;
    docEl.classList.remove('ny-breaking', 'ny-breaking--phase2', 'ny-oldweb', 'ny-m3e-animate');
    delete docEl.dataset.owTheme;
    docEl.classList.add('ny-m3e');
    document.title = 'Shizu — с Новым годом!';
    window.scrollTo(0, 0);

    const bg = el('div', 'm3e-bg');
    bg.id = 'm3e-bg';
    bg.setAttribute('aria-hidden', 'true');
    const bgShapes = el('div', 'm3e-bg__shapes');
    bgShapes.append(
      buildExpressiveShapeSvg('cookie', 'm3e-bg__shape m3e-bg__shape--1'),
      buildExpressiveShapeSvg('clover', 'm3e-bg__shape m3e-bg__shape--2'),
      buildExpressiveShapeSvg('burst', 'm3e-bg__shape m3e-bg__shape--3'),
      buildExpressiveShapeSvg('cookie', 'm3e-bg__shape m3e-bg__shape--4'),
      buildExpressiveShapeSvg('clover', 'm3e-bg__shape m3e-bg__shape--5'),
      el('div', 'm3e-bg__shape m3e-bg__shape--6')
    );
    bg.append(bgShapes);
    document.body.append(bg);

    let step = 40;
    function anim(node, kind = 'm3e-anim', increment = 75) {
      if (!node) return node;
      node.classList.add(kind);
      node.style.setProperty('--m3e-d', `${step}ms`);
      step += increment;
      return node;
    }

    function populateSpringChars(elTarget, text, startMs, perCharMs = 55) {
      elTarget.textContent = '';
      [...text].forEach((ch, idx) => {
        const mask = el('span', 'm3e-char-mask');
        const span = el('span', 'm3e-char', ch === ' ' ? '\u00A0' : ch);
        span.style.setProperty('--m3e-d', `${startMs + idx * perCharMs}ms`);
        mask.append(span);
        elTarget.append(mask);
      });
    }

    function populateSpringWords(elTarget, text, startMs, perWordMs = 34) {
      elTarget.textContent = '';
      const lines = text.split('\n');
      let wordIdx = 0;
      lines.forEach((line, lIdx) => {
        const words = line.split(' ').filter(Boolean);
        words.forEach((w, wIdx) => {
          const mask = el('span', 'm3e-word-mask');
          const span = el('span', 'm3e-word', w);
          span.style.setProperty('--m3e-d', `${startMs + wordIdx * perWordMs}ms`);
          mask.append(span);
          elTarget.append(mask);
          if (wIdx < words.length - 1) elTarget.append(document.createTextNode(' '));
          wordIdx++;
        });
        if (lIdx < lines.length - 1) elTarget.append(document.createElement('br'));
      });
    }

    const root = el('div', 'm3e-root');
    root.id = 'm3e-root';
    const shell = el('div', 'm3e-shell');

    const snackbar = el('div', 'm3e-snackbar');
    snackbar.setAttribute('role', 'status');
    let snackTimer = null;
    function showSnack(msg) {
      snackbar.textContent = msg;
      snackbar.classList.add('is-visible');
      clearTimeout(snackTimer);
      snackTimer = setTimeout(() => snackbar.classList.remove('is-visible'), 2200);
    }

    const appbar = anim(el('header', 'm3e-appbar'), 'm3e-anim--bar', 90);
    const brand = el('a', 'm3e-brand');
    brand.href = '#m3e-top';
    const brandImg = el('img');
    brandImg.src = 'assets/brand/shizu-icon.svg';
    brandImg.alt = '';
    brand.append(brandImg, document.createTextNode('Shizu'));

    const nav = el('nav', 'm3e-nav');
    nav.setAttribute('aria-label', 'Навигация');
    const navLinks = [];
    [
      ['#m3e-top', 'Обзор'],
      ['#m3e-dev', 'Автор'],
      ['#m3e-team', 'Участники'],
      ['#m3e-download', 'Скачать']
    ].forEach(([href, label], idx) => {
      const a = el('a', idx === 0 ? 'm3e-nav__link is-active' : 'm3e-nav__link', label);
      a.href = href;
      a.addEventListener('click', () => {
        navLinks.forEach(n => n.classList.remove('is-active'));
        a.classList.add('is-active');
      });
      navLinks.push(a);
      nav.append(a);
    });

    const rightBar = el('div', 'm3e-appbar__right');
    const seedsWrap = el('div', 'm3e-seeds');
    seedsWrap.setAttribute('aria-label', 'Dynamic Color палитра');
    const seedButtons = [];
    [
      ['lavender', '#D0BCFF', 'Lavender'],
      ['sakura', '#FFB0CC', 'Sakura'],
      ['mint', '#7DE0B5', 'Mint'],
      ['amber', '#F3C67A', 'Amber']
    ].forEach(([key, color, label], idx) => {
      const s = el('button', idx === 0 ? 'm3e-seed is-active' : 'm3e-seed');
      s.type = 'button';
      s.style.background = color;
      s.title = `Палитра: ${label}`;
      s.setAttribute('aria-label', `Палитра ${label}`);
      s.addEventListener('click', () => {
        seedButtons.forEach(b => b.classList.remove('is-active'));
        s.classList.add('is-active');
        if (key === 'lavender') delete docEl.dataset.m3Scheme;
        else docEl.dataset.m3Scheme = key;
        showSnack(`Dynamic Color: ${label}`);
      });
      seedButtons.push(s);
      seedsWrap.append(s);
    });

    const topDl = el('a', 'm3e-btn m3e-btn--filled');
    topDl.href = PROFILE_CONFIG.downloadUrl;
    topDl.rel = 'noopener';
    topDl.append(svgUse('i-download'), document.createTextNode('Скачать'));

    rightBar.append(seedsWrap, topDl);
    appbar.append(brand, nav, rightBar);
    shell.append(appbar);

    const heroGrid = el('section', 'm3e-hero-grid');
    heroGrid.id = 'm3e-top';

    const heroMain = anim(el('div', 'm3e-card m3e-hero-main'), 'm3e-anim', 80);
    const eyebrow = anim(el('div', 'm3e-eyebrow-pill'), 'm3e-anim', 65);
    eyebrow.append(el('span', 'm3e-eyebrow-dot'), document.createTextNode('Shizu · Material 3 Expressive'));

    const title = el('h1', 'm3e-display');
    populateSpringChars(title, 'Shizu', step, 60);
    step += 220;

    const subtitle = el('p', 'm3e-hero-sub');
    populateSpringWords(
      subtitle,
      'Визуальная новелла про друзей из MavAlliance и Движников DBD, чья обычная встреча в общем чате оборачивается загадкой.',
      step,
      36
    );
    step += 260;

    const btnGroup = anim(el('div', 'm3e-btn-group'), 'm3e-anim', 85);

    const splitWrap = el('div', 'm3e-split-wrap');
    const mainDl = el('a', 'm3e-btn m3e-btn--filled m3e-btn--lg m3e-split-main');
    mainDl.href = PROFILE_CONFIG.downloadUrl;
    mainDl.rel = 'noopener';
    mainDl.append(svgUse('i-download'), document.createTextNode('Скачать игру'));

    const splitToggle = el('button', 'm3e-btn m3e-btn--filled m3e-btn--lg m3e-split-toggle');
    splitToggle.type = 'button';
    splitToggle.setAttribute('aria-label', 'Варианты загрузки');
    splitToggle.append(buildChevronSvg());

    const menu = el('div', 'm3e-menu');
    [
      [PROFILE_CONFIG.downloadUrl, 'Скачать shizu.zip', 'Windows · 140 МБ', false],
      [`${PROFILE_CONFIG.repoUrl}/releases`, 'Страница релизов', 'GitHub Releases', true],
      [PROFILE_CONFIG.repoUrl, 'Исходный код', 'GitHub', true]
    ].forEach(([href, label, sub, ext]) => {
      const item = el('a', 'm3e-menu__item');
      item.href = href;
      item.rel = 'noopener';
      if (ext) item.target = '_blank';
      item.append(el('span', null, label), el('span', 'm3e-menu__sub', sub));
      menu.append(item);
    });

    splitToggle.addEventListener('click', e => {
      e.stopPropagation();
      splitWrap.classList.toggle('is-open');
    });
    document.addEventListener('click', e => {
      if (!splitWrap.contains(e.target)) splitWrap.classList.remove('is-open');
    });

    splitWrap.append(mainDl, splitToggle, menu);

    const mainGh = el('a', 'm3e-btn m3e-btn--tonal m3e-btn--lg');
    mainGh.href = PROFILE_CONFIG.repoUrl;
    mainGh.target = '_blank';
    mainGh.rel = 'noopener';
    mainGh.append(svgUse('i-github'), document.createTextNode('GitHub'));
    btnGroup.append(splitWrap, mainGh);

    heroMain.append(eyebrow, title, subtitle, btnGroup);

    const heroSide = el('div', 'm3e-hero-side');
    const flowerStage = anim(el('div', 'm3e-flower-stage'), 'm3e-anim', 70);
    flowerStage.setAttribute('role', 'button');
    flowerStage.tabIndex = 0;
    flowerStage.setAttribute('aria-label', 'Анимация цветка сакуры');
    const flowerShape = anim(el('div', 'm3e-flower-shape'), 'm3e-anim--shape', 80);
    const flowerLottie = el('div', 'm3e-flower-lottie');
    let activeShapeEl = buildExpressiveShapeSvg('cookie', 'm3e-cookie-svg');
    flowerShape.append(activeShapeEl, flowerLottie);

    const shapePills = el('div', 'm3e-shape-pills');
    const shapeBtns = [];
    [['cookie', 'Cookie'], ['clover', 'Clover'], ['burst', 'Burst'], ['circle', 'Circle']].forEach(([sKey, sLabel], idx) => {
      const sb = el('button', idx === 0 ? 'm3e-shape-pill is-active' : 'm3e-shape-pill', sLabel);
      sb.type = 'button';
      sb.addEventListener('click', e => {
        e.stopPropagation();
        shapeBtns.forEach(b => b.classList.remove('is-active'));
        sb.classList.add('is-active');
        const nextSvg = buildExpressiveShapeSvg(sKey, 'm3e-cookie-svg');
        activeShapeEl.replaceWith(nextSvg);
        activeShapeEl = nextSvg;
      });
      shapeBtns.push(sb);
      shapePills.append(sb);
    });

    flowerStage.append(flowerShape, shapePills);

    const scrubberCard = anim(createWavyScrubberCard(), 'm3e-anim', 65);

    const statusGroup = el('div', 'm3e-status-group');
    const tileDate = anim(el('div', 'm3e-stat-tile m3e-stat-tile--wide'), 'm3e-anim', 60);
    const dateVal = el('div', 'm3e-stat-tile__v', '—');
    tileDate.append(el('div', 'm3e-stat-tile__k', 'Сегодня'), dateVal);

    const tileTime = anim(el('div', 'm3e-stat-tile'), 'm3e-anim', 60);
    const timeVal = el('div', 'm3e-stat-tile__v', '—');
    tileTime.append(el('div', 'm3e-stat-tile__k', 'Местное время'), timeVal);

    const tileNy = anim(el('div', 'm3e-stat-tile'), 'm3e-anim', 60);
    const nyVal = el('div', 'm3e-stat-tile__v', 'С Новым годом!');
    tileNy.append(el('div', 'm3e-stat-tile__k', 'Праздник'), nyVal);

    statusGroup.append(tileDate, tileTime, tileNy);
    heroSide.append(flowerStage, scrubberCard, statusGroup);
    heroGrid.append(heroMain, heroSide);
    shell.append(heroGrid);

    const bentoRow = el('section', 'm3e-bento-row');
    bentoRow.id = 'm3e-dev';

    const devCard = anim(el('div', 'm3e-card m3e-card--high m3e-dev-card'), 'm3e-anim', 85);
    const devHead = el('div', 'm3e-dev-head');
    const devAva = el('a', 'm3e-dev-ava');
    devAva.href = 'https://github.com/Soldaze';
    devAva.target = '_blank';
    devAva.rel = 'noopener';
    const devImg = el('img');
    devImg.src = PROFILE_CONFIG.ownerAvatar;
    devImg.alt = 'Sol daze`';
    devAva.append(devImg);

    const devMeta = el('div');
    devMeta.append(
      el('h2', 'm3e-dev-name', 'Sol daze`'),
      el('span', 'm3e-role-chip', 'Разработчик и автор проекта')
    );
    devHead.append(devAva, devMeta);

    const devDesc = el('p', 'm3e-dev-text');
    populateSpringWords(
      devDesc,
      'В прошлый Новый год я решил заняться проектом Shizu. Название менялось не раз, и в итоге проект получил название Shizu. Для меня это был огромный труд: от одной задумки до реализации. Ближе к Новому году внутри многое поменялось. Было очень трудно самому писать сценарий и не терять идею. Не уверен, что у меня всё получилось, но надеюсь, вам понравится. Я правда очень старался. Всех с наступающим или уже наступившим Новым годом.',
      step,
      18
    );

    const quoteBox = anim(el('blockquote', 'm3e-quote'), 'm3e-anim', 60);
    const quoteEm = el('em');
    populateSpringWords(
      quoteEm,
      'Сегодня ночью я курю, похуй, что будет завтра\nСегодня ночью я курю, мне жаль, что ты узнаешь',
      step + 80,
      48
    );
    quoteBox.append(el('span', 'm3e-quote__tag', 'Цитата'), quoteEm);

    devCard.append(devHead, devDesc, quoteBox);

    const factsCard = anim(el('div', 'm3e-card m3e-facts-card'), 'm3e-anim', 85);
    factsCard.append(el('h2', 'm3e-section-title', 'О релизе'));
    const factList = el('div', 'm3e-fact-list');
    [
      ['Сообщества', 'MavAlliance · Движники DBD'],
      ['Движок', 'Ren\'Py 8.5.3'],
      ['Платформа', 'Windows (портативная)'],
      ['Архив', 'shizu.zip']
    ].forEach(([k, v]) => {
      const row = el('div', 'm3e-fact-item');
      row.append(el('span', 'm3e-fact-item__k', k), el('span', 'm3e-fact-item__v', v));
      factList.append(row);
    });
    factsCard.append(factList);

    const designNote = anim(el('div', 'm3e-design-note'), 'm3e-anim', 70);
    const designNoteText = el('p', 'm3e-design-note__text');
    populateSpringWords(
      designNoteText,
      'А в этой версии сайта я уже больше вдохновлялся дизайном Material 3 Expressive от Google, который мне, в принципе, очень нравится, как и ретро-дизайн, потому что он очень красивый, удобный и всё такое.',
      step + 60,
      26
    );
    designNote.append(el('span', 'm3e-quote__tag', 'О дизайне · Material 3 Expressive'), designNoteText);
    factsCard.append(designNote);

    bentoRow.append(devCard, factsCard);
    shell.append(bentoRow);

    const teamSec = el('section', 'm3e-team-section');
    teamSec.id = 'm3e-team';
    const teamHead = anim(el('div', 'm3e-team-head'), 'm3e-anim', 70);
    teamHead.append(el('h2', 'm3e-section-title', 'Участники игры'));

    const chipsWrap = el('div', 'm3e-chips');
    const teamGrid = el('div', 'm3e-team-grid');

    let activeGroup = 'all';
    const chipBtns = [];
    [['all', 'Все'], ['MavAlliance', 'MavAlliance'], ['Движники DBD', 'Движники DBD']].forEach(([val, label], i) => {
      const c = el('button', i === 0 ? 'm3e-chip is-active' : 'm3e-chip', label);
      c.type = 'button';
      c.addEventListener('click', () => {
        activeGroup = val;
        chipBtns.forEach(b => b.classList.remove('is-active'));
        c.classList.add('is-active');
        [...teamGrid.children].forEach(card => {
          const srv = card.dataset.server || '';
          card.hidden = !(val === 'all' || srv.includes(val) || (val === 'MavAlliance' && srv === 'Evil'));
        });
      });
      chipBtns.push(c);
      chipsWrap.append(c);
    });

    teamHead.append(chipsWrap);
    teamSec.append(teamHead, teamGrid);
    shell.append(teamSec);

    const cta = anim(el('section', 'm3e-cta'), 'm3e-anim', 80);
    cta.id = 'm3e-download';
    const ctaText = el('div');
    ctaText.append(
      el('h2', 'm3e-cta__title', 'Готов окунуться в Shizu?'),
      el('p', 'm3e-cta__desc', 'Распакуй архив и запускай shizu.exe — установка не требуется.')
    );
    const ctaBtns = el('div', 'm3e-btn-group m3e-btn-group--connected');
    const ctaDl = el('a', 'm3e-btn m3e-btn--filled m3e-btn--lg');
    ctaDl.href = PROFILE_CONFIG.downloadUrl;
    ctaDl.rel = 'noopener';
    ctaDl.append(svgUse('i-download'), document.createTextNode('Скачать shizu.zip'));

    const ctaGh = el('a', 'm3e-btn m3e-btn--tonal m3e-btn--lg');
    ctaGh.href = PROFILE_CONFIG.repoUrl;
    ctaGh.target = '_blank';
    ctaGh.rel = 'noopener';
    ctaGh.append(svgUse('i-github'), document.createTextNode('Репозиторий'));
    ctaBtns.append(ctaDl, ctaGh);

    cta.append(ctaText, ctaBtns);
    shell.append(cta);

    root.append(shell);

    const scrim = el('div', 'm3e-dialog-scrim');
    scrim.setAttribute('aria-hidden', 'true');
    const dialog = el('div', 'm3e-dialog');
    dialog.setAttribute('role', 'dialog');
    dialog.setAttribute('aria-modal', 'true');

    const dTop = el('div', 'm3e-dialog__top');
    const dTag = el('span', 'm3e-role-chip', 'Профиль участника');
    const dClose = el('button', 'm3e-dialog__close');
    dClose.type = 'button';
    dClose.setAttribute('aria-label', 'Закрыть');
    dClose.append(svgUse('i-close'));
    dTop.append(dTag, dClose);

    const dHero = el('div', 'm3e-dialog__hero');
    const dAva = el('div', 'm3e-dialog__ava');
    const dMeta = el('div');
    const dName = el('h3', 'm3e-member-card__name');
    const dHandle = el('div', 'm3e-member-card__handle');
    const dSrv = el('span', 'm3e-member-card__server');
    dMeta.append(dName, dHandle, dSrv);
    dHero.append(dAva, dMeta);

    const dBio = el('div', 'm3e-dialog__bio');
    const dTags = el('div', 'm3e-dialog__tags');

    dialog.append(dTop, dHero, dBio, dTags);
    scrim.append(dialog);
    root.append(scrim, snackbar);

    function closeModal() {
      scrim.classList.remove('is-open');
      scrim.setAttribute('aria-hidden', 'true');
    }
    dClose.addEventListener('click', closeModal);
    scrim.addEventListener('click', e => {
      if (e.target === scrim) closeModal();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && scrim.classList.contains('is-open')) closeModal();
    });

    function openMemberModal(m) {
      const mName = getMemberDisplayName(m);
      const mUser = getMemberUsername(m);
      const mAva = getMemberAvatar(m);

      dAva.innerHTML = '';
      if (mAva) {
        const img = el('img');
        img.src = mAva;
        img.alt = '';
        img.onerror = () => { dAva.textContent = initials(mName); };
        dAva.append(img);
      } else {
        dAva.textContent = initials(mName);
      }

      dName.textContent = mName;
      dHandle.textContent = mUser || '';
      dHandle.hidden = !mUser;
      dSrv.textContent = m.server || 'Shizu';
      dBio.textContent = m.desc || 'Участник визуальной новеллы Shizu.';

      dTags.innerHTML = '';
      if (Array.isArray(m.tags)) {
        m.tags.forEach(t => dTags.append(el('span', 'm3e-dialog__tag', t)));
      }

      scrim.classList.add('is-open');
      scrim.setAttribute('aria-hidden', 'false');
    }

    function renderTeamCards(list) {
      teamGrid.innerHTML = '';
      let cardDelay = 80;
      list.forEach(m => {
        const mName = getMemberDisplayName(m);
        const mUser = getMemberUsername(m);
        const mAva = getMemberAvatar(m);

        const card = el('button', 'm3e-member-card m3e-anim');
        card.type = 'button';
        card.style.setProperty('--m3e-d', `${cardDelay}ms`);
        cardDelay += 50;
        card.dataset.server = m.server || '';
        card.hidden = !(activeGroup === 'all' || (m.server || '').includes(activeGroup) || (activeGroup === 'MavAlliance' && m.server === 'Evil'));

        const top = el('div', 'm3e-member-card__top');
        const ava = el('div', 'm3e-member-card__ava');
        if (mAva) {
          const img = el('img');
          img.src = mAva;
          img.alt = '';
          img.loading = 'lazy';
          img.onerror = () => { ava.textContent = initials(mName); };
          ava.append(img);
        } else {
          ava.textContent = initials(mName);
        }
        const arrow = el('span', 'm3e-member-card__arrow');
        arrow.append(svgUse('i-arrow-right'));
        top.append(ava, arrow);

        const nameEl = el('h3', 'm3e-member-card__name', mName);
        const handleEl = el('div', 'm3e-member-card__handle', mUser || (m.role || ''));
        const srvEl = el('span', 'm3e-member-card__server', m.server || 'Shizu');

        card.append(top, nameEl, handleEl, srvEl);
        card.addEventListener('click', () => openMemberModal(m));
        teamGrid.append(card);
      });
    }

    document.body.append(root);

    function updateClock() {
      const now = new Date();
      try {
        dateVal.textContent = new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' }).format(now);
        timeVal.textContent = new Intl.DateTimeFormat('ru-RU', { hour: '2-digit', minute: '2-digit' }).format(now);
      } catch {
        dateVal.textContent = now.toLocaleDateString();
        timeVal.textContent = now.toLocaleTimeString();
      }
    }
    updateClock();
    setInterval(updateClock, 30000);

    if (window.lottie && window.themeSakura) {
      fetch('assets/sakura.json')
        .then(r => r.ok ? r.json() : null)
        .then(data => {
          if (!data) return;
          const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          const lottieInst = window.lottie.loadAnimation({
            container: flowerLottie,
            renderer: 'svg',
            loop: !reduced,
            autoplay: !reduced,
            animationData: window.themeSakura(data),
            rendererSettings: { preserveAspectRatio: 'xMidYMid meet', progressiveLoad: true }
          });
          flowerStage.addEventListener('click', () => {
            lottieInst.setSpeed(1.5);
            setTimeout(() => lottieInst.setSpeed(1.0), 650);
          });
        })
        .catch(() => {});
    }

    fetchMembers().then(loaded => {
      if (loaded.length) renderTeamCards(loaded);
    });

    if (animate) {
      void docEl.offsetWidth;
      docEl.classList.add('ny-m3e-animate');
    }
  }

  function runGojoCanvas(voidEl, onJumpBlack) {
    const canvas = document.createElement('canvas');
    canvas.className = 'ny-void-canvas';
    voidEl.append(canvas);

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setTimeout(onJumpBlack, 800);
      return;
    }

    let width = 0;
    let height = 0;
    let dpr = 1;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener('resize', resize);

    const blueTrail = [];
    const redTrail = [];
    const blueMotes = [];
    const redMotes = [];
    const sparks = [];
    const start = performance.now();

    function spawnBlueMote(bx, by) {
      const angle = Math.random() * Math.PI * 2;
      const dist = 65 + Math.random() * 85;
      blueMotes.push({
        x: bx + Math.cos(angle) * dist,
        y: by + Math.sin(angle) * dist,
        tx: bx,
        ty: by,
        life: 1,
        size: 1 + Math.random() * 2.2
      });
    }

    function spawnRedMote(rx, ry) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.6 + Math.random() * 4.4;
      redMotes.push({
        x: rx + Math.cos(angle) * 8,
        y: ry + Math.sin(angle) * 8,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 1,
        size: 1 + Math.random() * 2.4
      });
    }

    function drawOrb(x, y, radius, innerCol, midCol, outerCol, alpha = 1) {
      if (radius <= 0.5 || alpha <= 0) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = alpha;

      const glowR = radius * 5.2;
      const g = ctx.createRadialGradient(x, y, 0, x, y, glowR);
      g.addColorStop(0, 'rgba(255,255,255,0.98)');
      g.addColorStop(0.10, innerCol);
      g.addColorStop(0.28, midCol);
      g.addColorStop(0.58, outerCol);
      g.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, glowR, 0, Math.PI * 2);
      ctx.fill();

      const coreR = radius * 1.4;
      const cg = ctx.createRadialGradient(x, y, 0, x, y, coreR);
      cg.addColorStop(0, '#ffffff');
      cg.addColorStop(0.42, innerCol);
      cg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.arc(x, y, coreR, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    function drawTrail(trail, outerColor, coreColor) {
      if (trail.length < 2) return;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.lineCap = 'round';
      for (let i = 1; i < trail.length; i++) {
        const p0 = trail[i - 1];
        const p1 = trail[i];
        const k = i / trail.length;

        ctx.strokeStyle = outerColor;
        ctx.globalAlpha = k * 0.55;
        ctx.lineWidth = k * 14;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();

        ctx.strokeStyle = coreColor;
        ctx.globalAlpha = k * 0.85;
        ctx.lineWidth = k * 4.5;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.stroke();
      }
      ctx.restore();
    }

    function drawLightningArc(x1, y1, x2, y2, color, alpha, segments = 8) {
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.strokeStyle = color;
      ctx.globalAlpha = alpha;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      const dx = x2 - x1;
      const dy = y2 - y1;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const amp = Math.min(28, len * 0.16);
      for (let i = 1; i < segments; i++) {
        const p = i / segments;
        const jitter = (Math.random() - 0.5) * 2 * amp;
        ctx.lineTo(x1 + dx * p + nx * jitter, y1 + dy * p + ny * jitter);
      }
      ctx.lineTo(x2, y2);
      ctx.stroke();
      ctx.restore();
    }

    let jumped = false;

    function frame(now) {
      const t = (now - start) / 1000;
      const cx = width / 2;
      const cy = height / 2;
      const baseOrbit = Math.min(width, height) * 0.24;

      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, width, height);

      if (t < 3.70) {
        const blueIn = Math.min(1, t / 0.45);
        const redIn = t < 0.90 ? 0 : Math.min(1, (t - 0.90) / 0.45);

        let bx = cx - baseOrbit;
        let by = cy;
        let rx = cx + baseOrbit;
        let ry = cy;
        let orbitProgress = 0;

        if (t >= 1.80) {
          orbitProgress = Math.min(1, (t - 1.80) / 1.90);
          const easedInward = 1 - Math.pow(orbitProgress, 1.45);
          const dist = baseOrbit * easedInward;
          const angle = Math.pow(orbitProgress, 1.7) * Math.PI * 6.5;

          const shake = orbitProgress > 0.65 ? (orbitProgress - 0.65) * 9 : 0;
          const sx = (Math.random() - 0.5) * shake;
          const sy = (Math.random() - 0.5) * shake;

          bx = cx + sx - Math.cos(angle) * dist;
          by = cy + sy - Math.sin(angle) * dist;
          rx = cx + sx + Math.cos(angle) * dist;
          ry = cy + sy + Math.sin(angle) * dist;

          blueTrail.push({ x: bx, y: by });
          redTrail.push({ x: rx, y: ry });
          if (blueTrail.length > 32) blueTrail.shift();
          if (redTrail.length > 32) redTrail.shift();
        }

        if (Math.random() < 0.9) spawnBlueMote(bx, by);
        for (let i = blueMotes.length - 1; i >= 0; i--) {
          const m = blueMotes[i];
          m.x += (bx - m.x) * 0.14;
          m.y += (by - m.y) * 0.14;
          m.life -= 0.045;
          if (m.life <= 0 || Math.hypot(bx - m.x, by - m.y) < 5) {
            blueMotes.splice(i, 1);
            continue;
          }
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = `rgba(125, 211, 252, ${m.life * 0.85})`;
          ctx.lineWidth = m.size;
          ctx.beginPath();
          ctx.moveTo(m.x, m.y);
          ctx.lineTo(m.x + (bx - m.x) * 0.25, m.y + (by - m.y) * 0.25);
          ctx.stroke();
          ctx.restore();
        }

        if (redIn > 0) {
          if (Math.random() < 0.9) spawnRedMote(rx, ry);
          for (let i = redMotes.length - 1; i >= 0; i--) {
            const m = redMotes[i];
            m.x += m.vx;
            m.y += m.vy;
            m.vx *= 0.98;
            m.vy *= 0.98;
            m.life -= 0.042;
            if (m.life <= 0) {
              redMotes.splice(i, 1);
              continue;
            }
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.fillStyle = `rgba(253, 164, 175, ${m.life * 0.85})`;
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }

        if (t >= 1.80) {
          drawTrail(blueTrail, 'rgba(37, 99, 235, 0.85)', 'rgba(186, 230, 253, 0.95)');
          drawTrail(redTrail, 'rgba(220, 38, 38, 0.85)', 'rgba(254, 205, 211, 0.95)');

          if (orbitProgress > 0.35) {
            const arcAlpha = (orbitProgress - 0.35) * 0.9;
            drawLightningArc(bx, by, rx, ry, '#e9d5ff', arcAlpha);
            if (orbitProgress > 0.65) {
              drawLightningArc(bx, by, rx, ry, '#c084fc', arcAlpha * 0.8);
            }
          }

          if (orbitProgress > 0.72) {
            const mix = (orbitProgress - 0.72) / 0.28;
            drawOrb(cx, cy, 10 + mix * 22, '#e9d5ff', 'rgba(168, 85, 247, 0.75)', 'rgba(124, 58, 237, 0.25)', mix * 0.85);
          }
        } else if (redIn > 0 && t - 0.90 < 0.85) {

          const rt = (t - 0.90) / 0.85;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const flareW = (1 - rt) * 160;
          const fg = ctx.createLinearGradient(rx - flareW, ry, rx + flareW, ry);
          fg.addColorStop(0, 'rgba(244,63,94,0)');
          fg.addColorStop(0.5, `rgba(255,210,220,${(1 - rt) * 0.85})`);
          fg.addColorStop(1, 'rgba(244,63,94,0)');
          ctx.fillStyle = fg;
          ctx.fillRect(rx - flareW, ry - 1.5, flareW * 2, 3);
          ctx.restore();
        }

        const bSize = (t < 1.80 ? 16 * (1 - Math.pow(1 - blueIn, 3)) : 16 + orbitProgress * 9);
        drawOrb(bx, by, bSize, '#7dd3fc', 'rgba(14, 165, 233, 0.9)', 'rgba(37, 99, 235, 0.35)', blueIn);

        if (redIn > 0) {
          const rSize = (t < 1.80 ? 16 * (1 - Math.pow(1 - redIn, 3)) : 16 + orbitProgress * 9);
          drawOrb(rx, ry, rSize, '#fda4af', 'rgba(239, 68, 68, 0.9)', 'rgba(185, 28, 28, 0.35)', redIn);
        }
      } else if (t < 4.80) {

        const pt = (t - 3.70) / 1.10;

        if (sparks.length === 0) {
          for (let i = 0; i < 72; i++) {
            const a = (Math.PI * 2 * i) / 72 + Math.random() * 0.2;
            const sp = 3 + Math.random() * 9;
            sparks.push({ x: cx, y: cy, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 1, r: 1.4 + Math.random() * 2.2 });
          }
        }

        if (pt < 0.45) {
          const ft = pt / 0.45;
          const flashR = 80 + ft * Math.max(width, height) * 0.45;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          const fg = ctx.createRadialGradient(cx, cy, 0, cx, cy, flashR);
          fg.addColorStop(0, `rgba(243, 232, 255, ${(1 - ft) * 0.7})`);
          fg.addColorStop(0.35, `rgba(168, 85, 247, ${(1 - ft) * 0.4})`);
          fg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(cx, cy, flashR, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        sparks.forEach(s => {
          s.x += s.vx;
          s.y += s.vy;
          s.vx *= 0.955;
          s.vy *= 0.955;
          s.life *= 0.955;
          ctx.save();
          ctx.globalCompositeOperation = 'lighter';
          ctx.fillStyle = `rgba(216, 180, 254, ${s.life})`;
          ctx.beginPath();
          ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        });

        if (Math.random() < 0.75) {
          const a = Math.random() * Math.PI * 2;
          const rad = 55 + pt * 35;
          drawLightningArc(cx, cy, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, '#e9d5ff', 0.7, 5);
        }

        const pulse = 36 + Math.sin(pt * Math.PI * 6) * 4 + pt * 16;
        drawOrb(cx, cy, pulse, '#e9d5ff', 'rgba(139, 92, 246, 0.95)', 'rgba(109, 40, 217, 0.4)', 1);
      } else {

        const jt = Math.min(1, (t - 4.80) / 0.65);
        if (jt < 0.25) {
          const sq = 1 - (jt / 0.25) * 0.38;
          drawOrb(cx, cy, 48 * sq, '#f3e8ff', 'rgba(124, 58, 237, 0.98)', 'rgba(109, 40, 217, 0.45)', 1);
        } else {
          const surge = (jt - 0.25) / 0.75;
          const expandR = 30 + Math.pow(surge, 3.2) * Math.max(width, height) * 1.5;
          const fadeOut = Math.max(0, 1 - Math.pow(surge, 1.7));
          drawOrb(cx, cy, expandR, '#e9d5ff', 'rgba(109, 40, 217, 0.95)', 'rgba(76, 29, 149, 0.35)', fadeOut);
        }

        if (jt >= 1 && !jumped) {
          jumped = true;
          window.removeEventListener('resize', resize);
          onJumpBlack();
          return;
        }
      }

      requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
  }

  function runHollowPurpleSequence() {
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion) {
      enterM3ExpressiveSite(false);
      return;
    }

    const retro404 = el('div', 'ny-retro-404');

    const rHead = el('header', 'ny-retro-404__header');
    const rBrand = el('div', 'ny-retro-404__brand');
    rBrand.append(buildWordmarkSvg());
    rHead.append(rBrand, el('span', 'ny-retro-404__errtag', 'ERR_0404 · NOT_FOUND'));

    const rStage = el('div', 'ny-retro-404__stage');
    const rCode = el('div', 'ny-retro-404__code');
    ['4', '0', '4'].forEach(ch => rCode.append(el('span', 'ny-retro-404__digit', ch)));

    const rInfo = el('div', 'ny-retro-404__info');
    const rActions = el('div', 'ny-retro-404__actions');
    rActions.append(
      el('span', 'ny-retro-404__btn ny-retro-404__btn--primary', 'Вернуться на стену'),
      el('span', 'ny-retro-404__btn', 'Обновить')
    );
    rInfo.append(
      el('h1', 'ny-retro-404__title', 'Страница не найдена в архиве shizu.net'),
      el('p', 'ny-retro-404__desc', 'Соединение с узлом потеряно. Запрашиваемый профиль или раздел больше не существует.'),
      el('div', 'ny-retro-404__box', 'GET /shizu/ -> 404 Not Found (shizu.net // legacy_node_01)'),
      rActions
    );

    rStage.append(rCode, rInfo);
    retro404.append(rHead, rStage);
    document.body.append(retro404);

    setTimeout(() => {
      retro404.classList.add('is-falling');
    }, 1150);

    setTimeout(() => {
      retro404.remove();

      const voidEl = el('div', 'ny-void');
      document.body.append(voidEl);

      setTimeout(() => {
        runGojoCanvas(voidEl, () => {
          const blackCurtain = el('div', 'ny-black-jump');
          document.body.append(blackCurtain);
          voidEl.remove();

          enterM3ExpressiveSite(true);

          requestAnimationFrame(() => {
            blackCurtain.classList.add('is-fading');
            setTimeout(() => blackCurtain.remove(), 800);
          });
        });
      }, 320);
    }, 2050);
  }

  function runBreakSequence(instant) {
    if (triggered) return;
    triggered = true;
    clearTimeout(watchTimer);
    if (!getPreviewMode()) markBroken();

    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (instant || reducedMotion) {
      renderOldWall();
      schedulePhase0010();
      return;
    }

    const overlay = el('div', 'ny-crt-overlay');
    document.body.append(overlay);

    document.documentElement.classList.add('ny-breaking');
    overlay.classList.add('is-noisy');

    const stopArtifacts = spawnGlitchArtifacts();
    scrambleTextNodes();
    const scrambleTimer = setInterval(scrambleTextNodes, 85);

    setTimeout(() => {
      document.documentElement.classList.add('ny-breaking--phase2');
      scrambleTextNodes();
    }, 650);

    setTimeout(() => {
      overlay.classList.add('is-flash');
    }, 1850);

    setTimeout(() => {
      clearInterval(scrambleTimer);
      stopArtifacts();
      renderOldWall();
      schedulePhase0010();
      setTimeout(() => overlay.remove(), 220);
    }, 2400);
  }

  function scheduleWatch() {
    const mode = getPreviewMode();
    if (mode === 'm3e') {
      enterM3ExpressiveSite(true);
      return;
    }
    if (mode === 'phase0010') {
      renderOldWall();
      setTimeout(onPhase0010, 750);
      return;
    }
    if (mode === 'instant') {
      runBreakSequence(true);
      return;
    }
    if (mode === 'animate') {
      setTimeout(() => runBreakSequence(false), 600);
      return;
    }

    if (isPastPhase0010()) {
      if (hasDone0010()) {
        enterM3ExpressiveSite(true);
      } else {
        renderOldWall();
        setTimeout(onPhase0010, 700);
      }
      return;
    }

    if (isPastTrigger()) {
      if (hasAlreadyBroken()) {
        runBreakSequence(true);
      } else {
        setTimeout(() => runBreakSequence(false), 700);
      }
      return;
    }

    function tick() {
      if (triggered) return;
      const left = TRIGGER_LOCAL.getTime() - Date.now();
      if (left <= 0) {
        runBreakSequence(false);
        return;
      }
      watchTimer = setTimeout(tick, Math.min(left, 30000));
    }

    tick();
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) return;
      if (!phase0010Started && isPastPhase0010()) {
        onPhase0010();
      } else if (!triggered && isPastTrigger()) {
        runBreakSequence(false);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', scheduleWatch, { once: true });
  } else {
    scheduleWatch();
  }
})();
