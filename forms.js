/* Sends the site's forms to info@innovatorsnetwork.eu through FormSubmit. */
(function () {
  var ENDPOINT = 'https://formsubmit.co/ajax/info@innovatorsnetwork.eu';
  var SELECTOR = 'form[name="Contact form"], form[name="Subscribe form"]';

  function status(form) {
    var el = form.querySelector('.form-status');
    if (!el) {
      el = document.createElement('p');
      el.className = 'form-status';
      el.setAttribute('role', 'status');
      el.style.cssText = 'margin:8px 0 0;font-size:14px;font-weight:600;grid-column:1/-1;';
      form.appendChild(el);
    }
    return el;
  }

  function setup(form) {
    var note = document.createElement('p');
    note.textContent = 'Your details are delivered to us by email through FormSubmit and used only to reply to you or send you updates.';
    note.style.cssText = 'margin:8px 0 0;font-size:12px;line-height:1.4;opacity:.75;grid-column:1/-1;';
    form.appendChild(note);
    var trap = document.createElement('input');
    trap.name = '_honey';
    trap.tabIndex = -1;
    trap.autocomplete = 'off';
    trap.style.display = 'none';
    form.appendChild(trap);
  }

  document.addEventListener('submit', function (event) {
    var form = event.target;
    if (!form.matches || !form.matches(SELECTOR)) return;
    event.preventDefault();

    var subscribe = !form.querySelector('textarea'); // email-only footer forms
    var data = {
      _subject: subscribe ? 'Website: new subscription request' : 'Website: new contact message',
      _template: 'table',
      Page: location.href
    };
    var email = '', missing = false;
    form.querySelectorAll('input, textarea').forEach(function (field) {
      if (field.name === '_honey') { data._honey = field.value; return; }
      var value = field.value.trim();
      var key = field.id || field.name || (field.type === 'email' ? 'Email' : 'Field');
      if (!value && field.tagName === 'TEXTAREA') missing = true; // name is optional
      if (field.type === 'email' || /e-?mail/i.test(key)) { email = value; key = 'email'; }
      data[key] = value;
    });

    var out = status(form);
    if (missing || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      out.textContent = subscribe ? 'Please enter a valid email address.' : 'Please enter a valid email address and your message.';
      return;
    }

    var button = form.querySelector('button[type="submit"]');
    if (button) button.disabled = true;
    out.textContent = 'Sending…';

    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify(data)
    })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (String(r.success) !== 'true') throw new Error(r.message);
        form.reset();
        out.textContent = 'Thank you! Your message has been sent.';
      })
      .catch(function () {
        out.textContent = 'Sorry, the message was not sent. Please email us at info@innovatorsnetwork.eu.';
      })
      .then(function () { if (button) button.disabled = false; });
  });

  function init() { document.querySelectorAll(SELECTOR).forEach(setup); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
