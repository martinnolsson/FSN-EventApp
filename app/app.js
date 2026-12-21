(function () {
  var data = window.FSN_DATA;
  var TAB_ORDER = ['home', 'map', 'scrutineering', 'events', 'chat'];

  var STATUS_ORDER = ['passed', 'in_progress', 'queued', 'not_started'];
  var STATUS_LABELS = {
    passed: 'Passed',
    in_progress: 'In Progress',
    queued: 'Queued',
    not_started: 'Not Started'
  };

  var STATION_ASSETS = {
    mechanical: { src: './assets/mechanical.png', alt: 'Mechanical inspection wrench' },
    electrical: { src: './assets/pcb.png', alt: 'Electrical circuit board' },
    accumulator: { src: './assets/battery.png', alt: 'Accumulator battery' },
    driverless: { src: './assets/lidar-driverless.png', alt: 'Driverless LiDAR sensor' }
  };

  var MAP_VIEWS = {
    event: {
      badge: 'Venue',
      center: [56.0822, 13.2145],
      zoom: 15,
      title: 'Venue Overview',
      area: 'Thulinvägen 23–25',
      description: 'Parking, Entrance, Hangar, Formula Student Pits, Partners, Team Camping, and Viewing Area.'
    },
    pit: {
      badge: 'Paddock',
      center: [56.083963, 13.229369],
      zoom: 17,
      title: 'Paddock & Pit Boxes',
      area: 'Pits & Charging',
      description: 'Team pit boxes, Info & First Aid desk, Storage bays, Track In/Out gates, Camping, and Accu Charging.'
    }
  };

  var leafletMap = null;
  var leafletPinLayer = null;
  var selectedMapPin = null;

  var MAP_CAT_LABELS = {
    track: 'Track',
    teams: 'Pits & Tech',
    visitors: 'Facilities',
    pit: 'Team Pit Box'
  };

  var PIT_TEAM_PINS = [
    {
      teamId: 'lund',
      coords: [56.08414, 13.22897],
      label: 'E27 · Lund FS',
      area: 'Pit Box 1 · Central Apron',
      cat: 'pit',
      description: 'Lund Formula Student paddock bay (Confirmed 2027).'
    },
    {
      teamId: 'chalmers',
      coords: [56.08405, 13.22917],
      label: 'E14 · Chalmers FS',
      area: 'Pit Box 2 · Central Apron',
      cat: 'pit',
      description: 'Chalmers Formula Student paddock bay (Demo team).'
    },
    {
      teamId: 'liu',
      coords: [56.08396, 13.22937],
      label: 'E32 · LiU FS',
      area: 'Pit Box 3 · Central Apron',
      cat: 'pit',
      description: 'LiU Formula Student paddock bay (Demo team).'
    },
    {
      teamId: 'kth',
      coords: [56.08387, 13.22957],
      label: 'E08 · KTH FS',
      area: 'Pit Box 4 · Central Apron',
      cat: 'pit',
      description: 'KTH Formula Student paddock bay (Demo team).'
    },
    {
      teamId: 'umea',
      coords: [56.08378, 13.22977],
      label: 'E41 · Umeå FS',
      area: 'Pit Box 5 · Central Apron',
      cat: 'pit',
      description: 'Umeå Formula Student paddock bay (Demo team).'
    }
  ];

  var MAP_PINS = [
    {
      zoneId: 'paddock',
      coords: [56.083963, 13.229369],
      label: 'Pits & Paddock',
      area: 'Pits & Paddock',
      cat: 'teams',
      description: 'Location of team pits.'
    },
    {
      zoneId: 'scrutineering',
      coords: [56.083658, 13.231198],
      label: 'Scrutineering',
      area: 'Event Hangar One',
      cat: 'teams',
      description: 'Mechanical, Electrical, Accumulator, Tilt, Rain, Noise, and Brake inspection bays.'
    },
    {
      zoneId: 'charging',
      coords: [56.083059, 13.230994],
      label: 'EV Charging',
      area: 'Charging Tent',
      cat: 'teams',
      description: 'Dedicated high-voltage accumulator charging stations and controlled fuel storage.'
    },
    {
      zoneId: 'dynamic',
      coords: [56.083616, 13.226869],
      label: 'Main Dynamic Area',
      area: 'Airfield Dynamic Area',
      cat: 'track',
      description: 'Autocross and Endurance course along the former airfield runway.'
    },
    {
      zoneId: 'skidpad',
      coords: [56.084032, 13.229648],
      label: 'Skidpad',
      area: 'Drift Pad',
      cat: 'track',
      description: 'Dedicated figure-8 Skidpad zone on the drift pad.'
    },
    {
      zoneId: 'acceleration',
      coords: [56.084083, 13.224913],
      label: 'Acceleration',
      area: 'Main Runway',
      cat: 'track',
      description: 'Dedicated straight-line Acceleration zone along the runway.'
    },
    {
      zoneId: 'parking',
      coords: [56.085105, 13.229067],
      label: 'Visitor Parking',
      area: 'Parking',
      cat: 'visitors',
      description: 'Free paved parking adjacent to the airfield apron. Follow marshal signs from Thulinvägen.'
    },
    {
      zoneId: 'camping',
      coords: [56.084644, 13.227687],
      label: 'Team Camping',
      area: 'Camping',
      cat: 'visitors',
      description: 'Overnight camping zone for participating teams and alumni volunteers.'
    },
    {
      zoneId: 'eventcontrol',
      coords: [56.083376, 13.231447],
      label: 'Event Control & Emergency Response',
      area: 'Event Control',
      cat: 'visitors',
      description: 'Track safety coordination, first aid station, and event management desk.'
    }
  ];

  function getSessionId() {
    var existing = localStorage.getItem('fsn_session_id');
    if (existing) return existing;
    var created = 'fsn-' + Math.random().toString(36).slice(2, 10);
    localStorage.setItem('fsn_session_id', created);
    return created;
  }

  function loadScrutTeams() {
    var raw = localStorage.getItem('fsn_scrut_teams');
    if (!raw) return JSON.parse(JSON.stringify(data.SCRUTINEERING_TEAMS));
    try {
      return JSON.parse(raw);
    } catch (_) {
      return JSON.parse(JSON.stringify(data.SCRUTINEERING_TEAMS));
    }
  }

  function loadCachedEvents() {
    var raw = localStorage.getItem('fsn_events_cache');
    if (!raw) return data.UPCOMING_EVENTS.slice();
    try {
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length ? parsed : data.UPCOMING_EVENTS.slice();
    } catch (_) {
      return data.UPCOMING_EVENTS.slice();
    }
  }

  var INITIAL_CHAT_MESSAGES = [
    {
      role: 'ai',
      text: 'Hi, what do you want to know or need help with?',
      hasAnswer: true,
      escalated: false
    }
  ];

  function loadChatMessages() {
    var raw = localStorage.getItem('fsn_chat_messages');
    if (!raw) return INITIAL_CHAT_MESSAGES.slice();
    try {
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length ? parsed : INITIAL_CHAT_MESSAGES.slice();
    } catch (_) {
      return INITIAL_CHAT_MESSAGES.slice();
    }
  }

  function saveChatMessages() {
    try {
      localStorage.setItem('fsn_chat_messages', JSON.stringify(state.messages.slice(-40)));
    } catch (_) {
      // Ignore storage quota errors
    }
  }

  function loadCachedNews() {
    var raw = localStorage.getItem('fsn_news_cache');
    if (!raw) return (data.EVENT_CONTROL_NEWS || []).slice();
    try {
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) && parsed.length ? parsed : (data.EVENT_CONTROL_NEWS || []).slice();
    } catch (_) {
      return (data.EVENT_CONTROL_NEWS || []).slice();
    }
  }

  var state = {
    activeTab: 'home',
    selectedTeamId: localStorage.getItem('fsn_team_id') || (data.SCRUTINEERING_TEAMS[0] && data.SCRUTINEERING_TEAMS[0].id) || 'lund',
    mapMode: 'event',
    mapCategory: 'all',
    mapZoomed: false,
    eventFilter: 'all',
    eventDay: 'all',
    eventTeamScope: 'all',
    teams: loadScrutTeams(),
    events: loadCachedEvents(),
    news: loadCachedNews(),
    sessionId: getSessionId(),
    webhookUrl: data.getDefaultWebhookUrl(),
    userName: localStorage.getItem('fsn_user_name') || '',
    userContact: localStorage.getItem('fsn_user_contact') || '',
    isSending: false,
    messages: loadChatMessages()
  };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getSelectedTeam() {
    for (var i = 0; i < state.teams.length; i++) {
      if (state.teams[i].id === state.selectedTeamId) return state.teams[i];
    }
    return state.teams[0];
  }

  function countPassed(team) {
    var passed = 0;
    data.SCRUTINEERING_STATIONS.forEach(function (st) {
      if (team.stations[st.id] && team.stations[st.id].status === 'passed') {
        passed += 1;
      }
    });
    return passed;
  }

  var PAGE_TITLES = {
    home: 'FS NORDICS',
    scrutineering: 'SCRUTINEERING',
    events: 'EVENTS'
  };

  function setTab(tabName, updateHash) {
    var tabIndex = TAB_ORDER.indexOf(tabName);
    if (tabIndex === -1) {
      tabName = 'home';
      tabIndex = 0;
    }
    state.activeTab = tabName;

    var shell = document.querySelector('.app-shell');
    if (shell) {
      shell.setAttribute('data-tab', tabName);
    }

    var pageTitle = document.getElementById('header-page-title');
    if (pageTitle && PAGE_TITLES[tabName]) {
      pageTitle.textContent = PAGE_TITLES[tabName];
    }

    if (tabName === 'map') {
      renderMap();
    }

    document.querySelectorAll('.view').forEach(function (sec) {
      sec.classList.toggle('is-active', sec.id === 'view-' + tabName);
    });

    document.querySelectorAll('.nav-item').forEach(function (btn) {
      var active = btn.getAttribute('data-nav') === tabName;
      btn.classList.toggle('is-active', active);
      if (active) {
        btn.setAttribute('aria-current', 'page');
      } else {
        btn.removeAttribute('aria-current');
      }
    });

    if (updateHash !== false && window.location.hash !== '#' + tabName) {
      history.replaceState(null, '', '#' + tabName);
    }
  }

  function openNewsModal() {
    var modal = document.getElementById('news-modal');
    var body = document.getElementById('news-modal-body');
    if (!modal || !body) return;
    var items = state.news || [];
    if (!items.length) return;

    var latest = items[0];
    var latestSev = latest.severity === 'urgent' || latest.severity === 'warning' ? latest.severity : 'info';
    var latestMsg = latest.body
      ? (latest.title ? latest.title + ' ' + latest.body : latest.body)
      : (latest.title || '');
    var pastItems = items.slice(1);
    var pastHtml = pastItems.length
      ? '<div class="news-modal-section"><h3 class="race-news-past-label">Past news</h3>' +
        pastItems.map(function (item) {
          var pastMsg = item.body
            ? (item.title ? item.title + ' — ' + item.body : item.body)
            : (item.title || '');
          return (
            '<div class="news-modal-past-item">' +
              '<span class="race-news-older-time tabular">' + escapeHtml(item.time || '') + '</span>' +
              '<span class="race-news-older-title">' + escapeHtml(pastMsg) + '</span>' +
            '</div>'
          );
        }).join('') +
        '</div>'
      : '<p class="race-news-empty">No past news yet.</p>';

    body.innerHTML =
      '<div class="news-modal-latest news-modal-latest--' + escapeHtml(latestSev) + '">' +
        '<div class="news-modal-latest-meta">' +
          '<span class="news-modal-latest-tag">Latest news</span>' +
          '<span class="race-news-older-time tabular">' + escapeHtml(latest.time || '') + '</span>' +
        '</div>' +
        '<p class="news-modal-latest-text">' + escapeHtml(latestMsg) + '</p>' +
      '</div>' +
      pastHtml;

    modal.hidden = false;
    requestAnimationFrame(function () {
      modal.classList.add('is-open');
    });
  }

  function closeNewsModal() {
    var modal = document.getElementById('news-modal');
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-open');
    setTimeout(function () {
      if (!modal.classList.contains('is-open')) {
        modal.hidden = true;
      }
    }, 180);
  }

  var deferredInstallPrompt = null;

  function isStandaloneMode() {
    return Boolean(
      (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) ||
      window.navigator.standalone === true
    );
  }

  function isIosDevice() {
    var ua = window.navigator.userAgent || '';
    return /iPad|iPhone|iPod/.test(ua) || (window.navigator.platform === 'MacIntel' && window.navigator.maxTouchPoints > 1);
  }

  function renderInstallSteps() {
    var stepsEl = document.getElementById('install-modal-steps');
    var actionBtn = document.getElementById('install-modal-action');
    if (!stepsEl) return;

    if (deferredInstallPrompt) {
      if (actionBtn) actionBtn.hidden = false;
      stepsEl.innerHTML =
        '<div class="install-step-row">' +
          '<span class="install-step-icon" aria-hidden="true">' +
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>' +
          '</span>' +
          '<span class="install-step-copy">Tap <strong>Install App</strong> below, then open <strong>FS Nordics</strong> from your Home Screen.</span>' +
        '</div>';
      return;
    }

    if (actionBtn) actionBtn.hidden = true;

    if (isIosDevice()) {
      stepsEl.innerHTML =
        '<div class="install-step-row">' +
          '<span class="install-step-icon" aria-hidden="true">' +
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><polyline points="16 6 12 2 8 6"/><line x1="12" y1="2" x2="12" y2="15"/></svg>' +
          '</span>' +
          '<span class="install-step-copy">Tap the <strong>Share</strong> button in Safari&apos;s toolbar.</span>' +
        '</div>' +
        '<div class="install-step-row">' +
          '<span class="install-step-icon" aria-hidden="true">' +
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="4"/><line x1="12" y1="8" x2="12" y2="16"/><line x1="8" y1="12" x2="16" y2="12"/></svg>' +
          '</span>' +
          '<span class="install-step-copy">Select <strong>Add to Home Screen</strong>, then launch it from your Home Screen.</span>' +
        '</div>';
      return;
    }

    stepsEl.innerHTML =
      '<div class="install-step-row">' +
        '<span class="install-step-icon" aria-hidden="true">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="20" rx="2"/><line x1="12" y1="18" x2="12.01" y2="18"/></svg>' +
        '</span>' +
        '<span class="install-step-copy">Open your browser menu and choose <strong>Add to Home Screen</strong> (or <strong>Install app</strong>), then launch it from your Home Screen.</span>' +
      '</div>';
  }

  function openInstallModal() {
    var modal = document.getElementById('install-modal');
    if (!modal || isStandaloneMode()) return;
    renderInstallSteps();
    modal.hidden = false;
    requestAnimationFrame(function () {
      modal.classList.add('is-open');
    });
  }

  function closeInstallModal(persist) {
    if (persist) {
      try {
        localStorage.setItem('fsn_install_prompt_dismissed', '1');
      } catch (_) {
        // Ignore storage errors
      }
    }
    var modal = document.getElementById('install-modal');
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-open');
    setTimeout(function () {
      if (!modal.classList.contains('is-open')) {
        modal.hidden = true;
      }
    }, 180);
  }

  function openInfoModal() {
    var modal = document.getElementById('info-modal');
    var body = document.getElementById('info-modal-body');
    if (!modal || !body) return;
    var meta = data.EVENT_META || {};
    var links = [];
    if (meta.websiteUrl) {
      links.push({ label: 'Website Home', sub: meta.websiteUrl, url: meta.websiteUrl });
    }
    links.push(
      { label: 'Full Schedule', sub: 'Competition & visitor timetable', nav: 'events' },
      { label: 'Registered Teams', sub: 'Team status & pit assignments', nav: 'scrutineering' },
      { label: meta.rulesLabel || 'FSG Rules 2027 v1.1', sub: 'Official rules PDF', url: meta.rulesUrl || 'https://www.formulastudent.de/fileadmin/user_upload/all/2027/rules/FS_Rules_2027_v1.1.pdf' },
      { label: 'Venue Directions', sub: meta.venue || 'Ljungbyhed Raceway', url: meta.mapsUrl || 'https://www.google.com/maps/search/?api=1&query=Thulinv%C3%A4gen+23-25,+264+51+Ljungbyhed,+Sweden' },
      { label: 'Contact Organizers', sub: meta.email || 'info@FSNordics.com', url: 'mailto:' + (meta.email || 'info@FSNordics.com'), sameTab: true }
    );

    var linksHtml = links.map(function (item) {
      if (item.nav) {
        return (
          '<button type="button" class="info-link-row" data-info-nav="' + escapeHtml(item.nav) + '">' +
            '<span>' + escapeHtml(item.label) + '<span class="info-link-sub">' + escapeHtml(item.sub) + '</span></span>' +
            '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>' +
          '</button>'
        );
      }
      var targetAttrs = item.sameTab ? '' : ' target="_blank" rel="noopener noreferrer"';
      return (
        '<a class="info-link-row" href="' + escapeHtml(item.url) + '"' + targetAttrs + '>' +
          '<span>' + escapeHtml(item.label) + '<span class="info-link-sub">' + escapeHtml(item.sub) + '</span></span>' +
          '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>' +
        '</a>'
      );
    }).join('');

    body.innerHTML =
      '<div class="info-modal-meta">' +
        '<div><strong>Dates:</strong> <span class="tabular">' + escapeHtml(meta.dates || '19–24 July 2027') + '</span></div>' +
        '<div><strong>Venue:</strong> ' + escapeHtml((meta.venue || 'Ljungbyhed Raceway') + ' · ' + (meta.address || 'Thulinvägen 23–25, 264 51 Ljungbyhed, Sweden')) + '</div>' +
        '<div><strong>Organizers:</strong> ' + escapeHtml(meta.organizers || 'Lund Formula Student (LFS), Ljungbyhed Motorbana, and MOM Events & Förarcoaching AB') + '</div>' +
      '</div>' +
      '<div class="info-modal-links">' + linksHtml + '</div>';

    body.querySelectorAll('[data-info-nav]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var targetTab = btn.getAttribute('data-info-nav');
        closeInfoModal();
        if (targetTab) setTab(targetTab);
      });
    });

    modal.hidden = false;
    requestAnimationFrame(function () {
      modal.classList.add('is-open');
    });
  }

  function closeInfoModal() {
    var modal = document.getElementById('info-modal');
    if (!modal || modal.hidden) return;
    modal.classList.remove('is-open');
    setTimeout(function () {
      if (!modal.classList.contains('is-open')) {
        modal.hidden = true;
      }
    }, 180);
  }

  function renderRaceControlNews() {
    var wrap = document.getElementById('race-control-banner');
    if (!wrap) return;
    var items = state.news || [];
    if (!items.length) {
      wrap.classList.add('is-hidden');
      wrap.innerHTML = '';
      return;
    }
    wrap.classList.remove('is-hidden');
    var latest = items[0];
    var sev = latest.severity === 'urgent' || latest.severity === 'warning' ? latest.severity : 'info';
    var latestMessage = latest.body
      ? (latest.title ? latest.title + ' ' + latest.body : latest.body)
      : (latest.title || '');

    wrap.innerHTML =
      '<button type="button" class="card card--interactive race-news-card race-news-card--' + escapeHtml(sev) + '" id="race-news-btn" aria-haspopup="dialog">' +
        '<div class="race-news-line">' +
          '<strong class="race-news-label">Latest news:</strong>' +
          '<span class="race-news-viewport" id="race-news-viewport">' +
            '<span class="race-news-track" id="race-news-track">' +
              '<span class="race-news-text">' + escapeHtml(latestMessage) + '</span>' +
            '</span>' +
          '</span>' +
        '</div>' +
      '</button>';

    var newsBtn = document.getElementById('race-news-btn');
    if (newsBtn) {
      newsBtn.addEventListener('click', openNewsModal);
    }

    var viewport = document.getElementById('race-news-viewport');
    var track = document.getElementById('race-news-track');
    if (viewport && track && !prefersReducedMotion()) {
      requestAnimationFrame(function () {
        if (track.scrollWidth > viewport.clientWidth + 2) {
          track.innerHTML =
            '<span class="race-news-text">' + escapeHtml(latestMessage) + '</span>' +
            '<span class="race-news-text" aria-hidden="true">' + escapeHtml(latestMessage) + '</span>';
          var durationSec = Math.max(10, Math.round(track.scrollWidth / 42));
          track.style.setProperty('--news-duration', durationSec + 's');
          track.classList.add('is-scrolling');
        }
      });
    }
  }

  function renderSponsorStrip() {
    var track = document.getElementById('sponsor-track');
    var strip = document.getElementById('sponsor-strip');
    if (!track || !strip) return;
    var sponsors = data.SPONSORS || [];
    if (!sponsors.length) {
      strip.classList.add('is-hidden');
      return;
    }
    strip.classList.remove('is-hidden');
    var itemHtml = sponsors.map(function (sp) {
      if (sp.logo) {
        var logoCls = 'sponsor-logo' + (sp.invert ? ' sponsor-logo--invert' : '');
        return '<span class="sponsor-item"><img src="' + escapeHtml(sp.logo) + '" alt="' + escapeHtml(sp.name) + '" class="' + logoCls + '"></span>';
      }
      return '<span class="sponsor-item sponsor-item--text">' + escapeHtml(sp.name) + '</span>';
    }).join('');
    track.innerHTML = itemHtml + itemHtml;
  }

  function renderHomeSummary() {
    var team = getSelectedTeam();
    var passed = countPassed(team);
    var total = data.SCRUTINEERING_STATIONS.length;
    document.getElementById('header-team-code').textContent = team.carNumber;
    document.querySelectorAll('[data-pick-team]').forEach(function (opt) {
      opt.classList.toggle('is-selected', opt.getAttribute('data-pick-team') === team.id);
    });
    document.getElementById('home-scrut-count').textContent = passed + ' / ' + total + ' Passed';
    document.getElementById('home-scrut-team').textContent = 'Scrutineering · ' + team.carNumber + ' ' + team.name;

    var STATUS_COLOR_VARS = {
      passed: 'var(--status-passed)',
      in_progress: 'var(--status-progress)',
      queued: 'var(--status-queued)',
      not_started: 'var(--status-not-started)'
    };

    var strip = document.getElementById('home-status-strip');
    if (strip) {
      var colors = data.SCRUTINEERING_STATIONS.map(function (st) {
        var stStatus = (team.stations[st.id] && team.stations[st.id].status) || 'not_started';
        return STATUS_COLOR_VARS[stStatus] || STATUS_COLOR_VARS.not_started;
      });
      strip.innerHTML = '';
      if (colors.length === 4) {
        strip.style.background =
          'linear-gradient(90deg, ' +
          colors[0] + ' 0%, ' +
          colors[0] + ' 12%, ' +
          colors[1] + ' 38%, ' +
          colors[2] + ' 62%, ' +
          colors[3] + ' 88%, ' +
          colors[3] + ' 100%)';
      }
    }

    var publicEvents = state.events.filter(function (ev) {
      var evTeams = ev.teams || ['all'];
      return ev.slotType !== 'team_slot' && evTeams.indexOf('all') !== -1;
    });
    var firstEvent = publicEvents[0] || state.events[0] || data.UPCOMING_EVENTS[0];
    if (firstEvent) {
      document.getElementById('home-next-event').textContent = firstEvent.day + ' · ' + String(firstEvent.time).split(/[-–]/)[0].trim();
    }
  }

  function ensureLeafletMap() {
    if (leafletMap || typeof window.L === 'undefined') return;
    var el = document.getElementById('leaflet-map');
    if (!el) return;

    var cfg = MAP_VIEWS[state.mapMode] || MAP_VIEWS.event;
    leafletMap = window.L.map(el, {
      center: cfg.center,
      zoom: cfg.zoom,
      zoomControl: false,
      attributionControl: false
    });

    window.L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
      maxZoom: 19
    }).addTo(leafletMap);

    leafletPinLayer = window.L.layerGroup().addTo(leafletMap);

    leafletMap.on('click', function () {
      if (!selectedMapPin) return;
      selectedMapPin = null;
      syncSelectedPinState();
      renderMapDetailCard();
    });
  }

  function syncSelectedPinState() {
    if (!leafletPinLayer) return;
    leafletPinLayer.eachLayer(function (layer) {
      var el = layer.getElement && layer.getElement();
      if (!el) return;
      var pinEl = el.querySelector('.map-pin');
      if (!pinEl) return;
      var isSelected = Boolean(selectedMapPin && pinEl.getAttribute('data-pin-label') === selectedMapPin.label);
      pinEl.classList.toggle('is-selected', isSelected);
    });
  }

  function renderMapDetailCard() {
    var detailCard = document.getElementById('map-zone-detail');
    if (!detailCard) return;
    var cfg = MAP_VIEWS[state.mapMode] || MAP_VIEWS.event;
    var pin = selectedMapPin;

    if (!pin) {
      detailCard.classList.remove('is-expanded');
      detailCard.classList.add('is-hidden');
      detailCard.innerHTML = '';
      return;
    }

    detailCard.classList.remove('is-hidden');

    var catLabel = MAP_CAT_LABELS[pin.cat] || 'Zone';
    var directionsUrl = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(pin.coords[0] + ',' + pin.coords[1]);
    detailCard.innerHTML =
      '<div class="zone-detail-head">' +
        '<div class="zone-detail-title-wrap">' +
          '<h2 class="zone-detail-title">' + escapeHtml(pin.label) + '</h2>' +
          '<span class="meta-pill">' + escapeHtml(pin.area) + '</span>' +
        '</div>' +
        '<button type="button" class="zone-detail-close" id="zone-detail-close" aria-label="Close zone info">' +
          '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
        '</button>' +
      '</div>' +
      '<div class="zone-detail-expand">' +
        '<div class="zone-detail-expand-inner">' +
          '<p class="zone-detail-desc">' + escapeHtml(pin.description || '') + '</p>' +
          '<div class="zone-detail-footer">' +
            '<span class="zone-cat-tag zone-cat-tag--' + escapeHtml(pin.cat) + '">' + escapeHtml(catLabel) + '</span>' +
            '<a class="link-btn" href="' + escapeHtml(directionsUrl) + '" target="_blank" rel="noopener noreferrer">' +
              '<span>Directions</span>' +
              '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7"/><path d="M7 7h10v10"/></svg>' +
            '</a>' +
          '</div>' +
        '</div>' +
      '</div>';

    requestAnimationFrame(function () {
      detailCard.classList.add('is-expanded');
    });

    var closeBtn = document.getElementById('zone-detail-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () {
        selectedMapPin = null;
        syncSelectedPinState();
        renderMapDetailCard();
      });
    }
  }

  function prefersReducedMotion() {
    return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  function renderMapPins() {
    if (!leafletMap || !leafletPinLayer) return;
    leafletPinLayer.clearLayers();
    var isPitMode = state.mapMode === 'pit';
    var filtered = isPitMode
      ? PIT_TEAM_PINS
      : MAP_PINS.filter(function (pin) {
          return state.mapCategory === 'all' || pin.cat === state.mapCategory;
        });

    if (selectedMapPin) {
      if (isPitMode && selectedMapPin.cat !== 'pit') {
        selectedMapPin = null;
      } else if (!isPitMode && (selectedMapPin.cat === 'pit' || (state.mapCategory !== 'all' && selectedMapPin.cat !== state.mapCategory))) {
        selectedMapPin = null;
      }
    }

    filtered.forEach(function (pin, idx) {
      var isSelected = Boolean(selectedMapPin && selectedMapPin.label === pin.label);
      var delayMs = Math.min(idx * 18, 108);
      var pinClass = 'map-pin map-pin--' + escapeHtml(pin.cat) + (isPitMode ? ' tabular' : '') + (isSelected ? ' is-selected' : '');
      var icon = window.L.divIcon({
        className: '',
        html: '<div class="' + pinClass + '" style="--pin-delay:' + delayMs + 'ms" data-pin-label="' + escapeHtml(pin.label) + '" role="button" aria-label="' + escapeHtml(pin.label + ', ' + pin.area) + '"><span>' + escapeHtml(pin.label) + '</span></div>',
        iconSize: null
      });
      var marker = window.L.marker(pin.coords, { icon: icon }).addTo(leafletPinLayer);
      marker.on('click', function (e) {
        if (window.L && window.L.DomEvent) {
          window.L.DomEvent.stopPropagation(e);
        }
        selectedMapPin = (selectedMapPin && selectedMapPin.label === pin.label) ? null : pin;
        if (selectedMapPin && leafletMap) {
          leafletMap.panTo(pin.coords, { animate: !prefersReducedMotion(), duration: 0.45 });
        }
        syncSelectedPinState();
        renderMapDetailCard();
      });
    });
  }

  function findMapPinByZone(zoneId) {
    var lookup = zoneId === 'static' ? 'paddock' : zoneId;
    for (var i = 0; i < MAP_PINS.length; i++) {
      if (MAP_PINS[i].zoneId === lookup) return MAP_PINS[i];
    }
    return null;
  }

  function renderMap(targetPin) {
    var cfg = MAP_VIEWS[state.mapMode] || MAP_VIEWS.event;
    selectedMapPin = targetPin || null;
    ensureLeafletMap();
    renderMapPins();
    if (leafletMap) {
      var targetCoords = selectedMapPin ? selectedMapPin.coords : cfg.center;
      setTimeout(function () {
        leafletMap.invalidateSize();
        if (prefersReducedMotion()) {
          leafletMap.setView(targetCoords, cfg.zoom, { animate: false });
        } else {
          leafletMap.flyTo(targetCoords, cfg.zoom, { duration: 0.55, easeLinearity: 0.25 });
        }
      }, 40);
    }

    var badgeEl = document.getElementById('map-badge-label');
    if (badgeEl) badgeEl.textContent = cfg.badge;

    var catSwitch = document.getElementById('map-cat-switch');
    if (catSwitch) {
      catSwitch.classList.toggle('is-hidden', state.mapMode === 'pit');
    }

    document.querySelectorAll('[data-map-mode]').forEach(function (btn) {
      var active = btn.getAttribute('data-map-mode') === state.mapMode;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    document.querySelectorAll('[data-map-cat]').forEach(function (btn) {
      var active = btn.getAttribute('data-map-cat') === state.mapCategory;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    renderMapDetailCard();
  }

  function renderScrutineering() {
    var team = getSelectedTeam();
    var passed = countPassed(team);
    var total = data.SCRUTINEERING_STATIONS.length;
    document.getElementById('scrut-summary-meta').textContent = passed + ' / ' + total + ' Passed';

    var carImg = document.getElementById('scrut-car-img');
    if (carImg) {
      carImg.src = team.carImage || './assets/team-car.png';
      carImg.alt = team.carNumber + ' ' + team.name + ' car';
      carImg.style.filter = team.carFilter || 'none';
    }
    var carTeamLabel = document.getElementById('scrut-car-team');
    if (carTeamLabel) {
      carTeamLabel.textContent = team.carNumber + ' · ' + team.name;
    }

    var list = document.getElementById('scrut-list');
    list.innerHTML = data.SCRUTINEERING_STATIONS.map(function (station) {
      var info = team.stations[station.id] || { status: 'not_started', updatedAt: '—', note: 'Pending' };
      var statusLabel = STATUS_LABELS[info.status] || 'Not Started';
      var asset = STATION_ASSETS[station.id];
      return (
        '<article class="card scrut-row" data-station-id="' + escapeHtml(station.id) + '">' +
          '<div class="scrut-icon-box">' +
            '<img src="' + escapeHtml(asset.src) + '" alt="' + escapeHtml(asset.alt) + '" class="asset-icon">' +
          '</div>' +
          '<div class="scrut-body">' +
            '<div class="scrut-head">' +
              '<h3 class="scrut-name">' + escapeHtml(station.label) + '</h3>' +
              '<span class="status-badge status-' + escapeHtml(info.status) + '">' +
                '<span class="status-dot" aria-hidden="true"></span>' +
                '<span>' + escapeHtml(statusLabel) + '</span>' +
              '</span>' +
            '</div>' +
            '<div class="scrut-meta">' +
              '<span class="scrut-bay">' + escapeHtml(station.bay) + '</span>' +
              '<span class="tabular">Updated ' + escapeHtml(info.updatedAt) + '</span>' +
            '</div>' +
            (info.note ? '<p class="scrut-note">' + escapeHtml(info.note) + '</p>' : '') +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  var WEEKDAY_ORDER = { Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6, Sun: 7 };

  function syncEventFilterButtons() {
    document.querySelectorAll('[data-event-filter]').forEach(function (b) {
      var active = b.getAttribute('data-event-filter') === state.eventFilter;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    document.querySelectorAll('[data-event-day]').forEach(function (b) {
      var active = b.getAttribute('data-event-day') === state.eventDay;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function renderEvents() {
    var selectedTeam = getSelectedTeam();
    syncEventFilterButtons();
    var myTeamBtn = document.getElementById('event-my-team-btn');
    if (myTeamBtn) {
      myTeamBtn.textContent = 'My ' + selectedTeam.carNumber;
      var mineOn = state.eventTeamScope === 'mine';
      myTeamBtn.classList.toggle('is-on', mineOn);
      myTeamBtn.setAttribute('aria-pressed', mineOn ? 'true' : 'false');
    }

    var items = state.events.filter(function (ev) {
      var catMatch = state.eventFilter === 'all' || ev.category === state.eventFilter;
      var dayCode = (ev.day || '').split(' ')[0];
      var dayMatch = state.eventDay === 'all' || dayCode === state.eventDay;
      var evTeams = ev.teams || ['all'];
      var isTeamSpecific = ev.slotType === 'team_slot' || evTeams.indexOf('all') === -1;
      var teamMatch = state.eventTeamScope === 'all'
        ? !isTeamSpecific
        : (evTeams.indexOf('all') !== -1 || evTeams.indexOf(selectedTeam.carNumber) !== -1);
      return catMatch && dayMatch && teamMatch;
    }).sort(function (a, b) {
      var da = WEEKDAY_ORDER[(a.day || '').split(' ')[0]] || 99;
      var db = WEEKDAY_ORDER[(b.day || '').split(' ')[0]] || 99;
      if (da !== db) return da - db;
      var taStart = String(a.time || '').split(/[-–]/)[0].trim();
      var tbStart = String(b.time || '').split(/[-–]/)[0].trim();
      var timeCmp = taStart.localeCompare(tbStart);
      if (timeCmp !== 0) return timeCmp;
      if (a.slotType !== b.slotType) return a.slotType === 'open_window' ? -1 : 1;
      var ta = (a.teams && a.teams[0] !== 'all') ? a.teams[0] : 'ZZZ';
      var tb = (b.teams && b.teams[0] !== 'all') ? b.teams[0] : 'ZZZ';
      return ta.localeCompare(tb);
    });

    var list = document.getElementById('events-list');
    if (!items.length) {
      list.innerHTML =
        '<div class="card events-empty">' +
          '<p class="events-empty-text">No matching sessions for this team, day, and category.</p>' +
          '<button type="button" class="btn-secondary events-reset-btn" id="events-reset-btn">Show all events</button>' +
        '</div>';
      var resetBtn = document.getElementById('events-reset-btn');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          state.eventFilter = 'all';
          state.eventDay = 'all';
          state.eventTeamScope = 'all';
          renderEvents();
        });
      }
      return;
    }

    var groups = [];
    var groupMap = {};
    items.forEach(function (ev) {
      if (!groupMap[ev.day]) {
        groupMap[ev.day] = { day: ev.day, items: [] };
        groups.push(groupMap[ev.day]);
      }
      groupMap[ev.day].items.push(ev);
    });

    list.innerHTML = groups.map(function (grp) {
      var sessionWord = grp.items.length === 1 ? 'session' : 'sessions';
      var cardsHtml = grp.items.map(function (ev) {
        var targetMapMode = 'event';
        var EVENT_CAT_LABELS = {
          dynamic: 'Dynamic',
          static: 'Static',
          general: 'Info'
        };
        var isSlot = ev.slotType === 'team_slot';
        var evTeams = ev.teams || ['all'];
        var isMyTeamSlot = isSlot && evTeams.indexOf(selectedTeam.carNumber) !== -1;
        var teamLabel = (evTeams[0] !== 'all')
          ? (isSlot ? 'Slot · ' + evTeams.join(', ') : evTeams.join(', '))
          : (EVENT_CAT_LABELS[ev.category] || 'Info');
        var timeParts = String(ev.time || '').split(/[-–]/);
        var startTime = (timeParts[0] || '').trim();
        var endTime = timeParts.length > 1 ? (timeParts[1] || '').trim() : '';
        var timeHtml = endTime
          ? '<span>' + escapeHtml(startTime) + '</span><span class="event-time-end">–' + escapeHtml(endTime) + '</span>'
          : '<span>' + escapeHtml(startTime) + '</span>';
        var summaryText = (ev.summary || '').trim();
        var hasSummary = Boolean(summaryText);
        var headHtml =
          '<div class="event-top">' +
            '<h3 class="event-title">' + escapeHtml(ev.title) + '</h3>' +
            '<div class="event-top-meta">' +
              '<span class="event-cat-pill tabular' + (isMyTeamSlot ? ' is-my-team' : '') + '">' +
                '<span class="cat-dot cat-dot--' + escapeHtml(ev.category) + '" aria-hidden="true"></span>' +
                '<span>' + escapeHtml(teamLabel) + '</span>' +
              '</span>' +
              (hasSummary ? '<svg class="event-chevron" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>' : '') +
            '</div>' +
          '</div>' +
          (hasSummary
            ? '<div class="event-expand"><div class="event-expand-inner"><p class="event-summary">' + escapeHtml(summaryText) + '</p></div></div>'
            : '');
        return (
          '<article class="card event-card">' +
            '<div class="event-time-col tabular">' + timeHtml + '</div>' +
            '<div class="event-body-col">' +
              (hasSummary
                ? '<button type="button" class="event-expand-trigger" aria-expanded="false">' + headHtml + '</button>'
                : headHtml) +
              '<div class="event-footer">' +
                '<span class="event-location">' +
                  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>' +
                  '<span>' + escapeHtml(ev.location) + '</span>' +
                '</span>' +
                '<button type="button" class="link-btn" data-jump-map="' + escapeHtml(targetMapMode) + '" data-jump-zone="' + escapeHtml(ev.zoneId || '') + '" aria-label="Open ' + escapeHtml(ev.location) + ' on map">' +
                  '<span>Map</span>' +
                  '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 18 6-6-6-6"/></svg>' +
                '</button>' +
              '</div>' +
            '</div>' +
          '</article>'
        );
      }).join('');
      return (
        '<div class="event-day-group">' +
          '<h2 class="event-day-head"><span>' + escapeHtml(grp.day) + '</span><span class="event-day-count tabular">' + grp.items.length + ' ' + sessionWord + '</span></h2>' +
          cardsHtml +
        '</div>'
      );
    }).join('');

    list.querySelectorAll('.event-expand-trigger').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        var card = trigger.closest('.event-card');
        if (!card) return;
        var expanded = card.classList.toggle('is-expanded');
        trigger.setAttribute('aria-expanded', expanded ? 'true' : 'false');
      });
    });

    list.querySelectorAll('[data-jump-map]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var zoneId = btn.getAttribute('data-jump-zone') || '';
        state.mapMode = btn.getAttribute('data-jump-map') || 'event';
        state.mapCategory = 'all';
        state.mapZoomed = false;
        var pin = findMapPinByZone(zoneId);
        setTab('map');
        renderMap(pin);
      });
    });
  }

  function hasChatIdentity() {
    return Boolean((state.userName || '').trim() && (state.userContact || '').trim());
  }

  function syncChatGate() {
    var chatInput = document.getElementById('chat-input');
    var sendBtn = document.getElementById('chat-send-btn');
    if (chatInput) {
      chatInput.disabled = false;
      chatInput.placeholder = 'Ask about dates, track, rules...';
    }
    if (sendBtn) {
      sendBtn.disabled = state.isSending;
    }
  }

  function renderChatMessages() {
    var container = document.getElementById('chat-messages');
    var html = state.messages.map(function (m, idx) {
      var cls = 'msg-row ' + (m.role === 'user' ? 'msg-row--user' : m.isError ? 'msg-row--ai msg-row--error' : 'msg-row--ai');
      var badge = '';
      if (m.role === 'ai' && !m.isError && m.showBadge) {
        if (m.escalated) {
          badge = '<span class="msg-badge msg-badge--escalated">Forwarded to Info Center</span>';
        } else {
          badge = '<span class="msg-badge msg-badge--answered">Answered from live FAQ</span>';
        }
      } else if (m.role === 'ai' && m.cancelledEscalation) {
        badge = '<span class="msg-badge msg-badge--cancelled">Not sent to Info Center</span>';
      }
      var confirmHtml = '';
      if (m.needsConfirmation) {
        var inlineContactHtml = !hasChatIdentity()
          ? '<div class="msg-confirm-contact">' +
              '<label class="sr-only" for="escalate-name-' + idx + '">Your Name</label>' +
              '<input type="text" class="input-field msg-confirm-input" id="escalate-name-' + idx + '" placeholder="Your name" value="' + escapeHtml(state.userName || '') + '"' + (m.confirming ? ' disabled' : '') + '>' +
              '<label class="sr-only" for="escalate-contact-' + idx + '">Email or Phone</label>' +
              '<input type="text" class="input-field msg-confirm-input" id="escalate-contact-' + idx + '" placeholder="Email or phone" value="' + escapeHtml(state.userContact || '') + '"' + (m.confirming ? ' disabled' : '') + '>' +
            '</div>'
          : '';
        confirmHtml =
          '<div class="msg-confirm-box">' +
            inlineContactHtml +
            '<div class="msg-confirm-row">' +
              '<button type="button" class="msg-confirm-btn msg-confirm-btn--send" data-confirm-idx="' + idx + '"' + (m.confirming ? ' disabled' : '') + '>' +
                (m.confirming ? 'Sending…' : 'Send to Info Center') +
              '</button>' +
              '<button type="button" class="msg-confirm-btn msg-confirm-btn--cancel" data-cancel-idx="' + idx + '"' + (m.confirming ? ' disabled' : '') + '>No, thanks</button>' +
            '</div>' +
            (m.confirmError ? '<span class="msg-confirm-error">' + escapeHtml(m.confirmError) + '</span>' : '') +
          '</div>';
      }
      var retryBtn = (m.isError && m.retryText)
        ? '<button type="button" class="msg-retry-btn" data-retry-idx="' + idx + '">Retry</button>'
        : '';
      return (
        '<div class="' + cls + '">' +
          '<div class="msg-bubble">' + escapeHtml(m.text) + '</div>' +
          badge +
          confirmHtml +
          retryBtn +
        '</div>'
      );
    }).join('');

    if (state.isSending) {
      html += '<div class="msg-row msg-row--ai"><div class="msg-bubble"><div class="typing-status"><svg class="typing-spinner" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-6.219-8.56"/></svg><span>Checking live FAQ...</span></div></div></div>';
    }

    container.innerHTML = html;
    container.querySelectorAll('[data-confirm-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-confirm-idx'), 10);
        confirmEscalation(idx);
      });
    });
    container.querySelectorAll('[data-cancel-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-cancel-idx'), 10);
        var msg = state.messages[idx];
        if (!msg || msg.confirming) return;
        msg.needsConfirmation = false;
        msg.cancelledEscalation = true;
        msg.confirmError = '';
        saveChatMessages();
        renderChatMessages();
      });
    });
    container.querySelectorAll('[data-retry-idx]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var idx = parseInt(btn.getAttribute('data-retry-idx'), 10);
        var failedMsg = state.messages[idx];
        if (!failedMsg || !failedMsg.retryText || state.isSending) return;
        var retryText = failedMsg.retryText;
        state.messages.splice(idx, 1);
        saveChatMessages();
        sendChatMessage(retryText);
      });
    });
    container.scrollTop = container.scrollHeight;
  }

  function normalizeWebhookPayload(raw) {
    var payload = Array.isArray(raw) ? raw[0] : raw;
    if (payload && payload.output && typeof payload.output === 'object') {
      payload = payload.output;
    }
    return payload || {};
  }

  function confirmEscalation(idx) {
    var msg = state.messages[idx];
    if (!msg || !msg.needsConfirmation || msg.confirming) return;

    if (!hasChatIdentity()) {
      var nameInput = document.getElementById('escalate-name-' + idx);
      var contactInput = document.getElementById('escalate-contact-' + idx);
      var nextName = nameInput ? nameInput.value.trim() : '';
      var nextContact = contactInput ? contactInput.value.trim() : '';
      if (!nextName || !nextContact) {
        msg.confirmError = 'Enter your name and email or phone to send to Info Center.';
        renderChatMessages();
        var focusTarget = !nextName ? document.getElementById('escalate-name-' + idx) : document.getElementById('escalate-contact-' + idx);
        if (focusTarget) focusTarget.focus();
        return;
      }
      state.userName = nextName;
      state.userContact = nextContact;
      localStorage.setItem('fsn_user_name', nextName);
      localStorage.setItem('fsn_user_contact', nextContact);
      var profileName = document.getElementById('user-name-input');
      var profileContact = document.getElementById('user-contact-input');
      if (profileName) profileName.value = nextName;
      if (profileContact) profileContact.value = nextContact;
    }

    msg.confirming = true;
    msg.confirmError = '';
    renderChatMessages();

    fetch(state.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: state.sessionId,
        message: msg.originalQuestion || '',
        userName: state.userName || 'App Visitor',
        userContact: state.userContact || '',
        action: 'escalate',
        confirmEscalate: true
      })
    })
      .then(function (res) {
        if (!res.ok) {
          throw new Error('HTTP ' + res.status);
        }
        return res.json();
      })
      .then(function () {
        msg.needsConfirmation = false;
        msg.confirming = false;
        msg.escalated = true;
        msg.showBadge = true;
        msg.confirmError = '';
      })
      .catch(function (err) {
        msg.confirming = false;
        msg.confirmError = 'Could not forward (' + err.message + '). Please try again.';
      })
      .finally(function () {
        saveChatMessages();
        renderChatMessages();
      });
  }

  function sendChatMessage(text) {
    var trimmed = (text || '').trim();
    if (!trimmed || state.isSending) return;

    state.messages.push({ role: 'user', text: trimmed });
    saveChatMessages();
    state.isSending = true;
    document.getElementById('chat-input').value = '';
    document.getElementById('chat-send-btn').disabled = true;
    renderChatMessages();

    fetch(state.webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sessionId: state.sessionId,
        message: trimmed,
        userName: state.userName || 'App Visitor',
        userContact: state.userContact || '',
        action: 'ask',
        confirmEscalate: false
      })
    })
      .then(function (res) {
        if (!res.ok) {
          throw new Error('HTTP ' + res.status);
        }
        return res.json();
      })
      .then(function (json) {
        var parsed = normalizeWebhookPayload(json);
        var replyText = parsed.reply || 'No response text received from n8n.';
        var hasAnswer = parsed.has_answer !== false;
        var escalated = Boolean(parsed.escalated);
        var needsConfirmation = !hasAnswer && (!escalated || Boolean(parsed.needs_confirmation));
        state.messages.push({
          role: 'ai',
          text: replyText,
          hasAnswer: hasAnswer,
          escalated: escalated && !needsConfirmation,
          needsConfirmation: needsConfirmation,
          originalQuestion: needsConfirmation ? trimmed : '',
          showBadge: hasAnswer || (escalated && !needsConfirmation)
        });
      })
      .catch(function (err) {
        state.messages.push({
          role: 'ai',
          isError: true,
          retryText: trimmed,
          text: 'Could not reach the AI assistant (' + err.message + '). Check your connection and try again.'
        });
      })
      .finally(function () {
        state.isSending = false;
        saveChatMessages();
        syncChatGate();
        renderChatMessages();
      });
  }

  function bindEvents() {
    document.querySelectorAll('[data-nav]').forEach(function (el) {
      el.addEventListener('click', function () {
        var jumpMap = el.getAttribute('data-jump-map');
        if (jumpMap) {
          state.mapMode = jumpMap;
          state.mapZoomed = false;
          renderMap();
        }
        setTab(el.getAttribute('data-nav'));
      });
    });

    document.querySelectorAll('[data-map-mode]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.mapMode = btn.getAttribute('data-map-mode');
        state.mapZoomed = false;
        renderMap();
      });
    });

    document.querySelectorAll('[data-map-cat]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.mapCategory = btn.getAttribute('data-map-cat');
        renderMap();
      });
    });

    var headerMenu = document.getElementById('header-team-menu');
    document.querySelectorAll('[data-pick-team]').forEach(function (opt) {
      opt.addEventListener('click', function () {
        state.selectedTeamId = opt.getAttribute('data-pick-team');
        localStorage.setItem('fsn_team_id', state.selectedTeamId);
        renderScrutineering();
        renderHomeSummary();
        renderEvents();
        if (headerMenu) headerMenu.removeAttribute('open');
      });
    });

    document.addEventListener('click', function (e) {
      if (headerMenu && headerMenu.hasAttribute('open') && !headerMenu.contains(e.target)) {
        headerMenu.removeAttribute('open');
      }
    });

    var scrutRefreshBtn = document.getElementById('scrut-refresh-btn');
    if (scrutRefreshBtn) {
      scrutRefreshBtn.addEventListener('click', function () {
        syncScrutineeringFromSheet();
      });
    }

    var eventsRefreshBtn = document.getElementById('events-refresh-btn');
    if (eventsRefreshBtn) {
      eventsRefreshBtn.addEventListener('click', function () {
        syncEventsFromSheet(true);
      });
    }

    document.querySelectorAll('[data-event-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.eventFilter = btn.getAttribute('data-event-filter');
        document.querySelectorAll('[data-event-filter]').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        renderEvents();
      });
    });

    document.querySelectorAll('[data-event-day]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.eventDay = btn.getAttribute('data-event-day');
        document.querySelectorAll('[data-event-day]').forEach(function (b) {
          b.classList.toggle('is-active', b === btn);
        });
        renderEvents();
      });
    });

    var myTeamBtn = document.getElementById('event-my-team-btn');
    if (myTeamBtn) {
      myTeamBtn.addEventListener('click', function () {
        state.eventTeamScope = state.eventTeamScope === 'mine' ? 'all' : 'mine';
        renderEvents();
      });
    }

    var settingsToggle = document.getElementById('chat-settings-toggle');
    var settingsPanel = document.getElementById('chat-settings-panel');
    var settingsError = document.getElementById('chat-settings-error');
    var clearChatBtn = document.getElementById('clear-chat-btn');
    var clearConfirmTimer = null;

    document.getElementById('user-name-input').value = state.userName;
    document.getElementById('user-contact-input').value = state.userContact;

    settingsToggle.addEventListener('click', function () {
      var open = settingsPanel.classList.toggle('is-open');
      settingsToggle.classList.toggle('is-on', open);
      settingsToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (settingsError) settingsError.textContent = '';
    });

    document.getElementById('save-chat-settings-btn').addEventListener('click', function () {
      var nextName = document.getElementById('user-name-input').value.trim();
      var nextContact = document.getElementById('user-contact-input').value.trim();
      if (!nextName || !nextContact) {
        if (settingsError) settingsError.textContent = 'Please enter both your name and email or phone.';
        return;
      }
      if (settingsError) settingsError.textContent = '';
      state.userName = nextName;
      state.userContact = nextContact;
      localStorage.setItem('fsn_user_name', nextName);
      localStorage.setItem('fsn_user_contact', nextContact);
      syncChatGate();
      renderChatMessages();
      settingsPanel.classList.remove('is-open');
      settingsToggle.classList.remove('is-on');
      settingsToggle.setAttribute('aria-expanded', 'false');
    });

    clearChatBtn.addEventListener('click', function () {
      if (clearChatBtn.getAttribute('data-confirm') !== 'true') {
        clearChatBtn.setAttribute('data-confirm', 'true');
        clearChatBtn.textContent = 'Confirm clear?';
        clearTimeout(clearConfirmTimer);
        clearConfirmTimer = setTimeout(function () {
          clearChatBtn.removeAttribute('data-confirm');
          clearChatBtn.textContent = 'Clear';
        }, 3000);
        return;
      }
      clearTimeout(clearConfirmTimer);
      clearChatBtn.removeAttribute('data-confirm');
      clearChatBtn.textContent = 'Clear';
      state.messages = INITIAL_CHAT_MESSAGES.slice();
      saveChatMessages();
      renderChatMessages();
    });

    var newsModalClose = document.getElementById('news-modal-close');
    var newsModalBackdrop = document.getElementById('news-modal-backdrop');
    if (newsModalClose) newsModalClose.addEventListener('click', closeNewsModal);
    if (newsModalBackdrop) newsModalBackdrop.addEventListener('click', closeNewsModal);

    var installModalClose = document.getElementById('install-modal-close');
    var installModalBackdrop = document.getElementById('install-modal-backdrop');
    var installModalDismiss = document.getElementById('install-modal-dismiss');
    var installModalAction = document.getElementById('install-modal-action');
    if (installModalClose) installModalClose.addEventListener('click', function () { closeInstallModal(true); });
    if (installModalBackdrop) installModalBackdrop.addEventListener('click', function () { closeInstallModal(true); });
    if (installModalDismiss) installModalDismiss.addEventListener('click', function () { closeInstallModal(true); });

    var infoModalBtn = document.getElementById('info-modal-btn');
    var infoModalClose = document.getElementById('info-modal-close');
    var infoModalBackdrop = document.getElementById('info-modal-backdrop');
    if (infoModalBtn) infoModalBtn.addEventListener('click', openInfoModal);
    if (infoModalClose) infoModalClose.addEventListener('click', closeInfoModal);
    if (infoModalBackdrop) infoModalBackdrop.addEventListener('click', closeInfoModal);
    if (installModalAction) {
      installModalAction.addEventListener('click', function () {
        if (!deferredInstallPrompt) return;
        deferredInstallPrompt.prompt();
        deferredInstallPrompt.userChoice.then(function () {
          deferredInstallPrompt = null;
          closeInstallModal(true);
        }).catch(function () {
          closeInstallModal(true);
        });
      });
    }

    window.addEventListener('beforeinstallprompt', function (e) {
      e.preventDefault();
      deferredInstallPrompt = e;
      var modal = document.getElementById('install-modal');
      if (modal && !modal.hidden) {
        renderInstallSteps();
      }
    });

    window.addEventListener('appinstalled', function () {
      deferredInstallPrompt = null;
      closeInstallModal(true);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      closeNewsModal();
      closeInstallModal(true);
      closeInfoModal();
      if (headerMenu && headerMenu.hasAttribute('open')) {
        headerMenu.removeAttribute('open');
      }
      if (settingsPanel.classList.contains('is-open')) {
        settingsPanel.classList.remove('is-open');
        settingsToggle.classList.remove('is-on');
        settingsToggle.setAttribute('aria-expanded', 'false');
      }
    });

    document.getElementById('chat-form').addEventListener('submit', function (e) {
      e.preventDefault();
      sendChatMessage(document.getElementById('chat-input').value);
    });

    window.addEventListener('hashchange', function () {
      var hashTab = window.location.hash.replace('#', '');
      if (hashTab) setTab(hashTab, false);
    });
  }

  function parseCsvRows(csvText) {
    var rows = [];
    var row = [];
    var cell = '';
    var inQuotes = false;
    for (var i = 0; i < csvText.length; i++) {
      var ch = csvText[i];
      if (inQuotes) {
        if (ch === '"' && csvText[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else if (ch === '"') {
          inQuotes = false;
        } else {
          cell += ch;
        }
      } else if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cell.trim());
        cell = '';
      } else if (ch === '\n' || ch === '\r') {
        if (ch === '\r' && csvText[i + 1] === '\n') i += 1;
        row.push(cell.trim());
        if (row.some(function (v) { return v !== ''; })) rows.push(row);
        row = [];
        cell = '';
      } else {
        cell += ch;
      }
    }
    if (cell.length || row.length) {
      row.push(cell.trim());
      if (row.some(function (v) { return v !== ''; })) rows.push(row);
    }
    return rows;
  }

  function formatSyncTime() {
    var now = new Date();
    return String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  }

  function setSyncIndicator(labelId, btnId, status, text) {
    var labelEl = document.getElementById(labelId);
    var btnEl = document.getElementById(btnId);
    if (labelEl) {
      labelEl.textContent = text;
      labelEl.setAttribute('data-sync-state', status);
    }
    if (btnEl) {
      btnEl.classList.toggle('is-syncing', status === 'syncing');
      btnEl.disabled = status === 'syncing';
    }
  }

  function syncScrutineeringFromSheet() {
    if (!data.SCRUTINEERING_SHEET_URL) return;
    setSyncIndicator('scrut-sync-label', 'scrut-refresh-btn', 'syncing', 'Syncing…');
    fetch(data.SCRUTINEERING_SHEET_URL)
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.text();
      })
      .then(function (csvText) {
        if (!csvText || csvText.trim().charAt(0) === '<') throw new Error('Invalid sheet response');
        var rows = parseCsvRows(csvText);
        if (rows.length < 2) throw new Error('Empty sheet');
        var existingById = {};
        state.teams.forEach(function (t) { existingById[t.id] = t; });

        var parsedTeams = [];
        for (var r = 1; r < rows.length; r++) {
          var cols = rows[r];
          var id = cols[0];
          if (!id) continue;
          var prev = existingById[id] || {};
          var prevStations = prev.stations || {};
          parsedTeams.push({
            id: id,
            name: cols[2] || prev.name || id,
            carNumber: cols[1] || prev.carNumber || id.toUpperCase(),
            tag: 'Google Sheets Live',
            carImage: prev.carImage || './assets/team-car.png',
            carFilter: prev.carFilter || 'none',
            stations: {
              mechanical: { status: cols[3] || 'not_started', updatedAt: cols[4] || '—', note: (prevStations.mechanical && prevStations.mechanical.note) || '' },
              electrical: { status: cols[5] || 'not_started', updatedAt: cols[6] || '—', note: (prevStations.electrical && prevStations.electrical.note) || '' },
              accumulator: { status: cols[7] || 'not_started', updatedAt: cols[8] || '—', note: (prevStations.accumulator && prevStations.accumulator.note) || '' },
              driverless: { status: cols[9] || 'not_started', updatedAt: cols[10] || '—', note: (prevStations.driverless && prevStations.driverless.note) || '' }
            }
          });
        }
        if (parsedTeams.length) {
          state.teams = parsedTeams;
          localStorage.setItem('fsn_scrut_teams', JSON.stringify(parsedTeams));
          renderHomeSummary();
          renderScrutineering();
          renderEvents();
          setSyncIndicator('scrut-sync-label', 'scrut-refresh-btn', 'live', 'Live · synced ' + formatSyncTime());
        }
      })
      .catch(function () {
        setSyncIndicator('scrut-sync-label', 'scrut-refresh-btn', 'offline', 'Offline · cached data');
      });
  }

  function syncEventsFromSheet(manual) {
    if (!data.EVENTS_SHEET_URL) return;
    if (manual || navigator.onLine !== false) {
      setSyncIndicator('events-sync-label', 'events-refresh-btn', 'syncing', 'Syncing…');
    }
    fetch(data.EVENTS_SHEET_URL)
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.text();
      })
      .then(function (csvText) {
        if (!csvText || csvText.trim().charAt(0) === '<') throw new Error('Invalid sheet response');
        var rows = parseCsvRows(csvText);
        if (rows.length < 2) throw new Error('Empty sheet');
        var parsedEvents = [];
        for (var r = 1; r < rows.length; r++) {
          var cols = rows[r];
          if (!cols[0] || !cols[1]) continue;
          var rawTeams = (cols[6] || 'all').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
          parsedEvents.push({
            id: cols[0],
            title: cols[1],
            category: cols[2] || 'general',
            day: cols[3] || 'Mon 19 Jul',
            time: cols[4] || '09:00',
            slotType: cols[5] || 'open_window',
            teams: rawTeams.length ? rawTeams : ['all'],
            zoneId: cols[7] || 'paddock',
            location: cols[8] || 'Ljungbyhed Raceway',
            summary: cols[9] || ''
          });
        }
        if (parsedEvents.length) {
          state.events = parsedEvents;
          localStorage.setItem('fsn_events_cache', JSON.stringify(parsedEvents));
          renderEvents();
          renderHomeSummary();
          setSyncIndicator('events-sync-label', 'events-refresh-btn', 'live', 'Live · synced ' + formatSyncTime());
        }
      })
      .catch(function () {
        setSyncIndicator('events-sync-label', 'events-refresh-btn', 'offline', 'Offline · cached schedule');
      });
  }

  var NEWS_POLL_INTERVAL_MS = 60000;

  function syncNewsFromSheet() {
    if (!data.NEWS_SHEET_URL) return;
    fetch(data.NEWS_SHEET_URL, { cache: 'no-store' })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.text();
      })
      .then(function (csvText) {
        if (!csvText || csvText.trim().charAt(0) === '<') return;
        var rows = parseCsvRows(csvText);
        if (rows.length < 2) return;
        var parsedNews = [];
        for (var r = 1; r < rows.length; r++) {
          var cols = rows[r];
          if (!cols[2] && !cols[3]) continue;
          parsedNews.push({
            id: cols[0] || ('news-' + r),
            severity: (cols[1] || 'info').toLowerCase(),
            time: cols[2] || 'Event Control',
            title: cols[3] || '',
            body: cols[4] || ''
          });
        }
        if (parsedNews.length) {
          var nextJson = JSON.stringify(parsedNews);
          if (nextJson === JSON.stringify(state.news)) return;
          state.news = parsedNews;
          localStorage.setItem('fsn_news_cache', nextJson);
          renderRaceControlNews();
          var newsModal = document.getElementById('news-modal');
          if (newsModal && !newsModal.hidden && newsModal.classList.contains('is-open')) {
            openNewsModal();
          }
        }
      })
      .catch(function () {
        // Keep local/cached news silently when News sheet is not yet published
      });
  }

  function startNewsPolling() {
    window.setInterval(function () {
      if (document.visibilityState === 'hidden') return;
      syncNewsFromSheet();
    }, NEWS_POLL_INTERVAL_MS);

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') {
        syncNewsFromSheet();
      }
    });
  }

  function registerServiceWorker() {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('./sw.js').catch(function () {
        // Ignore SW registration failure on unsupported origins
      });
    }
  }

  function init() {
    renderRaceControlNews();
    renderSponsorStrip();
    renderHomeSummary();
    renderMap();
    renderScrutineering();
    renderEvents();
    renderChatMessages();
    syncChatGate();
    bindEvents();
    syncScrutineeringFromSheet();
    syncEventsFromSheet(false);
    syncNewsFromSheet();
    startNewsPolling();
    registerServiceWorker();

    var initialHash = window.location.hash.replace('#', '');
    if (initialHash) {
      setTab(initialHash, false);
    } else {
      setTab('home', false);
    }

    if (!isStandaloneMode() && localStorage.getItem('fsn_install_prompt_dismissed') !== '1') {
      setTimeout(openInstallModal, 450);
    }
  }

  function hydrateFromData(loadedData) {
    data = loadedData || window.FSN_DATA;
    if (data.MAP_VIEWS && (data.MAP_VIEWS.event || data.MAP_VIEWS.pit)) {
      MAP_VIEWS = data.MAP_VIEWS;
    }
    if (Array.isArray(data.MAP_PINS) && data.MAP_PINS.length) {
      MAP_PINS = data.MAP_PINS;
    }
    if (Array.isArray(data.PIT_TEAM_PINS) && data.PIT_TEAM_PINS.length) {
      PIT_TEAM_PINS = data.PIT_TEAM_PINS;
    }
    state.teams = loadScrutTeams();
    if (!localStorage.getItem('fsn_team_id') && state.teams.length) {
      state.selectedTeamId = state.teams[0].id;
    }
    state.events = loadCachedEvents();
    state.news = loadCachedNews();
    state.webhookUrl = data.getDefaultWebhookUrl();
  }

  (window.FSN_DATA_READY || Promise.resolve(window.FSN_DATA)).then(function (loadedData) {
    hydrateFromData(loadedData);
    init();
  });
})();
