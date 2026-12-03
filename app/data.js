(function () {
  function getDefaultWebhookUrl() {
    var saved = localStorage.getItem('fsn_webhook_url');
    if (saved && saved.trim()) {
      return saved.trim();
    }
    return 'http://192.168.1.107:5678/webhook/event-chat';
  }

  var EVENT_META = {
    name: 'Formula Student Nordics',
    shortName: 'FS Nordics',
    dates: '19–24 July 2027',
    venue: 'Ljungbyhed Raceway',
    address: 'Thulinvägen 23–25, 264 51 Ljungbyhed, Sweden',
    email: 'info@FSNordics.com',
    rulesLabel: 'FSG Rules 2027 v1.1',
    rulesUrl: 'https://www.formulastudent.de/fileadmin/user_upload/all/2027/rules/FS_Rules_2027_v1.1.pdf',
    mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Thulinv%C3%A4gen+23-25,+264+51+Ljungbyhed,+Sweden'
  };

  // Schematic coordinates (viewBox 0 0 360 280) for Ljungbyhed Raceway zones
  var MAP_ZONES = [
    {
      id: 'paddock',
      name: 'Main Paddock & Team Pits',
      shortLabel: 'Paddock',
      category: 'teams',
      area: 'Central Apron',
      description: 'Team garage bays, pit lane staging, and main team check-in entrance off Thulinvägen.',
      x: 118,
      y: 162
    },
    {
      id: 'scrutineering',
      name: 'Scrutineering Bay',
      shortLabel: 'Scrutineering',
      category: 'teams',
      area: 'Tech Hangar North',
      description: 'Mechanical, Electrical, Accumulator, Tilt, Rain, Noise, and Brake inspection bays.',
      x: 170,
      y: 126
    },
    {
      id: 'charging',
      name: 'EV Charging & Fuel Zone',
      shortLabel: 'EV Charging',
      category: 'teams',
      area: 'Isolated East Pad',
      description: 'Dedicated high-voltage accumulator charging stations and controlled fuel storage.',
      x: 256,
      y: 150
    },
    {
      id: 'dynamic',
      name: 'Dynamic Track Area',
      shortLabel: 'Dynamic Track',
      category: 'track',
      area: 'Main Runway & Handling',
      description: 'Acceleration, Skidpad, Autocross, and Endurance course along the former airfield runway.',
      x: 196,
      y: 74
    },
    {
      id: 'static',
      name: 'Static Event Tents',
      shortLabel: 'Static Events',
      category: 'teams',
      area: 'South Courtyard',
      description: 'Engineering Design, Cost & Manufacturing, and Business Plan Presentation judging bays.',
      x: 146,
      y: 204
    },
    {
      id: 'parking',
      name: 'Visitor & Team Parking',
      shortLabel: 'Parking',
      category: 'visitors',
      area: 'Ljungbyhed Park Entrance',
      description: 'Free paved parking adjacent to the airfield apron. Follow marshal signs from Thulinvägen.',
      x: 68,
      y: 224
    },
    {
      id: 'camping',
      name: 'Team & Volunteer Campsite',
      shortLabel: 'Camping',
      category: 'visitors',
      area: 'West Perimeter',
      description: 'Overnight camping zone for participating teams and alumni volunteers (details TBD for 2027).',
      x: 62,
      y: 112
    },
    {
      id: 'firstaid',
      name: 'Medical & Race Control',
      shortLabel: 'Race Control',
      category: 'safety',
      area: 'Control Tower',
      description: 'Track safety coordination, first aid station, and event management desk. Emergency: 112.',
      x: 292,
      y: 190
    }
  ];

  var SCRUTINEERING_STATIONS = [
    { id: 'mechanical', label: 'Mechanical', code: 'MECH', bay: 'Bay 1–2' },
    { id: 'electrical', label: 'Electrical', code: 'ELEC', bay: 'Bay 3' },
    { id: 'accumulator', label: 'Accumulator', code: 'ACCU', bay: 'Hangar E' },
    { id: 'driverless', label: 'Driverless', code: 'DV', bay: 'Bay 4' }
  ];

  // Synthetic demo scrutineering status — editable via local demo mode until connected to Sheets/Supabase
  var SCRUTINEERING_TEAMS = [
    {
      id: 'lund',
      name: 'Lund Formula Student',
      carNumber: 'E27',
      tag: 'Confirmed 2027',
      carImage: './assets/team-car.png',
      teamLogo: './assets/lund-logo.png',
      carFilter: 'none',
      stations: {
        mechanical: { status: 'passed', updatedAt: '10:42', note: 'Chassis & safety harness approved' },
        electrical: { status: 'in_progress', updatedAt: '11:15', note: 'IMD & BSPD bench check underway' },
        accumulator: { status: 'passed', updatedAt: '09:50', note: 'Container sealed, HV checks cleared' },
        driverless: { status: 'queued', updatedAt: '11:25', note: 'Slot #2 — Autonomous EBS test next' }
      }
    },
    {
      id: 'chalmers',
      name: 'Chalmers Formula Student',
      carNumber: 'E14',
      tag: 'Demo team',
      carImage: './assets/team-car.png',
      carFilter: 'brightness(1.1) contrast(1.06)',
      stations: {
        mechanical: { status: 'passed', updatedAt: '10:10', note: 'Ready for tilt & rain test' },
        electrical: { status: 'passed', updatedAt: '11:05', note: 'Insulation & shutdown verified' },
        accumulator: { status: 'in_progress', updatedAt: '11:28', note: 'Cell temp telemetry verification' },
        driverless: { status: 'passed', updatedAt: '10:48', note: 'ASB & mission switch cleared' }
      }
    },
    {
      id: 'liu',
      name: 'LiU Formula Student',
      carNumber: 'E32',
      tag: 'Demo team',
      carImage: './assets/team-car.png',
      carFilter: 'contrast(1.12) saturate(1.2)',
      stations: {
        mechanical: { status: 'in_progress', updatedAt: '11:20', note: 'A-arm hardware inspection' },
        electrical: { status: 'queued', updatedAt: '11:00', note: 'Queue position #3 in Bay 3' },
        accumulator: { status: 'passed', updatedAt: '09:35', note: 'HV container approved' },
        driverless: { status: 'not_started', updatedAt: '—', note: 'Competing in EV class only' }
      }
    },
    {
      id: 'kth',
      name: 'KTH Formula Student',
      carNumber: 'E08',
      tag: 'Demo team',
      carImage: './assets/team-car.png',
      carFilter: 'brightness(0.95) contrast(1.1)',
      stations: {
        mechanical: { status: 'passed', updatedAt: '09:55', note: 'Passed mechanical & egress' },
        electrical: { status: 'passed', updatedAt: '10:30', note: 'LV/HV isolation passed' },
        accumulator: { status: 'queued', updatedAt: '11:12', note: 'Waiting at Hangar E scale' },
        driverless: { status: 'not_started', updatedAt: '—', note: 'Slot scheduled afternoon' }
      }
    },
    {
      id: 'umea',
      name: 'Umeå Formula Student',
      carNumber: 'E41',
      tag: 'Demo team',
      carImage: './assets/team-car.png',
      carFilter: 'brightness(1.06) saturate(0.85)',
      stations: {
        mechanical: { status: 'queued', updatedAt: '11:18', note: 'Next in line at Bay 1' },
        electrical: { status: 'not_started', updatedAt: '—', note: 'Pending mechanical sign-off' },
        accumulator: { status: 'in_progress', updatedAt: '11:02', note: 'Precharge resistor check' },
        driverless: { status: 'not_started', updatedAt: '—', note: 'Not entered in DV class' }
      }
    }
  ];

  // Preliminary sample schedule for 19–24 July 2027 (supports open_window + team_slot)
  var UPCOMING_EVENTS = [
    {
      id: 'ev-1',
      title: 'Team Arrival & Paddock Opening',
      category: 'general',
      day: 'Mon 19 Jul',
      time: '08:00-18:00',
      slotType: 'open_window',
      teams: ['all'],
      zoneId: 'paddock',
      location: 'Main Paddock',
      summary: 'Pit allocation, driver registration, and initial garage setup.'
    },
    {
      id: 'ev-2',
      title: 'Mechanical Scrutineering',
      category: 'static',
      day: 'Tue 20 Jul',
      time: '09:00-17:00',
      slotType: 'open_window',
      teams: ['all'],
      zoneId: 'scrutineering',
      location: 'Scrutineering Bay 1–2',
      summary: 'Open inspection window for all teams.'
    },
    {
      id: 'ev-2a',
      title: 'Mechanical Scrutineering (Lund FS)',
      category: 'static',
      day: 'Tue 20 Jul',
      time: '11:00',
      slotType: 'team_slot',
      teams: ['E27'],
      zoneId: 'scrutineering',
      location: 'Scrutineering Bay 1–2',
      summary: 'Assigned team slot.'
    },
    {
      id: 'ev-2b',
      title: 'Mechanical Scrutineering (Chalmers FS)',
      category: 'static',
      day: 'Tue 20 Jul',
      time: '13:30',
      slotType: 'team_slot',
      teams: ['E14'],
      zoneId: 'scrutineering',
      location: 'Scrutineering Bay 1–2',
      summary: 'Assigned team slot.'
    },
    {
      id: 'ev-3',
      title: 'Engineering Design & BPP',
      category: 'static',
      day: 'Wed 21 Jul',
      time: '09:00-16:30',
      slotType: 'open_window',
      teams: ['all'],
      zoneId: 'static',
      location: 'Static Event Tents',
      summary: 'Open judging window.'
    },
    {
      id: 'ev-3a',
      title: 'Engineering Design (Lund FS)',
      category: 'static',
      day: 'Wed 21 Jul',
      time: '10:30',
      slotType: 'team_slot',
      teams: ['E27'],
      zoneId: 'static',
      location: 'Static Event Tents',
      summary: 'Assigned design defense slot.'
    },
    {
      id: 'ev-3b',
      title: 'Cost & Manufacturing (LiU FS)',
      category: 'static',
      day: 'Wed 21 Jul',
      time: '14:00',
      slotType: 'team_slot',
      teams: ['E32'],
      zoneId: 'static',
      location: 'Static Event Tents',
      summary: 'Assigned cost audit slot.'
    },
    {
      id: 'ev-4',
      title: 'Skidpad & Acceleration',
      category: 'dynamic',
      day: 'Thu 22 Jul',
      time: '09:00-17:00',
      slotType: 'open_window',
      teams: ['all'],
      zoneId: 'dynamic',
      location: 'Dynamic Track Area',
      summary: 'Open dynamic track window.'
    },
    {
      id: 'ev-5',
      title: 'Autocross Qualifying',
      category: 'dynamic',
      day: 'Fri 23 Jul',
      time: '09:30-16:00',
      slotType: 'open_window',
      teams: ['all'],
      zoneId: 'dynamic',
      location: 'Dynamic Track Area',
      summary: 'Timed qualifying runs.'
    },
    {
      id: 'ev-6',
      title: 'Endurance & Public Spectator Day',
      category: 'dynamic',
      day: 'Sat 24 Jul',
      time: '11:00-17:00',
      slotType: 'open_window',
      teams: ['all'],
      zoneId: 'dynamic',
      location: 'Dynamic Track Area',
      summary: '22 km Endurance finale & Awards.'
    }
  ];

  var SCRUTINEERING_SHEET_ID = '1AHHUqNEOV8_kL8cNPJTz-0lw3tjVNXr8FFpxL0MFQ3A';
  var SCRUTINEERING_SHEET_URL =
    'https://docs.google.com/spreadsheets/d/' + SCRUTINEERING_SHEET_ID + '/gviz/tq?tqx=out:csv&sheet=Scrutineering';
  var EVENTS_SHEET_ID = '1GPebazApy7105V4uyqFkarah3p-jGWQjEsQJEWIohkU';
  var EVENTS_SHEET_URL =
    'https://docs.google.com/spreadsheets/d/' + EVENTS_SHEET_ID + '/gviz/tq?tqx=out:csv&sheet=Events';
  var NEWS_SHEET_URL =
    'https://docs.google.com/spreadsheets/d/' + EVENTS_SHEET_ID + '/gviz/tq?tqx=out:csv&sheet=News';

  var EVENT_CONTROL_NEWS = [
    {
      id: 'news-1',
      severity: 'info',
      time: 'Event Control',
      title: 'FS Nordics 2027 · 19–24 July at Ljungbyhed Raceway.',
      body: 'Check Scrutineering and Events for live paddock updates.'
    },
    {
      id: 'news-2',
      severity: 'info',
      time: 'Earlier',
      title: 'Live FAQ & Info Center escalation are active.',
      body: 'Ask questions in Swedish or English via AI Chat.'
    }
  ];

  var SPONSORS = [
    { name: 'Koenigsegg', logo: './assets/sponsor-koenigsegg.png' },
    { name: 'Volvo', logo: './assets/sponsor-volvo.png' },
    { name: 'BorgWarner', logo: './assets/sponsor-borgwarner.png' },
    { name: 'Bosch', logo: './assets/sponsor-bosch.png', invert: true },
    { name: 'Elonroad', logo: './assets/sponsor-elonroad.png' },
    { name: 'RS', logo: './assets/sponsor-rs.png' },
    { name: 'Ljungbyheds Motorbana', logo: './assets/sponsor-ljungbyheds-motorbana.png' }
  ];

  window.FSN_DATA = {
    getDefaultWebhookUrl: getDefaultWebhookUrl,
    EVENT_META: EVENT_META,
    MAP_ZONES: MAP_ZONES,
    SCRUTINEERING_STATIONS: SCRUTINEERING_STATIONS,
    SCRUTINEERING_TEAMS: SCRUTINEERING_TEAMS,
    SCRUTINEERING_SHEET_ID: SCRUTINEERING_SHEET_ID,
    SCRUTINEERING_SHEET_URL: SCRUTINEERING_SHEET_URL,
    EVENTS_SHEET_ID: EVENTS_SHEET_ID,
    EVENTS_SHEET_URL: EVENTS_SHEET_URL,
    NEWS_SHEET_URL: NEWS_SHEET_URL,
    EVENT_CONTROL_NEWS: EVENT_CONTROL_NEWS,
    SPONSORS: SPONSORS,
    UPCOMING_EVENTS: UPCOMING_EVENTS
  };
})();
