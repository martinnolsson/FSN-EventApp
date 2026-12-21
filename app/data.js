(function () {
  var FALLBACK_DATA = {
    config: {
      webhookUrl: 'http://192.168.1.107:5678/webhook/event-chat',
      scrutineeringSheetId: '1AHHUqNEOV8_kL8cNPJTz-0lw3tjVNXr8FFpxL0MFQ3A',
      eventsSheetId: '1GPebazApy7105V4uyqFkarah3p-jGWQjEsQJEWIohkU'
    },
    eventMeta: {
      name: 'Formula Student Nordics',
      shortName: 'FS Nordics',
      dates: '19–24 July 2027',
      venue: 'Ljungbyhed Raceway',
      address: 'Thulinvägen 23–25, 264 51 Ljungbyhed, Sweden',
      organizers: 'Lund Formula Student (LFS), Ljungbyhed Motorbana, and MOM Events & Förarcoaching AB',
      email: 'info@FSNordics.com',
      rulesLabel: 'FSG Rules 2027 v1.1',
      rulesUrl: 'https://www.formulastudent.de/fileadmin/user_upload/all/2027/rules/FS_Rules_2027_v1.1.pdf',
      mapsUrl: 'https://www.google.com/maps/search/?api=1&query=Thulinv%C3%A4gen+23-25,+264+51+Ljungbyhed,+Sweden',
      websiteUrl: ''
    },
    mapViews: {},
    mapPins: [],
    pitTeamPins: [],
    scrutineeringStations: [
      { id: 'mechanical', label: 'Mechanical', code: 'MECH', bay: 'Bay 1–2' },
      { id: 'electrical', label: 'Electrical', code: 'ELEC', bay: 'Bay 3' },
      { id: 'accumulator', label: 'Accumulator', code: 'ACCU', bay: 'Hangar E' },
      { id: 'driverless', label: 'Driverless', code: 'DV', bay: 'Bay 4' }
    ],
    scrutineeringTeams: [],
    upcomingEvents: [],
    eventControlNews: [],
    sponsors: []
  };

  function buildDataApi(raw) {
    var src = raw || FALLBACK_DATA;
    var cfg = src.config || FALLBACK_DATA.config;
    var scrutSheetId = cfg.scrutineeringSheetId || FALLBACK_DATA.config.scrutineeringSheetId;
    var eventsSheetId = cfg.eventsSheetId || FALLBACK_DATA.config.eventsSheetId;
    var defaultWebhook = cfg.webhookUrl || FALLBACK_DATA.config.webhookUrl;

    function getDefaultWebhookUrl() {
      var saved = localStorage.getItem('fsn_webhook_url');
      if (saved && saved.trim()) {
        return saved.trim();
      }
      return defaultWebhook;
    }

    return {
      getDefaultWebhookUrl: getDefaultWebhookUrl,
      CONFIG: cfg,
      EVENT_META: src.eventMeta || FALLBACK_DATA.eventMeta,
      MAP_VIEWS: src.mapViews || {},
      MAP_PINS: src.mapPins || [],
      PIT_TEAM_PINS: src.pitTeamPins || [],
      SCRUTINEERING_STATIONS: src.scrutineeringStations || FALLBACK_DATA.scrutineeringStations,
      SCRUTINEERING_TEAMS: src.scrutineeringTeams || [],
      SCRUTINEERING_SHEET_ID: scrutSheetId,
      SCRUTINEERING_SHEET_URL:
        'https://docs.google.com/spreadsheets/d/' + scrutSheetId + '/gviz/tq?tqx=out:csv&sheet=Scrutineering',
      EVENTS_SHEET_ID: eventsSheetId,
      EVENTS_SHEET_URL:
        'https://docs.google.com/spreadsheets/d/' + eventsSheetId + '/gviz/tq?tqx=out:csv&sheet=Events',
      NEWS_SHEET_URL:
        'https://docs.google.com/spreadsheets/d/' + eventsSheetId + '/gviz/tq?tqx=out:csv&sheet=News',
      EVENT_CONTROL_NEWS: src.eventControlNews || [],
      SPONSORS: src.sponsors || [],
      UPCOMING_EVENTS: src.upcomingEvents || []
    };
  }

  window.FSN_DATA = buildDataApi(FALLBACK_DATA);

  window.FSN_DATA_READY = fetch('./event-data.json', { cache: 'no-cache' })
    .then(function (res) {
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return res.json();
    })
    .then(function (json) {
      window.FSN_DATA = buildDataApi(json);
      return window.FSN_DATA;
    })
    .catch(function () {
      return window.FSN_DATA;
    });
})();
