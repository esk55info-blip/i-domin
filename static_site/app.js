/* Standalone Vanilla JS for I CINEMA & I CHAT (Zero Build / Zero Frameworks) */
(function () {
  'use strict';

  var CINEMA_IMG = '/images/showcase_i_cinema_1797924212475.jpg';
  var CHAT_IMG = '/images/showcase_i_chat_live_1797930506493.jpg';
  var CHAT_URL = 'https://chat.i-cinema.live';
  var DIRECT_DOWNLOAD_URL = 'https://i-cinema.live/app#download';

  var HOME_TITLE = 'I CINEMA & I CHAT — تجربة السينما العائلية والدردشة المؤقتة';
  var HOME_DESC = 'منظومة متكاملة تجمع بين مكتبة I CINEMA العائلية للأفلام والمسلسلات وتطبيق I CHAT للدردشة السرية بالرسائل المؤقتة.';
  var APP_TITLE = 'I CINEMA | تحميل التطبيق المباشر — Watch Movies & Series';
  var APP_DESC = 'شاهد أحدث الأفلام والمسلسلات بجودة سينمائية فائقة على تطبيق السينما (I CINEMA). حمّل التطبيق الآن مباشرة.';
  var ROBOTS_INDEX = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  var ROBOTS_NOINDEX = 'noindex, nofollow';

  var ICONS = {
    film: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M7 3v18"/><path d="M3 7.5h4"/><path d="M3 12h18"/><path d="M3 16.5h4"/><path d="M17 3v18"/><path d="M17 7.5h4"/><path d="M17 16.5h4"/></svg>';
    },
    message: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>';
    },
    send: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>';
    },
    instagram: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="20" x="2" y="2" rx="5" ry="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/></svg>';
    },
    xlogo: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>';
    },
    download: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>';
    },
    external: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/></svg>';
    },
    tv: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="20" height="15" x="2" y="7" rx="2" ry="2"/><polyline points="17 2 12 7 7 2"/></svg>';
    },
    shield: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/></svg>';
    },
    globe: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/></svg>';
    },
    userPlus: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" x2="19" y1="8" y2="14"/><line x1="22" x2="16" y1="11" y2="11"/></svg>';
    },
    gamepad: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="6" x2="10" y1="11" y2="11"/><line x1="8" x2="8" y1="9" y2="13"/><line x1="15" x2="15.01" y1="12" y2="12"/><line x1="18" x2="18.01" y1="10" y2="10"/><path d="M17.32 5H6.68a4 4 0 0 0-3.978 3.59c-.006.052-.01.101-.017.152C2.604 9.416 2 14.456 2 16a3 3 0 0 0 3 3c1 0 1.5-.5 2-1l1.414-1.414A2 2 0 0 1 9.828 16h4.344a2 2 0 0 1 1.414.586L17 18c.5.5 1 1 2 1a3 3 0 0 0 3-3c0-1.545-.604-6.584-.685-7.258-.007-.05-.011-.1-.017-.151A4 4 0 0 0 17.32 5z"/></svg>';
    },
    arrowUpLeft: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 17 7 7"/><path d="M7 17V7h10"/></svg>';
    },
    arrowRight: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="m12 5 7 7-7 7"/></svg>';
    },
    users: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>';
    },
    sparkles: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/></svg>';
    },
    home: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>';
    },
    close: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
    },
    smartphone: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="14" height="20" x="5" y="2" rx="2" ry="2"/><path d="M12 18h.01"/></svg>';
    },
    checkCircle: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/></svg>';
    },
    check: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>';
    },
    share: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"/><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"/></svg>';
    },
    star: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="#FACC15" stroke="#FACC15" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>';
    },
    play: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="#020F17" stroke="#020F17" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="6 3 20 12 6 21 6 3"/></svg>';
    },
    loader: function (cls) {
      return '<svg class="icon spin ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg>';
    },
    user: function (cls) {
      return '<svg class="icon ' + cls + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>';
    }
  };

  var SOCIAL_LINKS = [
    { id: 'chat', label: 'بوابة الشات', href: CHAT_URL, icon: ICONS.message('icon-sm') },
    { id: 'telegram', label: 'تيليجرام', href: 'https://t.me', icon: ICONS.send('icon-sm') },
    { id: 'instagram', label: 'إنستغرام', href: 'https://instagram.com', icon: ICONS.instagram('icon-sm') },
    { id: 'x', label: 'منصة X', href: 'https://x.com', icon: ICONS.xlogo('icon-sm') }
  ];

  var BRAND_SEQ = [
    { id: 'pause-1', key: 'brand', en: '', ar: '', duration: 5000, visible: false, yellow: false, label: 'العودة إلى الأعلى' },
    { id: 'chat', key: 'chat', en: 'CHAT', ar: 'الشات', duration: 4000, visible: true, yellow: true, label: 'الانتقال إلى قسم الشات' },
    { id: 'pause-2', key: 'brand', en: '', ar: '', duration: 5000, visible: false, yellow: false, label: 'العودة إلى الأعلى' },
    { id: 'cinema', key: 'cinema', en: 'CINEMA', ar: 'السينما', duration: 4000, visible: true, yellow: false, label: 'الانتقال إلى قسم السينما' }
  ];

  var state = {
    route: { mode: 'home' },
    activeSection: 'hero',
    drawerOpen: false,
    brandStep: 1,
    brandPaused: false,
    brandTimer: null,
    work: null,
    workLoading: false,
    workNotFound: false,
    workError: false,
    appStatus: 'checking',
    openingApp: false,
    copied: false,
    downloadStarted: false,
    probeCleanup: null,
    fetchSeq: 0,
    scrollObserver: null
  };

  function esc(val) {
    return String(val == null ? '' : val)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeUrl(val) {
    if (!val || typeof val !== 'string') return '';
    var t = val.trim();
    if (/^https?:\/\//i.test(t)) return t;
    if (t.charAt(0) === '/' && t.charAt(1) !== '/') return t;
    return '';
  }

  function resolveRoute(pathname, search) {
    var cleanPath = (pathname || '/').replace(/\/+$/, '') || '/';
    var params = new URLSearchParams(search || '');
    var dl = params.get('download');

    if (cleanPath === '/app' || dl === '1' || dl === 'true') {
      return { mode: 'app' };
    }

    if (cleanPath.indexOf('/watch/') === 0) {
      var rawSlug = cleanPath.slice('/watch/'.length);
      var decoded = '';
      try {
        decoded = decodeURIComponent(rawSlug).trim();
      } catch (_e) {
        return { mode: 'share', invalidRoute: true, overrides: {} };
      }
      if (!decoded) return { mode: 'share', invalidRoute: true, overrides: {} };

      var fullMatch = decoded.match(/^(movie|tv)-(.+)-((?:19|20)\d{2})$/i);
      if (fullMatch) {
        return {
          mode: 'share',
          type: fullMatch[1].toLowerCase(),
          query: fullMatch[2].replace(/[-_]+/g, ' ').trim(),
          year: fullMatch[3],
          overrides: {}
        };
      }
      var typeMatch = decoded.match(/^(movie|tv)-(.+)$/i);
      if (typeMatch) {
        return {
          mode: 'share',
          type: typeMatch[1].toLowerCase(),
          query: typeMatch[2].replace(/[-_]+/g, ' ').trim(),
          overrides: {}
        };
      }
      return {
        mode: 'share',
        query: decoded.replace(/[-_]+/g, ' ').trim(),
        overrides: {}
      };
    }

    var rawId = (params.get('id') || params.get('work') || '').trim();
    var rawQuery = (params.get('q') || '').trim();
    var rawType = (params.get('type') || '').trim().toLowerCase();
    var rawYear = (params.get('year') || '').trim();
    var validType = rawType === 'tv' ? 'tv' : rawType === 'movie' ? 'movie' : undefined;
    var validYear = /^(?:19|20)\d{2}$/.test(rawYear) ? rawYear : undefined;

    if (cleanPath === '/share' || rawId || rawQuery) {
      if (!/^\d{1,12}$/.test(rawId) && !rawQuery) {
        return { mode: 'share', invalidRoute: true, overrides: {} };
      }
      var overrides = {};
      if (params.get('title')) overrides.title = params.get('title').trim();
      if (params.get('story')) overrides.story = params.get('story').trim();
      if (params.get('rating')) overrides.rating = params.get('rating').trim();
      if (params.get('poster')) overrides.poster = params.get('poster').trim();
      if (validYear) overrides.year = validYear;
      return {
        mode: 'share',
        type: validType,
        id: /^\d{1,12}$/.test(rawId) ? rawId : undefined,
        query: rawQuery || undefined,
        year: validYear,
        overrides: overrides
      };
    }

    if (cleanPath === '/') return { mode: 'home' };
    return { mode: 'share', invalidRoute: true, overrides: {} };
  }

  function setMeta(selector, attr, key, content) {
    var el = document.querySelector(selector);
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attr, key);
      document.head.appendChild(el);
    }
    el.setAttribute('content', content);
  }

  function setCanonical(href) {
    var link = document.querySelector('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', href);
  }

  function applyStaticSeo(title, desc, pathName) {
    var canonical = window.location.origin + pathName;
    document.title = title;
    setCanonical(canonical);
    setMeta('meta[name="description"]', 'name', 'description', desc);
    setMeta('meta[name="robots"]', 'name', 'robots', ROBOTS_INDEX);
    setMeta('meta[name="googlebot"]', 'name', 'googlebot', ROBOTS_INDEX);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', desc);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonical);
  }

  function applyWorkSeo(work) {
    var typeEn = work.type === 'tv' ? 'Series' : 'Movie';
    var title = 'I CINEMA | ' + typeEn + ' - ' + work.title + ' Watch - شاهد';
    var desc = work.story.length > 158 ? work.story.slice(0, 155).trim() + '...' : work.story;
    var canonical = window.location.origin + '/watch/' + encodeURIComponent(work.slug);
    var ogImg = work.backdrop || work.poster || '';

    document.title = title;
    setCanonical(canonical);
    setMeta('meta[name="description"]', 'name', 'description', desc);
    setMeta('meta[name="robots"]', 'name', 'robots', ROBOTS_INDEX);
    setMeta('meta[name="googlebot"]', 'name', 'googlebot', ROBOTS_INDEX);
    setMeta('meta[property="og:title"]', 'property', 'og:title', title);
    setMeta('meta[property="og:description"]', 'property', 'og:description', desc);
    setMeta('meta[property="og:url"]', 'property', 'og:url', canonical);
    setMeta('meta[property="og:locale"]', 'property', 'og:locale', 'ar_AR');
    setMeta('meta[property="og:type"]', 'property', 'og:type', work.type === 'tv' ? 'video.tv_show' : 'video.movie');
    if (ogImg) {
      setMeta('meta[property="og:image"]', 'property', 'og:image', ogImg);
      setMeta('meta[name="twitter:image"]', 'name', 'twitter:image', ogImg);
    }
  }

  function applyNotFoundSeo() {
    document.title = 'I CINEMA | العمل غير موجود';
    setMeta('meta[name="description"]', 'name', 'description', 'لم يتم العثور على الفيلم أو المسلسل المطلوب. تأكد من صحة الاسم أو الرابط.');
    setMeta('meta[name="robots"]', 'name', 'robots', ROBOTS_NOINDEX);
    setMeta('meta[name="googlebot"]', 'name', 'googlebot', ROBOTS_NOINDEX);
  }

  function cleanupProbe() {
    if (state.probeCleanup) {
      state.probeCleanup();
      state.probeCleanup = null;
    }
  }

  function startAppCheck(work) {
    cleanupProbe();
    state.appStatus = 'checking';
    state.openingApp = false;
    var settled = false;
    var deepLink = 'icinema://share?type=' + work.type + '&id=' + encodeURIComponent(work.id);
    var frame = document.createElement('iframe');
    frame.style.display = 'none';
    frame.setAttribute('aria-hidden', 'true');

    var markInstalled = function () {
      if (settled) return;
      settled = true;
      state.appStatus = 'installed';
      cleanup();
      renderMain();
    };
    var onVis = function () {
      if (document.hidden) markInstalled();
    };
    var timer = null;
    var cleanup = function () {
      if (timer) window.clearTimeout(timer);
      document.removeEventListener('visibilitychange', onVis);
      window.removeEventListener('pagehide', markInstalled);
      window.removeEventListener('blur', markInstalled);
      if (frame.parentNode) frame.parentNode.removeChild(frame);
    };
    state.probeCleanup = function () {
      settled = true;
      cleanup();
    };

    document.addEventListener('visibilitychange', onVis);
    window.addEventListener('pagehide', markInstalled);
    window.addEventListener('blur', markInstalled);
    try {
      frame.src = deepLink;
      document.body.appendChild(frame);
    } catch (_e) {
      // Ignore strict browser probe block
    }
    timer = window.setTimeout(function () {
      if (settled) return;
      settled = true;
      state.appStatus = document.hidden ? 'installed' : 'not-installed';
      cleanup();
      renderMain();
    }, 1100);
  }

  function openWorkInApp() {
    if (!state.work) return;
    var deepLink = 'icinema://share?type=' + state.work.type + '&id=' + encodeURIComponent(state.work.id);
    state.openingApp = true;
    renderMain();

    var opened = false;
    var onHide = function () {
      if (document.hidden) {
        opened = true;
        state.appStatus = 'installed';
        state.openingApp = false;
        cleanup();
        renderMain();
      }
    };
    var cleanup = function () {
      document.removeEventListener('visibilitychange', onHide);
      window.removeEventListener('pagehide', onHide);
    };
    document.addEventListener('visibilitychange', onHide);
    window.addEventListener('pagehide', onHide);
    window.location.href = deepLink;

    window.setTimeout(function () {
      cleanup();
      state.openingApp = false;
      if (!opened && !document.hidden) {
        state.appStatus = 'not-installed';
        navigateToApp();
      }
    }, 1400);
  }

  function loadShareWork(route) {
    cleanupProbe();
    state.fetchSeq += 1;
    var seq = state.fetchSeq;

    if (route.invalidRoute) {
      state.work = null;
      state.workLoading = false;
      state.workNotFound = true;
      state.workError = false;
      applyNotFoundSeo();
      renderMain();
      return;
    }

    var search = new URLSearchParams();
    if (route.id) {
      search.set('type', route.type || 'movie');
      search.set('id', route.id);
    } else if (route.query) {
      search.set('q', route.query);
      if (route.type) search.set('type', route.type);
      if (route.year) search.set('year', route.year);
    } else {
      state.work = null;
      state.workLoading = false;
      state.workNotFound = true;
      state.workError = false;
      applyNotFoundSeo();
      renderMain();
      return;
    }

    state.work = null;
    state.workLoading = true;
    state.workNotFound = false;
    state.workError = false;
    state.appStatus = 'checking';
    state.copied = false;
    renderMain();

    fetch('/api/work?' + search.toString())
      .then(function (res) {
        if (seq !== state.fetchSeq) return null;
        if (res.status === 404 || res.status === 400) {
          state.work = null;
          state.workLoading = false;
          state.workNotFound = true;
          applyNotFoundSeo();
          renderMain();
          return null;
        }
        if (!res.ok) throw new Error('fetch failed');
        return res.json();
      })
      .then(function (data) {
        if (!data || seq !== state.fetchSeq) return;
        var ov = route.overrides || {};
        state.work = Object.assign({}, data, {
          title: ov.title || data.title,
          story: ov.story || data.story,
          rating: ov.rating || data.rating,
          poster: ov.poster || data.poster,
          year: ov.year || data.year
        });
        state.workLoading = false;
        state.workNotFound = false;
        applyWorkSeo(state.work);
        startAppCheck(state.work);
        renderMain();
      })
      .catch(function () {
        if (seq !== state.fetchSeq) return;
        state.work = null;
        state.workLoading = false;
        state.workError = true;
        renderMain();
      });
  }

  function renderBrandHtml() {
    var cur = BRAND_SEQ[state.brandStep];
    var labelsHtml = BRAND_SEQ.filter(function (s) { return s.visible; }).map(function (item) {
      var activeCls = cur.id === item.id ? ' is-active' : '';
      var glassCls = item.key === 'chat' ? 'text-glass-yellow' : 'text-glass-white';
      return (
        '<span class="brand-label-item' + activeCls + '">' +
        '<span dir="ltr" class="brand-label-en font-logo-wide ' + glassCls + '">' + esc(item.en) + '</span>' +
        '<span dir="rtl" class="brand-label-ar font-almarai ' + glassCls + '">' + esc(item.ar) + '</span>' +
        '</span>'
      );
    }).join('');

    return (
      '<button type="button" id="brand-header-btn" dir="rtl" class="brand-header-btn" aria-label="' + esc(cur.label) + '">' +
      '<span class="straight-i-wrap"><span class="straight-i straight-i--md' + (cur.yellow ? ' straight-i--yellow' : '') + '" aria-hidden="true"></span></span>' +
      '<span class="brand-label-slot">' + labelsHtml + '</span>' +
      '</button>'
    );
  }

  function renderHeader() {
    var navItems = [
      { id: 'hero', label: 'الرئيسية' },
      { id: 'apps', label: 'التطبيقات' },
      { id: 'showcase', label: 'المكتبة والشات' },
      { id: 'upcoming', label: 'قريباً' },
      { id: 'social', label: 'التواصل' }
    ];
    var navHtml = navItems.map(function (item) {
      var active = state.route.mode === 'home' && state.activeSection === item.id ? ' is-active' : '';
      return '<a href="#' + item.id + '" data-section="' + item.id + '" class="desktop-nav-link' + active + '">' + esc(item.label) + '</a>';
    }).join('');

    return (
      '<header class="glass-bar site-header">' +
      '<div class="header-inner">' +
      renderBrandHtml() +
      '<nav aria-label="التنقل الرئيسي" class="desktop-nav font-almarai">' + navHtml + '</nav>' +
      '<div style="display:flex;align-items:center;flex-shrink:0;">' +
      '<button type="button" id="menu-open-btn" class="menu-btn" aria-label="فتح القائمة" aria-expanded="' + (state.drawerOpen ? 'true' : 'false') + '">' +
      '<span class="menu-line menu-line--top"></span>' +
      '<span class="menu-line"></span>' +
      '<span class="menu-line menu-line--bottom"></span>' +
      '</button>' +
      '</div>' +
      '</div>' +
      '</header>'
    );
  }

  function renderHomeHtml() {
    var compactSocials = SOCIAL_LINKS.map(function (item) {
      return (
        '<a href="' + esc(item.href) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(item.label) + '" title="' + esc(item.label) + '" class="glass-control social-circle">' +
        item.icon +
        '</a>'
      );
    }).join('');

    return (
      '<div class="social-strip-wrap"><div class="social-strip" aria-label="حسابات التواصل الاجتماعي">' + compactSocials + '</div></div>' +

      '<section id="hero" class="hero-section">' +
      '<p class="hero-eyebrow font-latin"><span class="text-white">I CINEMA</span><span class="hero-eyebrow-sep" aria-hidden="true">·</span><span class="text-yellow">I CHAT</span></p>' +
      '<p class="hero-subtitle font-almarai">عالم واحد يجمع العائلة</p>' +
      '<h1 class="hero-title font-almarai text-glass-white">ترفيه سينمائي شامل لكل الفئات، وتعارف عفوي برسائل مؤقتة</h1>' +
      '<p class="hero-desc font-almarai">اكتشف مكتبة متجددة من الأفلام والمسلسلات تناسب الأطفال والعائلة والأفراد في <span class="font-latin text-white" style="font-weight:700" dir="ltr">I CINEMA</span>، أو ادخل فوراً في محادثات سريعة بين أشخاص مجهولين الهوية مع ترجمة تلقائية وتحديات تفاعلية في <span class="font-latin text-yellow" style="font-weight:700" dir="ltr">I CHAT</span>.</p>' +
      '</section>' +

      '<section id="apps" class="apps-section">' +
      '<div class="apps-row">' +
      '<div class="app-circle-item">' +
      '<div class="glass-control app-circle-icon app-circle-icon--red">' + ICONS.film('icon-lg text-white') + '</div>' +
      '<span class="app-circle-name font-logo-wide text-glass-white" dir="ltr">I CINEMA</span>' +
      '<p class="app-circle-desc font-almarai">مكتبة شاملة للأطفال والعائلة والأفراد</p>' +
      '<button type="button" data-action="go-app" class="glass-control app-circle-cta app-circle-cta--red font-almarai">' + ICONS.download('icon-xs') + '<span>تحميل التطبيق</span></button>' +
      '</div>' +
      '<div class="app-circle-item">' +
      '<div class="glass-control app-circle-icon app-circle-icon--yellow">' + ICONS.message('icon-lg text-yellow') + '</div>' +
      '<p class="app-circle-desc app-circle-desc--chat font-almarai">دردشة وتعارف برسائل مؤقتة وترجمة فورية</p>' +
      '<a href="' + CHAT_URL + '" target="_blank" rel="noopener noreferrer" dir="ltr" class="glass-control app-circle-cta app-circle-cta--yellow font-latin"><span>chat.i-cinema.live</span>' + ICONS.external('icon-xs') + '</a>' +
      '</div>' +
      '</div>' +
      '</section>' +

      '<section id="showcase" class="showcase-section">' +
      '<div class="showcase-grid">' +

      '<article id="cinema-card" class="glass-box showcase-card">' +
      '<div class="showcase-media">' +
      '<img src="' + CINEMA_IMG + '" alt="تجربة المشاهدة العائلية في تطبيق I CINEMA" referrerpolicy="no-referrer" data-fallback="cinema" />' +
      '<div class="showcase-media-fade" aria-hidden="true"></div>' +
      '<div class="showcase-media-meta"><span class="font-logo-wide text-white" style="font-size:14px" dir="ltr">I CINEMA</span><span class="text-white-90" style="font-size:12px;font-weight:500">مكتبة شاملة · لجميع الفئات</span></div>' +
      '</div>' +
      '<div class="showcase-body">' +
      '<div>' +
      '<h2 class="showcase-title font-almarai text-glass-white">مكتبة شاملة تجمع الأفلام والمسلسلات لكل الفئات</h2>' +
      '<p class="showcase-desc font-almarai">استمتع بمحتوى متكامل يضم <strong class="text-white">محتوى عائلي، فردي، للأطفال، وعام</strong> في مكتبة واحدة منظمة. نوفر لك <strong class="text-white">تصفية المحتوى</strong> بدقة وسهولة لتناسب ذوق كل مشاهد وتجعل وقت العائلة والأطفال أكثر أماناً ومتعة على جميع الشاشات.</p>' +
      '<div class="showcase-features-inline">' +
      ICONS.shield('icon-sm text-red') +
      '<span>محتوى عائلي</span><span class="text-white-30" aria-hidden="true">·</span>' +
      '<span>للأطفال</span><span class="text-white-30" aria-hidden="true">·</span>' +
      '<span>فردي</span><span class="text-white-30" aria-hidden="true">·</span>' +
      '<span>محتوى عام</span><span class="text-white-30" aria-hidden="true">·</span>' +
      '<span>تصفية المحتوى</span>' +
      '</div>' +
      '</div>' +
      '<div class="showcase-cta-wrap">' +
      '<button type="button" data-action="go-app" class="btn-primary-red font-almarai">' + ICONS.download('icon-md') + '<span>تحميل تطبيق I CINEMA</span></button>' +
      '</div>' +
      '</div>' +
      '</article>' +

      '<article id="chat-card" class="glass-box showcase-card">' +
      '<div class="showcase-media">' +
      '<img src="' + CHAT_IMG + '" alt="واجهة الدردشة المباشرة في موقع chat.i-cinema.live" referrerpolicy="no-referrer" data-fallback="chat" />' +
      '<div class="showcase-media-fade" aria-hidden="true"></div>' +
      '<div class="showcase-media-meta"><span class="font-logo-wide text-yellow" style="font-size:14px" dir="ltr">I CHAT</span><span class="font-latin text-white-90" style="font-size:12px;font-weight:600" dir="ltr">chat.i-cinema.live</span></div>' +
      '</div>' +
      '<div class="showcase-body">' +
      '<div>' +
      '<h2 class="showcase-title font-almarai text-glass-white">تعارف مع أشخاص مجهولين الهوية وتحديات تفاعلية</h2>' +
      '<p class="showcase-desc font-almarai">منصة تعارف فورية تمنحك محادثات <strong class="text-yellow">برسائل مؤقتة</strong> بين <strong class="text-white">أشخاص مجهولين الهوية</strong>، مع <strong class="text-yellow">ترجمة تلقائية بين الأشخاص</strong> وإمكانية <strong class="text-white">إضافة الأصدقاء</strong>، إلى جانب <strong class="text-yellow">ألعاب وتحديات ومهام مثل جمع الأعلام ومهام التفاعل والرسائل</strong>.</p>' +
      '<div class="showcase-features-grid">' +
      '<div class="feature-row">' + ICONS.globe('icon-sm text-yellow') + '<span>ترجمة تلقائية بين الأشخاص</span></div>' +
      '<div class="feature-row">' + ICONS.userPlus('icon-sm text-yellow') + '<span>إمكانية إضافة الأصدقاء</span></div>' +
      '<div class="feature-row">' + ICONS.gamepad('icon-sm text-yellow') + '<span>ألعاب وتحديات ومهام جمع الأعلام</span></div>' +
      '<div class="feature-row">' + ICONS.message('icon-sm text-yellow') + '<span>مهام التفاعل والرسائل المؤقتة</span></div>' +
      '</div>' +
      '</div>' +
      '<div class="showcase-cta-wrap">' +
      '<a href="' + CHAT_URL + '" target="_blank" rel="noopener noreferrer" class="btn-primary-yellow font-almarai">' + ICONS.message('icon-md') + '<span>ابدأ المحادثة الآن</span>' + ICONS.arrowUpLeft('icon-md') + '</a>' +
      '</div>' +
      '</div>' +
      '</article>' +

      '</div>' +
      '</section>' +

      '<section id="upcoming" class="upcoming-section">' +
      '<div class="upcoming-layout">' +
      '<div>' +
      '<p class="upcoming-eyebrow font-almarai">التطوير المستمر</p>' +
      '<h2 class="upcoming-heading font-almarai text-glass-white">قريباً: غرف المشاهدة الجماعية والدردشة التفاعلية</h2>' +
      '<p class="upcoming-desc font-almarai">نوسع التجربة بإضافات جديدة تجمع الأهل والأصدقاء في وقت واحد بسهولة وتناغم.</p>' +
      '</div>' +
      '<div class="upcoming-cards">' +
      '<div class="glass-box upcoming-card">' +
      '<div class="upcoming-card-top"><span class="upcoming-num text-red tabular-nums">01.</span>' + ICONS.users('icon-md text-slate-300') + '</div>' +
      '<h3 class="upcoming-card-title font-almarai text-glass-white">غرف المشاهدة الجماعية</h3>' +
      '<p class="upcoming-card-desc font-almarai">شاهد أفلامك ومسلسلاتك مع العائلة أو الأصدقاء في اللحظة نفسها من أي مكان.</p>' +
      '</div>' +
      '<div class="glass-box upcoming-card">' +
      '<div class="upcoming-card-top"><span class="upcoming-num text-yellow tabular-nums">02.</span>' + ICONS.sparkles('icon-md text-slate-300') + '</div>' +
      '<h3 class="upcoming-card-title font-almarai text-glass-white">غرف الدردشة والتفاعل</h3>' +
      '<p class="upcoming-card-desc font-almarai">انضم إلى غرف دردشة جديدة مع تحديات تفاعلية ومهام يومية ممتعة.</p>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</section>'
    );
  }

  function renderAppHtml() {
    var toast = state.downloadStarted
      ? '<div class="app-toast font-almarai">' + ICONS.checkCircle('icon-sm text-yellow') + '<span>تم فتح رابط التحميل المباشر لتطبيق I CINEMA</span></div>'
      : '';

    return (
      '<section class="app-page">' +
      '<div class="page-top-bar">' +
      '<button type="button" data-action="go-home" class="glass-control pill-btn font-almarai">' + ICONS.arrowRight('icon-sm text-yellow') + '<span>العودة إلى الرئيسية</span></button>' +
      '<span class="font-logo-wide text-glass-white" style="font-size:13px" dir="ltr">I CINEMA APP</span>' +
      '</div>' +
      '<article class="glass-box app-card">' +
      '<div class="glass-control app-hero-circle">' + ICONS.film('icon-2xl text-white') + '</div>' +
      '<p class="font-logo-wide text-yellow" style="font-size:13px" dir="ltr">I CINEMA</p>' +
      '<h1 class="app-card-title font-almarai text-glass-white">شاهد أحدث الأفلام والمسلسلات بجودة سينمائية فائقة على تطبيق السينما (I CINEMA)</h1>' +
      '<p class="app-card-desc font-almarai">استمتع بمكتبة متكاملة تضم محتوى عائلياً وللأطفال وفردياً وعاماً مع تصفية دقيقة للمحتوى وتجربة مشاهدة سريعة على الهاتف والشاشة.</p>' +
      '<div class="app-meta-row font-almarai">' +
      '<span class="app-meta-item">' + ICONS.tv('icon-sm text-red') + '<span>جودة سينمائية فائقة</span></span>' +
      '<span class="text-white-30" aria-hidden="true">·</span>' +
      '<span class="app-meta-item">' + ICONS.shield('icon-sm text-yellow') + '<span>تصفية المحتوى لكل الفئات</span></span>' +
      '<span class="text-white-30" aria-hidden="true">·</span>' +
      '<span class="app-meta-item">' + ICONS.smartphone('icon-sm text-white') + '<span>تثبيت سريع ومباشر</span></span>' +
      '</div>' +
      '<div class="app-cta-box">' +
      '<a href="' + DIRECT_DOWNLOAD_URL + '" target="_blank" rel="noopener noreferrer" data-action="start-dl" class="btn-primary-red font-almarai">' + ICONS.download('icon-md') + '<span>تحميل مباشر الآن</span></a>' +
      '</div>' +
      toast +
      '</article>' +
      '</section>'
    );
  }

  function renderShareWorkHtml() {
    if (!state.workLoading && (state.workNotFound || state.workError || !state.work)) {
      return (
        '<section class="notfound-wrap">' +
        '<div class="glass-box notfound-card">' +
        '<div class="glass-control notfound-icon">' + ICONS.film('icon-xl text-white-80') + '</div>' +
        '<h1 class="notfound-title font-almarai text-glass-white">' + (state.workError ? 'تعذر تحميل بيانات العمل حالياً' : 'العمل غير موجود') + '</h1>' +
        '<p class="notfound-desc font-almarai">' + (state.workError ? 'يرجى المحاولة مرة أخرى بعد لحظات أو العودة إلى الصفحة الرئيسية.' : 'لم نعثر على فيلم أو مسلسل مطابق لهذا الرابط. تأكد من صحة اسم العمل أو الرابط.') + '</p>' +
        '<div class="notfound-actions">' +
        '<button type="button" data-action="go-home" class="glass-control pill-btn font-almarai">' + ICONS.arrowRight('icon-sm text-yellow') + '<span>العودة إلى الرئيسية</span></button>' +
        '<button type="button" data-action="go-app" class="notfound-btn-red font-almarai">' + ICONS.download('icon-sm') + '<span>تحميل تطبيق I CINEMA</span></button>' +
        '</div>' +
        '</div>' +
        '</section>'
      );
    }

    var w = state.work;
    var heroUrl = w ? (safeUrl(w.backdrop) || safeUrl(w.poster)) : '';
    var posterUrl = w ? safeUrl(w.poster) : '';
    var typeLabel = w && w.type === 'tv' ? 'مسلسل' : 'فيلم';

    var metaHtml = '';
    if (!state.workLoading && w) {
      var parts = ['<span class="text-white" style="font-weight:700">' + esc(typeLabel) + '</span>'];
      if (w.year) parts.push('<span aria-hidden="true">·</span><span>' + esc(w.year) + '</span>');
      if (w.genres && w.genres.length > 0) parts.push('<span aria-hidden="true">·</span><span>' + esc(w.genres.slice(0, 3).join('، ')) + '</span>');
      if (w.seasonsCount) parts.push('<span aria-hidden="true">·</span><span>' + esc(w.seasonsCount) + ' موسم</span>');
      if (w.episodesCount) parts.push('<span aria-hidden="true">·</span><span>' + esc(w.episodesCount) + ' حلقة</span>');
      metaHtml = '<div class="work-meta-row font-almarai tabular-nums">' + parts.join('') + '</div>';
    }

    var ratingHtml = '';
    if (!state.workLoading && w) {
      var rText = w.rating && w.rating !== '—' ? esc(w.rating) + ' / 10' : 'متوفر في التطبيق';
      var votesHtml = w.voteCount && w.voteCount > 0 ? '<span class="work-vote-count font-almarai tabular-nums">(' + Number(w.voteCount).toLocaleString('en-US') + ' تقييم)</span>' : '';
      ratingHtml =
        '<div class="work-rating-row">' +
        ICONS.star('icon-sm') +
        '<span class="font-almarai text-slate-300" style="font-weight:300">التقييم العام:</span>' +
        '<span dir="ltr" class="work-rating-val font-latin tabular-nums">' + rText + '</span>' +
        votesHtml +
        '</div>';
    }

    var ctaHtml = '';
    if (!state.workLoading && w) {
      if (state.appStatus === 'checking') {
        ctaHtml = '<div class="work-cta-area"><div class="work-checking-box font-almarai">' + ICONS.loader('icon-sm text-yellow') + '<span>جاري التحقق التلقائي من توفر التطبيق...</span></div></div>';
      } else if (state.appStatus === 'installed') {
        ctaHtml =
          '<div class="work-cta-area"><div class="work-cta-stack">' +
          '<button type="button" data-action="watch-app" class="btn-primary-yellow font-almarai"' + (state.openingApp ? ' disabled' : '') + '>' +
          (state.openingApp ? ICONS.loader('icon-md') : ICONS.play('icon-md')) +
          '<span>' + (state.openingApp ? 'جاري الفتح في التطبيق...' : 'شاهد الآن') + '</span>' +
          '</button>' +
          '<button type="button" data-action="go-app" class="work-secondary-link work-secondary-link--white font-almarai">لم يفتح التطبيق؟ انتقل لصفحة التحميل المباشر</button>' +
          '</div></div>';
      } else {
        ctaHtml =
          '<div class="work-cta-area"><div class="work-cta-stack">' +
          '<button type="button" data-action="go-app" class="btn-primary-red font-almarai">' + ICONS.download('icon-md') + '<span>تحميل مباشر للمشاهدة</span></button>' +
          '<button type="button" data-action="watch-app" class="work-secondary-link font-almarai">لديك التطبيق مثبتاً؟ اضغط هنا للانتقال للمشاهدة مباشرة</button>' +
          '</div></div>';
      }
    }

    var castHtml = '';
    if (w && w.cast && w.cast.length > 0) {
      var cards = w.cast.map(function (p) {
        var ph = safeUrl(p.photo);
        var av = ph
          ? '<img src="' + esc(ph) + '" alt="' + esc(p.name) + '" referrerpolicy="no-referrer" data-avatar-fallback="1" />'
          : ICONS.user('icon-md text-slate-400');
        return (
          '<div class="glass-box cast-card">' +
          '<div class="cast-avatar">' + av + '</div>' +
          '<div class="cast-meta"><p class="cast-name font-almarai">' + esc(p.name) + '</p>' +
          (p.character ? '<p class="cast-char font-almarai">' + esc(p.character) + '</p>' : '') +
          '</div></div>'
        );
      }).join('');
      castHtml = '<div class="work-sub-section"><h2 class="work-sub-heading font-almarai text-glass-white">أبرز الممثلين</h2><div class="cast-grid">' + cards + '</div></div>';
    }

    var relatedHtml = '';
    if (w && w.related && w.related.length > 0) {
      var rCards = w.related.slice(0, 8).map(function (item) {
        var href = '/watch/' + encodeURIComponent(item.slug);
        var ip = safeUrl(item.poster);
        var sub = (item.type === 'tv' ? 'مسلسل' : 'فيلم') + (item.year ? ' · ' + item.year : '');
        return (
          '<a href="' + esc(href) + '" data-watch-slug="' + esc(item.slug) + '" class="glass-box related-card">' +
          '<div class="related-poster">' +
          (ip ? '<img src="' + esc(ip) + '" alt="' + esc(item.title) + '" loading="lazy" referrerpolicy="no-referrer" />' : ICONS.film('icon-xl text-white-50')) +
          '</div>' +
          '<div class="related-meta"><p class="related-title font-almarai">' + esc(item.title) + '</p><p class="related-sub font-almarai tabular-nums">' + esc(sub) + '</p></div>' +
          '</a>'
        );
      }).join('');
      relatedHtml = '<nav aria-label="أعمال مشابهة" class="work-sub-section work-sub-section--related"><h2 class="work-sub-heading font-almarai text-glass-white">أعمال مشابهة</h2><div class="related-grid">' + rCards + '</div></nav>';
    }

    var shareBtn = w
      ? '<button type="button" data-action="copy-link" class="glass-control pill-btn font-almarai">' +
        (state.copied ? ICONS.check('icon-sm text-yellow') + '<span>تم النسخ</span>' : ICONS.share('icon-sm text-slate-300') + '<span>مشاركة العمل</span>') +
        '</button>'
      : '';

    var posterContent = state.workLoading
      ? '<div class="poster-loading font-almarai">' + ICONS.loader('icon-lg text-red') + '<span>جاري التحميل...</span></div>'
      : posterUrl
        ? '<img src="' + esc(posterUrl) + '" alt="' + esc(w.title) + '" referrerpolicy="no-referrer" data-poster-fallback="' + esc(w.title) + '" />'
        : '<div class="work-poster-fallback">' + ICONS.film('icon-2xl text-white-80') + '<p class="font-logo-wide text-glass-white" style="font-size:12px" dir="ltr">I CINEMA</p><p class="font-almarai text-white" style="font-size:12px;font-weight:700">' + esc(w ? w.title : '') + '</p></div>';

    return (
      '<section class="work-page">' +
      '<div class="floating-dl-wrap">' +
      '<button type="button" data-action="go-app" class="floating-dl-btn font-almarai">' + ICONS.download('icon-sm') + '<span>تحميل تطبيق I CINEMA</span></button>' +
      '</div>' +
      '<div class="work-hero">' +
      (heroUrl ? '<img src="' + esc(heroUrl) + '" alt="' + esc(w ? w.title : 'I CINEMA') + '" referrerpolicy="no-referrer" class="work-hero-img" data-hero-fallback="' + esc(posterUrl) + '" />' : '<div class="work-hero-placeholder"></div>') +
      '<div class="work-hero-fade-v" aria-hidden="true"></div>' +
      '<div class="work-hero-fade-h" aria-hidden="true"></div>' +
      '<div class="work-hero-controls">' +
      '<button type="button" data-action="go-home" class="glass-control pill-btn font-almarai">' + ICONS.arrowRight('icon-sm text-yellow') + '<span>العودة للرئيسية</span></button>' +
      shareBtn +
      '</div>' +
      '</div>' +
      '<div class="work-container">' +
      '<div class="work-header-row">' +
      '<div class="work-poster">' + posterContent + '</div>' +
      '<div class="work-info">' +
      metaHtml +
      '<h1 class="work-title font-almarai text-glass-white">' + esc(state.workLoading ? 'جاري البحث عن العمل...' : w.title) + '</h1>' +
      (w && w.englishTitle ? '<p dir="ltr" class="work-english-title font-latin">' + esc(w.englishTitle) + '</p>' : '') +
      ratingHtml +
      ctaHtml +
      '</div>' +
      '</div>' +
      '<article class="glass-box work-story-box">' +
      '<h2 class="section-subtitle font-almarai text-glass-white">قصة العمل</h2>' +
      '<p class="work-story-text font-almarai">' + esc(state.workLoading ? 'جاري جلب قصة العمل...' : w.story) + '</p>' +
      '</article>' +
      castHtml +
      relatedHtml +
      '</div>' +
      '</section>'
    );
  }

  function renderFooter() {
    var btns = SOCIAL_LINKS.map(function (item) {
      return (
        '<a href="' + esc(item.href) + '" target="_blank" rel="noopener noreferrer" class="glass-control footer-social-btn">' +
        '<span class="text-yellow" style="display:flex">' + item.icon + '</span>' +
        '<span>' + esc(item.label) + '</span>' +
        '</a>'
      );
    }).join('');

    return (
      '<footer id="social" class="glass-bar site-footer">' +
      '<div class="footer-inner">' +
      '<div class="footer-top">' +
      '<div><p class="font-logo-wide text-white" style="font-size:16px" dir="ltr">I CINEMA · I CHAT</p><p class="footer-desc font-almarai">تواصل معنا وتابع آخر التحديثات والإضافات الجديدة عبر الحسابات الرسمية.</p></div>' +
      '<div class="footer-socials">' + btns + '</div>' +
      '</div>' +
      '<div class="footer-bottom">' +
      '<p class="tabular-nums">© 2026 I CINEMA &amp; I CHAT · جميع الحقوق محفوظة</p>' +
      '<div class="footer-links">' +
      '<button type="button" data-action="go-app">تحميل I CINEMA</button>' +
      '<span aria-hidden="true">·</span>' +
      '<a href="' + CHAT_URL + '" target="_blank" rel="noopener noreferrer" class="chat-link">chat.i-cinema.live</a>' +
      '</div>' +
      '</div>' +
      '</div>' +
      '</footer>'
    );
  }

  function renderDrawer() {
    var navItems = [
      { id: 'hero', label: 'الرئيسية', icon: ICONS.home('icon-sm text-red') },
      { id: 'apps', label: 'I CINEMA و I CHAT', icon: ICONS.film('icon-sm text-white') },
      { id: 'showcase', label: 'تفاصيل المكتبة والشات', icon: ICONS.message('icon-sm text-yellow') },
      { id: 'upcoming', label: 'المميزات القادمة', icon: ICONS.sparkles('icon-sm text-slate-300') }
    ];
    var navHtml = navItems.map(function (item) {
      var active = state.route.mode === 'home' && state.activeSection === item.id ? ' is-active' : '';
      return '<button type="button" data-drawer-section="' + item.id + '" class="drawer-nav-btn font-almarai' + active + '">' + item.icon + '<span>' + esc(item.label) + '</span></button>';
    }).join('');
    var socialsHtml = SOCIAL_LINKS.map(function (item) {
      return '<a href="' + esc(item.href) + '" target="_blank" rel="noopener noreferrer" class="glass-control drawer-social-item font-almarai"><span class="text-yellow" style="display:flex">' + item.icon + '</span><span class="drawer-social-text">' + esc(item.label) + '</span></a>';
    }).join('');

    return (
      '<div id="side-drawer" class="drawer-root' + (state.drawerOpen ? ' is-open' : '') + '" aria-hidden="' + (state.drawerOpen ? 'false' : 'true') + '">' +
      '<div class="drawer-backdrop" data-action="close-drawer"></div>' +
      '<aside role="dialog" aria-modal="true" aria-label="القائمة الجانبية" class="glass-drawer drawer-panel">' +
      '<div class="drawer-top">' +
      '<div class="drawer-head">' +
      '<div class="drawer-brand" dir="ltr"><span class="straight-i straight-i--sm" aria-hidden="true"></span><span class="font-logo-wide text-glass-white" style="font-size:12px">PLATFORM</span></div>' +
      '<button type="button" data-action="close-drawer" class="glass-control drawer-close" aria-label="إغلاق القائمة">' + ICONS.close('icon-md') + '</button>' +
      '</div>' +
      '<nav class="drawer-nav">' + navHtml + '</nav>' +
      '<div class="drawer-ctas">' +
      '<button type="button" data-action="drawer-app" class="drawer-cta-red font-almarai">' + ICONS.download('icon-sm') + '<span>تحميل تطبيق I CINEMA</span></button>' +
      '<a href="' + CHAT_URL + '" target="_blank" rel="noopener noreferrer" class="drawer-cta-yellow font-almarai">' + ICONS.message('icon-sm') + '<span>ابدأ المحادثة في I CHAT</span></a>' +
      '</div>' +
      '</div>' +
      '<div class="drawer-footer"><p class="drawer-footer-label font-almarai">حسابات التواصل الاجتماعي</p><div class="drawer-socials-grid">' + socialsHtml + '</div></div>' +
      '</aside>' +
      '</div>'
    );
  }

  function renderMain() {
    var mainEl = document.getElementById('app-main');
    if (!mainEl) return;
    if (state.route.mode === 'share') {
      mainEl.innerHTML = renderShareWorkHtml();
    } else if (state.route.mode === 'app') {
      mainEl.innerHTML = renderAppHtml();
    } else {
      mainEl.innerHTML = renderHomeHtml();
      setupScrollSpy();
    }
    bindImageFallbacks(mainEl);
  }

  function renderShell() {
    var root = document.getElementById('root');
    if (!root) return;
    root.innerHTML =
      '<div class="app-shell">' +
      '<div class="ambient-bg" aria-hidden="true"></div>' +
      renderHeader() +
      '<main id="app-main" class="app-main"></main>' +
      renderFooter() +
      renderDrawer() +
      '</div>';
    renderMain();
    bindBrandEvents();
  }

  function updateBrandVisual() {
    var btn = document.getElementById('brand-header-btn');
    if (!btn) return;
    var cur = BRAND_SEQ[state.brandStep];
    btn.setAttribute('aria-label', cur.label);
    var bar = btn.querySelector('.straight-i');
    if (bar) bar.classList.toggle('straight-i--yellow', cur.yellow);
    var items = btn.querySelectorAll('.brand-label-item');
    var visibleSteps = BRAND_SEQ.filter(function (s) { return s.visible; });
    for (var i = 0; i < items.length; i += 1) {
      items[i].classList.toggle('is-active', visibleSteps[i] && visibleSteps[i].id === cur.id);
    }
  }

  function scheduleBrandTick() {
    if (state.brandTimer) window.clearTimeout(state.brandTimer);
    if (state.brandPaused) return;
    var cur = BRAND_SEQ[state.brandStep];
    state.brandTimer = window.setTimeout(function () {
      state.brandStep = (state.brandStep + 1) % BRAND_SEQ.length;
      updateBrandVisual();
      scheduleBrandTick();
    }, cur.duration);
  }

  function bindBrandEvents() {
    var btn = document.getElementById('brand-header-btn');
    if (!btn) return;
    btn.addEventListener('mouseenter', function () {
      state.brandPaused = true;
      if (state.brandTimer) window.clearTimeout(state.brandTimer);
    });
    btn.addEventListener('mouseleave', function () {
      state.brandPaused = false;
      scheduleBrandTick();
    });
    btn.addEventListener('click', function () {
      var cur = BRAND_SEQ[state.brandStep];
      if (cur.key === 'cinema') scrollToSection('cinema-card');
      else if (cur.key === 'chat') scrollToSection('chat-card');
      else scrollToSection('hero');
    });
  }

  function updateActiveNav() {
    var links = document.querySelectorAll('.desktop-nav-link');
    for (var i = 0; i < links.length; i += 1) {
      var id = links[i].getAttribute('data-section');
      links[i].classList.toggle('is-active', state.route.mode === 'home' && state.activeSection === id);
    }
    var drawerBtns = document.querySelectorAll('[data-drawer-section]');
    for (var j = 0; j < drawerBtns.length; j += 1) {
      var did = drawerBtns[j].getAttribute('data-drawer-section');
      drawerBtns[j].classList.toggle('is-active', state.route.mode === 'home' && state.activeSection === did);
    }
  }

  function setDrawerOpen(open) {
    state.drawerOpen = open;
    var el = document.getElementById('side-drawer');
    var menuBtn = document.getElementById('menu-open-btn');
    if (el) {
      el.classList.toggle('is-open', open);
      el.setAttribute('aria-hidden', open ? 'false' : 'true');
    }
    if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.style.overflow = open ? 'hidden' : '';
  }

  function setupScrollSpy() {
    if (state.scrollObserver) {
      state.scrollObserver.disconnect();
      state.scrollObserver = null;
    }
    if (state.route.mode !== 'home' || !('IntersectionObserver' in window)) return;
    var ids = ['hero', 'apps', 'showcase', 'upcoming', 'social'];
    var els = ids.map(function (id) { return document.getElementById(id); }).filter(Boolean);
    if (!els.length) return;
    state.scrollObserver = new IntersectionObserver(function (entries) {
      var visible = entries.filter(function (e) { return e.isIntersecting; })
        .sort(function (a, b) { return b.intersectionRatio - a.intersectionRatio; });
      if (visible[0] && visible[0].target.id) {
        state.activeSection = visible[0].target.id;
        updateActiveNav();
      }
    }, { rootMargin: '-25% 0px -45% 0px', threshold: [0.15, 0.4, 0.7] });
    els.forEach(function (el) { state.scrollObserver.observe(el); });
  }

  function bindImageFallbacks(container) {
    var imgs = container.querySelectorAll('img');
    for (var i = 0; i < imgs.length; i += 1) {
      (function (img) {
        img.addEventListener('error', function () {
          var kind = img.getAttribute('data-fallback');
          if (kind === 'cinema') {
            var cBox = document.createElement('div');
            cBox.className = 'showcase-media-fallback';
            cBox.innerHTML = ICONS.tv('icon-3xl text-red') + '<span class="font-logo-wide text-white" style="font-size:14px" dir="ltr">I CINEMA</span>';
            img.replaceWith(cBox);
          } else if (kind === 'chat') {
            var chBox = document.createElement('div');
            chBox.className = 'showcase-media-fallback';
            chBox.innerHTML = ICONS.message('icon-3xl text-yellow') + '<span class="font-latin text-yellow" style="font-size:14px;font-weight:700" dir="ltr">chat.i-cinema.live</span>';
            img.replaceWith(chBox);
          } else if (img.getAttribute('data-avatar-fallback')) {
            img.parentNode.innerHTML = ICONS.user('icon-md text-slate-400');
          } else if (img.getAttribute('data-poster-fallback') !== null) {
            var title = img.getAttribute('data-poster-fallback') || '';
            img.parentNode.innerHTML = '<div class="work-poster-fallback">' + ICONS.film('icon-2xl text-white-80') + '<p class="font-logo-wide text-glass-white" style="font-size:12px" dir="ltr">I CINEMA</p><p class="font-almarai text-white" style="font-size:12px;font-weight:700">' + esc(title) + '</p></div>';
          } else if (img.getAttribute('data-hero-fallback')) {
            var alt = img.getAttribute('data-hero-fallback');
            if (img.src !== alt) img.src = alt;
            else img.remove();
          }
        }, { once: true });
      })(imgs[i]);
    }
  }

  function navigateToApp() {
    cleanupProbe();
    state.route = { mode: 'app' };
    state.downloadStarted = false;
    window.history.pushState({}, '', '/app');
    applyStaticSeo(APP_TITLE, APP_DESC, '/app');
    updateActiveNav();
    renderMain();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function navigateToHome() {
    cleanupProbe();
    state.route = { mode: 'home' };
    state.activeSection = 'hero';
    window.history.pushState({}, '', '/');
    applyStaticSeo(HOME_TITLE, HOME_DESC, '/');
    updateActiveNav();
    renderMain();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function navigateToWatch(slug) {
    var nextPath = '/watch/' + encodeURIComponent(slug);
    window.history.pushState({}, '', nextPath);
    state.route = resolveRoute(nextPath, '');
    updateActiveNav();
    loadShareWork(state.route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function scrollToSection(sectionId) {
    if (state.route.mode !== 'home') {
      cleanupProbe();
      state.route = { mode: 'home' };
      state.activeSection = sectionId;
      window.history.pushState({}, '', '/#' + sectionId);
      updateActiveNav();
      renderMain();
      window.setTimeout(function () {
        var target = document.getElementById(sectionId);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 50);
      return;
    }
    var el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleGlobalClick(e) {
    var watchLink = e.target.closest('[data-watch-slug]');
    if (watchLink && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      navigateToWatch(watchLink.getAttribute('data-watch-slug'));
      return;
    }
    var navLink = e.target.closest('[data-section]');
    if (navLink) {
      e.preventDefault();
      scrollToSection(navLink.getAttribute('data-section'));
      return;
    }
    var drawerSection = e.target.closest('[data-drawer-section]');
    if (drawerSection) {
      setDrawerOpen(false);
      scrollToSection(drawerSection.getAttribute('data-drawer-section'));
      return;
    }
    if (e.target.closest('#menu-open-btn')) {
      setDrawerOpen(true);
      return;
    }
    var actionEl = e.target.closest('[data-action]');
    if (!actionEl) return;
    var action = actionEl.getAttribute('data-action');
    if (action === 'close-drawer') setDrawerOpen(false);
    else if (action === 'drawer-app') { setDrawerOpen(false); navigateToApp(); }
    else if (action === 'go-app') navigateToApp();
    else if (action === 'go-home') navigateToHome();
    else if (action === 'watch-app') openWorkInApp();
    else if (action === 'start-dl') {
      state.downloadStarted = true;
      window.setTimeout(renderMain, 0);
    } else if (action === 'copy-link' && state.work) {
      var url = window.location.origin + '/watch/' + encodeURIComponent(state.work.slug);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function () {
          state.copied = true;
          renderMain();
          window.setTimeout(function () { state.copied = false; renderMain(); }, 2000);
        }).catch(function () {});
      }
    }
  }

  function init() {
    state.route = resolveRoute(window.location.pathname, window.location.search);
    renderShell();
    scheduleBrandTick();

    if (state.route.mode === 'share') {
      loadShareWork(state.route);
    } else if (state.route.mode === 'app') {
      applyStaticSeo(APP_TITLE, APP_DESC, '/app');
    } else if (window.location.hash) {
      var targetId = window.location.hash.slice(1);
      window.setTimeout(function () {
        var el = document.getElementById(targetId);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 80);
    }

    document.addEventListener('click', handleGlobalClick);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && state.drawerOpen) setDrawerOpen(false);
    });
    window.addEventListener('popstate', function () {
      cleanupProbe();
      state.route = resolveRoute(window.location.pathname, window.location.search);
      updateActiveNav();
      if (state.route.mode === 'share') loadShareWork(state.route);
      else renderMain();
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
