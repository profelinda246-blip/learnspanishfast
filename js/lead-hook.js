/* Learn Spanish Fast hoy: lead notification.
   Sends each new free-story signup to Profe Linda's Google Apps Script,
   which logs it in a Google Sheet and emails her a "new lead" notice.
   Runs alongside the Kit signup and never blocks or changes it.
   Leave LEAD_HOOK_URL empty to turn it off. */
(function () {
  var LEAD_HOOK_URL = '';
  window.lsfLeadPing = function (email, source) {
    if (!LEAD_HOOK_URL || !email) return;
    try {
      var p = new URLSearchParams();
      p.set('email', email);
      p.set('source', source || '');
      p.set('page', location.pathname);
      p.set('query', location.search.replace(/^\?/, ''));
      if (navigator.sendBeacon) { navigator.sendBeacon(LEAD_HOOK_URL, p); return; }
      fetch(LEAD_HOOK_URL, { method: 'POST', mode: 'no-cors', body: p, keepalive: true });
    } catch (e) {}
  };
})();
