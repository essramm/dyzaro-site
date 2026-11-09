/* Replaces the WordPress-only pieces (Contact Form 7, theme newsletter, Stripe PHP checkout)
   with static-friendly versions. Settings live in /dyzaro-config.js. */
(function () {
  var cfg = window.DYZARO || {};
  var endpoint = 'https://formsubmit.co/ajax/' + encodeURIComponent(cfg.formEmail || 'support@dyzaro.com');

  function send(data) {
    return fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(data)
    }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); });
  }

  function note(form, msg, ok) {
    var el = form.querySelector('.dyz-msg');
    if (!el) { el = document.createElement('div'); el.className = 'dyz-msg'; form.appendChild(el); }
    el.style.cssText = 'margin-top:12px;padding:10px 14px;border-radius:4px;font-size:14px;' +
      (ok ? 'background:#e6f6ea;color:#1d6b33;border:1px solid #9fd5ad;' : 'background:#fdecea;color:#8a1f17;border:1px solid #f2a7a0;');
    el.textContent = msg;
  }

  document.addEventListener('submit', function (e) {
    var form = e.target;
    var isContact = form.classList && form.classList.contains('wpcf7-form');
    var isNews = form.id === 'king_newsletter';
    if (!isContact && !isNews) return;
    e.preventDefault(); e.stopImmediatePropagation();

    var data = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name || el.type === 'submit' || el.type === 'hidden' || el.name.indexOf('_wpcf7') === 0) return;
      data[el.name] = el.value;
    });

    if (isContact) {
      if (!data['your-name'] || !data['your-email'] || !data['your-message']) { note(form, 'Please fill in your name, e-mail and message.', false); return; }
      data._subject = 'Dyzaro.com contact: ' + (data['your-subject'] || '(no subject)');
      data._replyto = data['your-email'];
    } else {
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.king_email || '')) { note(form, 'Please enter a valid e-mail address.', false); return; }
      data = { email: data.king_email, _subject: 'Dyzaro.com newsletter signup' };
    }
    data._template = 'table';
    data.page = location.pathname;

    var btn = form.querySelector('[type=submit]'); if (btn) btn.disabled = true;
    send(data).then(function () {
      note(form, isContact ? 'Thank you — your message has been sent.' : 'Thanks for signing up!', true);
      form.reset();
    }).catch(function () {
      note(form, 'Sorry, something went wrong. Please e-mail ' + (cfg.formEmail || 'support@dyzaro.com') + '.', false);
    }).then(function () { if (btn) btn.disabled = false; });
  }, true);

  // Payment buttons
  var links = cfg.paymentLinks || {};
  Array.prototype.forEach.call(document.querySelectorAll('.dyz-pay'), function (a) {
    var url = links[a.getAttribute('data-product')];
    if (url) { a.href = url; a.target = '_blank'; a.rel = 'noopener'; }
  });
})();
