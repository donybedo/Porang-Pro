/*
 * Shim pengganti google.script.run untuk frontend yang di-host di Vercel.
 * Pemanggilan tetap berbentuk seperti kode asli:
 *   google.script.run.withSuccessHandler(ok).withFailureHandler(err).namaFungsi(arg1, arg2)
 * Di dalam Apps Script, google.script.run asli dipakai dan shim ini dilewati.
 */
(function () {
  if (window.google && window.google.script && window.google.script.run) return;

  function call(fn, args, onOk, onErr) {
    const url = window.PORANGPRO_API_URL;
    if (!url || url.indexOf('GANTI_') !== -1) {
      const msg = 'URL API belum diatur di config.js.';
      if (onErr) onErr(new Error(msg)); else console.error(msg);
      return;
    }
    // text/plain menghindari preflight CORS, yang tidak didukung Apps Script.
    fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ fn: fn, args: args })
    })
      .then(function (res) {
        if (!res.ok) throw new Error('Server merespons HTTP ' + res.status);
        return res.json();
      })
      .then(function (data) {
        if (!data || !data.ok) throw new Error((data && data.error) || 'Permintaan gagal.');
        if (onOk) onOk(data.result);
      })
      .catch(function (err) {
        if (onErr) onErr(err); else console.error(err);
      });
  }

  function makeRunner(handlers) {
    return new Proxy({}, {
      get: function (_, prop) {
        if (prop === 'withSuccessHandler') return function (fn) { return makeRunner(Object.assign({}, handlers, { ok: fn })); };
        if (prop === 'withFailureHandler') return function (fn) { return makeRunner(Object.assign({}, handlers, { err: fn })); };
        if (prop === 'withUserObject') return function () { return makeRunner(handlers); };
        if (typeof prop !== 'string') return undefined;
        return function () {
          call(prop, Array.prototype.slice.call(arguments), handlers.ok, handlers.err);
        };
      }
    });
  }

  window.google = window.google || {};
  window.google.script = { run: makeRunner({}) };
})();
