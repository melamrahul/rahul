/* Feedback form: loaded on the first tap of a Feedback button (see feedback-boot.js).
   Step 1: Biscuit greets the visitor (a different line each time) and they pick one of four choices.
   Step 2: one text box, three screenshot boxes, "How urgent is it?" (problems) or stars ("Something else"),
   an optional email, a required tick, and Submit. Then a thank-you from Biscuit. */
(function () {
    'use strict';
    if (window.SSYFB) return;
    var w = window, d = document, root = d.documentElement;

    var C = Object.assign({
        site: location.hostname === 'melamrahul.github.io' ? 'portfolio' : 'ruvs',
        submitUrl: 'https://pai.ruvs.in/api/feedback/submit',
        feedbackCss: '/chunk/styles/feedback/feedback.css',
        pupCss: '/chunk/styles/feedback/biscuit.css'
    }, w.SSYFB_CFG || {});

    /* ---------- texts (the page fetches the translated ones; these are the English fallbacks) ---------- */
    var DEF = {
        dialog: 'Feedback', close: 'Close', back: 'Back', choose: 'What is it about?',
        tDownload: 'Tool not working', tBug: 'Bug or glitch', tIdea: 'I have an idea', tOther: 'Something else',
        phDownload: 'What happened? Describe the issue you experienced.',
        phBug: 'What went wrong, and on which page? For example: a button does nothing, or the page looks strange.',
        phIdea: 'What would make the site better for you?', phOther: 'Write your message here.',
        message: 'Your message', about: 'About:', shots: 'Screenshots', optional: '(optional)', add: 'Add',
        addShot: 'Add a screenshot', removeShot: 'Remove screenshot',
        urgency: 'How urgent is it?', low: 'Low', normal: 'Normal', urgent: 'Urgent',
        rateQ: 'How do you like the site?', stars: '%d of 5 stars',
        rate0: 'Tap a star (optional)', rate1: 'Oh no, sorry!', rate2: 'Not great', rate3: "It's okay", rate4: 'Good!', rate5: 'We love you too!',
        emailAsk: 'Want a reply? Add your email', email: 'Email (optional)',
        agree: 'I agree my message, screenshots and device details can be used to fix this.',
        submit: 'Submit', sending: 'Sendingâ€¦', thanks: 'Thank you!', thanksText: 'We got your message. Biscuit is taking it to the team.',
        errMessage: 'Please write a little more (at least 10 characters).', errAgree: 'Please tick the box above to submit.',
        errEmail: 'Please check the email address.', errType: 'Only PNG, JPG or WebP images, please.',
        errSize: 'This image is too large (5 MB at most).', errCount: 'You can add up to 3 images.',
        errBig: 'The images are too large together. Please remove one and try again.',
        errBusy: 'You have sent several messages already. Please try again later.',
        errOffline: 'You seem to be offline. Please check your connection and try again.', errGeneric: 'Something went wrong. Please try again.'
    };
    ["Hi! I'm Biscuit ðŸ¾ What's up?", "Woof! Biscuit here. How can I help?", "Hey there! I'm Biscuit. What happened?", "Hi friend! Got a problem or an idea?",
        "Biscuit on duty! What's up?", "Hello! I fetch messages for the team.", "Paws up! Is something not working?", "Hi! I'm all ears. What's going on?",
        "Welcome back! What can I do for you?", "Wag wag! Tell me what's on your mind.", "Hello, friend! What brings you here?", "Woof woof! How's it going?",
        "Hi! Did something go wrong?", "Ready to help! What happened?", "Tell me everything. I'm listening!", "Hi there! Need a paw?",
        "Biscuit at your service! ðŸ¾", "Hey! Any bugs to chase today?", "Oh hi! I was just napping. What's up?", "Hello! Got a message for the team?",
        "Hi! I love new ideas. Got one?", "Sniff sniffâ€¦ something wrong?", "Woof! I'm here to help.", "Hey friend! What can I fetch for you?",
        "Hi! One tap and I'm on it.", "Tail wagging! How can I help?", "Hello again! What's new?", "Hi! Tell me, I won't bark.",
        "Biscuit reporting! Anything broken?", "Hey there! What's on your mind?", "Paws ready! What happened?", "Hi! Download trouble? I can help.",
        "Good to see you! What's up?", "Woof! Spotted a glitch?", "Hello! Your message goes straight to the team.", "Hey! Got a minute? I've got two ears.",
        "Hi! Something to report?", "Ears up! I'm listening.", "Hello, hello! How can I help?", "Hi friend! Let's sort it out together.",
        "Woof! Ideas, bugs, anything. Tell me!", "Hey! I fetch feedback, not sticks.", "Hi! Let's make things better.", "Hello! I'm Biscuit, your helper pup.",
        "Psstâ€¦ something not right?", "Hi! Tell me and I'll run it to the team.", "Woof! Every message counts.", "Hey there, friend! What happened?",
        "Hi! A happy pup is ready to help.", "Hello! What would make your day better?"].forEach(function (l, i) { DEF['greet' + (i + 1)] = l; });

    var T = {}, LINES = [];
    function texts() {
        var src = w.SSYFB_T || {};
        for (var k in DEF) if (Object.prototype.hasOwnProperty.call(DEF, k)) T[k] = typeof src[k] === 'string' && src[k] ? src[k] : DEF[k];
        LINES = [];
        for (var i = 1; T['greet' + i]; i++) LINES.push(T['greet' + i]);
    }
    texts();

    var MAX_FILES = C.maxFiles || 3, MAX_BYTES = C.maxBytes || 5242880, MAX_POST = C.maxPost || 8000000;
    var ACCEPT = ['image/png', 'image/jpeg', 'image/webp'], MAX_SIDE = 2400, MIN_MSG = 10, MAX_MSG = 2000, REST = 2500;
    var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)');
    var fine = w.matchMedia && w.matchMedia('(hover: hover) and (pointer: fine)');

    // the four choices: problems ask "How urgent?", "Something else" asks for stars
    var KINDS = {
        download: { t: 'tDownload', ph: 'phDownload', ic: 'dl', prob: true },
        bug: { t: 'tBug', ph: 'phBug', ic: 'bug', prob: true },
        idea: { t: 'tIdea', ph: 'phIdea', ic: 'idea' },
        other: { t: 'tOther', ph: 'phOther', ic: 'chat', rate: true }
    };
    var ORDER = ['download', 'bug', 'idea', 'other'];

    var S = {
        kind: '', urg: 'normal', rating: 0, slots: [], ctx: {}, opener: null, openedAt: 0,
        sending: false, done: false, open: false, closeT: 0, typedAt: 0, auto: 0
    };
    var el, card, s1, s2, doneBox, bubble, bigHold, perchHold, doneHold, pillIc, pillT, about, area, slotsBox, fileIn,
        urgBox, rateBox, rateLbl, mailLink, mailBox, email, agree, alertBox, btn, P = null, pups = {};

    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function $(s, ctx) { return (ctx || el).querySelector(s); }
    function svg(p, sw) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="' + (sw || 2) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + p + '</svg>'; }
    var ICON = {
        x: svg('<path d="M6 6l12 12M18 6 6 18"/>', 2.4),
        back: svg('<path d="M15 6l-6 6 6 6"/>', 2.3),
        dl: svg('<path d="M12 3.5v10M7.5 9.5l4.5 4.5 4.5-4.5"/><path d="M4.5 16.5v1.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-1.5"/>', 2.1),
        bug: svg('<path d="M9 7.5V6a3 3 0 0 1 6 0v1.5"/><rect x="7" y="7.5" width="10" height="12" rx="5"/><path d="M12 11v8.5M3.5 13H7M17 13h3.5M4.5 8.5L7 10M19.5 8.5L17 10M4.5 18.5L7 16.5M19.5 18.5L17 16.5"/>'),
        idea: svg('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2V16h5v-.2c.1-.8.5-1.5 1.1-2A6 6 0 0 0 12 3z"/>'),
        chat: svg('<path d="M20.5 11.6a8.1 8.1 0 0 1-11.9 7.2L3.5 20.5l1.7-4.9A8.1 8.1 0 1 1 20.5 11.6z"/>'),
        mail: svg('<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M4 7l8 6 8-6"/>'),
        addimg: svg('<path d="M20 12.5V17a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3V7a3 3 0 0 1 3-3h4.5"/><path d="M4.5 17l4.2-4.2a1.5 1.5 0 0 1 2.1 0L15 17"/><path d="M18 3v6M15 6h6"/>'),
        star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 2.8l2.8 5.7 6.3.9-4.55 4.4 1.07 6.25L12 17.1l-5.62 2.95 1.07-6.25L2.9 9.4l6.3-.9z"/></svg>'
    };

    // the browser's storage, with a memory fallback (private mode): still no repeats while the page is open
    var mem = {};
    function get(k) { try { var v = w.localStorage.getItem(k); return v == null ? mem[k] : v; } catch (e) { return mem[k]; } }
    function set(k, v) { mem[k] = String(v); try { w.localStorage.setItem(k, String(v)); } catch (e) { } }

    /* ---------- Biscuit's greeting: the first line on the very first visit, then all the others in a random order ---------- */
    function nextLine() {
        var n = LINES.length;
        if (!n) return '';
        if (!get('ssy-fb-greeted')) { set('ssy-fb-greeted', '1'); return LINES[0]; }
        if (n < 3) return LINES[n - 1];
        var deck;
        try { deck = JSON.parse(get('ssy-fb-gdeck') || '[]'); } catch (e) { deck = []; }
        deck = (Array.isArray(deck) ? deck : []).filter(function (i) { return typeof i === 'number' && i >= 1 && i < n; });
        if (!deck.length) {
            for (var i = 1; i < n; i++) deck.push(i);
            for (var j = deck.length - 1; j > 0; j--) { var r = Math.floor(Math.random() * (j + 1)), x = deck[j]; deck[j] = deck[r]; deck[r] = x; }
            if (String(deck[0]) === get('ssy-fb-glast')) deck.push(deck.shift());   // never the same line twice in a row
        }
        var pick = deck.shift();
        set('ssy-fb-gdeck', JSON.stringify(deck)); set('ssy-fb-glast', pick);
        return LINES[pick];
    }

    /* ---------- Biscuit in the form (his drawing and moves come from biscuit.js) ---------- */
    function pupReady(cb) {
        if (w.SSYFB_PUP && w.SSYFB_PUP.markup) { cb(w.SSYFB_PUP); return; }
        var h = function () { d.removeEventListener('bq:ready', h); if (w.SSYFB_PUP && w.SSYFB_PUP.markup) cb(w.SSYFB_PUP); };
        d.addEventListener('bq:ready', h);
    }
    function addPups(p) {
        P = p;
        bigHold.innerHTML = p.markup('ssy-fb__pup'); pups.big = bigHold.firstChild;
        perchHold.innerHTML = p.markup('ssy-fb__pup'); pups.perch = perchHold.firstChild;
        doneHold.innerHTML = p.markup('ssy-fb__pup'); pups.done = doneHold.firstChild;
        el.classList.add('has-pup');
        if (S.open) greetMove();
    }
    function active() { return S.done ? null : card.classList.contains('is-s2') ? pups.perch : pups.big; }
    function moveNow(s, id) {
        if (!P || !s) return 0;
        var ms = P.move(s, id || P.formNext());
        if (ms) s._till = Date.now() + ms + REST;
        return ms;
    }
    // a tap never cuts a move short: during a move (or the short rest after it) the tap is remembered, and he does the
    // new move once he is free; more taps meanwhile change nothing
    function poke(s) {
        if (!P || P.still || !s) return;
        var wait = (s._till || 0) - Date.now();
        if (wait <= 0) { moveNow(s); return; }
        if (s._q) return;
        s._q = setTimeout(function () { s._q = 0; if (S.open) moveNow(s); }, wait);
    }
    // little reactions (urgent, stars, tick...) only when he is free, so they never cut a move short either
    function react(id) { var s = active(); if (P && s && !s._q && Date.now() >= (s._till || 0)) moveNow(s, id); }
    function greetMove() { var s = active(); if (s) setTimeout(function () { if (S.open && active() === s) poke(s); }, 350); }
    // while the form is open he does a move now and then (not while the visitor is typing)
    function autoOn() {
        clearInterval(S.auto);
        S.auto = setInterval(function () {
            var s = active();
            if (!s || !P || d.hidden || s._q || Date.now() - S.typedAt < 5000) return;
            if (Date.now() >= (s._till || 0) + 3500) moveNow(s);
        }, 1500);
    }
    function stopPups() {
        clearInterval(S.auto);
        ['big', 'perch'].forEach(function (k) { var s = pups[k]; if (s && s._q) { clearTimeout(s._q); s._q = 0; } });
    }

    /* ---------- build ---------- */
    function build() {
        var tiles = ORDER.map(function (k) {
            return '<button type="button" class="ssy-fb__tile" data-kind="' + k + '"><i class="ssy-fb__ti is-' + k + '">' + ICON[KINDS[k].ic] + '</i><b>' + esc(T[KINDS[k].t]) + '</b></button>';
        }).join('');
        var urg = ['low', 'normal', 'urgent'].map(function (u) {
            return '<button type="button" data-u="' + u + '" aria-pressed="' + (u === 'normal') + '"><i aria-hidden="true"></i>' + esc(T[u]) + '</button>';
        }).join('');
        var stars = '';
        for (var i = 1; i <= 5; i++) stars += '<button type="button" data-star="' + i + '" aria-pressed="false" aria-label="' + esc(T.stars.replace('%d', i)) + '">' + ICON.star + '</button>';

        el = d.createElement('div');
        el.className = 'ssy-fb';
        el.hidden = true;
        el.innerHTML =
            '<div class="ssy-fb__scrim" data-fb-close></div>' +
            '<div class="ssy-fb__card is-s1" role="dialog" aria-modal="true" aria-label="' + esc(T.dialog) + '" tabindex="-1">' +
            '<span class="ssy-fb__perch"></span>' +
            '<div class="ssy-fb__top"><button type="button" class="ssy-fb__rnd ssy-fb__back" aria-label="' + esc(T.back) + '">' + ICON.back + '</button>' +
            '<span class="ssy-fb__pill"><span class="ssy-fb__pill-ic"></span><span class="ssy-fb__pill-t"></span></span><span></span></div>' +
            '<button type="button" class="ssy-fb__rnd ssy-fb__x" data-fb-close aria-label="' + esc(T.close) + '">' + ICON.x + '</button>' +
            '<div class="ssy-fb__body ssy-fb__s1">' +
            '<div class="ssy-fb__hello"><p class="ssy-fb__bubble" aria-live="polite"></p><span class="ssy-fb__big"></span></div>' +
            '<div class="ssy-fb__tiles" role="group" aria-label="' + esc(T.choose) + '">' + tiles + '</div>' +
            '</div>' +
            '<form class="ssy-fb__body ssy-fb__s2" novalidate hidden>' +
            '<p class="ssy-fb__about" hidden></p>' +
            '<div><textarea class="ssy-fb__area" id="ssyFbMsg" name="message" rows="3" maxlength="' + MAX_MSG + '" aria-label="' + esc(T.message) + '" aria-describedby="ssyFbMsgE"></textarea>' +
            '<p class="ssy-fb__err" id="ssyFbMsgE" aria-live="polite"></p></div>' +
            '<div class="ssy-fb__shots"><span class="ssy-fb__lab" id="ssyFbShotsL">' + esc(T.shots) + ' <small>' + esc(T.optional) + '</small></span>' +
            '<div class="ssy-fb__slots" role="group" aria-labelledby="ssyFbShotsL"></div>' +
            '<input type="file" class="ssy-fb__file" accept="image/png,image/jpeg,image/webp" multiple tabindex="-1" aria-hidden="true">' +
            '<p class="ssy-fb__err" id="ssyFbImgE" aria-live="polite"></p></div>' +
            '<div class="ssy-fb__urg" hidden><span class="ssy-fb__lab" id="ssyFbUrgL">' + esc(T.urgency) + ' <small>' + esc(T.optional) + '</small></span>' +
            '<div class="ssy-fb__seg" role="group" aria-labelledby="ssyFbUrgL">' + urg + '</div></div>' +
            '<div class="ssy-fb__rate" hidden><span class="ssy-fb__lab" id="ssyFbRateL">' + esc(T.rateQ) + ' <small>' + esc(T.optional) + '</small></span>' +
            '<div class="ssy-fb__stars" role="group" aria-labelledby="ssyFbRateL">' + stars + '</div><p class="ssy-fb__ratelbl" aria-live="polite">' + esc(T.rate0) + '</p></div>' +
            '<button type="button" class="ssy-fb__link" aria-expanded="false" aria-controls="ssyFbMail">' + ICON.mail + '<span>' + esc(T.emailAsk) + '</span></button>' +
            '<div class="ssy-fb__mail" id="ssyFbMail" hidden><input class="ssy-fb__in" id="ssyFbEmail" type="email" name="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" placeholder="you@example.com" aria-label="' + esc(T.email) + '" aria-describedby="ssyFbEmailE">' +
            '<p class="ssy-fb__err" id="ssyFbEmailE" aria-live="polite"></p></div>' +
            '<div><label class="ssy-fb__agree"><input type="checkbox" class="ssy-fb__ck" id="ssyFbAgree" aria-describedby="ssyFbAgreeE"><span class="ssy-fb__box" aria-hidden="true"></span><span>' + esc(T.agree) + '</span></label>' +
            '<p class="ssy-fb__err" id="ssyFbAgreeE" aria-live="polite"></p></div>' +
            '<div class="ssy-fb__hp" aria-hidden="true"><label>Website <input type="text" name="website" tabindex="-1" autocomplete="off"></label></div>' +
            '<div class="ssy-fb__alert" role="alert" hidden></div>' +
            '<button type="submit" class="ssy-fb__btn">' + esc(T.submit) + '</button>' +
            '</form>' +
            '<div class="ssy-fb__body ssy-fb__done" hidden><span class="ssy-fb__donepup"></span><h3 class="ssy-fb__h" tabindex="-1">' + esc(T.thanks) + '</h3>' +
            '<p>' + esc(T.thanksText) + '</p><button type="button" class="ssy-fb__btn" data-fb-close>' + esc(T.close) + '</button></div>' +
            '</div>';
        d.body.appendChild(el);
        card = $('.ssy-fb__card'); s1 = $('.ssy-fb__s1'); s2 = $('.ssy-fb__s2'); doneBox = $('.ssy-fb__done');
        bubble = $('.ssy-fb__bubble'); bigHold = $('.ssy-fb__big'); perchHold = $('.ssy-fb__perch'); doneHold = $('.ssy-fb__donepup');
        pillIc = $('.ssy-fb__pill-ic'); pillT = $('.ssy-fb__pill-t'); about = $('.ssy-fb__about'); area = $('#ssyFbMsg');
        slotsBox = $('.ssy-fb__slots'); fileIn = $('.ssy-fb__file'); urgBox = $('.ssy-fb__urg'); rateBox = $('.ssy-fb__rate'); rateLbl = $('.ssy-fb__ratelbl');
        mailLink = $('.ssy-fb__link'); mailBox = $('.ssy-fb__mail'); email = $('#ssyFbEmail'); agree = $('#ssyFbAgree');
        alertBox = $('.ssy-fb__alert'); btn = s2.querySelector('.ssy-fb__btn');
        for (var j = 0; j < MAX_FILES; j++) S.slots.push(null);
        renderSlots();

        el.addEventListener('click', onClick);
        s2.addEventListener('submit', submit);
        area.addEventListener('input', function () {
            S.typedAt = Date.now();
            grow();
            if (area.value.trim().length >= MIN_MSG) fieldErr(area, '');
            if (!area._tilt && area.value.length > 3) { area._tilt = 1; react('tilt'); }
        });
        email.addEventListener('input', function () { S.typedAt = Date.now(); fieldErr(email, ''); });
        agree.addEventListener('change', function () { if (agree.checked) { fieldErr(agree, ''); react('wag'); } });
        fileIn.addEventListener('change', function () { addFiles(fileIn.files); fileIn.value = ''; });
        // drop or paste screenshots (second step)
        card.addEventListener('dragover', function (e) { if (onStep2() && hasFiles(e.dataTransfer)) { e.preventDefault(); card.classList.add('is-drop'); } });
        card.addEventListener('dragleave', function (e) { if (!card.contains(e.relatedTarget)) card.classList.remove('is-drop'); });
        card.addEventListener('drop', function (e) { card.classList.remove('is-drop'); if (onStep2() && hasFiles(e.dataTransfer)) { e.preventDefault(); addFiles(e.dataTransfer.files); } });
        card.addEventListener('paste', function (e) {
            var items = e.clipboardData && e.clipboardData.files;
            if (!onStep2() || !items || !items.length) return;
            var list = []; for (var i = 0; i < items.length; i++) if (/^image\//.test(items[i].type)) list.push(items[i]);
            if (list.length) { e.preventDefault(); addFiles(list); }
        });
        // keys: caught before the page's own handlers (the downloader's card also listens to Escape and Tab)
        w.addEventListener('keydown', onKey, true);
        d.addEventListener('focusin', function (e) { if (S.open && !card.contains(e.target)) { e.stopPropagation(); focus(card); } }, true);
        // phones: keep the form inside the part of the screen the keyboard leaves free
        if (w.visualViewport) {
            var vv = w.visualViewport, fit = function () {
                if (!S.open) return;
                el.style.top = Math.max(0, vv.offsetTop) + 'px';
                el.style.height = vv.height + 'px';
                el.classList.toggle('is-short', vv.height < 520);
            };
            vv.addEventListener('resize', fit); vv.addEventListener('scroll', fit);
            S.fit = fit;
        }
        pupReady(addPups);
    }

    function onStep2() { return S.open && !S.done && card.classList.contains('is-s2'); }
    function hasFiles(dt) { return dt && dt.types && Array.prototype.indexOf.call(dt.types, 'Files') >= 0; }
    function focus(x) { if (!x) return; try { x.focus({ preventScroll: true }); } catch (e) { x.focus(); } }

    function onClick(e) {
        var t = e.target, b;
        if (!t.closest) return;
        if (t.closest('[data-fb-close]')) { close(); return; }
        if (t.closest('.ssy-fb__pup')) { poke(t.closest('.ssy-fb__pup')); return; }
        if ((b = t.closest('.ssy-fb__tile'))) { step2(b.getAttribute('data-kind')); return; }
        if (t.closest('.ssy-fb__back')) { step1(); return; }
        if ((b = t.closest('.ssy-fb__add'))) { fileIn.click(); return; }
        if ((b = t.closest('.ssy-fb__rm'))) { removeFile(+b.getAttribute('data-i')); return; }
        if ((b = t.closest('[data-u]'))) {
            S.urg = b.getAttribute('data-u');
            urgBox.querySelectorAll('[data-u]').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
            react(S.urg === 'urgent' ? 'zoom' : S.urg === 'low' ? 'yawn' : 'paw');
            return;
        }
        if ((b = t.closest('[data-star]'))) {
            var n = +b.getAttribute('data-star');
            S.rating = S.rating === n ? 0 : n;   // tapping the same star again takes the rating back
            rateBox.querySelectorAll('[data-star]').forEach(function (x) {
                var k = +x.getAttribute('data-star');
                x.classList.toggle('on', k <= S.rating);
                x.setAttribute('aria-pressed', k === S.rating ? 'true' : 'false');
            });
            rateLbl.textContent = T['rate' + S.rating];
            if (S.rating) react(S.rating <= 2 ? 'tilt' : S.rating === 3 ? 'paw' : S.rating === 4 ? 'wag' : 'love');
            return;
        }
        if (t.closest('.ssy-fb__link')) {
            mailBox.hidden = false; mailLink.hidden = true; mailLink.setAttribute('aria-expanded', 'true');
            focus(email);
        }
    }

    function onKey(e) {
        if (!S.open) return;
        if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); e.stopPropagation(); close(); return; }
        if (e.key !== 'Tab') return;
        e.stopPropagation();
        var list = Array.prototype.filter.call(card.querySelectorAll('button, input:not([type="file"]), textarea, a[href]'), function (x) {
            return !x.disabled && x.getAttribute('tabindex') !== '-1' && x.getClientRects().length && !x.closest('[hidden]');
        });
        if (!list.length) { e.preventDefault(); return; }
        var first = list[0], last = list[list.length - 1], a = d.activeElement;
        if (!card.contains(a) || a === card) { e.preventDefault(); focus(e.shiftKey ? last : first); }
        else if (e.shiftKey && a === first) { e.preventDefault(); focus(last); }
        else if (!e.shiftKey && a === last) { e.preventDefault(); focus(first); }
    }

    /* ---------- steps ---------- */
    function show(which) {
        card.classList.toggle('is-s1', which === 1);
        card.classList.toggle('is-s2', which === 2);
        card.classList.toggle('is-done', which === 3);
        s1.hidden = which !== 1; s2.hidden = which !== 2; doneBox.hidden = which !== 3;
        s1.scrollTop = 0; s2.scrollTop = 0;
    }
    function step1() {
        show(1);
        greetMove();
        var f = s1.querySelector('.ssy-fb__tile[data-kind="' + S.kind + '"]') || s1.querySelector('.ssy-fb__tile');
        if (S.open && fine && fine.matches) focus(f); else focus(card);
    }
    function step2(kind, quiet) {
        var K = KINDS[kind];
        if (!K) return;
        S.kind = kind;
        pillIc.innerHTML = ICON[K.ic]; pillIc.className = 'ssy-fb__pill-ic is-' + kind;
        pillT.textContent = T[K.t];
        area.placeholder = T[K.ph];
        urgBox.hidden = !K.prob; rateBox.hidden = !K.rate;
        show(2);
        grow();
        if (!quiet) greetMove();
        // on computers the cursor goes straight into the box; on phones the keyboard opens only when they tap it
        if (fine && fine.matches) focus(area); else focus(card);
    }

    /* ---------- open / close ---------- */
    function open(ctx, opener) {
        if (!el) build();
        clearTimeout(S.closeT);
        if (S.done) reset();
        ctx = ctx || {};

        S.ctx = Object.assign({}, ctx, {
            title: ctx.title || document.title || '',
            page: ctx.page || location.href.split('#')[0]
        });
        S.opener = opener || d.activeElement;
        var line = [ctx.title, ctx.quality].filter(Boolean).join(' Â· ');
        about.hidden = !line;
        about.textContent = line ? T.about + ' ' + line : '';
        if (!S.open) S.openedAt = Date.now();
        S.open = true;
        // keep the page from scrolling behind (and its width from jumping where the scrollbar was)
        var sbw = w.innerWidth - root.clientWidth;
        root.style.setProperty('--ssy-fb-sbw', (sbw > 0 ? sbw : 0) + 'px');
        root.classList.add('ssy-fb-shown');
        el.hidden = false;
        if (S.fit) S.fit();
        void el.offsetWidth;
        el.classList.add('is-on');
        uaHints();
        bubble.textContent = nextLine();
        bubble.classList.remove('is-pop'); void bubble.offsetWidth; bubble.classList.add('is-pop');
        var kind = ctx.kind && KINDS[ctx.kind]
            ? ctx.kind
            : ctx.type === 'problem' ? 'bug' : '';
        var draft = S.kind && (area.value.trim() || S.slots.some(Boolean));
        setTimeout(function () {
            if (kind) step2(kind);
            else if (draft) step2(S.kind);   // they closed it half-way: back where they were
            else step1();
        }, 0);
        autoOn();
    }

    function close() {
        if (!S.open) return;
        S.open = false;
        stopPups();
        el.classList.remove('is-on');
        root.classList.remove('ssy-fb-shown');
        S.closeT = setTimeout(function () { el.hidden = true; }, reduce && reduce.matches ? 0 : 280);
        var o = S.opener;
        // (getClientRects, not offsetParent: offsetParent is always null for the fixed corner button)
        if (o && o.focus && d.contains(o) && o.getClientRects().length) focus(o);
    }

    function reset() {
        S.done = false;
        s2.reset();
        S.slots.forEach(function (f) { if (f && f.url) URL.revokeObjectURL(f.url); });
        for (var i = 0; i < MAX_FILES; i++) S.slots[i] = null;
        renderSlots();
        S.kind = ''; S.urg = 'normal'; S.rating = 0; area._tilt = 0;
        urgBox.querySelectorAll('[data-u]').forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-u') === 'normal' ? 'true' : 'false'); });
        rateBox.querySelectorAll('[data-star]').forEach(function (x) { x.classList.remove('on'); x.setAttribute('aria-pressed', 'false'); });
        rateLbl.textContent = T.rate0;
        mailBox.hidden = true; mailLink.hidden = false; mailLink.setAttribute('aria-expanded', 'false');
        [area, email, agree].forEach(function (x) { fieldErr(x, ''); });
        $('#ssyFbImgE').textContent = '';
        alert('');
        area.style.height = '';
    }

    // the text box grows with the text, up to its largest size, then it scrolls
    function grow() {
        area.style.height = 'auto';
        var max = parseFloat(w.getComputedStyle(area).maxHeight) || 200;
        area.style.height = Math.min(area.scrollHeight + 3, max) + 'px';
    }

    /* ---------- screenshots ---------- */
    // Big photos are made smaller in the browser first (faster on mobile data, and the photo's hidden details like the
    // place it was taken are not sent); screenshots that are already small are sent as they are.
    function encode(img, cw, ch, type, q, white) {
        return new Promise(function (resolve) {
            try {
                var c = d.createElement('canvas'); c.width = cw; c.height = ch;
                var x = c.getContext('2d');
                if (white) { x.fillStyle = '#fff'; x.fillRect(0, 0, cw, ch); }
                x.drawImage(img, 0, 0, cw, ch);
                c.toBlob(function (b) { resolve(b); }, type, q);
            } catch (e) { resolve(null); }
        });
    }
    function prepare(file) {
        return new Promise(function (resolve) {
            if (ACCEPT.indexOf(file.type) < 0) return resolve({ err: 'errType' });
            if (file.size > 25 * 1048576) return resolve({ err: 'errSize' });
            var url = URL.createObjectURL(file), img = new Image();
            img.onload = function () {
                var iw = img.naturalWidth, ih = img.naturalHeight, k = Math.min(1, MAX_SIDE / Math.max(iw, ih));
                var redo = k < 1 || file.type === 'image/jpeg' || file.size > 1.5 * 1048576;
                if (!redo) return resolve({ blob: file, url: url });
                var cw = Math.max(1, Math.round(iw * k)), ch = Math.max(1, Math.round(ih * k));
                encode(img, cw, ch, 'image/webp', 0.86, false).then(function (b) {
                    if (b && b.type === 'image/webp') return b;
                    return encode(img, cw, ch, 'image/jpeg', 0.88, true);   // browsers without WebP saving (older Safari)
                }).then(function (b) {
                    if (!b || ACCEPT.indexOf(b.type) < 0) b = file;
                    if (b !== file && k === 1 && file.type !== 'image/jpeg' && b.size >= file.size) b = file;
                    if (b.size > MAX_BYTES) return resolve({ err: 'errSize', url: url });
                    resolve({ blob: b, url: url });
                });
            };
            img.onerror = function () { URL.revokeObjectURL(url); resolve({ err: 'errType' }); };
            img.src = url;
        });
    }
    function addFiles(list) {
        var arr = Array.prototype.slice.call(list || []), errEl = $('#ssyFbImgE');
        if (!arr.length) return;
        errEl.textContent = '';
        var free = [];
        S.slots.forEach(function (f, i) { if (!f) free.push(i); });
        if (!free.length) { errEl.textContent = T.errCount; return; }
        if (arr.length > free.length) { errEl.textContent = T.errCount; arr = arr.slice(0, free.length); }
        arr.forEach(function (file, n) {
            var i = free[n], mark = { busy: true };
            S.slots[i] = mark;
            prepare(file).then(function (r) {
                if (S.slots[i] !== mark) { if (r.url) URL.revokeObjectURL(r.url); return; }   // the form was reset meanwhile
                if (r.err) { if (r.url) URL.revokeObjectURL(r.url); S.slots[i] = null; errEl.textContent = T[r.err]; }
                else { S.slots[i] = r; react('paw'); }
                renderSlots();
            });
        });
        renderSlots();
    }
    function removeFile(i) {
        var f = S.slots[i];
        if (!f || f.busy) return;
        URL.revokeObjectURL(f.url);
        S.slots[i] = null;
        $('#ssyFbImgE').textContent = '';
        renderSlots();
        focus(slotsBox.querySelectorAll('.ssy-fb__slot')[i].querySelector('button'));
    }
    function renderSlots() {
        var html = '';
        S.slots.forEach(function (f, i) {
            if (f && f.busy) html += '<div class="ssy-fb__slot is-busy"><span class="ssy-fb__spin" aria-hidden="true"></span></div>';
            else if (f) html += '<div class="ssy-fb__slot has"><img src="' + esc(f.url) + '" alt=""><button type="button" class="ssy-fb__rm" data-i="' + i + '" aria-label="' + esc(T.removeShot) + ' ' + (i + 1) + '">' + ICON.x + '</button></div>';
            else html += '<div class="ssy-fb__slot"><button type="button" class="ssy-fb__add" aria-label="' + esc(T.addShot) + '">' + ICON.addimg + '<span aria-hidden="true">' + esc(T.add) + '</span></button></div>';
        });
        slotsBox.innerHTML = html;
    }
    function busyFiles() { return S.slots.some(function (f) { return f && f.busy; }); }
    function files() { return S.slots.filter(function (f) { return f && !f.busy; }); }

    function fieldErr(input, text) {
        var e = d.getElementById(input.id + 'E');
        if (e) e.textContent = text || '';
        if (text) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    }
    function shake(x) { x.classList.remove('is-shake'); void x.offsetWidth; x.classList.add('is-shake'); }
    function alert(text) { alertBox.textContent = text || ''; alertBox.hidden = !text; }
    function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }

    // Chrome and Edge no longer put the real system version in the browser's usual description (Android always says
    // "Android 10", Windows always says "Windows 10"), but they tell it when asked, with the phone's model too.
    // Asked once when the form opens; sending never waits more than a moment for it.
    var hintsP = null;
    function uaHints() {
        if (!hintsP) {
            var u = navigator.userAgentData;
            hintsP = u && u.getHighEntropyValues
                ? u.getHighEntropyValues(['platformVersion', 'model']).catch(function () { return null; })
                : Promise.resolve(null);
        }
        return hintsP;
    }
    function soon(p, ms) { return Promise.race([p, new Promise(function (r) { setTimeout(function () { r(null); }, ms); })]); }

    function device(h) {
        var ua = navigator.userAgent || '', b = '', v = '', os = '', m;
        if ((m = ua.match(/Edg(?:e|A|iOS)?\/(\d+)/))) { b = 'Edge'; v = m[1]; }
        else if ((m = ua.match(/OPR\/(\d+)/))) { b = 'Opera'; v = m[1]; }
        else if ((m = ua.match(/SamsungBrowser\/(\d+)/))) { b = 'Samsung Internet'; v = m[1]; }
        else if ((m = ua.match(/(?:Firefox|FxiOS)\/(\d+)/))) { b = 'Firefox'; v = m[1]; }
        else if ((m = ua.match(/(?:Chrome|CriOS)\/(\d+)/))) { b = 'Chrome'; v = m[1]; }
        else if ((m = ua.match(/Version\/(\d+(?:\.\d+)?).*Safari/))) { b = 'Safari'; v = m[1]; }
        var touchMac = /Macintosh/.test(ua) && navigator.maxTouchPoints > 1;
        if ((m = ua.match(/Android ([\d.]+)/))) os = 'Android ' + m[1];
        else if ((m = ua.match(/(?:iPhone|iPad|iPod).*? OS (\d+)(?:_(\d+))?/))) os = 'iOS ' + m[1] + (m[2] ? '.' + m[2] : '');
        else if (touchMac) os = 'iPadOS';
        else if (/Windows NT/.test(ua)) os = 'Windows';
        else if (/Mac OS X/.test(ua)) os = 'macOS';
        else if (/CrOS/.test(ua)) os = 'ChromeOS';
        else if (/Linux/.test(ua)) os = 'Linux';
        var kind = /iPad|Tablet/.test(ua) || touchMac || (/Android/.test(ua) && !/Mobile/.test(ua)) ? 'tablet' : /Mobi|iPhone|iPod/.test(ua) ? 'phone' : 'computer';
        // the real system version and the phone's model, when the browser tells them
        var pv = h && typeof h.platformVersion === 'string' ? h.platformVersion : '', major = parseInt(pv, 10), model = h && typeof h.model === 'string' ? h.model.trim() : '';
        if (pv && /^Android/.test(os) && major > 0) os = 'Android ' + major;
        else if (pv && os === 'Windows' && major > 0) os = major >= 13 ? 'Windows 11' : 'Windows 10';
        else if (pv && os === 'macOS' && major > 0) os = 'macOS ' + pv.split('.').slice(0, 2).join('.');
        if (model && model !== 'K') kind = model.slice(0, 40) + ', ' + kind;
        return ((b || 'Browser') + (v ? ' ' + v : '') + (os ? ' on ' + os : '') + ' (' + kind + ')');
    }

    function details(h) {
        var c = S.ctx, o = {
            origin: c.origin || 'button', lang: C.lang || root.lang || '', theme: root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', device: device(h),
            screen: screen.width + 'x' + screen.height, viewport: w.innerWidth + 'x' + w.innerHeight, dpr: String(Math.round((w.devicePixelRatio || 1) * 100) / 100),
            touch: navigator.maxTouchPoints > 0 ? '1' : ''
        };
        try { o.tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { }
        ['title', 'quality', 'error'].forEach(function (k) { if (c[k]) o[k] = String(c[k]).slice(0, 300); });
        return o;
    }

    function setSending(on) {
        S.sending = on;
        btn.disabled = on;
        btn.classList.toggle('is-busy', on);
        btn.setAttribute('aria-busy', on ? 'true' : 'false');
        // while sending: a spinner in place of the label (like "Download now"); screen readers still hear "Sendingâ€¦"
        btn.innerHTML = on ? '<span class="ssy-fb__bspin" aria-hidden="true"></span><span class="ssy-fb__sr">' + esc(T.sending) + '</span>' : esc(T.submit);
    }

    function submit(e) {
        if (e) e.preventDefault();
        if (S.sending) return;
        alert('');
        var m = area.value.trim(), em = mailBox.hidden ? '' : email.value.trim();
        if (m.length < MIN_MSG) { fieldErr(area, T.errMessage); shake(area); focus(area); return; }
        fieldErr(area, '');
        if (em && !validEmail(em)) { fieldErr(email, T.errEmail); shake(email); focus(email); return; }
        fieldErr(email, '');
        if (!agree.checked) { fieldErr(agree, T.errAgree); shake(agree.closest('.ssy-fb__agree')); focus(agree); return; }
        fieldErr(agree, '');
        if (busyFiles()) { setTimeout(submit, 300); return; }   // a screenshot is still being prepared
        var total = 0; files().forEach(function (f) { total += f.blob.size; });
        if (total > MAX_POST) { $('#ssyFbImgE').textContent = T.errBig; return; }
        if (navigator.onLine === false) { alert(T.errOffline); return; }
        setSending(true);
        send(m, em);
    }


    function send(m, em) {
        soon(uaHints(), 800).then(function (hints) {
            var K = KINDS[S.kind] || {};
            var fd = new FormData();

            fd.append('site', C.site || 'ruvs');
            fd.append('type', S.kind || 'other');
            fd.append('message', m);
            fd.append('email', em);

            if (K.prob) fd.append('urgency', S.urg);
            if (K.rate && S.rating) fd.append('rating', String(S.rating));

            fd.append('agree', agree.checked ? '1' : '');
            fd.append('website', s2.elements.website.value);
            fd.append('t', String(Date.now() - S.openedAt));
            fd.append('page', S.ctx.page || location.href.split('#')[0]);
            fd.append('page_title', S.ctx.title || document.title || '');

            if (S.ctx.video) {
                fd.append('video', String(S.ctx.video));
            }

            fd.append('ctx', JSON.stringify(details(hints)));

            files().forEach(function (f, i) {
                var ext = f.blob.type === 'image/png' ? 'png' :
                    f.blob.type === 'image/webp' ? 'webp' : 'jpg';

                fd.append('img[]', f.blob, 'screenshot-' + (i + 1) + '.' + ext);
            });

            return fetch(C.submitUrl, {
                method: 'POST',
                body: fd,
                credentials: 'omit'
            }).then(function (r) {
                return r.json().catch(function () {
                    return {
                        success: false,
                        data: {
                            code: r.status === 413 ? 'too_big' : 'error'
                        }
                    };
                });
            });
        }).then(function (j) {
            if (j && j.success) {
                setSending(false);
                success();
                return;
            }

            var code = j && j.data && j.data.code;

            setSending(false);

            if (code === 'message') {
                fieldErr(area, T.errMessage);
                focus(area);
            } else if (code === 'email') {
                fieldErr(email, T.errEmail);
                focus(email);
            } else if (code === 'agree') {
                fieldErr(agree, T.errAgree);
                focus(agree);
            } else if (
                code === 'type' ||
                code === 'size' ||
                code === 'count' ||
                code === 'too_big'
            ) {
                $('#ssyFbImgE').textContent =
                    code === 'type' ? T.errType :
                        code === 'size' ? T.errSize :
                            code === 'count' ? T.errCount : T.errBig;
            } else {
                alert(code === 'busy' ? T.errBusy : T.errGeneric);
            }
        }).catch(function () {
            setSending(false);
            alert(navigator.onLine === false ? T.errOffline : T.errGeneric);
        });
    }


    function success() {
        S.done = true;
        show(3);
        if (P && pups.done) setTimeout(function () { P.move(pups.done, 'love'); }, 150);
        focus($('.ssy-fb__h', doneBox));
        // tells Biscuit on the button to say thank you when the form closes
        try { d.dispatchEvent(new CustomEvent('ssyfb:sent')); } catch (e) { }
    }

    w.SSYFB = { open: open, close: close };
})();