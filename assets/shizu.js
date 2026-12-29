(() => {
  'use strict';

  const CONFIG = {
    locale: 'ru-RU',
    membersApi: 'https://shizu.reineemedia.workers.dev/',
    download: {
      url: 'https://github.com/Soldaze/shizu/releases/download/game/shizu.zip',
      version: '',
      platform: '',
      size: ''
    },
    repo:     { url: 'https://github.com/Soldaze/Shizu' }
  };

  const $  = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const pad = n => String(n).padStart(2, '0');

  function el(tag, cls, text){
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function initials(name){
    if (!name) return 'U';
    return name.trim().split(/\s+/).slice(0, 2).map(w => w[0]).join('').toUpperCase();
  }

  function safeUrl(raw){
    if (!raw) return null;
    try {
      const u = new URL(raw, location.href);
      return (u.protocol === 'https:' || u.protocol === 'http:') ? u.href : null;
    } catch { return null; }
  }

  const snackbar = $('#snackbar');
  let snackTimer;
  function toast(msg){
    snackbar.textContent = msg;
    snackbar.classList.add('is-visible');
    clearTimeout(snackTimer);
    snackTimer = setTimeout(() => snackbar.classList.remove('is-visible'), 3500);
  }

  const PENDING_MSG = {
    download: 'Ссылка на скачивание появится после релиза.',
    repo: 'Ссылка на репозиторий пока не указана.'
  };
  function bindLinks(){
    $$('[data-link]').forEach(a => {
      const key = a.dataset.link;
      const url = safeUrl(CONFIG[key] && CONFIG[key].url);
      if (url){
        a.href = url;
        a.rel = 'noopener';
        if (key === 'repo') a.target = '_blank';
        a.removeAttribute('aria-disabled');
        a.removeAttribute('role');
      } else {
        a.removeAttribute('href');
        a.setAttribute('role', 'button');
        a.setAttribute('aria-disabled', 'true');
        a.tabIndex = 0;
        a.addEventListener('click', e => { e.preventDefault(); toast(PENDING_MSG[key]); });
        a.addEventListener('keydown', e => {
          if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); toast(PENDING_MSG[key]); }
        });
      }
    });
  }

  function renderDownloadMeta(){
    const dl = $('#download-meta');
    if (!dl) return;
    const d = CONFIG.download;
    const rows = [['Версия', d.version], ['Платформа', d.platform], ['Размер', d.size]].filter(r => r[1]);
    if (rows.length){
      rows.forEach(([k, v]) => {
        const g = el('div');
        g.append(el('dt', null, k), el('dd', null, v));
        dl.append(g);
      });
      dl.hidden = false;
    }
  }

  function initClock(){
    const loc = CONFIG.locale;
    let fDate, fTime, fZone;
    try {
      fDate = new Intl.DateTimeFormat(loc, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
      fTime = new Intl.DateTimeFormat(loc, { hour: '2-digit', minute: '2-digit' });
      fZone = new Intl.DateTimeFormat(loc, { timeZoneName: 'short' });
    } catch {}
    const plural = new Intl.PluralRules('ru');
    const DAYS = { one: 'день', few: 'дня', many: 'дней', other: 'дня' };

    const dateEl = $('#today-date'), timeEl = $('#today-time');
    const nyLabel = $('#ny-label'), nyValue = $('#ny-value'), yearEl = $('#year');

    function tick(){
      const now = new Date();
      const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
      const hh = pad(now.getHours()), mm = pad(now.getMinutes());

      dateEl.textContent = fDate ? fDate.format(now) : now.toLocaleDateString();
      dateEl.dateTime = `${y}-${pad(m + 1)}-${pad(d)}`;

      let zone = '';
      if (fZone && fZone.formatToParts){
        const p = fZone.formatToParts(now).find(x => x.type === 'timeZoneName');
        zone = p ? p.value : '';
      }
      timeEl.textContent = (fTime ? fTime.format(now) : `${hh}:${mm}`) + (zone ? ' · ' + zone : '');
      timeEl.dateTime = `${y}-${pad(m + 1)}-${pad(d)}T${hh}:${mm}`;

      if (m === 0 && d === 1){
        nyLabel.textContent = 'Сегодня';
        nyValue.textContent = 'Новый год!';
      } else {
        const n = Math.round((Date.UTC(y + 1, 0, 1) - Date.UTC(y, m, d)) / 86400000);
        nyLabel.textContent = 'До Нового года';
        nyValue.textContent = `${n} ${DAYS[plural.select(n)]}`;
      }
      if (yearEl) yearEl.textContent = y;
    }

    function schedule(){
      const now = new Date();
      const wait = 60000 - (now.getSeconds() * 1000 + now.getMilliseconds()) + 50;
      setTimeout(() => { tick(); schedule(); }, wait);
    }
    tick(); schedule();
    document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
    window.addEventListener('focus', tick);
  }

  let sakuraAnimationInstance = null;

  async function loadThemedSakura(){
    const response = await fetch('assets/sakura-main.json');
    if (response.ok) return await response.json();
    const fallback = await fetch('assets/sakura.json');
    if (!fallback.ok) throw new Error('Sakura unavailable');
    return window.themeSakura(await fallback.json());
  }
  async function initSakuraLottie(){
    const container = $('#hero-sakura-lottie');
    if (!container) return;

    if (!window.lottie) {
      console.warn('Lottie player не загружен');
      return;
    }

    if (sakuraAnimationInstance) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    sakuraAnimationInstance = window.lottie.loadAnimation({
      container: container,
      renderer: 'svg',
      loop: !prefersReducedMotion,
      autoplay: !prefersReducedMotion,
      animationData: await loadThemedSakura(),
      rendererSettings: {
        preserveAspectRatio: 'xMidYMid meet',
        progressiveLoad: true,
        hideOnTransparent: true
      }
    });

    const flowerBtn = $('#hero-flower-btn');
    if (flowerBtn) {
      flowerBtn.addEventListener('click', () => {
        if (sakuraAnimationInstance) {
          sakuraAnimationInstance.setSpeed(1.4);
          flowerBtn.style.transform = 'scale(1.15) rotate(15deg)';
          setTimeout(() => {
            flowerBtn.style.transform = '';
            sakuraAnimationInstance.setSpeed(1.0);
          }, 600);
        }
      });
      flowerBtn.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          flowerBtn.click();
        }
      });
    }
  }

  const activeGlitchElements = new WeakSet();
  function startGlitchCipher(element){
    if (!element || activeGlitchElements.has(element)) return;
    activeGlitchElements.add(element);
    const words = ['MavAlliance', 'Движники DBD', 'Evil'];
    element.setAttribute('aria-label', words.join(' · '));
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let index = 0, frame = 0, timer;
    function tick(){

      if (!element.isConnected) return;
      if (reduced.matches) {
        element.textContent = words.join(' · ');
        element.classList.remove('is-scrambling', 'is-evil');
        return;
      }
      if (document.hidden) { timer = setTimeout(tick, 1000); return; }
      const word = words[index];
      element.classList.toggle('is-evil', word === 'Evil');
      element.classList.toggle('is-scrambling', frame < word.length + 4);
      if (frame < word.length + 4) {
        const typed = Math.max(0, frame - 3);
        const noise = ['░', '/', '_', '#'][Math.floor(Math.random() * 4)];
        element.textContent = word.slice(0, typed) + (typed < word.length ? noise : '');
        frame++;
        timer = setTimeout(tick, Math.random() < 0.2 ? 230 : 55 + Math.random() * 55);
      } else {
        element.textContent = word;
        index = (index + 1) % words.length;
        frame = 0;
        timer = setTimeout(tick, 1600 + Math.random() * 2200);
      }
    }
    const stop = () => { clearTimeout(timer); activeGlitchElements.delete(element); element.removeEventListener('stop-glitch', stop); };
    element.addEventListener('stop-glitch', stop);
    timer = setTimeout(tick, 0);
  }

  let blindTimer;
  function triggerDbdBlindEffect(){
    const overlay = $('#dbd-blind-overlay');
    if (!overlay) return;
    clearTimeout(blindTimer);

    overlay.classList.remove('is-active');
    void overlay.offsetWidth;
    overlay.classList.add('is-active');

    blindTimer = setTimeout(() => {
      overlay.classList.remove('is-active');
    }, 950);
  }

  const dialogContainer = $('#profile-dialog-container');
  const dialogScrim     = $('#profile-dialog-scrim');
  const dialogCloseBtn  = $('#dialog-close-btn');

  let lastActiveElement = null;
  let profileCloseTimer = null;
  let profileOpenFrame = null;

  function populateAvatar(container, user, sizeClass = '') {
    container.innerHTML = '';
    container.className = 'avatar ' + sizeClass;
    if (user.tone) container.dataset.tone = user.tone;

    const discordProfile = user.discordProfile || {};
    const imgUrl = safeUrl(discordProfile.avatar_url || user.avatar);

    if (imgUrl) {
      const img = el('img');
      img.src = imgUrl;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.onerror = () => {
        container.innerHTML = '';
        container.textContent = initials(user.name);
      };
      container.append(img);
    } else {
      container.textContent = initials(user.name);
      container.setAttribute('aria-hidden', 'true');
    }
  }

  function openProfile(participant, triggerEl){
    clearTimeout(profileCloseTimer);
    cancelAnimationFrame(profileOpenFrame);
    lastActiveElement = triggerEl || document.activeElement;

    const discord = participant.discordProfile || {};
    const displayName = discord.global_name || participant.name;
    const username = discord.username ? `@${discord.username}` : '';

    populateAvatar($('#dialog-avatar'), participant, 'avatar--dialog dialog-avatar');
    $('#dialog-user-name').textContent = displayName;
    $('#dialog-user-username').textContent = username;
    $('#dialog-user-username').hidden = !username;
    const server = $('#dialog-user-server');
    server.dispatchEvent(new Event('stop-glitch'));
    server.classList.remove('is-scrambling', 'is-evil');
    server.removeAttribute('aria-label');
    const isSolDaze = participant.special === 'glitch-cipher' || participant.discordId === '648848722452545557';
    server.classList.toggle('glitch-server-badge', isSolDaze || participant.tone === 'dbd');
    server.textContent = isSolDaze ? 'MavAlliance' : (participant.server || '');
    if (isSolDaze) startGlitchCipher(server);
    $('#dialog-bio-text').textContent  = participant.desc;

    if (participant.special === 'dbd-blind' || participant.name === 'Анастасия') triggerDbdBlindEffect();

    dialogContainer.hidden = false;
    profileOpenFrame = requestAnimationFrame(() => {
      dialogScrim.classList.add('is-open');
      dialogContainer.classList.add('is-open');
    });

    dialogCloseBtn.focus();
    document.body.style.overflow = 'hidden';
  }

  function closeProfile(){
    clearTimeout(profileCloseTimer);
    cancelAnimationFrame(profileOpenFrame);
    $$('.glitch-server-badge', dialogContainer).forEach(node => node.dispatchEvent(new Event('stop-glitch')));
    dialogScrim.classList.remove('is-open');
    dialogContainer.classList.remove('is-open');
    document.body.style.overflow = '';

    profileCloseTimer = setTimeout(() => {
      dialogContainer.hidden = true;
      if (lastActiveElement && typeof lastActiveElement.focus === 'function') {
        lastActiveElement.focus();
      }
    }, 350);
  }

  dialogCloseBtn.addEventListener('click', closeProfile);
  dialogScrim.addEventListener('click', closeProfile);
  document.addEventListener('keydown', e => {
    if (dialogContainer.hidden) return;
    if (e.key === 'Escape') closeProfile();
    if (e.key === 'Tab') {
      const controls = $$('button, summary, a[href], [tabindex="0"]', dialogContainer).filter(node => node.getClientRects().length);
      const first = controls[0], last = controls[controls.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  async function fetchMembersWithDiscord(){
    try {
      const res = await fetch(CONFIG.membersApi, { credentials: 'omit', signal: AbortSignal.timeout(10000) });
      if (res.ok) {
        const data = await res.json();
        if (data.members && data.members.length > 0) {
          return data.members;
        }
      }
    } catch (e) {
      console.warn('[Members] Серверный API недоступен, загрузка локальной конфигурации members.json...');
    }

    toast('Discord недоступен. Показаны сохранённые участники.');
    try {
      const localRes = await fetch('members.json');
      if (localRes.ok) {
        const localData = await localRes.json();
        return (localData.members || []).map(m => ({
          ...m,
          discordProfile: {
            id: m.discordId,
            username: m.name,
            global_name: m.name,
            avatar_url: `https://cdn.discordapp.com/embed/avatars/${Number(BigInt(m.discordId || '0') % 5n)}.png`,
            profile_url: `https://discord.com/users/${m.discordId}`
          }
        }));
      }
    } catch {}

    return [];
  }

  async function renderParticipants(){
    const grid = $('#participants-grid');
    grid.innerHTML = '';

    const members = await fetchMembersWithDiscord();

    members.forEach((p, idx) => {
      const isSolDaze = p.special === 'glitch-cipher' || p.discordId === '648848722452545557';
      let cardClass = 'player-card m3-stagger-item';
      if (isSolDaze) cardClass += ' player-card--sol-special';

      const card = el('button', cardClass);
      card.type = 'button';
      card.style.setProperty('--stagger', idx);
      card.setAttribute('aria-haspopup', 'dialog');
      card.setAttribute('aria-label', `Открыть профиль: ${p.name}`);

      const top = el('div', 'player-card__top');
      const av = el('div', 'avatar player-card__avatar');
      populateAvatar(av, p, 'player-card__avatar');

      const action = el('span', 'player-card__action-hint');
      action.innerHTML = '<svg width="20" height="20" aria-hidden="true"><use href="#i-arrow-right"/></svg>';

      top.append(av, action);

      const info = el('div', 'player-card__info');

      const discord = p.discordProfile || {};
      const displayName = discord.global_name || p.name;
      const usernameText = discord.username ? `@${discord.username}` : '';

      const name = el('h3', 'player-card__name', displayName);
      const userTag = el('span', 'player-card__discord-user', usernameText);
      userTag.hidden = !usernameText;

      const serverEl = el('span', isSolDaze || p.tone === 'dbd' ? 'player-card__server glitch-server-badge' : 'player-card__server', isSolDaze ? 'MavAlliance' : (p.server || ''));
      if (isSolDaze) startGlitchCipher(serverEl);

      info.append(name, userTag, serverEl);

      card.append(top, info);

      card.addEventListener('click', () => openProfile(p, card));
      grid.append(card);
    });
  }

  function initScrollReveal(){
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      $$('.m3-reveal').forEach(el => el.classList.add('is-revealed'));
      return;
    }

    if (!('IntersectionObserver' in window)) {
      $$('.m3-reveal').forEach(el => el.classList.add('is-revealed'));
      return;
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
        } else {
          entry.target.classList.remove('is-revealed');
        }
      });
    }, {
      rootMargin: '0px 0px -40px 0px',
      threshold: 0.1
    });

    $$('.m3-reveal').forEach(node => observer.observe(node));
  }

  bindLinks();
  renderDownloadMeta();
  initClock();
  initSakuraLottie();
  renderParticipants();
  initScrollReveal();

})();
