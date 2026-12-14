(function () {
  'use strict';
  var d = document, w = window;

  function ready() {
    if (!d.body) return;

    var button = d.querySelector('.ssy-fb-fab');
    if (!button) {
      button = d.createElement('button');
      button.type = 'button';
      button.className = 'ssy-fb-fab ssy-fb-open';
      button.setAttribute('data-fb-origin', 'button');
      button.setAttribute('aria-haspopup', 'dialog');
      button.setAttribute('aria-label', 'Feedback');
      button.innerHTML =
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20.5 11.6a8.1 8.1 0 0 1-11.9 7.2L3.5 20.5l1.7-4.9A8.1 8.1 0 1 1 20.5 11.6z"/><path d="M8.6 10.6h6.8M8.6 13.8h4.2"/></svg>' +
        '<span class="ssy-fb-fab__t" aria-hidden="true">Feedback</span>';
      d.body.appendChild(button);
    }

    if (!button.hasAttribute('data-feedback-bound')) {
      button.setAttribute('data-feedback-bound', '1');
      button.addEventListener('click', function () {
        if (w.SSYFB && typeof w.SSYFB.open === 'function') {
          w.SSYFB.open({}, button);
        }
      });
    }

    try {
      d.dispatchEvent(new CustomEvent('ssyfb:host'));
    } catch (e) {
      var event = d.createEvent('Event');
      event.initEvent('ssyfb:host', true, false);
      d.dispatchEvent(event);
    }
  }

  if (d.readyState === 'loading') {
    d.addEventListener('DOMContentLoaded', ready, { once: true });
  } else {
    ready();
  }
})();
