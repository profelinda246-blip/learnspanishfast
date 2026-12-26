/* Learn Spanish Fast hoy: lead capture.
   Saves each free-story signup to Profe Linda's Supabase database
   (function capture_lead), so the welcome and follow-up emails can go out.
   Runs alongside the Kit signup and never blocks or changes it.
   The key below is a publishable key: it can only call capture_lead,
   which adds a lead and cannot read anything back. */
(function () {
  var URL_RPC = 'https://hhfeckmlmjhmrttvfekg.supabase.co/rest/v1/rpc/capture_lead';
  var KEY = 'sb_publishable_b_guATCC1iO8YzCXgtUSkg_AdWGd-2Q';
  window.lsfLeadPing = function (email, source) {
    if (!email || !window.fetch) return;
    try {
      fetch(URL_RPC, {
        method: 'POST',
        keepalive: true,
        headers: { 'apikey': KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          p_email: email,
          p_source: source || '',
          p_page: location.pathname,
          p_query: location.search.replace(/^\?/, '')
        })
      }).catch(function () {});
    } catch (e) {}
  };
})();
