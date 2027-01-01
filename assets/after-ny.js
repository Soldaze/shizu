(() => {
  'use strict';

  const TRIGGER_LOCAL = new Date(2027, 0, 1, 15, 0, 0);
  const PHASE_0010_LOCAL = new Date(2027, 0, 1, 15, 3, 0);
  const BROKEN_FLAG_KEY = 'shizu_ny_0005_active';
  const PHASE_0010_DONE_KEY = 'shizu_ny_0010_done';

  const PROFILE_CONFIG = {
    ownerDiscordId: '648848722452545557',
    ownerName: 'Sol daze`',
    ownerAvatar: 'assets/soldaze-github.jpg?v=4',
    ownerStatus: [
      '«Где же найти ту самую?',
      'Ye-yeah, bae, I\'m down to you',
      'Подарю тебе всю жизнь свою',
      'Я-я подарю жизнь, клянусь»'
    ].join('\n'),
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
        'С Новым годом, странник.',
        '',
        'Куранты отгремели, и сайт внезапно откатился куда-то в 2008-й.',
        'Новогодняя ночь, тёплый экран и тишина за окном — самое время немного здесь посидеть и забрать Shizu, если ещё не успел.',
        '',
        'Спасибо всем, кто был рядом в этом году. Увидимся через пять минут.'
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

  function buildLostikBrandSvg() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 216 64');
    svg.setAttribute('class', 'ow-brand-svg');
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('aria-hidden', 'true');

    const letterRects = [
      /* s */
      [26, 26, 16, 4], [22, 30, 4, 4], [26, 34, 12, 4], [38, 38, 4, 4], [22, 42, 16, 4],
      /* h */
      [50, 18, 4, 28], [54, 26, 12, 4], [66, 30, 4, 16],
      /* i */
      [86, 18, 4, 4], [82, 26, 8, 4], [86, 30, 4, 12], [82, 42, 12, 4],
      /* z */
      [104, 26, 20, 4], [116, 30, 4, 4], [112, 34, 4, 4], [108, 38, 4, 4], [104, 42, 20, 4],
      /* u */
      [134, 26, 4, 16], [150, 26, 4, 20], [138, 42, 12, 4]
    ].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('');

    const starRects = [
      [176, 14, 3, 15], [170, 20, 15, 3],
      [172, 16, 3, 3], [180, 16, 3, 3],
      [172, 24, 3, 3], [180, 24, 3, 3]
    ].map(([x, y, w, h]) => `<rect x="${x}" y="${y}" width="${w}" height="${h}"/>`).join('');

    /* Stepped pixel snow caps on top & bottom brackets */
    const snowCaps = [
      /* top left small */
      '<rect x="44" y="4" width="22" height="2" fill="#f7f5fb"/><rect x="48" y="2" width="14" height="2" fill="#ffffff"/>',
      '<rect x="46" y="6" width="18" height="2" fill="#c7cadb"/>',
      /* top middle */
      '<rect x="80" y="4" width="16" height="2" fill="#f7f5fb"/><rect x="84" y="2" width="8" height="2" fill="#ffffff"/>',
      '<rect x="82" y="6" width="12" height="1" fill="#c7cadb"/>',
      /* top right wide */
      '<rect x="128" y="4" width="40" height="2" fill="#f7f5fb"/><rect x="134" y="2" width="18" height="2" fill="#ffffff"/><rect x="156" y="2" width="8" height="2" fill="#ffffff"/>',
      '<rect x="130" y="6" width="36" height="2" fill="#c7cadb"/>',
      /* top far right */
      '<rect x="180" y="4" width="28" height="2" fill="#f7f5fb"/><rect x="186" y="2" width="16" height="2" fill="#ffffff"/>',
      '<rect x="182" y="6" width="24" height="2" fill="#c7cadb"/>',
      /* bottom left */
      '<rect x="10" y="56" width="26" height="2" fill="#f7f5fb"/><rect x="14" y="54" width="16" height="2" fill="#ffffff"/>',
      '<rect x="12" y="58" width="22" height="1" fill="#c7cadb"/>',
      /* bottom right */
      '<rect x="152" y="56" width="34" height="2" fill="#f7f5fb"/><rect x="158" y="54" width="14" height="2" fill="#ffffff"/><rect x="176" y="54" width="6" height="2" fill="#ffffff"/>',
      '<rect x="154" y="58" width="30" height="1" fill="#c7cadb"/>'
    ].join('');

    /* Stepped pixel-art Santa hat on the top-left corner */
    const santaHat = [
      /* hat red body + dark edge */
      '<rect x="6" y="6" width="12" height="2" fill="#a81d2f"/>',
      '<rect x="4" y="8" width="16" height="2" fill="#d92b43"/>',
      '<rect x="8" y="8" width="6" height="2" fill="#ff546b"/>',
      '<rect x="4" y="10" width="18" height="2" fill="#d92b43"/>',
      '<rect x="10" y="10" width="6" height="2" fill="#ff546b"/>',
      '<rect x="6" y="12" width="18" height="2" fill="#c82339"/>',
      '<rect x="12" y="12" width="6" height="2" fill="#e93d54"/>',
      '<rect x="6" y="14" width="20" height="2" fill="#a81d2f"/>',
      '<rect x="14" y="14" width="6" height="2" fill="#d92b43"/>',
      '<rect x="2" y="10" width="2" height="4" fill="#a81d2f"/>',
      /* fluffy white brim */
      '<rect x="8" y="16" width="20" height="4" fill="#ffffff"/>',
      '<rect x="10" y="15" width="16" height="1" fill="#ffffff"/>',
      '<rect x="8" y="20" width="18" height="2" fill="#d6daea"/>',
      /* pom-pom hanging left */
      '<rect x="0" y="12" width="6" height="6" fill="#ffffff"/>',
      '<rect x="2" y="10" width="2" height="2" fill="#ffffff"/>',
      '<rect x="0" y="18" width="4" height="2" fill="#d6daea"/>'
    ].join('');

    svg.innerHTML = [
      '<path d="M6 20V6H210V20M6 48V58H210V48" fill="none" stroke="var(--ow-accent)" stroke-width="1"/>',
      `<g fill="var(--ow-accent)">${letterRects}</g>`,
      `<g fill="var(--ow-muted)">${starRects}</g>`,
      snowCaps,
      santaHat
    ].join('');
    return svg;
  }

  function buildEdgeSnow(sideClass) {
    const box = el('div', sideClass ? `ow-snow-edge ${sideClass}` : 'ow-snow-edge');
    box.setAttribute('aria-hidden', 'true');
    const seeds = [
      [8, 1, 11, -1, 12], [22, 2, 14, -6, -10], [38, 3, 10, -3, 8],
      [54, 1, 15, -9, -14], [69, 2, 12, -4, 11], [83, 3, 13, -7, -9],
      [15, 2, 16, -12, 7], [46, 1, 11, -8, -11], [76, 2, 14, -2, 13]
    ];
    seeds.forEach(([leftPct, kind, dur, delay, sway]) => {
      const f = el('i', `ow-flake ow-flake--${kind}`);
      f.style.left = `${leftPct}%`;
      f.style.setProperty('--dur', `${dur}s`);
      f.style.setProperty('--delay', `${delay}s`);
      f.style.setProperty('--sway', `${sway}px`);
      box.append(f);
    });
    return box;
  }

  function buildGarlandSvg() {
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('viewBox', '0 0 460 62');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.setAttribute('class', 'ow-garland');
    svg.setAttribute('shape-rendering', 'crispEdges');
    svg.setAttribute('aria-hidden', 'true');

    /* 3 stepped pixel wire swags + tiny snow specks */
    const wireSegs = [];
    const anchors = [[4, 4], [156, 4], [308, 4], [456, 4]];
    for (let s = 0; s < anchors.length - 1; s++) {
      const [x0, y0] = anchors[s];
      const [x1, y1] = anchors[s + 1];
      wireSegs.push(`<rect x="${x0 - 2}" y="${y0 - 2}" width="4" height="4" fill="#4f4f5c"/>`);
      for (let x = x0; x <= x1; x += 4) {
        const t = (x - x0) / (x1 - x0);
        const y = Math.round((y0 + Math.sin(t * Math.PI) * 20) / 2) * 2;
        wireSegs.push(`<rect x="${x}" y="${y}" width="4" height="2" fill="#0b0b0f"/>`);
        wireSegs.push(`<rect x="${x}" y="${y - 2}" width="4" height="2" fill="#4a4a57"/>`);
        if ((x + s * 7) % 36 === 0 && t > 0.15 && t < 0.85) {
          wireSegs.push(`<rect x="${x}" y="${y - 4}" width="6" height="2" fill="#e8eaf5"/>`);
        }
      }
    }
    wireSegs.push('<rect x="454" y="2" width="4" height="4" fill="#4f4f5c"/>');

    /* Pointed pixel-art Christmas bulbs with soft radial glow */
    const palette = [
      ['#ff3b52', '#ff8b99', '#8f1325'],
      ['#ffb82e', '#ffe38a', '#9c6200'],
      ['#3b9eff', '#9ad0ff', '#164c8f'],
      ['#34d9b2', '#9ef5df', '#0e7861'],
      ['#ff6ea8', '#ffb8d6', '#912255']
    ];
    const bulbPositions = [
      [34, 15, 0], [66, 22, 1], [100, 24, 2], [132, 18, 3],
      [184, 16, 0], [218, 23, 1], [250, 23, 4], [284, 16, 1],
      [338, 16, 3], [370, 23, 0], [404, 22, 2], [434, 15, 3]
    ];

    const glows = [];
    const bulbs = [];
    bulbPositions.forEach(([cx, topY, pIdx]) => {
      const [main, light, dark] = palette[pIdx];
      glows.push(`<circle cx="${cx}" cy="${topY + 12}" r="18" fill="${main}" opacity="0.16" shape-rendering="auto"/>`);
      bulbs.push(
        `<g class="ow-garland-bulb">` +
        /* socket cap */
        `<rect x="${cx - 2}" y="${topY}" width="4" height="4" fill="#23232b"/>` +
        `<rect x="${cx - 4}" y="${topY + 4}" width="8" height="4" fill="#3a3a45"/>` +
        `<rect x="${cx - 2}" y="${topY + 4}" width="2" height="2" fill="#7c7c8c"/>` +
        /* faceted pixel bulb */
        `<rect x="${cx - 4}" y="${topY + 8}" width="8" height="2" fill="${dark}"/>` +
        `<rect x="${cx - 6}" y="${topY + 10}" width="12" height="8" fill="${main}"/>` +
        `<rect x="${cx - 4}" y="${topY + 18}" width="8" height="4" fill="${main}"/>` +
        `<rect x="${cx - 2}" y="${topY + 22}" width="4" height="2" fill="${dark}"/>` +
        /* highlights & glint */
        `<rect x="${cx - 4}" y="${topY + 10}" width="4" height="6" fill="${light}"/>` +
        `<rect x="${cx - 2}" y="${topY + 10}" width="2" height="2" fill="#ffffff"/>` +
        `<rect x="${cx + 4}" y="${topY + 12}" width="2" height="6" fill="${dark}"/>` +
        `</g>`
      );
    });

    /* Tiny scattered pixel stars/snowflakes behind garland */
    const specks = [
      [18, 42], [86, 48], [148, 36], [202, 50], [268, 44], [322, 52], [388, 40], [444, 48]
    ].map(([x, y]) => `<rect x="${x}" y="${y}" width="2" height="2" fill="#e6e6f0" opacity="0.65"/>`).join('');

    svg.innerHTML = specks + glows.join('') + wireSegs.join('') + bulbs.join('');
    return svg;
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
    let commits = PROFILE_CONFIG.fallbackCommits.map(c => ({ ...c, author: PROFILE_CONFIG.ownerName }));
    let currentView = 'profile';
    let currentKey = PROFILE_CONFIG.ownerDiscordId;
    let feedTab = 'all';
    let peopleQuery = '';
    const localPostsByProfile = new Map();

    const root = el('div', 'ow');
    root.id = 'oldweb-root';
    root.append(buildEdgeSnow(''), buildEdgeSnow('is-right'));
    const wrap = el('div', 'ow-wrap');

    /* ============================================================
       HEADER (shizu* + SANTA HAT + FAIRY LIGHT GARLAND + LINKS)
       ============================================================ */
    const header = el('header', 'ow-header');
    const brandBtn = el('button', 'ow-brand-box');
    brandBtn.type = 'button';
    brandBtn.setAttribute('aria-label', 'Shizu — профиль');
    brandBtn.append(buildLostikBrandSvg());
    brandBtn.addEventListener('click', () => openProfile(PROFILE_CONFIG.ownerDiscordId));

    const headerLinks = el('div', 'ow-header-links');
    const hFeed = el('button', 'ow-header-link', 'Лента');
    hFeed.type = 'button';
    hFeed.addEventListener('click', () => openFeed());

    const hBack = el('button', 'ow-header-link', '< Профиль');
    hBack.type = 'button';
    hBack.addEventListener('click', () => openProfile(PROFILE_CONFIG.ownerDiscordId));

    const hBell = el('button', 'ow-notif-btn');
    hBell.type = 'button';
    hBell.title = 'Новогоднее уведомление: 00:05';
    hBell.append(document.createTextNode('🔔'), el('span', 'ow-notif-badge', '1'));

    const hUser = el('button', 'ow-header-link', PROFILE_CONFIG.ownerName);
    hUser.type = 'button';
    hUser.addEventListener('click', () => openProfile(PROFILE_CONFIG.ownerDiscordId));

    headerLinks.append(hFeed, hBack, hBell, hUser);
    if (getPreviewMode()) {
      const exitLink = el('a', 'ow-header-link', 'выйти');
      exitLink.href = location.pathname;
      headerLinks.append(exitLink);
    }
    header.append(brandBtn, buildGarlandSvg(), headerLinks);
    wrap.append(header);

    /* ============================================================
       3-COLUMN BODY (LEFT NAV | CENTER | RIGHT SIDEBAR)
       ============================================================ */
    const body = el('div', 'ow-body');

    /* Left Sidebar */
    const leftAside = el('aside', 'ow-left');
    const miniMe = el('div', 'ow-mini-me');
    const miniAva = el('img', 'ow-mini-me__ava');
    miniAva.src = PROFILE_CONFIG.ownerAvatar;
    miniAva.alt = PROFILE_CONFIG.ownerName;
    const miniTxt = el('div');
    miniTxt.append(
      el('div', 'ow-mini-me__name', PROFILE_CONFIG.ownerName),
      el('div', 'ow-mini-me__handle', '@soldaze')
    );
    miniMe.append(miniAva, miniTxt);

    const sideNav = el('nav', 'ow-side-nav');
    sideNav.setAttribute('aria-label', 'Навигация');

    const navProfile = el('button', 'ow-side-nav__item', 'Профиль');
    navProfile.type = 'button';
    navProfile.addEventListener('click', () => openProfile(PROFILE_CONFIG.ownerDiscordId));

    const navFeed = el('button', 'ow-side-nav__item', 'Лента');
    navFeed.type = 'button';
    navFeed.addEventListener('click', () => openFeed());

    const navMembers = el('button', 'ow-side-nav__item');
    navMembers.type = 'button';
    const navMembersCount = el('span', 'ow-side-nav__count', '1');
    navMembers.append(document.createTextNode('Участники'), navMembersCount);
    navMembers.addEventListener('click', () => openDirectory());

    const navAudio = el('button', 'ow-side-nav__item', 'Аудиозаписи');
    navAudio.type = 'button';
    navAudio.addEventListener('click', () => {
      const aPanel = root.querySelector('#ow-audio-panel');
      if (aPanel) aPanel.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });

    const navDl = el('a', 'ow-side-nav__item', 'Скачать игру');
    navDl.href = PROFILE_CONFIG.downloadUrl;
    navDl.rel = 'noopener';

    const navGh = el('a', 'ow-side-nav__item', 'GitHub');
    navGh.href = PROFILE_CONFIG.repoUrl;
    navGh.target = '_blank';
    navGh.rel = 'noopener';

    sideNav.append(navProfile, navFeed, navMembers, navAudio, navDl, navGh);
    leftAside.append(miniMe, sideNav);

    /* Center Column */
    const centerCol = el('main', 'ow-center');

    /* Right Sidebar (Люди + Подборка + Сообщества) */
    const rightAside = el('aside', 'ow-right');

    const peoplePanel = el('section', 'ow-panel');
    const peopleHead = el('div', 'ow-panel-heading');
    const peopleCount = el('span', 'ow-panel-heading__meta', '1');
    const peopleAllBtn = el('button', 'ow-header-link', 'Все');
    peopleAllBtn.type = 'button';
    peopleAllBtn.addEventListener('click', () => openDirectory());
    const pHeadLeft = el('span');
    pHeadLeft.append(document.createTextNode('Люди '), peopleCount);
    peopleHead.append(pHeadLeft, peopleAllBtn);

    const searchRow = el('div', 'ow-search-row');
    const searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.placeholder = 'Поиск';
    const searchBtn = el('button', 'ow-btn', 'Найти');
    searchBtn.type = 'button';
    searchRow.append(searchInput, searchBtn);

    const peopleList = el('div', 'ow-people-list');
    peoplePanel.append(peopleHead, searchRow, peopleList);

    /* Right: Audio Playlist ("Подборка") */
    const audioPanel = el('section', 'ow-panel');
    audioPanel.id = 'ow-audio-panel';
    const audioHead = el('div', 'ow-panel-heading');
    audioHead.append(document.createTextNode('Подборка'), el('span', 'ow-panel-heading__meta', '3'));
    const audioList = el('div', 'ow-audio-list');
    const owTracks = [
      ['PHARAOH — Аллергия на клубнику', '2:48'],
      ['PHARAOH — Unplugged 2', '3:14'],
      ['PHARAOH — Клюква', '2:25']
    ];
    let activeTrack = 0;
    const trackEls = [];
    owTracks.forEach(([tName, tDur], idx) => {
      const row = el('button', idx === 0 ? 'ow-audio-item is-playing' : 'ow-audio-item');
      row.type = 'button';
      const ico = el('span', null, idx === 0 ? '||' : '▶');
      row.append(ico, el('span', 'ow-audio-title', tName), el('span', 'ow-audio-dur', tDur));
      row.addEventListener('click', () => {
        activeTrack = activeTrack === idx ? -1 : idx;
        trackEls.forEach((it, j) => {
          const on = j === activeTrack;
          it.row.classList.toggle('is-playing', on);
          it.ico.textContent = on ? '||' : '▶';
        });
      });
      trackEls.push({ row, ico });
      audioList.append(row);
    });
    audioPanel.append(audioHead, audioList);

    /* Right: Communities ("Сообщества") */
    const commPanel = el('section', 'ow-panel');
    const commHead = el('div', 'ow-panel-heading');
    commHead.append(document.createTextNode('Сообщества'), el('span', 'ow-panel-heading__meta', '2'));
    const commList = el('div', 'ow-comm-list');
    [['MavAlliance', 'Арки I & III'], ['Движники DBD', 'Арка II']].forEach(([n, s]) => {
      const r = el('div', 'ow-comm-row');
      r.append(el('strong', null, n), el('span', null, s));
      commList.append(r);
    });
    commPanel.append(commHead, commList);

    rightAside.append(peoplePanel, audioPanel, commPanel);
    body.append(leftAside, centerCol, rightAside);
    wrap.append(body);

    /* ============================================================
       FOOTER BAR
       ============================================================ */
    const footer = el('footer', 'ow-footer');
    const fDl = el('a', null, 'Скачать shizu.zip');
    fDl.href = PROFILE_CONFIG.downloadUrl;
    fDl.rel = 'noopener';
    const fGh = el('a', null, 'GitHub');
    fGh.href = PROFILE_CONFIG.repoUrl;
    fGh.target = '_blank';
    fGh.rel = 'noopener';

    const themeBtn = el('button', 'ow-theme-btn');
    themeBtn.type = 'button';
    themeBtn.title = 'Переключить тему';
    function syncThemeIcon() {
      const isLight = document.documentElement.dataset.owTheme === 'light';
      themeBtn.innerHTML = '';
      themeBtn.append(buildThemeIconSvg(!isLight));
    }
    syncThemeIcon();
    themeBtn.addEventListener('click', () => {
      const nextLight = document.documentElement.dataset.owTheme !== 'light';
      if (nextLight) document.documentElement.dataset.owTheme = 'light';
      else delete document.documentElement.dataset.owTheme;
      try { localStorage.setItem('shizu_ow_theme', nextLight ? 'light' : 'dark'); } catch {}
      syncThemeIcon();
    });

    const topLink = el('a', null, 'Наверх');
    topLink.href = '#oldweb-root';
    topLink.addEventListener('click', e => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    const footerEnd = el('div', 'ow-footer-end');
    footerEnd.append(themeBtn, topLink);

    footer.append(
      el('span', null, 'shizu'),
      el('span', null, '2027'),
      fDl,
      fGh,
      el('span', null, 'Узел 2008'),
      footerEnd
    );
    wrap.append(footer);
    root.append(wrap);
    document.body.append(root);

    /* ============================================================
       HELPERS & RENDERERS
       ============================================================ */
    function renderPeopleSidebar() {
      peopleCount.textContent = String(members.length);
      navMembersCount.textContent = String(members.length);
      peopleList.innerHTML = '';
      const q = peopleQuery.trim().toLowerCase();
      const filtered = members.filter(m => {
        if (!q) return true;
        return getMemberDisplayName(m).toLowerCase().includes(q) ||
          getMemberUsername(m).toLowerCase().includes(q) ||
          (m.server || '').toLowerCase().includes(q);
      });
      filtered.forEach(m => {
        const key = m.discordId || m.name;
        const name = getMemberDisplayName(m);
        const user = getMemberUsername(m) || (m.server || '@shizu');
        const avaUrl = getMemberAvatar(m);

        const btn = el('button', currentView === 'profile' && key === currentKey ? 'ow-person is-current' : 'ow-person');
        btn.type = 'button';
        const ava = el('div', 'ow-person__ava');
        if (avaUrl) {
          const img = document.createElement('img');
          img.src = avaUrl;
          img.alt = '';
          img.loading = 'lazy';
          img.onerror = () => { ava.textContent = initials(name); };
          ava.append(img);
        } else {
          ava.textContent = initials(name);
        }
        const info = el('div', 'ow-person__info');
        info.append(el('div', 'ow-person__name', name), el('div', 'ow-person__sub', user));
        btn.append(ava, info);
        btn.addEventListener('click', () => openProfile(key));
        peopleList.append(btn);
      });
    }

    searchInput.addEventListener('input', () => {
      peopleQuery = searchInput.value;
      renderPeopleSidebar();
    });
    searchBtn.addEventListener('click', () => {
      peopleQuery = searchInput.value;
      renderPeopleSidebar();
    });

    function buildLostikPost({ author, handle, avatarUrl, date, text, commitMsg, commitUrl, likes = 4, views = 14, pinned = false, isBot = false }) {
      const post = el('article', pinned ? 'ow-post ow-post--pinned' : 'ow-post');
      if (isBot || !avatarUrl) {
        post.append(el('div', 'ow-post__ava', isBot ? 'git' : initials(author)));
      } else {
        const img = el('img', 'ow-post__ava');
        img.src = avatarUrl;
        img.alt = '';
        img.loading = 'lazy';
        img.onerror = () => img.replaceWith(el('div', 'ow-post__ava', initials(author)));
        post.append(img);
      }

      const content = el('div', 'ow-post__content');
      const head = el('div', 'ow-post__head');
      const left = el('div');
      left.append(el('span', 'ow-post__author', author));
      if (handle) left.append(el('span', 'ow-post__badge', handle));
      head.append(left, el('span', 'ow-post__date', date));
      content.append(head);

      if (text) content.append(el('div', 'ow-post__body', text));
      if (commitMsg) content.append(el('div', 'ow-post__commit', commitMsg));

      const actions = el('div', 'ow-post__actions');
      const actL = el('div', 'ow-post__act-left');
      let commentsWrap = null;
      if (commitUrl) {
        const link = el('a', null, 'Открыть коммит ↗');
        link.href = commitUrl;
        link.target = '_blank';
        link.rel = 'noopener';
        actL.append(link);
      } else {
        const commentItems = pinned ? [
          {
            author: PROFILE_CONFIG.ownerName,
            avatarUrl: PROFILE_CONFIG.ownerAvatar,
            date: '1 янв, 00:05',
            text: 'К слову, этот ретро-дизайн вдохновлён сайтом ',
            linkUrl: 'https://lostik.net',
            linkLabel: 'https://lostik.net'
          }
        ] : [];
        const commBtn = el('button', 'ow-like-link', `Комментарии${commentItems.length ? ` (${commentItems.length})` : ''}`);
        commBtn.type = 'button';
        actL.append(commBtn, el('span', null, 'Поделиться'), el('span', null, 'Цитировать'), el('span', null, `👁 ${views}`));

        commentsWrap = el('div', 'ow-comments');
        commentsWrap.hidden = true;
        const cHead = el('div', 'ow-comments__head');
        cHead.append(el('span', null, 'Комментарии'), el('span', null, 'Сначала старые'));
        const cList = el('div');

        function renderComments() {
          cList.innerHTML = '';
          commBtn.textContent = `Комментарии${commentItems.length ? ` (${commentItems.length})` : ''}`;
          commentItems.forEach(cm => {
            const row = el('div', 'ow-comment');
            if (cm.avatarUrl) {
              const cImg = el('img', 'ow-comment__ava');
              cImg.src = cm.avatarUrl;
              cImg.alt = cm.author;
              cImg.onerror = () => cImg.replaceWith(el('div', 'ow-comment__ava', initials(cm.author)));
              row.append(cImg);
            } else {
              row.append(el('div', 'ow-comment__ava', initials(cm.author)));
            }
            const body = el('div');
            const meta = el('div', 'ow-comment__meta');
            meta.append(el('strong', null, cm.author), document.createTextNode(cm.date));
            const txtEl = el('div', 'ow-comment__text', cm.text);
            if (cm.linkUrl) {
              const lnk = el('a', null, cm.linkLabel || cm.linkUrl);
              lnk.href = cm.linkUrl;
              lnk.target = '_blank';
              lnk.rel = 'noopener noreferrer';
              txtEl.append(lnk);
            }
            body.append(meta, txtEl);
            row.append(body);
            cList.append(row);
          });
        }
        renderComments();

        const cForm = el('form', 'ow-comment-form');
        const cTa = document.createElement('textarea');
        cTa.placeholder = 'Ваш комментарий...';
        const cSub = el('button', 'ow-btn', 'Отправить');
        cSub.type = 'submit';
        cSub.style.alignSelf = 'flex-start';
        cForm.append(cTa, cSub);
        cForm.addEventListener('submit', e => {
          e.preventDefault();
          const val = cTa.value.trim();
          if (!val) return;
          commentItems.push({ author: 'Гость', date: 'только что', text: val });
          cTa.value = '';
          renderComments();
        });

        commBtn.addEventListener('click', () => {
          commentsWrap.hidden = !commentsWrap.hidden;
          if (!commentsWrap.hidden) cTa.focus();
        });
        commentsWrap.append(cHead, cList, cForm);
      }

      let count = likes;
      let liked = false;
      const likeBtn = el('button', 'ow-like-link', `♡ ${count}`);
      likeBtn.type = 'button';
      likeBtn.addEventListener('click', () => {
        liked = !liked;
        count += liked ? 1 : -1;
        likeBtn.classList.toggle('is-liked', liked);
        likeBtn.textContent = `${liked ? '♥' : '♡'} ${count}`;
      });

      actions.append(actL, likeBtn);
      content.append(actions);
      if (commentsWrap) content.append(commentsWrap);
      post.append(content);
      return post;
    }

    function syncNavState() {
      const ownerId = members.find(isOwnerMember)?.discordId || PROFILE_CONFIG.ownerDiscordId;
      navProfile.classList.toggle('is-active', currentView === 'profile' && currentKey === ownerId);
      navFeed.classList.toggle('is-active', currentView === 'feed');
      navMembers.classList.toggle('is-active', currentView === 'members');
      renderPeopleSidebar();
    }

    function renderProfile() {
      const idx = Math.max(0, members.findIndex(m => (m.discordId || m.name) === currentKey));
      const member = members[idx] || defaultOwner;
      const key = member.discordId || member.name;
      const isOwner = isOwnerMember(member);
      const displayName = isOwner ? PROFILE_CONFIG.ownerName : getMemberDisplayName(member);
      const username = getMemberUsername(member) || (isOwner ? '@soldaze' : '');
      const avatarUrl = isOwner ? PROFILE_CONFIG.ownerAvatar : getMemberAvatar(member);

      document.title = `${displayName} — shizu*`;
      centerCol.innerHTML = '';

      /* Profile Card */
      const profilePanel = el('section', 'ow-panel');
      const topGrid = el('div', 'ow-profile-top');

      const portraitCol = el('div', 'ow-portrait-col');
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

      const btns = el('div', 'ow-portrait-btns');
      if (isOwner) {
        const b1 = el('a', 'ow-btn ow-btn--primary', 'Скачать');
        b1.href = PROFILE_CONFIG.downloadUrl;
        b1.rel = 'noopener';
        const b2 = el('a', 'ow-btn', 'GitHub');
        b2.href = PROFILE_CONFIG.repoUrl;
        b2.target = '_blank';
        b2.rel = 'noopener';
        btns.append(b1, b2);
      } else {
        const b1 = el('button', 'ow-btn ow-btn--primary', '← Профиль');
        b1.type = 'button';
        b1.addEventListener('click', () => openProfile(PROFILE_CONFIG.ownerDiscordId));
        const b2 = el('a', 'ow-btn', 'Discord');
        b2.href = member.discordId ? `https://discord.com/users/${member.discordId}` : PROFILE_CONFIG.repoUrl;
        b2.target = '_blank';
        b2.rel = 'noopener';
        btns.append(b1, b2);
      }
      portraitCol.append(portraitWrap, btns);

      const infoCol = el('div', 'ow-profile-info');
      const pHead = el('div', 'ow-profile-head');
      pHead.append(
        el('h1', 'ow-profile-name', displayName),
        el('span', 'ow-online-label', isOwner ? 'Онлайн' : 'Был(а) 1 янв')
      );
      const pSub = el('div', 'ow-profile-sub');
      pSub.append(el('span', null, username || '@shizu'), el('span', null, '📅 1 января 2027'));

      const quote = el('div', 'ow-profile-quote', isOwner ? PROFILE_CONFIG.ownerStatus : (member.role || 'Участник Shizu'));

      const infoTable = el('div', 'ow-info-table');
      [
        ['Сообщество:', member.server || 'MavAlliance'],
        ['Роль:', member.role || 'Участник'],
        ['О себе:', member.desc || 'Участник визуальной новеллы Shizu.']
      ].forEach(([k, v]) => {
        const r = el('div', 'ow-info-row');
        r.append(el('span', 'ow-info-k', k), el('span', 'ow-info-v', v));
        infoTable.append(r);
      });

      infoCol.append(pHead, pSub, quote, infoTable);
      topGrid.append(portraitCol, infoCol);

      const statsStrip = el('div', 'ow-stats-strip');
      [
        ['Участники', String(members.length)],
        ['Коммиты', String(commits.length)],
        ['Релиз', 'v1.0'],
        ['Узел', '2008']
      ].forEach(([k, v]) => {
        const s = el('span');
        s.append(document.createTextNode(k), el('b', null, v));
        statsStrip.append(s);
      });

      profilePanel.append(topGrid, statsStrip);
      centerCol.append(profilePanel);

      /* Wall ("Записи") Panel */
      const wallPanel = el('section', 'ow-panel');
      const wallHead = el('div', 'ow-panel-heading');
      const localList = localPostsByProfile.get(key) || [];
      const totalPosts = localList.length + (isOwner ? 1 + commits.length : 1);

      const writeBtn = el('button', 'ow-btn', 'Написать запись');
      writeBtn.type = 'button';
      const wHeadL = el('span');
      wHeadL.append(document.createTextNode('Записи '), el('span', 'ow-panel-heading__meta', String(totalPosts)));
      wallHead.append(wHeadL, el('span', 'ow-panel-heading__meta', 'Сначала новые'), writeBtn);

      const composer = el('form', 'ow-composer');
      composer.hidden = true;
      const ta = document.createElement('textarea');
      ta.placeholder = 'Написать на стене...';
      const compFoot = el('div', 'ow-composer__foot');
      const cancelBtn = el('button', 'ow-btn', 'Отмена');
      cancelBtn.type = 'button';
      const submitBtn = el('button', 'ow-btn ow-btn--primary', 'Опубликовать');
      submitBtn.type = 'submit';
      compFoot.append(cancelBtn, submitBtn);
      composer.append(ta, compFoot);

      writeBtn.addEventListener('click', () => {
        composer.hidden = !composer.hidden;
        if (!composer.hidden) ta.focus();
      });
      cancelBtn.addEventListener('click', () => { composer.hidden = true; });
      composer.addEventListener('submit', e => {
        e.preventDefault();
        const val = ta.value.trim();
        if (!val) return;
        const arr = localPostsByProfile.get(key) || [];
        arr.unshift({ author: 'Гость', handle: '@wanderer', date: 'только что', text: val });
        localPostsByProfile.set(key, arr);
        renderProfile();
      });

      const postsWrap = el('div', 'ow-posts');
      localList.forEach(lp => {
        postsWrap.append(buildLostikPost({
          author: lp.author,
          handle: lp.handle,
          date: lp.date,
          text: lp.text,
          likes: 1,
          views: 1
        }));
      });

      if (isOwner) {
        postsWrap.append(buildLostikPost({
          author: PROFILE_CONFIG.ownerName,
          handle: '@soldaze · закреплено',
          avatarUrl,
          date: PROFILE_CONFIG.pinnedPost.date,
          text: PROFILE_CONFIG.pinnedPost.text,
          likes: PROFILE_CONFIG.pinnedPost.likes,
          views: 42,
          pinned: true
        }));
        commits.forEach((c, i) => {
          postsWrap.append(buildLostikPost({
            author: c.author || PROFILE_CONFIG.ownerName,
            handle: `#${c.sha}`,
            date: c.date,
            commitMsg: c.message,
            commitUrl: c.url,
            likes: Math.max(1, 5 - i),
            views: 12 + i * 3,
            isBot: true
          }));
        });
      } else {
        postsWrap.append(buildLostikPost({
          author: displayName,
          handle: username,
          avatarUrl,
          date: '1 янв 2027 в 00:05',
          text: member.desc || 'Участник визуальной новеллы Shizu.',
          likes: 3,
          views: 18,
          pinned: true
        }));
      }

      wallPanel.append(wallHead, composer, postsWrap);
      centerCol.append(wallPanel);
    }

    function renderFeed() {
      document.title = 'Лента — shizu*';
      centerCol.innerHTML = '';

      const panel = el('section', 'ow-panel');
      const head = el('div', 'ow-panel-heading');
      const writeBtn = el('button', 'ow-btn', 'Написать запись');
      writeBtn.type = 'button';
      head.append(document.createTextNode('Лента'), writeBtn);

      const tabsBar = el('div', 'ow-tabs-bar');
      const tabs = el('div', 'ow-tabs');
      [['all', 'Лента'], ['commits', 'Коммиты'], ['members', 'Участники']].forEach(([id, lbl]) => {
        const b = el('button', feedTab === id ? 'ow-tab is-active' : 'ow-tab', lbl);
        b.type = 'button';
        b.addEventListener('click', () => {
          feedTab = id;
          renderFeed();
        });
        tabs.append(b);
      });
      tabsBar.append(tabs);

      const postsWrap = el('div', 'ow-posts');
      if (feedTab === 'all' || feedTab === 'members') {
        postsWrap.append(buildLostikPost({
          author: PROFILE_CONFIG.ownerName,
          handle: '@soldaze',
          avatarUrl: PROFILE_CONFIG.ownerAvatar,
          date: '1 янв 2027, 00:05',
          text: PROFILE_CONFIG.pinnedPost.text,
          likes: 8,
          views: 64,
          pinned: true
        }));
      }
      if (feedTab === 'all' || feedTab === 'commits') {
        commits.forEach((c, i) => {
          postsWrap.append(buildLostikPost({
            author: c.author || PROFILE_CONFIG.ownerName,
            handle: `#${c.sha}`,
            date: c.date,
            commitMsg: c.message,
            commitUrl: c.url,
            likes: 4 + i,
            views: 15 + i * 4,
            isBot: true
          }));
        });
      }
      if (feedTab === 'members') {
        members.slice(0, 6).forEach((m, i) => {
          postsWrap.append(buildLostikPost({
            author: getMemberDisplayName(m),
            handle: getMemberUsername(m) || m.server,
            avatarUrl: getMemberAvatar(m),
            date: '1 янв 2027, 00:05',
            text: m.desc || 'Участник Shizu.',
            likes: 2 + i,
            views: 9 + i * 2
          }));
        });
      }

      writeBtn.addEventListener('click', () => openProfile(PROFILE_CONFIG.ownerDiscordId));
      const feedLbl = el('div', 'ow-feed-label', 'Последние записи');
      panel.append(head, tabsBar, feedLbl, postsWrap);
      centerCol.append(panel);
    }

    function renderDirectory() {
      document.title = 'Участники — shizu*';
      centerCol.innerHTML = '';

      const panel = el('section', 'ow-panel');
      const head = el('div', 'ow-panel-heading');
      head.append(document.createTextNode('Участники'), el('span', 'ow-panel-heading__meta', `${members.length} чел.`));
      const list = el('div');

      members.forEach(m => {
        const key = m.discordId || m.name;
        const name = getMemberDisplayName(m);
        const user = getMemberUsername(m);
        const avaUrl = getMemberAvatar(m);

        const row = el('div', 'ow-dir-row');
        if (avaUrl) {
          const img = el('img', 'ow-dir-ava');
          img.src = avaUrl;
          img.alt = name;
          img.loading = 'lazy';
          img.onerror = () => img.replaceWith(el('div', 'ow-dir-ava', initials(name)));
          row.append(img);
        } else {
          row.append(el('div', 'ow-dir-ava', initials(name)));
        }

        const info = el('div');
        const nameBtn = el('button', 'ow-dir-name', name);
        nameBtn.type = 'button';
        nameBtn.addEventListener('click', () => openProfile(key));
        info.append(nameBtn);
        const sub = [user, m.server, m.role].filter(Boolean).join(' · ');
        if (sub) info.append(el('div', 'ow-dir-sub', sub));

        const openBtn = el('button', 'ow-btn', 'Профиль');
        openBtn.type = 'button';
        openBtn.addEventListener('click', () => openProfile(key));

        row.append(info, openBtn);
        list.append(row);
      });

      panel.append(head, list);
      centerCol.append(panel);
    }

    function openProfile(key) {
      currentView = 'profile';
      currentKey = key;
      syncNavState();
      renderProfile();
    }

    function openFeed() {
      currentView = 'feed';
      syncNavState();
      renderFeed();
    }

    function openDirectory() {
      currentView = 'members';
      syncNavState();
      renderDirectory();
    }

    openProfile(PROFILE_CONFIG.ownerDiscordId);

    fetchMembers().then(loaded => {
      if (!loaded.length) return;
      members = loaded;
      const owner = members.find(isOwnerMember);
      if (owner && currentKey === PROFILE_CONFIG.ownerDiscordId) {
        currentKey = owner.discordId || owner.name;
      }
      syncNavState();
      if (currentView === 'members') renderDirectory();
      else if (currentView === 'feed') renderFeed();
      else renderProfile();
    });

    fetchCommits().then(loaded => {
      if (!loaded.length) return;
      commits = loaded;
      if (currentView === 'feed') renderFeed();
      else if (currentView === 'profile') renderProfile();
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
    document.title = '✧ shizu.vn ✧';
    window.scrollTo(0, 0);

    (function applyM3eFavicon(src) {
      function setHref(href, type) {
        document.querySelectorAll('link[rel*="icon"]').forEach(n => n.remove());
        const link = document.createElement('link');
        link.rel = 'icon';
        if (type) link.type = type;
        link.href = href;
        document.head.append(link);
        const apple = document.createElement('link');
        apple.rel = 'apple-touch-icon';
        apple.href = href;
        document.head.append(apple);
      }
      const img = new Image();
      img.onload = () => {
        try {
          const size = 128;
          const c = document.createElement('canvas');
          c.width = size;
          c.height = size;
          const ctx = c.getContext('2d');
          ctx.beginPath();
          ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
          ctx.closePath();
          ctx.clip();
          ctx.drawImage(img, 0, 0, size, size);
          setHref(c.toDataURL('image/png'), 'image/png');
        } catch {
          setHref(src, 'image/jpeg');
        }
      };
      img.onerror = () => setHref(src, 'image/jpeg');
      img.src = src;
    })(PROFILE_CONFIG.ownerAvatar);

    let lang = 'ru';
    const DICT = {
      ru: {
        sub: 'Визуальная новелла про друзей из MavAlliance и Движников DBD, чья обычная встреча в общем чате оборачивается загадкой.',
        lyricsBtn: 'Текст',
        playlistMore: 'Весь плейлист',
        dlPrimary: 'Скачать shizu.zip',
        ghBtn: 'GitHub @Soldaze',
        aboutTitle: 'О релизе',
        teamTitle: 'Участники игры',
        filterAll: 'Все',
        ghTitle: 'GitHub',
        ghSub: 'коммитов и релизных правок',
        ghReleaseLbl: 'Последний релиз',
        ghReleaseDate: '1 января 2027',
        linksTitle: 'Где нас найти',
        devTitle: 'Разработчик',
        devOnline: 'в сети · создатель Shizu',
        devNowK: 'Цитата',
        visitTitle: 'С Новым годом!',
        visitSub: 'с наступившим, странник',
        visitTileK: 'Твои клики',
        petBtn: 'Погладить',
        giftTitle: 'Sakura Flower',
        giftNum: 'Коллекционный #70276',
        giftCta: 'Открыть в Telegram',
        toastPet: 'Сакура довольна ✿'
      },
      en: {
        sub: 'A visual novel about friends from MavAlliance & DBD crew whose casual evening in group chat turns into a mystery.',
        lyricsBtn: 'Lyrics',
        playlistMore: 'Full playlist',
        dlPrimary: 'Download shizu.zip',
        ghBtn: 'GitHub @Soldaze',
        aboutTitle: 'About release',
        teamTitle: 'Cast & Friends',
        filterAll: 'All',
        ghTitle: 'GitHub',
        ghSub: 'commits & release polish',
        ghReleaseLbl: 'Latest release',
        ghReleaseDate: 'Jan 1, 2027',
        linksTitle: 'Find us',
        devTitle: 'Developer',
        devOnline: 'online · creator of Shizu',
        devNowK: 'Quote',
        visitTitle: 'Happy New Year!',
        visitSub: 'welcome to 2027, wanderer',
        visitTileK: 'Your pets',
        petBtn: 'Pet sakura',
        giftTitle: 'Sakura Flower',
        giftNum: 'Collectible #70276',
        giftCta: 'Open in Telegram',
        toastPet: 'Sakura is happy ✿'
      }
    };

    const i18nNodes = [];
    function tEl(tag, cls, key) {
      const node = el(tag, cls, DICT[lang][key] || '');
      i18nNodes.push({ node, key });
      return node;
    }

    let revealDelay = 30;
    function rev(node, inc = 55) {
      node.classList.add('mw-reveal');
      node.style.setProperty('--mw-d', `${revealDelay}ms`);
      revealDelay += inc;
      return node;
    }

    function iconSvg(pathD, size = 18) {
      const ns = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(ns, 'svg');
      svg.setAttribute('width', String(size));
      svg.setAttribute('height', String(size));
      svg.setAttribute('viewBox', '0 0 24 24');
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', 'currentColor');
      svg.setAttribute('stroke-width', '2');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');
      svg.setAttribute('aria-hidden', 'true');
      const p = document.createElementNS(ns, 'path');
      p.setAttribute('d', pathD);
      svg.append(p);
      return svg;
    }

    const root = el('div', 'mw');
    root.id = 'm3e-root';

    const aura = el('div', 'mw-aura');
    aura.setAttribute('aria-hidden', 'true');
    root.append(aura);

    /* Toast */
    const toastEl = el('div', 'mw-toast');
    toastEl.setAttribute('role', 'status');
    let toastTimer = null;
    function showToast(msg) {
      toastEl.textContent = msg;
      toastEl.classList.add('is-visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toastEl.classList.remove('is-visible'), 2200);
    }

    /* ============================================================
       1. STICKY HEADER (.mw-top)
       ============================================================ */
    const topBar = el('header', 'mw-top');
    const logo = el('a', 'mw-logo');
    logo.href = '#mw-top';
    const logoImg = el('img');
    logoImg.src = PROFILE_CONFIG.ownerAvatar;
    logoImg.alt = PROFILE_CONFIG.ownerName;
    const logoTld = el('span', 'mw-logo-tld', '.vn');
    logo.append(logoImg, document.createTextNode('shizu'), logoTld);

    const topRight = el('div', 'mw-top-right');
    const topClockChip = el('div', 'mw-chip mw-chip-time');
    const topClockWrap = el('span', 'mw-chip-clock');
    const topHH = el('span', null, '00');
    const topColon = el('span', 'mw-chip-colon', ':');
    const topMM = el('span', null, '00');
    topClockWrap.append(topHH, topColon, topMM);
    const topTz = el('span', 'mw-chip-dim', 'МСК');
    const topPing = el('span', 'mw-chip-dim', '· — мс');
    topClockChip.append(topClockWrap, topTz, topPing);

    const langSwitch = el('div', 'mw-lang');
    langSwitch.dataset.lang = 'ru';
    const langThumb = el('span', 'mw-lang-thumb');
    const btnRu = el('button', 'is-active', 'RU');
    btnRu.type = 'button';
    const btnEn = el('button', null, 'EN');
    btnEn.type = 'button';
    langSwitch.append(langThumb, btnRu, btnEn);

    function setLang(next) {
      if (next === lang) return;
      const apply = () => {
        lang = next;
        langSwitch.dataset.lang = next;
        btnRu.classList.toggle('is-active', next === 'ru');
        btnEn.classList.toggle('is-active', next === 'en');
        i18nNodes.forEach(({ node, key }) => {
          if (DICT[lang][key] != null) node.textContent = DICT[lang][key];
        });
        updateClock();
        renderPing();
      };
      if (document.startViewTransition) {
        document.startViewTransition(apply);
      } else {
        apply();
      }
    }
    btnRu.addEventListener('click', () => setLang('ru'));
    btnEn.addEventListener('click', () => setLang('en'));

    topRight.append(topClockChip, langSwitch);
    topBar.append(logo, topRight);
    root.append(topBar);

    const shell = el('div', 'mw-shell');
    shell.id = 'mw-top';

    /* ============================================================
       2. HERO SECTION (.mw-hero)
       ============================================================ */
    const hero = el('section', 'mw-hero');
    const heroText = el('div', 'mw-hero-text');

    const h1 = rev(el('h1', 'mw-name'), 60);
    h1.setAttribute('aria-label', 'shizu');
    const heroWord = 'shizu';
    [...heroWord].forEach(ch => {
      const sp = el('span', 'mw-letter', ch === ' ' ? '\u00A0' : ch);
      sp.setAttribute('aria-hidden', 'true');
      h1.append(sp);
    });
    const dotSpan = el('span', 'mw-name-dot', '.');
    dotSpan.setAttribute('aria-hidden', 'true');
    h1.append(dotSpan);

    const giftBtn = el('button', 'mw-gift');
    giftBtn.type = 'button';
    giftBtn.setAttribute('aria-label', 'Sakura Flower #70276');
    const giftLottieBox = el('span', 'mw-gift-anim');
    giftBtn.append(giftLottieBox);
    h1.append(giftBtn);

    /* Exact metawka.xyz Liquid Glass Lens (SVG feDisplacementMap + capsule SDF + squash/stretch physics) */
    const svgNs = 'http://www.w3.org/2000/svg';
    const filterId = 'shizu-lens-filter';
    const lens = el('span', 'mw-lens');
    lens.setAttribute('aria-hidden', 'true');

    const lensSvg = document.createElementNS(svgNs, 'svg');
    lensSvg.setAttribute('width', '0');
    lensSvg.setAttribute('height', '0');
    const lensFilter = document.createElementNS(svgNs, 'filter');
    lensFilter.setAttribute('id', filterId);
    lensFilter.setAttribute('filterUnits', 'userSpaceOnUse');
    lensFilter.setAttribute('color-interpolation-filters', 'sRGB');
    const feImg = document.createElementNS(svgNs, 'feImage');
    feImg.setAttribute('preserveAspectRatio', 'none');
    feImg.setAttribute('result', 'map');
    const feDisp = document.createElementNS(svgNs, 'feDisplacementMap');
    feDisp.setAttribute('in', 'SourceGraphic');
    feDisp.setAttribute('in2', 'map');
    feDisp.setAttribute('scale', '0');
    feDisp.setAttribute('xChannelSelector', 'R');
    feDisp.setAttribute('yChannelSelector', 'G');
    lensFilter.append(feImg, feDisp);
    lensSvg.append(lensFilter);

    const lensGlass = el('span', 'mw-lens-glass');
    const lensView = el('span', 'mw-lens-view');
    lensView.style.inset = '-44px';
    lensView.style.filter = `url(#${filterId})`;
    const lensCopy = el('span', 'mw-lens-copy');
    [...heroWord].forEach(ch => {
      lensCopy.append(el('span', 'mw-letter', ch === ' ' ? '\u00A0' : ch));
    });
    lensCopy.append(el('span', 'mw-name-dot', '.'));
    lensView.append(lensCopy);
    lensGlass.append(lensView);
    lens.append(lensSvg, lensGlass);
    h1.append(lens);

    function buildCapsuleMap(w, h) {
      const a = h / 2;
      const s = 0.34 * h;
      const c = document.createElement('canvas');
      c.width = w;
      c.height = h;
      const ctx = c.getContext('2d');
      if (!ctx) return '';
      const img = ctx.createImageData(w, h);
      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const dx = x + 0.5 - w / 2;
          const dy = y + 0.5 - h / 2;
          const ox = Math.max(Math.abs(dx) - w / 2 + a, 0);
          const d = Math.hypot(ox, dy);
          const m = 1 - Math.sqrt(1 - Math.pow(1 - Math.min(1, Math.max(0, (a - d) / s)), 2) * 0.998);
          const idx = (y * w + x) * 4;
          img.data[idx] = 127.5 + (d ? (127.5 * Math.sign(dx) * ox * m) / d : 0);
          img.data[idx + 1] = 127.5 + (d ? (127.5 * dy * m) / d : 0);
          img.data[idx + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
      return c.toDataURL();
    }

    const lensSize = { w: 0, h: 0 };
    function updateLensSize(fontSize) {
      const w = Math.round(1.86 * fontSize);
      const h = Math.round(1.24 * fontSize);
      if (lensSize.w === w || w <= 0 || h <= 0) return;
      lensSize.w = w;
      lensSize.h = h;
      lens.style.width = `${w}px`;
      lens.style.height = `${h}px`;
      lensFilter.setAttribute('x', '0');
      lensFilter.setAttribute('y', '0');
      lensFilter.setAttribute('width', String(w + 88));
      lensFilter.setAttribute('height', String(h + 88));
      feImg.setAttribute('x', '44');
      feImg.setAttribute('y', '44');
      feImg.setAttribute('width', String(w));
      feImg.setAttribute('height', String(h));
      feImg.setAttribute('href', buildCapsuleMap(w, h));
      feDisp.setAttribute('scale', String(0.62 * fontSize));
    }

    if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const target = { x: 0, y: 0 };
      const cur = { x: 0, y: 0 };
      let rafLens = 0;
      let lensActive = false;

      const tickLens = () => {
        const dx = target.x - cur.x;
        const dy = target.y - cur.y;
        cur.x += 0.24 * dx;
        cur.y += 0.24 * dy;
        const { w, h } = lensSize;
        const squash = Math.min(0.14, Math.abs(dx) / 420);
        lens.style.transform = `translate(${cur.x - w / 2}px, ${cur.y - h / 2}px) scale(${1 + squash}, ${1 - 0.7 * squash})`;
        lensCopy.style.transform = `translate(${44 + w / 2 - 1.32 * cur.x}px, ${44 + h / 2 - 1.32 * cur.y}px) scale(1.32)`;
        if (lensActive || Math.abs(dx) + Math.abs(dy) > 0.4) {
          rafLens = requestAnimationFrame(tickLens);
        } else {
          rafLens = 0;
        }
      };

      const hideLens = () => {
        lensActive = false;
        lens.dataset.on = '';
      };

      const moveLens = e => {
        if (e.target && e.target.closest && e.target.closest('.mw-gift, .mw-status')) {
          hideLens();
          return;
        }
        const rect = h1.getBoundingClientRect();
        const dotEl = [...h1.querySelectorAll(':scope > .mw-name-dot')].pop();
        const dotRect = dotEl ? dotEl.getBoundingClientRect() : null;
        if (dotRect && e.clientX > dotRect.right + 24) {
          hideLens();
          return;
        }
        updateLensSize(parseFloat(getComputedStyle(h1).fontSize));
        target.x = e.clientX - rect.left;
        target.y = rect.height / 2 + (e.clientY - rect.top - rect.height / 2) * 0.28;
        lensCopy.style.width = `${h1.clientWidth}px`;
        if (!lensActive) {
          cur.x = target.x;
          cur.y = target.y;
          lensActive = true;
          lens.dataset.on = 'yes';
        }
        if (!rafLens) rafLens = requestAnimationFrame(tickLens);
      };

      h1.addEventListener('pointerdown', moveLens);
      h1.addEventListener('pointermove', moveLens);
      ['pointerleave', 'pointerup', 'pointercancel'].forEach(ev => {
        h1.addEventListener(ev, e => {
          if (ev !== 'pointerup' || e.pointerType !== 'mouse') hideLens();
        });
      });

      requestAnimationFrame(() => updateLensSize(parseFloat(getComputedStyle(h1).fontSize)));
    }

    const subP = rev(tEl('p', 'mw-sub', 'sub'), 60);

    /* M3E Wavy Audio Player with Real Audio & Synced LRC (LXNER — antisocial group) */
    const tracks = [
      {
        title: 'antisocial group',
        artist: 'LXNER',
        src: 'assets/m3e-track.mp3',
        cover: 'assets/m3e-cover.jpg',
        dur: 119,
        lrc: [
          [13.06, 'А-а-а'],
          [14.07, 'Тихо во тьме (У), только так чувствую себя живым'],
          [19.36, 'На руки кровь, на мою кожу огонь'],
          [21.50, 'Филю себя так легко, я (А-а)'],
          [24.47, 'Быть ненавидимым — для меня долг, у-у'],
          [28.57, 'Сорри, мой вайб — не клуб (Я), я не могу'],
          [32.39, 'В толпе, как будто в аду, antisocial group'],
          [36.16, 'Сорри, мой вайб — не клуб, я-я не могу'],
          [39.75, 'В толпе, как будто в аду, antisocial group (Я)'],
          [43.70, 'Где же найти ту самую?'],
          [45.76, 'Ye-yeah, bae, I\'m down to you'],
          [47.92, 'Подарю тебе всю жизнь свою'],
          [49.56, 'Я-я подарю жизнь, клянусь'],
          [51.21, 'Где же найти ту самую?'],
          [53.50, 'Ye-yeah, bae, I\'m down to you'],
          [55.58, 'Подарю тебе всю жизнь свою'],
          [56.82, 'Я-я подарю жизнь, клянусь (М-м, yeah)'],
          [61.01, 'Сорри, я тебя не знаю'],
          [63.64, 'I don\'t wanna fuck with you, \'cause I\'ma feel like dyin\' (Fuck with you, fuck with tou)'],
          [68.55, 'Покажи, что ты сгораешь (Fuck with you, fuck with you)'],
          [72.94, 'По-покажи мне (Я)'],
          [76.59, '(Я, покажи мне) Не получится сейчас — получится потом (А-а)'],
          [80.03, '(Где же найти ту самую?) Не получится ещё раз — всё равно'],
          [85.20, 'Сорри, мой вайб — не, сорри, мой вайб — не…'],
          [88.33, 'Со-сорри, мой вайб — не клуб (Я), я не могу'],
          [92.66, 'В толпе, как будто в аду, antisocial group'],
          [95.86, 'Сорри, мой вайб — не клуб, я-я не могу'],
          [99.46, 'В толпе, как будто в аду, antisocial group (Я)'],
          [103.64, 'Где же найти ту самую?'],
          [105.95, 'Ye-yeah, bae, I\'m down to you'],
          [107.35, 'Подарю тебе всю жизнь свою'],
          [109.29, 'Я-я подарю жизнь, клянусь'],
          [111.08, 'Где же найти ту самую?'],
          [112.80, 'Ye-yeah, bae, I\'m down to you'],
          [114.77, 'Подарю тебе всю жизнь свою'],
          [116.57, 'Я-я подарю жизнь, клянусь (М-м, yeah)']
        ]
      },
      {
        title: 'выдыхаю',
        artist: 'LXNER',
        src: 'assets/m3e-track-2.mp3',
        cover: 'assets/m3e-cover-2.jpg',
        dur: 110,
        lrc: [
          [11.05, 'You won\'t turn back, will you?'],
          [13.34, 'Эй (Воу), выдыхаю в потолок, давно не видел солнца (Fuck)'],
          [17.58, 'Но на мне чёрные очки, в лёгких горячий воздух (У, а)'],
          [21.01, 'Притворюсь, что мне не больно, учуяв твой запах'],
          [24.47, 'Сегодня ночью я курю, похуй, что будет завтра (Похуй)'],
          [27.68, 'Сегодня ночью я курю, мне жаль, что ты узнаешь (Ай)'],
          [31.36, 'После клуба fire, братик, нахуй твою стаю (А)'],
          [34.46, 'Воу-воу, нахуй твою стаю (Нахуй), нахуй твой стайл (Нахуй)'],
          [39.04, 'Нахуй тя, I\'m fucking tired (На—)'],
          [41.06, 'Дыши со мной в одном ритме, ты же так хотела (Воу)'],
          [44.64, 'У тя всего один шанс получить моё тело (Моё тело)'],
          [48.09, 'У тя всего один шанс на мои проблемы (Я)'],
          [51.58, 'Моя хата слева, ты так и остался мемом (Ай)'],
          [54.62, 'Я загоняюсь снова, сорри, детка, буду поздно'],
          [58.02, 'Новые картинки, все мои картинки — доллар (Я)'],
          [61.47, 'Все твои картинки нахуй, я вижу их насквозь (М-м)'],
          [65.14, 'Да, я open-minded, также верил людям раньше'],
          [68.73, 'Выдыхаю в потолок, давно не видел солнца (Fuck)'],
          [71.35, 'Но на мне чёрные очки, в лёгких горячий воздух (У, а)'],
          [75.05, 'Притворюсь, что мне не больно, учуяв твой запах'],
          [78.53, 'Сегодня ночью я курю, похуй, что будет завтра (Похуй)'],
          [82.08, 'Сегодня ночью я курю, мне жаль, что ты узнаешь (Ай)'],
          [85.67, 'После клуба fire, братик, нахуй твою стаю (А)'],
          [88.98, 'Воу-воу, нахуй твою стаю (Нахуй), нахуй твой стайл (Нахуй)'],
          [93.78, 'Нахуй тя, I\'m fucking tired (На—)'],
          [99.03, 'Встретимся, когда пойдёт дождь'],
          [104.11, 'alagen']
        ]
      },
      {
        title: 'Unplugged 2: Love Kills',
        artist: 'PHARAOH',
        src: null,
        cover: 'assets/brand/shizu-icon-512.png',
        dur: 194,
        lrc: [
          [0, 'С наступившим, странник.'],
          [6, 'Ночной плейлист разработки Shizu · 2026–2027.']
        ]
      }
    ];
    let trackIdx = 0;
    let isPlaying = false;
    let curSec = 0;
    let pendingSeek = null;

    const audioEl = new Audio();
    audioEl.preload = 'auto';
    audioEl.src = tracks[0].src;
    audioEl.volume = 0.15;

    const player = rev(el('div', 'mw-player'), 60);
    const pNow = el('div', 'mw-player-now');
    const pCover = el('img', 'mw-player-cover');
    pCover.src = tracks[0].cover;
    pCover.alt = tracks[0].title;
    pCover.onerror = () => { pCover.src = 'assets/brand/shizu-icon-512.png'; };

    const pMeta = el('div', 'mw-player-meta');
    const pHead = el('div', 'mw-player-head');
    const pTitle = el('span', 'mw-player-title', tracks[0].title);
    const pArtist = el('span', 'mw-player-artist', tracks[0].artist);
    pHead.append(pTitle, pArtist);

    const pBar = el('div', 'mw-music-bar');
    pBar.setAttribute('role', 'slider');
    pBar.setAttribute('aria-label', 'Позиция воспроизведения');
    const pCanvas = document.createElement('canvas');
    pCanvas.className = 'mw-wavy-canvas';
    pBar.append(pCanvas);
    const pTimes = el('div', 'mw-music-times');
    const pCurEl = el('span', null, formatSec(curSec));
    const pTotEl = el('span', null, formatSec(tracks[0].dur));
    pTimes.append(pCurEl, pTotEl);
    pMeta.append(pHead, pBar, pTimes);

    /* exteraGram WavySeekBar 1:1 port (springs, wave phase, buffer, handle morph, floating time bubble) */
    function createExteraSeekBar(hostEl, canvasEl, opts) {
      const LINE_WIDTH = 4;
      const AMPLITUDE = 3;
      const WAVELENGTH = 40;
      const PHASE_SPEED = 24;
      const RAMP = 0.1;
      const JUMP_STIFFNESS = 300;
      const JUMP_MIN_DELTA = 0.05;
      const HANDLE_WIDTH = 4;
      const HANDLE_DRAG_WIDTH = 2;
      const HANDLE_HEIGHT = 18;
      const HANDLE_GAP = 4;
      const EDGE = 2;
      const PAD_X = 6;
      const WAVE_STEP = 1.5;
      const BUBBLE_HEIGHT = 26;
      const BUBBLE_OFFSET = 30;
      const FAST_DAMPING = 0.6;
      const FAST_STIFFNESS = 800;

      const clamp01 = v => Math.max(0, Math.min(1, v));
      const lerp = (a, b, t) => a + (b - a) * t;

      function createSpring(dampingRatio, stiffness, initial, minChange = 0.01) {
        let value = initial;
        let velocity = 0;
        let target = initial;
        let active = false;
        const dampingCoeff = 2 * dampingRatio * Math.sqrt(stiffness);
        return {
          get value() { return value; },
          get active() { return active; },
          set(v) { value = v; target = v; velocity = 0; active = false; },
          animateTo(to, from) {
            if (from !== undefined) value = from;
            target = to;
            active = true;
          },
          step(dt) {
            if (!active) return false;
            const sub = 4;
            const h = dt / sub;
            for (let i = 0; i < sub; i++) {
              const accel = -stiffness * (value - target) - dampingCoeff * velocity;
              velocity += accel * h;
              value += velocity * h;
            }
            if (Math.abs(value - target) < minChange && Math.abs(velocity) < minChange * 10) {
              value = target;
              velocity = 0;
              active = false;
            }
            return true;
          }
        };
      }

      const amplitudeSpring = createSpring(1.0, 260, 0, 0.01);
      const handleSpring = createSpring(FAST_DAMPING, FAST_STIFFNESS, HANDLE_WIDTH, 0.01);
      const bubbleSpring = createSpring(FAST_DAMPING, FAST_STIFFNESS, 0, 0.01);
      const jumpSpring = createSpring(1.0, JUMP_STIFFNESS, 0, 0.001);

      let progress = 0;
      let bufferedProgress = 0;
      let playing = false;
      let dragging = false;
      let dragProgress = 0;
      let phase = 0;
      let lastTs = 0;
      let rafId = 0;

      const ctx = canvasEl.getContext('2d');
      const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      function targetAmplitude() {
        return playing && !dragging && !reducedMotion ? AMPLITUDE : 0;
      }

      function targetHandleWidth() {
        return dragging ? HANDLE_DRAG_WIDTH : HANDLE_WIDTH;
      }

      function scheduleFrame() {
        if (!rafId) rafId = requestAnimationFrame(render);
      }

      function needsFrames() {
        return (
          (playing && amplitudeSpring.value > 0.05 && !reducedMotion) ||
          amplitudeSpring.active ||
          handleSpring.active ||
          bubbleSpring.active ||
          jumpSpring.active
        );
      }

      function progressAtClientX(clientX) {
        const rect = hostEl.getBoundingClientRect();
        const start = rect.left + EDGE;
        const end = rect.right - EDGE;
        if (end <= start) return 0;
        return clamp01((clientX - start) / (end - start));
      }

      function drawRoundRect(c, x, y, w, h, r) {
        const rad = Math.min(r, w / 2, h / 2);
        c.beginPath();
        c.moveTo(x + rad, y);
        c.arcTo(x + w, y, x + w, y + h, rad);
        c.arcTo(x + w, y + h, x, y + h, rad);
        c.arcTo(x, y + h, x, y, rad);
        c.arcTo(x, y, x + w, y, rad);
        c.closePath();
      }

      function render(now) {
        rafId = 0;
        if (!document.body.contains(canvasEl)) return;

        const dt = lastTs ? Math.min(0.05, (now - lastTs) / 1000) : 0.016;
        lastTs = now;

        amplitudeSpring.step(dt);
        handleSpring.step(dt);
        bubbleSpring.step(dt);
        jumpSpring.step(dt);

        if (playing && !reducedMotion) {
          phase += dt * 2 * Math.PI * PHASE_SPEED / WAVELENGTH;
          if (phase > 2 * Math.PI * 1000) phase -= 2 * Math.PI * 1000;
        }

        if (ctx) {
          const cssW = canvasEl.clientWidth || (hostEl.clientWidth + PAD_X * 2) || 220;
          const cssH = canvasEl.clientHeight || 58;
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const bw = Math.round(cssW * dpr);
          const bh = Math.round(cssH * dpr);
          if (canvasEl.width !== bw || canvasEl.height !== bh) {
            canvasEl.width = bw;
            canvasEl.height = bh;
          }
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          ctx.clearRect(0, 0, cssW, cssH);

          const x0 = PAD_X + EDGE;
          const x1 = cssW - PAD_X - EDGE;
          const cy = cssH - 10;
          const p = dragging ? dragProgress : clamp01(progress + jumpSpring.value);
          const hx = lerp(x0, x1, p);
          const half = handleSpring.value / 2 + HANDLE_GAP;

          const waveColor = '#ebebeb';
          const trackColor = 'rgba(242, 241, 238, 0.16)';
          const bufferColor = 'rgba(242, 241, 238, 0.30)';
          const bubbleColor = 'rgba(235, 235, 235, 0.94)';
          const bubbleTextColor = '#0b0b10';

          ctx.lineWidth = LINE_WIDTH;
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';

          /* Inactive track & buffer */
          const startIn = Math.min(x1, hx + half);
          if (startIn < x1) {
            const bx = Math.min(x1, lerp(x0, x1, Math.max(bufferedProgress, p)));
            if (x1 - bx >= 0.5) {
              ctx.strokeStyle = trackColor;
              ctx.beginPath();
              ctx.moveTo(startIn, cy);
              ctx.lineTo(x1, cy);
              ctx.stroke();
            }
            if (bx > startIn) {
              ctx.strokeStyle = bufferColor;
              ctx.beginPath();
              ctx.moveTo(startIn, cy);
              ctx.lineTo(bx, cy);
              ctx.stroke();
            }
          }

          /* Active sine wave */
          const endA = hx - half;
          if (endA > x0) {
            const ramp = p < RAMP ? p / RAMP : p > 1 - RAMP ? (1 - p) / RAMP : 1;
            const amp = amplitudeSpring.value * clamp01(ramp);
            ctx.strokeStyle = waveColor;
            ctx.beginPath();
            if (amp < 0.25) {
              ctx.moveTo(x0, cy);
              ctx.lineTo(endA, cy);
            } else {
              const k = (2 * Math.PI) / WAVELENGTH;
              ctx.moveTo(x0, cy + amp * Math.sin(x0 * k + phase));
              for (let x = x0 + WAVE_STEP; x < endA; x += WAVE_STEP) {
                ctx.lineTo(x, cy + amp * Math.sin(x * k + phase));
              }
              ctx.lineTo(endA, cy + amp * Math.sin(endA * k + phase));
            }
            ctx.stroke();
          }

          /* Morphing vertical handle */
          const hw = handleSpring.value;
          const hh = HANDLE_HEIGHT;
          ctx.fillStyle = waveColor;
          drawRoundRect(ctx, hx - hw / 2, cy - hh / 2, hw, hh, hw / 2);
          ctx.fill();

          /* Floating time bubble while dragging */
          const bAlpha = clamp01(bubbleSpring.value);
          if (bAlpha > 0.01 && opts.getTimeLabel) {
            const label = opts.getTimeLabel(p);
            if (label) {
              ctx.save();
              ctx.font = '700 13px Onest, system-ui, sans-serif';
              const textW = ctx.measureText(label).width;
              const pillW = textW + 20;
              const pillH = BUBBLE_HEIGHT;
              const left = Math.max(2, Math.min(cssW - pillW - 2, hx - pillW / 2));
              const top = cy - BUBBLE_OFFSET - pillH / 2 + 2;
              const scale = 0.6 + 0.4 * bAlpha;

              ctx.translate(left + pillW / 2, top + pillH);
              ctx.scale(scale, scale);
              ctx.translate(-(left + pillW / 2), -(top + pillH));

              ctx.globalAlpha = bAlpha;
              ctx.fillStyle = bubbleColor;
              drawRoundRect(ctx, left, top, pillW, pillH, pillH / 2);
              ctx.fill();

              ctx.fillStyle = bubbleTextColor;
              ctx.textAlign = 'center';
              ctx.textBaseline = 'middle';
              ctx.fillText(label, left + pillW / 2, top + pillH / 2 + 0.5);
              ctx.restore();
            }
          }
        }

        if (needsFrames()) {
          scheduleFrame();
        } else {
          lastTs = 0;
        }
      }

      hostEl.addEventListener('pointerdown', e => {
        dragging = true;
        dragProgress = progressAtClientX(e.clientX);
        jumpSpring.set(0);
        hostEl.setPointerCapture(e.pointerId);
        handleSpring.animateTo(targetHandleWidth());
        amplitudeSpring.animateTo(targetAmplitude());
        bubbleSpring.animateTo(1);
        if (opts.onDrag) opts.onDrag(dragProgress);
        scheduleFrame();
      });

      hostEl.addEventListener('pointermove', e => {
        if (!dragging) return;
        dragProgress = progressAtClientX(e.clientX);
        if (opts.onDrag) opts.onDrag(dragProgress);
        scheduleFrame();
      });

      function endDrag(commit, clientX) {
        if (!dragging) return;
        if (clientX !== undefined) dragProgress = progressAtClientX(clientX);
        dragging = false;
        handleSpring.animateTo(targetHandleWidth());
        amplitudeSpring.animateTo(targetAmplitude());
        bubbleSpring.animateTo(0);
        if (commit) {
          progress = dragProgress;
          if (opts.onSeek) opts.onSeek(dragProgress);
        }
        scheduleFrame();
      }

      hostEl.addEventListener('pointerup', e => endDrag(true, e.clientX));
      hostEl.addEventListener('pointercancel', () => endDrag(false));

      if (window.ResizeObserver) {
        const ro = new ResizeObserver(() => scheduleFrame());
        ro.observe(hostEl);
      }

      scheduleFrame();

      return {
        isDragging: () => dragging,
        setProgress(p, animated = true) {
          const next = clamp01(p);
          if (!animated) jumpSpring.set(0);
          if (progress !== next) {
            if (animated && !dragging && Math.abs(progress - next) >= JUMP_MIN_DELTA) {
              jumpSpring.animateTo(0, progress + jumpSpring.value - next);
            }
            progress = next;
            if (!dragging) scheduleFrame();
          }
        },
        setBufferedProgress(bp) {
          const next = clamp01(bp);
          if (bufferedProgress !== next) {
            bufferedProgress = next;
            scheduleFrame();
          }
        },
        setPlaying(isOn, animated = true) {
          if (playing === isOn && (animated || amplitudeSpring.value === targetAmplitude())) return;
          playing = isOn;
          const target = targetAmplitude();
          if (animated) amplitudeSpring.animateTo(target);
          else amplitudeSpring.set(target);
          lastTs = 0;
          scheduleFrame();
        }
      };
    }

    function getActiveDur() {
      const tr = tracks[trackIdx];
      return (tr.src && Number.isFinite(audioEl.duration) && audioEl.duration > 0) ? audioEl.duration : tr.dur;
    }

    const seekBar = createExteraSeekBar(pBar, pCanvas, {
      getTimeLabel: p => formatSec(p * getActiveDur()),
      onDrag: p => {
        curSec = p * getActiveDur();
        pCurEl.textContent = formatSec(curSec);
        syncLyricsUi();
      },
      onSeek: p => {
        const dur = getActiveDur();
        curSec = p * dur;
        const tr = tracks[trackIdx];
        if (tr.src) {
          if (audioEl.readyState >= 1) {
            audioEl.currentTime = curSec;
            pendingSeek = null;
          } else {
            pendingSeek = curSec;
          }
        }
        syncPlayerUi(false);
      }
    });

    const lyricsBtn = el('button', 'mw-player-lyrics-btn');
    lyricsBtn.type = 'button';
    lyricsBtn.append(iconSvg('M4 6h16M4 12h12M4 18h8', 15), tEl('span', null, 'lyricsBtn'));

    const playBtn = el('button', 'mw-music-play');
    playBtn.type = 'button';
    playBtn.setAttribute('aria-label', 'Воспроизведение / Пауза');
    playBtn.append(buildPlayIconSvg(false));

    pNow.append(pCover, pMeta, lyricsBtn, playBtn);

    const lyricsFold = el('div', 'mw-lyrics-fold');
    const lyricsInner = el('div', 'mw-lyrics-inner');
    const lyricsViewport = el('div', 'mw-lyrics');
    const lyricsTrack = el('div', 'mw-lyrics-track');
    lyricsViewport.append(lyricsTrack);
    lyricsInner.append(lyricsViewport);
    lyricsFold.append(lyricsInner);

    let lyricNodes = [];
    let renderedTrackIdx = -1;

    function buildLyricsLines() {
      const tr = tracks[trackIdx];
      renderedTrackIdx = trackIdx;
      lyricsTrack.classList.remove('ready');
      lyricsTrack.style.transform = '';
      lyricsTrack.innerHTML = '';
      lyricNodes = (tr.lrc || []).map(([t, text]) => {
        const p = document.createElement('p');
        p.textContent = text;
        p.addEventListener('click', () => {
          curSec = t;
          if (tr.src) {
            if (!audioEl.src.endsWith(tr.src)) audioEl.src = tr.src;
            audioEl.volume = 0.15;
            if (audioEl.readyState >= 1) {
              audioEl.currentTime = t;
              pendingSeek = null;
            } else {
              pendingSeek = t;
            }
            if (!isPlaying) {
              isPlaying = true;
              audioEl.play().catch(() => { isPlaying = false; syncPlayerUi(); });
            }
          } else if (!isPlaying) {
            isPlaying = true;
          }
          syncPlayerUi();
        });
        lyricsTrack.append(p);
        return { t, p };
      });
    }

    function syncLyricsUi() {
      if (renderedTrackIdx !== trackIdx) buildLyricsLines();
      if (!lyricNodes.length) return;
      let activeIdx = -1;
      for (let i = 0; i < lyricNodes.length; i++) {
        if (curSec >= lyricNodes[i].t) activeIdx = i;
        else break;
      }
      lyricNodes.forEach((item, i) => item.p.classList.toggle('on', i === activeIdx));
      if (lyricsFold.classList.contains('open')) {
        const focusIdx = activeIdx >= 0 ? activeIdx : 0;
        const targetEl = lyricNodes[focusIdx].p;
        if (targetEl.offsetHeight > 0) {
          const offset = 54 - (targetEl.offsetTop + targetEl.offsetHeight / 2);
          lyricsTrack.style.transform = `translateY(${offset.toFixed(1)}px)`;
          if (!lyricsTrack.classList.contains('ready')) {
            requestAnimationFrame(() => lyricsTrack.classList.add('ready'));
          }
        }
      }
    }

    const moreBtn = el('button', 'mw-player-more');
    moreBtn.type = 'button';
    const moreLeft = el('span', 'mw-player-more-left');
    moreLeft.append(tEl('span', null, 'playlistMore'), el('span', 'mw-pill-count', String(tracks.length)));
    const moreArrow = el('span', 'mw-player-arrow', '↓');
    moreBtn.append(moreLeft, moreArrow);

    const plFold = el('div', 'mw-playlist-fold');
    const plInner = el('div', 'mw-playlist-inner');
    const plList = el('div', 'mw-playlist-list');
    const plButtons = [];

    function syncPlayerUi(animateSeek = true) {
      const tr = tracks[trackIdx];
      const dur = getActiveDur();
      pTitle.textContent = tr.title;
      pArtist.textContent = tr.artist;
      pCover.src = tr.cover || 'assets/brand/shizu-icon-512.png';
      pTotEl.textContent = formatSec(dur);
      pCurEl.textContent = formatSec(curSec);
      seekBar.setProgress(dur ? curSec / dur : 0, animateSeek);
      seekBar.setPlaying(isPlaying, true);
      player.classList.toggle('playing', isPlaying);
      playBtn.innerHTML = '';
      playBtn.append(buildPlayIconSvg(isPlaying));
      plButtons.forEach((b, i) => b.classList.toggle('is-active', i === trackIdx));
      syncLyricsUi();
    }

    function updateBuffered() {
      const tr = tracks[trackIdx];
      if (!tr.src || !Number.isFinite(audioEl.duration) || audioEl.duration <= 0) {
        seekBar.setBufferedProgress(0);
        return;
      }
      if (audioEl.buffered && audioEl.buffered.length > 0) {
        const end = audioEl.buffered.end(audioEl.buffered.length - 1);
        seekBar.setBufferedProgress(end / audioEl.duration);
      }
    }

    audioEl.addEventListener('progress', updateBuffered);
    audioEl.addEventListener('loadedmetadata', () => {
      if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
        tracks[trackIdx].dur = Math.round(audioEl.duration);
        if (plButtons[trackIdx]) {
          const dEl = plButtons[trackIdx].querySelector('.mw-playlist-item__d');
          if (dEl) dEl.textContent = formatSec(tracks[trackIdx].dur);
        }
        if (pendingSeek != null) {
          audioEl.currentTime = pendingSeek;
          curSec = pendingSeek;
          pendingSeek = null;
        }
        updateBuffered();
        syncPlayerUi(false);
      }
    });
    audioEl.addEventListener('timeupdate', () => {
      if (tracks[trackIdx].src && !seekBar.isDragging()) {
        curSec = audioEl.currentTime;
        updateBuffered();
        syncPlayerUi(true);
      }
    });
    audioEl.addEventListener('ended', () => {
      if (tracks[trackIdx].src) {
        audioEl.currentTime = 0;
        curSec = 0;
        audioEl.play().catch(() => { isPlaying = false; syncPlayerUi(false); });
      }
    });

    function selectTrack(i, autoPlay) {
      trackIdx = i;
      curSec = 0;
      seekBar.setBufferedProgress(0);
      const tr = tracks[i];
      if (tr.src) {
        if (!audioEl.src.endsWith(tr.src)) audioEl.src = tr.src;
        audioEl.currentTime = 0;
        audioEl.volume = 0.15;
        if (autoPlay) {
          isPlaying = true;
          audioEl.play().catch(() => { isPlaying = false; syncPlayerUi(false); });
        } else {
          isPlaying = false;
          audioEl.pause();
        }
      } else {
        audioEl.pause();
        isPlaying = Boolean(autoPlay);
      }
      syncPlayerUi(false);
    }

    tracks.forEach((tr, i) => {
      const item = el('button', i === 0 ? 'mw-playlist-item is-active' : 'mw-playlist-item');
      item.type = 'button';
      item.append(
        el('span', 'mw-playlist-item__t', `${tr.artist} — ${tr.title}`),
        el('span', 'mw-playlist-item__d', formatSec(tr.dur))
      );
      item.addEventListener('click', () => selectTrack(i, true));
      plButtons.push(item);
      plList.append(item);
    });
    plInner.append(plList);
    plFold.append(plInner);

    playBtn.addEventListener('click', () => {
      const tr = tracks[trackIdx];
      isPlaying = !isPlaying;
      if (tr.src) {
        if (isPlaying) {
          audioEl.volume = 0.15;
          audioEl.play().catch(() => { isPlaying = false; syncPlayerUi(); });
        } else {
          audioEl.pause();
        }
      }
      syncPlayerUi();
    });
    lyricsBtn.addEventListener('click', () => {
      const open = lyricsFold.classList.toggle('open');
      lyricsBtn.classList.toggle('on', open);
      if (open) {
        requestAnimationFrame(() => syncLyricsUi());
        setTimeout(() => syncLyricsUi(), 220);
      }
    });
    moreBtn.addEventListener('click', () => {
      const open = plFold.classList.toggle('open');
      moreBtn.classList.toggle('open', open);
    });

    syncPlayerUi(false);
    const playerTick = setInterval(() => {
      if (!document.body.contains(player)) {
        audioEl.pause();
        clearInterval(playerTick);
        return;
      }
      if (isPlaying && !seekBar.isDragging() && !tracks[trackIdx].src) {
        curSec += 0.25;
        if (curSec >= tracks[trackIdx].dur) {
          selectTrack((trackIdx + 1) % tracks.length, true);
        } else {
          syncPlayerUi(true);
        }
      }
    }, 250);

    player.append(pNow, lyricsFold, moreBtn, plFold);

    /* 3-col Hero Segmented Tags */
    const heroTags = rev(el('div', 'mw-hero-tags'), 55);
    [
      ['M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5', 'Ren\'Py 8.5.3', 'Визуальная новелла\nПортативная сборка'],
      ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75', 'MavAlliance', 'Арки сюжета\nДрузья и лор'],
      ['M13 2L3 14h9l-1 8 10-12h-9l1-8z', 'Движники DBD', 'Ночные катки\nФонарики и туман']
    ].forEach(([d, title, sub]) => {
      const tag = el('div', 'mw-hero-tag');
      const ico = el('div', 'mw-hero-tag__ico');
      ico.append(iconSvg(d, 19));
      tag.append(ico, el('div', 'mw-hero-tag__title', title), el('div', 'mw-hero-tag__sub', sub));
      heroTags.append(tag);
    });

    /* Connected Pill CTA Pair */
    const heroCta = rev(el('div', 'mw-hero-cta'), 55);
    const ctaDl = el('a', 'mw-cta-btn mw-cta-btn--primary');
    ctaDl.href = PROFILE_CONFIG.downloadUrl;
    ctaDl.rel = 'noopener';
    const ctaDlL = el('span', 'mw-cta-btn__left');
    ctaDlL.append(svgUse('i-download'), tEl('span', null, 'dlPrimary'));
    ctaDl.append(ctaDlL, el('span', 'mw-cta-btn__arrow', '↗'));

    const ctaGh = el('a', 'mw-cta-btn mw-cta-btn--ghost');
    ctaGh.href = PROFILE_CONFIG.repoUrl;
    ctaGh.target = '_blank';
    ctaGh.rel = 'noopener';
    const ctaGhL = el('span', 'mw-cta-btn__left');
    ctaGhL.append(svgUse('i-github'), tEl('span', null, 'ghBtn'));
    ctaGh.append(ctaGhL, el('span', 'mw-cta-btn__arrow', '↗'));

    heroCta.append(ctaDl, ctaGh);
    heroText.append(h1, subP, player, heroTags, heroCta);

    /* Hero Right: Sticky Circular Avatar + Rotating SVG Ring + Sticker */
    const heroArt = rev(el('div', 'mw-hero-art'), 60);
    const stage = el('div', 'mw-avatar-stage');

    const ns = 'http://www.w3.org/2000/svg';
    const ringSvg = document.createElementNS(ns, 'svg');
    ringSvg.setAttribute('class', 'mw-ring');
    ringSvg.setAttribute('viewBox', '0 0 220 220');
    ringSvg.setAttribute('aria-hidden', 'true');
    const defs = document.createElementNS(ns, 'defs');
    const ringPath = document.createElementNS(ns, 'path');
    ringPath.setAttribute('id', 'mw-ring-path');
    ringPath.setAttribute('d', 'M 110,110 m -94,0 a 94,94 0 1,1 188,0 a 94,94 0 1,1 -188,0');
    defs.append(ringPath);
    const ringText = document.createElementNS(ns, 'text');
    const ringTp = document.createElementNS(ns, 'textPath');
    ringTp.setAttribute('href', '#mw-ring-path');
    ringTp.textContent = 'SHIZU · SOL DAZE · 2027 · MATERIAL 3 · SHIZU · :3 · ';
    ringText.append(ringTp);
    ringSvg.append(defs, ringText);

    const avaBox = el('div', 'mw-avatar');
    const avaImg = el('img');
    avaImg.src = PROFILE_CONFIG.ownerAvatar;
    avaImg.alt = 'Sol daze`';
    avaBox.append(avaImg);

    avaBox.addEventListener('pointermove', e => {
      const r = avaBox.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      avaBox.style.transform = `perspective(700px) rotateX(${(-y * 14).toFixed(2)}deg) rotateY(${(x * 14).toFixed(2)}deg) scale(1.02)`;
    });
    avaBox.addEventListener('pointerleave', () => {
      avaBox.style.transform = '';
    });

    function spawnBurst(x, y, char = '✿') {
      const p = el('span', 'mw-paw', char);
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      document.body.append(p);
      setTimeout(() => p.remove(), 860);
    }

    const stickers = [':3', '✿', '27', 'uwu'];
    let stickerIdx = 0;
    const stickerBtn = el('button', 'mw-sticker', stickers[0]);
    stickerBtn.type = 'button';
    stickerBtn.setAttribute('aria-label', 'Стикер');
    stickerBtn.addEventListener('click', e => {
      stickerIdx = (stickerIdx + 1) % stickers.length;
      stickerBtn.textContent = stickers[stickerIdx];
      spawnBurst(e.clientX, e.clientY, '✦');
    });

    stage.append(ringSvg, avaBox, stickerBtn);
    heroArt.append(stage);
    hero.append(heroText, heroArt);
    shell.append(hero);

    /* ============================================================
       3. INFINITE MARQUEE (.mw-marquee)
       ============================================================ */
    const marquee = el('div', 'mw-marquee');
    marquee.setAttribute('aria-hidden', 'true');
    const track = el('div', 'mw-marquee-track');
    const marqueeWords = ['Shizu', 'Ren\'Py', 'MavAlliance', 'Движники DBD', 'Material 3', 'Visual Novel', 'Sol daze', '2027'];
    for (let copy = 0; copy < 2; copy++) {
      marqueeWords.forEach((word, idx) => {
        track.append(
          el('span', idx % 3 === 0 ? 'mw-marquee-item is-solid' : 'mw-marquee-item', word),
          el('span', 'mw-marquee-star', '✦')
        );
      });
    }
    marquee.append(track);
    shell.append(marquee);

    /* ============================================================
       4. 12-COLUMN BENTO GRID (.mw-bento)
       ============================================================ */
    const bento = el('div', 'mw-bento');

    /* Row 1A: About Release (span 4) */
    const aboutCard = rev(el('section', 'mw-card mw-c-about'), 50);
    const aboutHead = el('div', 'mw-card-head');
    aboutHead.append(tEl('h2', 'mw-card-label', 'aboutTitle'), el('span', 'mw-card-meta', 'v1.0'));
    const factsDl = el('dl', 'mw-facts');
    [
      ['Движок', 'Ren\'Py 8.5.3'],
      ['Платформа', 'Windows (portable)'],
      ['Сообщества', 'MavAlliance · DBD'],
      ['Архив', 'shizu.zip']
    ].forEach(([k, v]) => {
      const f = el('div', 'mw-fact');
      f.append(el('dt', null, k), el('dd', null, v));
      factsDl.append(f);
    });
    aboutCard.append(aboutHead, factsDl);

    /* Row 1B: Cast / Members (span 8) */
    const teamCard = rev(el('section', 'mw-card mw-c-stack'), 50);
    const teamHead = el('div', 'mw-card-head');
    const teamCountMeta = el('span', 'mw-card-meta', '8 чел.');
    const filterWrap = el('div', 'mw-filter-pills');
    const teamGrid = el('div', 'mw-skills');
    let activeFilter = 'all';
    const filterBtns = [];

    [['all', 'Все', 'filterAll'], ['MavAlliance', 'MavAlliance', null], ['Движники DBD', 'DBD', null]].forEach(([val, lbl, i18nKey], i) => {
      const b = i18nKey ? tEl('button', i === 0 ? 'mw-filter-pill is-active' : 'mw-filter-pill', i18nKey) : el('button', 'mw-filter-pill', lbl);
      b.type = 'button';
      b.addEventListener('click', () => {
        activeFilter = val;
        filterBtns.forEach(x => x.classList.remove('is-active'));
        b.classList.add('is-active');
        [...teamGrid.children].forEach(card => {
          const srv = card.dataset.server || '';
          card.hidden = !(val === 'all' || srv.includes(val) || (val === 'MavAlliance' && srv === 'Evil'));
        });
      });
      filterBtns.push(b);
      filterWrap.append(b);
    });

    const teamTitleWrap = el('div', 'mw-card-head');
    teamTitleWrap.style.gap = '10px';
    teamTitleWrap.append(tEl('h2', 'mw-card-label', 'teamTitle'), teamCountMeta);
    teamHead.append(teamTitleWrap, filterWrap);
    teamCard.append(teamHead, teamGrid);

    /* Row 2: GitHub (span 12) */
    const ghCard = rev(el('section', 'mw-card mw-c-github'), 50);
    const ghHead = el('div', 'mw-card-head');
    ghHead.append(tEl('h2', 'mw-card-label', 'ghTitle'), el('span', 'mw-card-meta', '@Soldaze'));

    const ghTop = el('div', 'mw-gh-top');
    const ghLeft = el('div');
    const ghTotal = el('div', 'mw-gh-total');
    const ghTotalNum = el('b', null, '2027');
    ghTotal.append(ghTotalNum, tEl('span', null, 'ghSub'));

    const ghStats = el('dl', 'mw-gh-stats');
    [
      ['v1.0', 'Релиз'],
      ['8', 'Участников'],
      ['5', 'Арок сюжета'],
      ['2026', 'Начало разработки']
    ].forEach(([val, lbl]) => {
      const s = el('div', 'mw-gh-stat');
      s.append(el('dd', null, val), el('dt', null, lbl));
      ghStats.append(s);
    });
    ghLeft.append(ghTotal, ghStats);

    /* Signature 28x7 Contribution Dot Matrix */
    const ghCalWrap = el('div', 'mw-gh-cal-wrap');
    const ghCal = el('div', 'mw-gh-cal');
    const levels = [0, 0, 1, 0, 2, 1, 3, 0, 1, 2, 4, 2, 1, 0, 2, 3, 1, 0, 1, 2, 3, 4, 2, 1, 0, 3, 4, 3];
    for (let i = 0; i < 28 * 7; i++) {
      const cell = document.createElement('i');
      const lv = levels[(i * 7 + (i % 5) * 3) % levels.length];
      if (lv > 0) cell.dataset.l = String(lv);
      ghCal.append(cell);
    }
    ghCalWrap.append(ghCal);
    ghTop.append(ghLeft, ghCalWrap);

    const ghRepos = el('div', 'mw-gh-repos');
    function renderCommitCards(list) {
      ghRepos.innerHTML = '';
      list.slice(0, 4).forEach(c => {
        const a = el('a', 'mw-gh-repo');
        a.href = c.url || PROFILE_CONFIG.repoUrl;
        a.target = '_blank';
        a.rel = 'noopener';
        const top = el('div', 'mw-gh-repo-top');
        top.append(
          el('span', 'mw-gh-repo-name', c.message || 'Update Shizu'),
          el('span', 'mw-gh-repo-sha', `#${c.sha || 'main'}`)
        );
        const foot = el('div', 'mw-gh-repo-foot');
        foot.append(el('span', null, c.author || PROFILE_CONFIG.ownerName), el('span', null, c.date || '2026'));
        a.append(top, foot);
        ghRepos.append(a);
      });
    }
    renderCommitCards(PROFILE_CONFIG.fallbackCommits);

    const ghRelease = el('a', 'mw-gh-release');
    ghRelease.href = PROFILE_CONFIG.downloadUrl;
    ghRelease.rel = 'noopener';
    const relLeft = el('span');
    relLeft.append(tEl('span', null, 'ghReleaseLbl'), el('strong', null, 'shizu.zip · v1.0'));
    ghRelease.append(relLeft, tEl('span', null, 'ghReleaseDate'));

    ghCard.append(ghHead, ghTop, ghRepos, ghRelease);

    /* Row 3A: Links (span 4) */
    const linksCard = rev(el('section', 'mw-card mw-c-links'), 50);
    linksCard.append(tEl('h2', 'mw-card-label', 'linksTitle'));
    const linksList = el('div', 'mw-links');
    [
      [PROFILE_CONFIG.downloadUrl, 'shizu.zip', 'Скачать игру', 'i-download', null, false],
      [PROFILE_CONFIG.repoUrl, '@Soldaze/shizu', 'GitHub репозиторий', 'i-github', null, true],
      [`${PROFILE_CONFIG.repoUrl}/releases`, 'Releases', 'Сборки и обновления', null, 'M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16zM3.27 6.96L12 12.01l8.73-5.05M12 22.08V12', true],
      [`https://discord.com/users/${PROFILE_CONFIG.ownerDiscordId}`, 'Sol daze`', 'Discord профиль', 'i-discord', null, true]
    ].forEach(([href, name, sub, icoId, pathD, ext]) => {
      const a = el('a', 'mw-link');
      a.href = href;
      a.rel = 'noopener';
      if (ext) a.target = '_blank';
      const left = el('div', 'mw-link-left');
      const ico = el('div', 'mw-link-ico');
      ico.append(icoId ? svgUse(icoId) : iconSvg(pathD, 18));
      const txt = el('div');
      txt.append(el('div', 'mw-link-name', name), el('div', 'mw-link-sub', sub));
      left.append(ico, txt);
      a.append(left, el('span', 'mw-link-arr', '↗'));
      linksList.append(a);
    });
    linksCard.append(linksList);

    /* Row 3B: Developer / Discord-style Card (span 5) */
    const devCard = rev(el('section', 'mw-card mw-c-dc'), 50);
    devCard.append(tEl('h2', 'mw-card-label', 'devTitle'));

    const dcUser = el('div', 'mw-dc-user');
    const dcAva = el('div', 'mw-dc-ava');
    const dcAvaImg = el('img');
    dcAvaImg.src = PROFILE_CONFIG.ownerAvatar;
    dcAvaImg.alt = 'Sol daze`';
    dcAva.append(dcAvaImg, document.createElement('i'));
    const dcMeta = el('div');
    dcMeta.append(el('div', 'mw-dc-name', 'Sol daze`'), tEl('div', 'mw-dc-status', 'devOnline'));
    dcUser.append(dcAva, dcMeta);

    const dcNow = el('div', 'mw-dc-now');
    dcNow.append(el('div', 'mw-dc-now-ico', '✿'));
    const dcNowTxt = el('div');
    dcNowTxt.append(
      tEl('div', 'mw-dc-now-k', 'devNowK'),
      el('div', 'mw-dc-now-v', PROFILE_CONFIG.ownerStatus)
    );
    dcNow.append(dcNowTxt);

    const dcNotes = el('div', 'mw-dc-notes');
    const n1 = el('div', 'mw-dc-note');
    n1.innerHTML = '<strong>О проекте:</strong> В прошлый Новый год я решил заняться Shizu. От одной задумки до реализации — это был огромный труд. Всех с наступившим Новым годом!';
    const n2 = el('div', 'mw-dc-note');
    n2.innerHTML = '<strong>О дизайне:</strong> Эта страница вдохновлена человеком, который показал мне Material 3 дизайн — metawka.';
    dcNotes.append(n1, n2);

    devCard.append(dcUser, dcNow, dcNotes);

    /* Row 3C: Inverted Accent Card (span 3) */
    const visitCard = rev(el('section', 'mw-card mw-c-visit'), 50);
    visitCard.append(tEl('h2', 'mw-card-label', 'visitTitle'));

    const visitMid = el('div');
    visitMid.append(el('div', 'mw-visit-big', '2027'), tEl('div', 'mw-visit-sub', 'visitSub'));

    let petCount = 127;
    try {
      const saved = parseInt(localStorage.getItem('shizu_m3_pets') || '', 10);
      if (!Number.isNaN(saved) && saved >= 0) petCount = saved;
    } catch {}
    let sessionPets = 0;

    const visitTile = el('dl', 'mw-visit-tile');
    const sessionPetsEl = el('dd', null, '0');
    visitTile.append(tEl('dt', null, 'visitTileK'), sessionPetsEl);

    const petBtn = el('button', 'mw-pet');
    petBtn.type = 'button';
    const petLeft = el('span', 'mw-pet-left');
    petLeft.append(document.createTextNode('✿'), tEl('span', null, 'petBtn'));
    const petCountEl = el('span', 'mw-pet-count', String(petCount));
    petBtn.append(petLeft, petCountEl);

    function doPet(e) {
      petCount += 1;
      sessionPets += 1;
      petCountEl.textContent = String(petCount);
      sessionPetsEl.textContent = String(sessionPets);
      try { localStorage.setItem('shizu_m3_pets', String(petCount)); } catch {}
      if (e && e.clientX) spawnBurst(e.clientX, e.clientY, '✿');
      showToast(DICT[lang].toastPet);
    }
    petBtn.addEventListener('click', doPet);
    avaBox.addEventListener('click', doPet);

    visitCard.append(visitMid, visitTile, petBtn);

    bento.append(aboutCard, teamCard, ghCard, linksCard, devCard, visitCard);
    shell.append(bento);

    root.append(shell);

    /* ============================================================
       5. FOOTER (.mw-footer)
       ============================================================ */
    const footer = el('footer', 'mw-footer');
    const fRow = el('div', 'mw-footer-row');
    const fLeft = el('a');
    fLeft.href = PROFILE_CONFIG.repoUrl;
    fLeft.target = '_blank';
    fLeft.rel = 'noopener noreferrer';
    fLeft.append(
      document.createTextNode('shizu '),
      el('span', 'mw-accent', '>>'),
      document.createTextNode(' Sol daze` :3')
    );
    const fCredits = el('div', 'mw-footer-credits');
    fCredits.append(el('span', null, 'opensource ◡ created at january 2027\'th'));
    fRow.append(fLeft, fCredits);
    footer.append(fRow);
    root.append(footer);

    /* ============================================================
       6. MODALS (METAWKA 1:1 SAKURA FLOWER #70276 + MEMBER PROFILE)
       ============================================================ */
    const giftOverlay = el('div', 'mw-modal-overlay');
    const giftCard = el('div', 'mw-gift-card');
    const giftHero = el('div', 'mw-gift-hero');

    const giftBgSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    giftBgSvg.setAttribute('class', 'mw-gift-bg');
    giftBgSvg.setAttribute('viewBox', '0 0 420 280');
    giftBgSvg.setAttribute('preserveAspectRatio', 'xMidYMid slice');
    giftBgSvg.setAttribute('aria-hidden', 'true');
    giftBgSvg.innerHTML = [
      '<defs>',
      '<radialGradient id="shizuGiftGrad" cx="50%" cy="50%" fx="50%" fy="50%" r="69.65%" gradientTransform="translate(0.5,0.5),scale(0.6667,1),rotate(90),translate(-0.5,-0.5)">',
      '<stop stop-color="#9d74c1" offset="0%"/>',
      '<stop stop-color="#794da0" offset="100%"/>',
      '</radialGradient>',
      '<filter id="shizuPatternTint"><feFlood flood-color="#3e0a6b"/><feComposite in2="SourceGraphic" operator="in"/></filter>',
      '<image id="shizuGiftPat" x="0" y="0" width="100" height="100" href="assets/sakura-pattern.png"/>',
      '<g id="shizuFullPat">',
      '<g opacity="0.21" transform="translate(140.6,13.8)"><use href="#shizuGiftPat" transform="scale(0.3)"/></g>',
      '<g opacity="0.21" transform="translate(249.5,13.8)"><use href="#shizuGiftPat" transform="scale(0.3)"/></g>',
      '<g opacity="0.22" transform="translate(291.9,102.8)"><use href="#shizuGiftPat" transform="scale(0.3)"/></g>',
      '<g opacity="0.22" transform="translate(98.2,102.8)"><use href="#shizuGiftPat" transform="scale(0.3)"/></g>',
      '<g opacity="0.22" transform="translate(276.3,176.2)"><use href="#shizuGiftPat" transform="scale(0.277)"/></g>',
      '<g opacity="0.12" transform="translate(196.1,188.6)"><use href="#shizuGiftPat" transform="scale(0.277)"/></g>',
      '<g opacity="0.22" transform="translate(116.0,176.2)"><use href="#shizuGiftPat" transform="scale(0.277)"/></g>',
      '<g opacity="0.19" transform="translate(355.1,79.3)"><use href="#shizuGiftPat" transform="scale(0.225)"/></g>',
      '<g opacity="0.26" transform="translate(292.1,52.1)"><use href="#shizuGiftPat" transform="scale(0.225)"/></g>',
      '<g opacity="0.15" transform="translate(334.1,17.5)"><use href="#shizuGiftPat" transform="scale(0.225)"/></g>',
      '<g opacity="0.15" transform="translate(198.8,-5.8)"><use href="#shizuGiftPat" transform="scale(0.225)"/></g>',
      '<g opacity="0.15" transform="translate(63.4,17.5)"><use href="#shizuGiftPat" transform="scale(0.225)"/></g>',
      '<g opacity="0.26" transform="translate(105.4,52.1)"><use href="#shizuGiftPat" transform="scale(0.225)"/></g>',
      '<g opacity="0.17" transform="translate(42.4,79.3)"><use href="#shizuGiftPat" transform="scale(0.225)"/></g>',
      '<g opacity="0.17" transform="translate(72.8,155.9)"><use href="#shizuGiftPat" transform="scale(0.225)"/></g>',
      '<g opacity="0.11" transform="translate(49.4,205.6)"><use href="#shizuGiftPat" transform="scale(0.225)"/></g>',
      '<g opacity="0.11" transform="translate(344.2,205.6)"><use href="#shizuGiftPat" transform="scale(0.225)"/></g>',
      '<g opacity="0.15" transform="translate(337.2,155.9)"><use href="#shizuGiftPat" transform="scale(0.225)"/></g>',
      '</g>',
      '</defs>',
      '<rect x="0" y="0" width="420" height="280" fill="url(#shizuGiftGrad)"/>',
      '<use href="#shizuFullPat" filter="url(#shizuPatternTint)"/>'
    ].join('');

    const giftModalLottie = el('div', 'mw-gift-model');
    const giftClose = el('button', 'mw-modal-close', '×');
    giftClose.type = 'button';
    giftHero.append(
      giftBgSvg,
      giftModalLottie,
      tEl('div', 'mw-gift-title', 'giftTitle'),
      tEl('div', 'mw-gift-num', 'giftNum'),
      giftClose
    );

    const giftTable = document.createElement('table');
    giftTable.className = 'mw-gift-table';
    const tbody = document.createElement('tbody');
    [
      ['Модель', 'Lunaris', '1.5%'],
      ['Фон', 'Grape', '1.5%'],
      ['Узор', 'Banner', '0.3%'],
      ['Выпущено', '88 383 / 93 115', null]
    ].forEach(([k, v, rarity]) => {
      const tr = document.createElement('tr');
      const th = document.createElement('th');
      th.textContent = k;
      const td = document.createElement('td');
      td.textContent = v;
      if (rarity) {
        const mk = document.createElement('mark');
        mk.textContent = rarity;
        td.append(mk);
      }
      tr.append(th, td);
      tbody.append(tr);
    });
    giftTable.append(tbody);

    const giftOpen = tEl('a', 'mw-gift-open', 'giftCta');
    giftOpen.href = 'https://t.me/nft/sakuraflower-70276';
    giftOpen.target = '_blank';
    giftOpen.rel = 'noopener';
    giftCard.append(giftHero, giftTable, giftOpen);
    giftOverlay.append(giftCard);

    giftBtn.addEventListener('click', () => giftOverlay.classList.add('is-open'));
    giftClose.addEventListener('click', () => giftOverlay.classList.remove('is-open'));
    giftOverlay.addEventListener('click', e => { if (e.target === giftOverlay) giftOverlay.classList.remove('is-open'); });

    /* Member Modal */
    const memOverlay = el('div', 'mw-modal-overlay');
    const memCard = el('div', 'mw-member-card');
    const memClose = el('button', 'mw-modal-close', '✕');
    memClose.type = 'button';
    const memHead = el('div', 'mw-member-head');
    const memAva = el('div', 'mw-member-ava');
    const memMeta = el('div');
    const memName = el('h3', 'mw-member-name');
    const memHandle = el('div', 'mw-member-handle');
    memMeta.append(memName, memHandle);
    memHead.append(memAva, memMeta);
    const memBio = el('div', 'mw-member-bio');
    const memTags = el('div', 'mw-member-tags');
    memCard.append(memClose, memHead, memBio, memTags);
    memOverlay.append(memCard);

    function openMemberModal(m) {
      const name = getMemberDisplayName(m);
      const user = getMemberUsername(m);
      const ava = getMemberAvatar(m);
      memAva.innerHTML = '';
      if (ava) {
        const img = el('img');
        img.src = ava;
        img.alt = '';
        img.onerror = () => { memAva.textContent = initials(name); };
        memAva.append(img);
      } else {
        memAva.textContent = initials(name);
      }
      memName.textContent = name;
      memHandle.textContent = [user, m.server].filter(Boolean).join(' · ');
      memBio.textContent = m.desc || 'Участник визуальной новеллы Shizu.';
      memTags.innerHTML = '';
      if (Array.isArray(m.tags)) {
        m.tags.forEach(tg => memTags.append(el('span', null, tg)));
      }
      memOverlay.classList.add('is-open');
    }

    memClose.addEventListener('click', () => memOverlay.classList.remove('is-open'));
    memOverlay.addEventListener('click', e => { if (e.target === memOverlay) memOverlay.classList.remove('is-open'); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        giftOverlay.classList.remove('is-open');
        memOverlay.classList.remove('is-open');
      }
    });

    root.append(giftOverlay, memOverlay, toastEl);
    document.body.append(root);

    /* ============================================================
       8. LIVE CLOCK, LOTTIE SAKURA, MEMBERS & COMMITS FETCH
       ============================================================ */
    let lastPingMs = null;
    function renderPing() {
      const unit = lang === 'en' ? 'ms' : 'мс';
      topPing.textContent = lastPingMs != null ? `· ${lastPingMs} ${unit}` : `· — ${unit}`;
    }

    function measurePing() {
      if (!document.body.contains(root)) return;
      const t0 = performance.now();
      fetch(`${location.pathname}?_ping=${Date.now()}`, { method: 'HEAD', cache: 'no-store' })
        .then(() => {
          lastPingMs = Math.max(1, Math.round(performance.now() - t0));
          renderPing();
        })
        .catch(() => {
          renderPing();
        });
    }

    function formatMskOffset(now) {
      const offsetMin = -now.getTimezoneOffset();
      const utcHours = offsetMin / 60;
      if (lang === 'en') {
        const sign = utcHours >= 0 ? '+' : '';
        return Number.isInteger(utcHours) ? `UTC${sign}${utcHours}` : `UTC${sign}${utcHours.toFixed(1)}`;
      }
      const mskDiff = utcHours - 3;
      if (mskDiff === 0) return 'МСК';
      const sign = mskDiff > 0 ? '+' : '';
      return Number.isInteger(mskDiff) ? `МСК${sign}${mskDiff}` : `МСК${sign}${mskDiff.toFixed(1)}`;
    }

    function updateClock() {
      if (!document.body.contains(root)) return;
      const now = new Date();
      topHH.textContent = String(now.getHours()).padStart(2, '0');
      topMM.textContent = String(now.getMinutes()).padStart(2, '0');
      topTz.textContent = formatMskOffset(now);
    }
    updateClock();
    measurePing();
    const clockTimer = setInterval(() => {
      if (!document.body.contains(root)) { clearInterval(clockTimer); return; }
      updateClock();
    }, 15000);
    const pingTimer = setInterval(() => {
      if (!document.body.contains(root)) { clearInterval(pingTimer); return; }
      measurePing();
    }, 30000);

    if (window.lottie) {
      fetch('assets/sakura-m3e.json')
        .then(r => r.ok ? r.json() : fetch('assets/sakura.json').then(f => f.ok ? f.json() : null))
        .then(data => {
          if (!data) return;
          const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          [giftLottieBox, giftModalLottie].forEach(container => {
            window.lottie.loadAnimation({
              container,
              renderer: 'svg',
              loop: !reduced,
              autoplay: !reduced,
              animationData: JSON.parse(JSON.stringify(data)),
              rendererSettings: { preserveAspectRatio: 'xMidYMid meet', progressiveLoad: true }
            });
          });
        })
        .catch(() => {});
    }

    fetchMembers().then(list => {
      if (!list.length) return;
      teamCountMeta.textContent = `${list.length} чел.`;
      teamGrid.innerHTML = '';
      list.forEach((m, idx) => {
        const name = getMemberDisplayName(m);
        const user = getMemberUsername(m);
        const avaUrl = getMemberAvatar(m);

        const btn = el('button', 'mw-skill');
        btn.type = 'button';
        btn.dataset.server = m.server || '';
        btn.hidden = !(activeFilter === 'all' || (m.server || '').includes(activeFilter) || (activeFilter === 'MavAlliance' && m.server === 'Evil'));

        const ava = el('div', 'mw-skill-ava');
        if (avaUrl) {
          const img = el('img');
          img.src = avaUrl;
          img.alt = '';
          img.loading = 'lazy';
          img.onerror = () => { ava.textContent = initials(name); };
          ava.append(img);
        } else {
          ava.textContent = initials(name);
        }

        const body = el('div', 'mw-skill-body');
        const top = el('div', 'mw-skill-top');
        top.append(el('span', 'mw-skill-name', name));
        if (user) top.append(el('span', 'mw-skill-ver', user));
        body.append(top, el('div', 'mw-skill-desc', m.role || m.desc || 'Участник Shizu'));

        const lvl = el('div', 'mw-skill-lvl');
        const bars = el('div', 'mw-bars');
        const activeBars = isOwnerMember(m) ? 3 : (idx % 2 === 0 ? 3 : 2);
        for (let b = 0; b < 3; b++) {
          const bar = document.createElement('i');
          if (b < activeBars) bar.className = 'on';
          bars.append(bar);
        }
        lvl.append(bars, el('span', 'mw-skill-srv', m.server === 'Движники DBD' ? 'DBD' : (m.server || 'Shizu')));

        btn.append(ava, body, lvl);
        btn.addEventListener('click', () => openMemberModal(m));
        teamGrid.append(btn);
      });
    });

    fetchCommits().then(loaded => {
      if (loaded.length) {
        renderCommitCards(loaded);
      }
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
    rBrand.append(buildLostikBrandSvg());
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
