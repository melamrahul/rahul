/*! Biscuit, the puppy on the Feedback button. Loaded after the page has finished loading (cached file).
    He sits on the feedback button and moves with it when the page layout changes.
    The feedback form uses him too (SSYFB_PUP).
    Every visitor gets their own shuffled list of all his moves: he works through the whole list before any move comes
    again (the list is kept in the browser, across pages and visits). First visit: he climbs up onto the button.
    While the visitor stays: a move, a rest, another move... the rests slowly get longer (about 15 s up to a minute).
    Hover does nothing (tapping the button opens the form). Screen left alone for 40 s: he naps until the visitor is back, then wakes with a yawn.
    After feedback is sent: heart eyes. His eyes and head follow a mouse / touchpad / pen on every device that has one
    (also touchscreen laptops and tablets with a mouse); fingers do not move them.
    People who ask their device for reduced motion: no moves, only his eyes follow the mouse (the head stays still). */
(function () {
  'use strict';
  var d = document, root = d.documentElement, w = window;
  if (w.SSYFB_PUP || !d.querySelector || !w.requestAnimationFrame) return;
  var C = w.SSYFB_CFG || {};

  var SIT = "<g class=\"bq-sit\"><g class=\"bq-pet\"><g class=\"bq-tail\"><path d=\"M39.6 45c4.2-1.2 6.4-5 5.8-9.4\" fill=\"none\" stroke=\"#eab676\" stroke-width=\"4.2\" stroke-linecap=\"round\"/><path d=\"M45.4 36.4l-.1-.8\" stroke=\"#fff6ea\" stroke-width=\"4.2\" stroke-linecap=\"round\"/></g><g class=\"bq-torso\"><ellipse cx=\"21.6\" cy=\"45.8\" rx=\"5.4\" ry=\"4.2\" fill=\"#d9a061\"/><ellipse cx=\"38.4\" cy=\"45.8\" rx=\"5.4\" ry=\"4.2\" fill=\"#d9a061\"/><path d=\"M19.6 50c-1.6-10 2-19 10.4-19s12 9 10.4 19z\" fill=\"#eab676\"/><ellipse cx=\"30\" cy=\"41.6\" rx=\"5\" ry=\"7\" fill=\"#fff6ea\"/><path d=\"M26.4 35.8l1.2 1.3 1.2-1.3 1.2 1.3 1.2-1.3 1.2 1.3 1.2-1.3\" fill=\"none\" stroke=\"#f0d6b4\" stroke-width=\".7\" stroke-linejoin=\"round\"/></g><path d=\"M22.6 31.8q7.4 2.8 14.8 0\" fill=\"none\" stroke=\"#007fff\" stroke-width=\"2.2\" stroke-linecap=\"round\"/><path d=\"M28.6 33.4h2.8l-1.4 2.6z\" fill=\"#ffd36b\" stroke=\"#d9a22c\" stroke-width=\".5\" stroke-linejoin=\"round\"/><g class=\"bq-head\"><path d=\"M28.6 12.9c.3-1.8 2.2-2.4 3.2-1\" fill=\"none\" stroke=\"#eab676\" stroke-width=\"1.7\" stroke-linecap=\"round\"/><ellipse cx=\"30\" cy=\"21.8\" rx=\"10.6\" ry=\"9.6\" fill=\"#eab676\"/><ellipse cx=\"34.4\" cy=\"20.6\" rx=\"3.6\" ry=\"3.4\" fill=\"#d9a061\"/><path d=\"M30 13q-1.8 4.6 0 9.6 1.8-5 0-9.6z\" fill=\"#fff6ea\"/><ellipse cx=\"30\" cy=\"26.2\" rx=\"5.6\" ry=\"3.9\" fill=\"#fff6ea\"/><g fill=\"#e3b98d\"><circle cx=\"26.6\" cy=\"26.6\" r=\".38\"/><circle cx=\"27.4\" cy=\"27.7\" r=\".38\"/><circle cx=\"26\" cy=\"27.8\" r=\".38\"/><circle cx=\"33.4\" cy=\"26.6\" r=\".38\"/><circle cx=\"32.6\" cy=\"27.7\" r=\".38\"/><circle cx=\"34\" cy=\"27.8\" r=\".38\"/></g><path class=\"bq-ear-l\" d=\"M21.2 14.6c-3.6.2-5.6 5.6-4.4 10.4.6 2.6 3.4 2.8 4.8.6 1-1.8 1.4-6.6-.4-11z\" fill=\"#9a5b32\"/><path class=\"bq-ear-r\" d=\"M38.8 14.6c3.6.2 5.6 5.6 4.4 10.4-.6 2.6-3.4 2.8-4.8.6-1-1.8-1.4-6.6.4-11z\" fill=\"#9a5b32\"/><g class=\"bq-eyes bq-fb\"><g class=\"bq-look\"><ellipse cx=\"25.8\" cy=\"21\" rx=\"1.6\" ry=\"2\" fill=\"#1b2330\"/><ellipse cx=\"34.2\" cy=\"21\" rx=\"1.6\" ry=\"2\" fill=\"#1b2330\"/><circle cx=\"26.3\" cy=\"20.3\" r=\".55\" fill=\"#fff\"/><circle cx=\"34.7\" cy=\"20.3\" r=\".55\" fill=\"#fff\"/></g></g><g class=\"bq-shut bq-hid\" fill=\"none\" stroke=\"#1b2330\" stroke-width=\"1.2\" stroke-linecap=\"round\"><path d=\"M24.2 21q1.6 1.4 3.2 0M32.6 21q1.6 1.4 3.2 0\"/></g><g class=\"bq-happy bq-hid\" fill=\"none\" stroke=\"#1b2330\" stroke-width=\"1.2\" stroke-linecap=\"round\"><path d=\"M24.2 21.6q1.6-1.8 3.2 0M32.6 21.6q1.6-1.8 3.2 0\"/></g><g class=\"bq-squint bq-hid\" fill=\"none\" stroke=\"#1b2330\" stroke-width=\"1.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M24.6 19.8l2.4 1.2-2.4 1.2M35.4 19.8l-2.4 1.2 2.4 1.2\"/></g><g class=\"bq-heyes bq-hid\"><path class=\"bq-fb\" d=\"M23.9 20.3c0-1.3 1.6-1.7 2.1-.5.5-1.2 2.1-.8 2.1.5 0 1.4-2.1 2.8-2.1 2.8s-2.1-1.4-2.1-2.8z\" fill=\"#ff5f8f\"/><path class=\"bq-fb\" d=\"M32.3 20.3c0-1.3 1.6-1.7 2.1-.5.5-1.2 2.1-.8 2.1.5 0 1.4-2.1 2.8-2.1 2.8s-2.1-1.4-2.1-2.8z\" fill=\"#ff5f8f\"/></g><g class=\"bq-nose bq-fb\"><ellipse cx=\"30\" cy=\"24.4\" rx=\"2\" ry=\"1.4\" fill=\"#2b2f3a\"/><ellipse cx=\"29.4\" cy=\"24\" rx=\".6\" ry=\".35\" fill=\"#fff\" opacity=\".6\"/></g><path class=\"bq-mouth\" d=\"M30 25.8v.8M30 26.6q-1 1-2.2.4M30 26.6q1 1 2.2.4\" fill=\"none\" stroke=\"#2b2f3a\" stroke-width=\".9\" stroke-linecap=\"round\"/><g class=\"bq-bark bq-hid\"><path d=\"M27.8 26.4h4.4q0 3.2-2.2 3.2t-2.2-3.2z\" fill=\"#6b2335\"/><path d=\"M28.8 28.4q1.2-.8 2.4 0-.4.9-1.2.9t-1.2-.9z\" fill=\"#ff7a90\"/></g><path class=\"bq-tongue bq-hid\" d=\"M29 27h2v1.8q0 1.4-1 1.4t-1-1.4z\" fill=\"#ff7a90\"/><ellipse class=\"bq-kissm bq-hid\" cx=\"30.2\" cy=\"27.3\" rx=\"1\" ry=\"1.1\" fill=\"#ff7a90\" stroke=\"#2b2f3a\" stroke-width=\".5\"/><path class=\"bq-chewm bq-hid\" d=\"M28 26.9q1 .9 2 0t2 0\" fill=\"none\" stroke=\"#2b2f3a\" stroke-width=\".9\" stroke-linecap=\"round\"/><g class=\"bq-yawn bq-hid bq-fb\"><ellipse cx=\"30\" cy=\"27.8\" rx=\"2.3\" ry=\"2.9\" fill=\"#6b2335\"/><ellipse cx=\"30\" cy=\"29.3\" rx=\"1.4\" ry=\".9\" fill=\"#ff7a90\"/></g><circle class=\"bq-cheek bq-fb\" cx=\"23.4\" cy=\"25.4\" r=\"1.5\" fill=\"#ff8fa3\" opacity=\".45\"/><circle class=\"bq-cheek bq-fb\" cx=\"36.6\" cy=\"25.4\" r=\"1.5\" fill=\"#ff8fa3\" opacity=\".45\"/><g class=\"bq-hot bq-hid\"><ellipse cx=\"23.2\" cy=\"25.2\" rx=\"2.7\" ry=\"1.7\" fill=\"rgba(255,92,134,.55)\"/><ellipse cx=\"36.8\" cy=\"25.2\" rx=\"2.7\" ry=\"1.7\" fill=\"rgba(255,92,134,.55)\"/><path d=\"M22.1 24.7l.6-.9M23.5 24.9l.6-.9M35.9 24.7l.6-.9M37.3 24.9l.6-.9\" stroke=\"#e0405f\" stroke-width=\".5\" stroke-linecap=\"round\"/></g></g><g class=\"bq-leg-l\"><rect x=\"24.8\" y=\"38\" width=\"4\" height=\"12\" rx=\"2\" fill=\"#eab676\" stroke=\"#c98d4f\" stroke-width=\".6\"/><ellipse cx=\"26.8\" cy=\"49.2\" rx=\"2.5\" ry=\"1.45\" fill=\"#fff6ea\" stroke=\"#c98d4f\" stroke-width=\".6\"/><circle cx=\"25.900000000000002\" cy=\"49\" r=\".45\" fill=\"#ff8fa3\"/><circle cx=\"27.7\" cy=\"49\" r=\".45\" fill=\"#ff8fa3\"/></g><g class=\"bq-leg-r\"><rect x=\"31.2\" y=\"38\" width=\"4\" height=\"12\" rx=\"2\" fill=\"#eab676\" stroke=\"#c98d4f\" stroke-width=\".6\"/><ellipse cx=\"33.2\" cy=\"49.2\" rx=\"2.5\" ry=\"1.45\" fill=\"#fff6ea\" stroke=\"#c98d4f\" stroke-width=\".6\"/><circle cx=\"32.3\" cy=\"49\" r=\".45\" fill=\"#ff8fa3\"/><circle cx=\"34.1\" cy=\"49\" r=\".45\" fill=\"#ff8fa3\"/></g></g></g>", STAND = "<g class=\"bq-stand bq-hid\"><g class=\"bq-walker\"><g class=\"bq-flip\"><g class=\"bq-s-dog\"><g class=\"bq-speed bq-hid\" stroke=\"#9fb3cc\" stroke-width=\"1.2\" stroke-linecap=\"round\"><path d=\"M4 34h6M2 38.5h7M4 43h6\"/></g><g class=\"bq-s-tail\"><path d=\"M17.8 35.6c-3.2-.6-5.2-3.6-4.8-7.4\" fill=\"none\" stroke=\"#eab676\" stroke-width=\"3.4\" stroke-linecap=\"round\"/><path d=\"M13 28.6l.1-.8\" stroke=\"#fff6ea\" stroke-width=\"3.4\" stroke-linecap=\"round\"/></g><g class=\"bq-bf\"><rect x=\"18.6\" y=\"39\" width=\"3.4\" height=\"10.4\" rx=\"1.7\" fill=\"#d9a061\"/><ellipse cx=\"20.5\" cy=\"49.5\" rx=\"2.2\" ry=\"1.1\" fill=\"#efdcc4\"/></g><g class=\"bq-ff\"><rect x=\"30.4\" y=\"39\" width=\"3.4\" height=\"10.4\" rx=\"1.7\" fill=\"#d9a061\"/><ellipse cx=\"32.3\" cy=\"49.5\" rx=\"2.2\" ry=\"1.1\" fill=\"#efdcc4\"/></g><g class=\"bq-s-body\"><ellipse cx=\"26\" cy=\"38.4\" rx=\"10.6\" ry=\"6.6\" fill=\"#eab676\"/><path d=\"M18.4 40.8Q26 45.4 33.6 40.8 32 44.4 26 44.6 20 44.4 18.4 40.8z\" fill=\"#fff6ea\"/><path d=\"M31.2 31.4l3.4 5.6\" stroke=\"#007fff\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><circle cx=\"34.9\" cy=\"38.8\" r=\"1.1\" fill=\"#ffd36b\" stroke=\"#d9a22c\" stroke-width=\".4\"/><g class=\"bq-s-head\"><path d=\"M36.2 19.2c.4-1.6 2.2-2 3-.8\" fill=\"none\" stroke=\"#eab676\" stroke-width=\"1.6\" stroke-linecap=\"round\"/><circle cx=\"37.4\" cy=\"26.6\" r=\"7.8\" fill=\"#eab676\"/><ellipse cx=\"39.6\" cy=\"25.2\" rx=\"3.2\" ry=\"3\" fill=\"#d9a061\"/><ellipse cx=\"43.8\" cy=\"29.6\" rx=\"4.8\" ry=\"3.4\" fill=\"#fff6ea\"/><g class=\"bq-s-nose bq-fb\"><ellipse cx=\"48.2\" cy=\"28.2\" rx=\"1.7\" ry=\"1.4\" fill=\"#2b2f3a\"/><ellipse cx=\"47.8\" cy=\"27.7\" rx=\".5\" ry=\".3\" fill=\"#fff\" opacity=\".6\"/></g><path d=\"M46.4 31.2q-1.6 1.3-3.4.5\" fill=\"none\" stroke=\"#2b2f3a\" stroke-width=\".85\" stroke-linecap=\"round\"/><path class=\"bq-s-open bq-hid\" d=\"M42.6 31.2h4.4q-.4 2.8-2.4 2.8t-2-2.8z\" fill=\"#6b2335\"/><path class=\"bq-s-tongue bq-hid\" d=\"M43.6 31.8h2.2v1.8q0 1.3-1.1 1.3t-1.1-1.3z\" fill=\"#ff7a90\"/><g class=\"bq-s-eye bq-fb\"><ellipse cx=\"40.2\" cy=\"25.2\" rx=\"1.45\" ry=\"1.8\" fill=\"#1b2330\"/><circle cx=\"40.6\" cy=\"24.6\" r=\".5\" fill=\"#fff\"/></g><circle cx=\"41.4\" cy=\"29.8\" r=\"1.4\" fill=\"#ff8fa3\" opacity=\".5\"/><path class=\"bq-s-ear\" d=\"M34.6 20.4c-3.4.4-5 5.2-4 9.4.6 2.4 3.2 2.6 4.4.6.9-1.6 1.2-6-.4-10z\" fill=\"#9a5b32\"/></g></g><g class=\"bq-bn\"><rect x=\"21.2\" y=\"39.6\" width=\"3.6\" height=\"10\" rx=\"1.8\" fill=\"#eab676\" stroke=\"#c98d4f\" stroke-width=\".5\"/><ellipse cx=\"23.2\" cy=\"49.5\" rx=\"2.4\" ry=\"1.2\" fill=\"#fff6ea\" stroke=\"#c98d4f\" stroke-width=\".5\"/></g><g class=\"bq-fn\"><rect x=\"33\" y=\"39.6\" width=\"3.6\" height=\"10\" rx=\"1.8\" fill=\"#eab676\" stroke=\"#c98d4f\" stroke-width=\".5\"/><ellipse cx=\"35\" cy=\"49.5\" rx=\"2.4\" ry=\"1.2\" fill=\"#fff6ea\" stroke=\"#c98d4f\" stroke-width=\".5\"/></g></g></g><text class=\"bq-sniff bq-hid\" x=\"44\" y=\"46.5\" font-family=\"system-ui,sans-serif\" font-size=\"4.4\" font-weight=\"700\" fill=\"#8fa6c4\">sniff</text><g class=\"bq-s-heart bq-hid bq-fb\" style=\"\"><path class=\"\"  transform=\"translate(47 15) scale(1)\" d=\"M0 1.2C0-.1 1.5-.5 2 .6 2.5-.5 4-.1 4 1.2 4 2.5 2 3.8 2 3.8S0 2.5 0 1.2z\" fill=\"#ff5f8f\"/></g></g></g>", FX = "<g fill=\"#7aa7d9\" font-family=\"system-ui,sans-serif\" font-weight=\"800\"><text class=\"bq-zz bq-hid bq-fb\" x=\"10\" y=\"24\" font-size=\"5\" style=\"animation-delay:.9s\">z</text><text class=\"bq-zz bq-hid bq-fb\" x=\"6\" y=\"18\" font-size=\"6.5\" style=\"animation-delay:1.4s\">z</text><text class=\"bq-zz bq-hid bq-fb\" x=\"1\" y=\"11\" font-size=\"8\" style=\"animation-delay:1.9s\">z</text></g><g class=\"bq-dream bq-hid\"><circle cx=\"40.6\" cy=\"15.6\" r=\".9\" fill=\"#c9d7ea\"/><circle cx=\"43\" cy=\"12.2\" r=\"1.3\" fill=\"#c9d7ea\"/><g fill=\"#eaf1fb\" stroke=\"#c9d7ea\" stroke-width=\".5\"><circle cx=\"47.4\" cy=\"7.4\" r=\"2.8\"/><circle cx=\"51\" cy=\"6\" r=\"3.2\"/><circle cx=\"54.4\" cy=\"7.8\" r=\"2.6\"/><circle cx=\"50.6\" cy=\"9.4\" r=\"2.6\"/></g><g fill=\"#eaf1fb\"><circle cx=\"47.4\" cy=\"7.4\" r=\"2.5\"/><circle cx=\"51\" cy=\"6\" r=\"2.9\"/><circle cx=\"54.4\" cy=\"7.8\" r=\"2.3\"/><circle cx=\"50.6\" cy=\"9.4\" r=\"2.3\"/></g><g fill=\"#e8b46a\"><rect x=\"48.6\" y=\"6.7\" width=\"4.4\" height=\"1.4\" rx=\".6\"/><circle cx=\"48.6\" cy=\"6.6\" r=\".8\"/><circle cx=\"48.6\" cy=\"8.2\" r=\".8\"/><circle cx=\"53\" cy=\"6.6\" r=\".8\"/><circle cx=\"53\" cy=\"8.2\" r=\".8\"/></g></g><text class=\"bq-q bq-hid bq-fb\" x=\"43\" y=\"13\" font-family=\"system-ui,sans-serif\" font-weight=\"800\" font-size=\"9\" fill=\"#ffb020\">?</text><text class=\"bq-woof bq-hid bq-fb\" x=\"38\" y=\"11\" font-family=\"system-ui,sans-serif\" font-weight=\"800\" font-size=\"6.5\" fill=\"#3b9bff\">Woof!</text><text class=\"bq-achoo bq-hid bq-fb\" x=\"37\" y=\"14\" font-family=\"system-ui,sans-serif\" font-weight=\"800\" font-size=\"6\" fill=\"#3b9bff\">Achoo!</text><g class=\"bq-fxh bq-hid bq-fb\" style=\"animation-delay:.3s\"><path class=\"\"  transform=\"translate(40 12) scale(1)\" d=\"M0 1.2C0-.1 1.5-.5 2 .6 2.5-.5 4-.1 4 1.2 4 2.5 2 3.8 2 3.8S0 2.5 0 1.2z\" fill=\"#ff5f8f\"/></g><g class=\"bq-fxh bq-hid bq-fb\" style=\"animation-delay:.8s\"><path class=\"\"  transform=\"translate(15 11) scale(0.8)\" d=\"M0 1.2C0-.1 1.5-.5 2 .6 2.5-.5 4-.1 4 1.2 4 2.5 2 3.8 2 3.8S0 2.5 0 1.2z\" fill=\"#ff5f8f\"/></g><g class=\"bq-fxh bq-hid bq-fb\" style=\"animation-delay:1.3s\"><path class=\"\"  transform=\"translate(43 19) scale(0.7)\" d=\"M0 1.2C0-.1 1.5-.5 2 .6 2.5-.5 4-.1 4 1.2 4 2.5 2 3.8 2 3.8S0 2.5 0 1.2z\" fill=\"#ff5f8f\"/></g><g class=\"bq-kheart bq-hid bq-fb\" style=\"\"><path class=\"\"  transform=\"translate(31.4 23.6) scale(1)\" d=\"M0 1.2C0-.1 1.5-.5 2 .6 2.5-.5 4-.1 4 1.2 4 2.5 2 3.8 2 3.8S0 2.5 0 1.2z\" fill=\"#ff5f8f\"/></g><g class=\"bq-spark bq-hid bq-fb\" style=\"animation-delay:.3s\"><path d=\"M42 13l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5z\" fill=\"#ffd36b\"/></g><g class=\"bq-spark bq-hid bq-fb\" style=\"animation-delay:.9s\"><path d=\"M17 14l.4 1.2 1.2.4-1.2.4-.4 1.2-.4-1.2-1.2-.4 1.2-.4z\" fill=\"#ffd36b\"/></g><g class=\"bq-spark bq-hid bq-fb\" style=\"animation-delay:1.5s\"><path d=\"M44 22l.4 1.2 1.2.4-1.2.4-.4 1.2-.4-1.2-1.2-.4 1.2-.4z\" fill=\"#ffd36b\"/></g><g class=\"bq-tada bq-hid bq-fb\" style=\"animation-delay:2.95s\"><path d=\"M41 15l.6 1.8 1.8.6-1.8.6-.6 1.8-.6-1.8-1.8-.6 1.8-.6z\" fill=\"#ffd36b\"/></g><g class=\"bq-tada bq-hid bq-fb\" style=\"animation-delay:3.2s\"><path d=\"M16 13l.5 1.5 1.5.5-1.5.5-.5 1.5-.5-1.5-1.5-.5 1.5-.5z\" fill=\"#ffd36b\"/></g><g class=\"bq-tada bq-hid bq-fb\" style=\"animation-delay:3.45s\"><path d=\"M45 24l.4 1.2 1.2.4-1.2.4-.4 1.2-.4-1.2-1.2-.4 1.2-.4z\" fill=\"#ffd36b\"/></g><text class=\"bq-note bq-hid bq-fb\" x=\"40\" y=\"15\" font-size=\"7\" fill=\"#3b9bff\" style=\"animation-delay:.2s\">â™ª</text><text class=\"bq-note bq-hid bq-fb\" x=\"14\" y=\"13\" font-size=\"7\" fill=\"#ff8fa3\" style=\"animation-delay:.9s\">â™«</text><text class=\"bq-note bq-hid bq-fb\" x=\"44\" y=\"22\" font-size=\"6\" fill=\"#ffb020\" style=\"animation-delay:1.6s\">â™ª</text><g class=\"bq-bis bq-hid bq-fb\"><g fill=\"#e8b46a\" stroke=\"#c48a45\" stroke-width=\".4\"><circle cx=\"27.4\" cy=\"-13\" r=\"1.4\"/><circle cx=\"27.4\" cy=\"-11\" r=\"1.4\"/><circle cx=\"32.6\" cy=\"-13\" r=\"1.4\"/><circle cx=\"32.6\" cy=\"-11\" r=\"1.4\"/></g><rect x=\"27.2\" y=\"-13.2\" width=\"5.6\" height=\"2.4\" fill=\"#e8b46a\"/><circle cx=\"29\" cy=\"-12\" r=\".3\" fill=\"#c48a45\"/><circle cx=\"31\" cy=\"-12\" r=\".3\" fill=\"#c48a45\"/></g><circle class=\"bq-crumb bq-hid\" cx=\"29\" cy=\"27.4\" r=\".55\" fill=\"#d39a52\" style=\"--cx:-3px;animation-delay:1.45s\"/><circle class=\"bq-crumb bq-hid\" cx=\"31\" cy=\"27.6\" r=\".5\" fill=\"#d39a52\" style=\"--cx:3px;animation-delay:1.75s\"/><circle class=\"bq-crumb bq-hid\" cx=\"30.2\" cy=\"28\" r=\".45\" fill=\"#d39a52\" style=\"--cx:-1px;animation-delay:2.1s\"/><g class=\"bq-ball bq-hid\"><circle cx=\"5\" cy=\"44.6\" r=\"2.6\" fill=\"#c6e83a\"/><path d=\"M3 43.2q2 1.6 4 0M3 46q2-1.6 4 0\" fill=\"none\" stroke=\"#fff\" stroke-width=\".6\"/></g>";

  // move: length in ms (no speech bubble: the moves and the word "Feedback" on the button say enough)
  var M = { wag: 3000, woof: 3000, dance: 3000, spin: 3000, ball: 3400, treat: 3400, blush: 3000, love: 3000, kiss: 3000, paw: 3000,
    tilt: 3000, sneeze: 3000, peek: 3000, jump: 4200, walk: 6000, zoom: 4000, bow: 3400, sniff: 4400, yawn: 3000, sleep: 5000, wake: 3400 };
  var POOL = Object.keys(M).filter(function (k) { return k !== 'wake'; });
  // while he hides behind the button: when to cut him at its top edge, and when he is back on top (ms)
  var HIDE = { peek: [60, 1950], jump: [120, 2900] };
  var IDLE_MS = 40000;

  function mq(q) { try { return w.matchMedia(q).matches; } catch (e) { return false; } }
  var still = mq('(prefers-reduced-motion: reduce)');
  function get(k) { try { return w.localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { w.localStorage.setItem(k, v); } catch (e) {} }

  // the visitor's own shuffled list of all moves; a new shuffle only when every move has been shown
  // (kept in the browser; when it does not allow storage, as in private mode, still no repeats on this page)
  function Deck(pool, key) { this.pool = pool; this.key = key; this.mem = null; this.last = get(key + '-last') || ''; }
  Deck.prototype.next = function () {
    var deck = this.mem, pool = this.pool;
    if (!deck) { try { deck = JSON.parse(get(this.key) || '[]'); } catch (e) { deck = []; } }
    deck = (Array.isArray(deck) ? deck : []).filter(function (k) { return pool.indexOf(k) >= 0; });
    if (!deck.length) {
      deck = pool.slice();
      for (var i = deck.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = deck[i]; deck[i] = deck[j]; deck[j] = x; }
      if (deck[0] === this.last && deck.length > 1) { var y = deck[0]; deck[0] = deck[1]; deck[1] = y; }   // never the same move twice in a row
    }
    var id = deck.shift();
    this.mem = deck; this.last = id;
    set(this.key, JSON.stringify(deck)); set(this.key + '-last', id);
    return id;
  };
  var btnDeck = new Deck(POOL, 'ssy-pup-deck');
  var formDeck = new Deck(POOL.filter(function (k) { return !HIDE[k]; }), 'ssy-pup-fdeck');
  function next() { return btnDeck.next(); }

  // while the visitor stays on the page: rest, then the next move; each rest a little longer than the last
  var tNext = 0, autoCount = 0;
  function schedule() {
    clearTimeout(tNext);
    if (still) return;
    var base = Math.min(45000, 15000 * Math.pow(1.25, autoCount));
    tNext = setTimeout(auto, base + Math.random() * base * 0.6);
  }
  function auto() {
    if (napping) return;                                          // waking up starts the rhythm again
    if (busy || !shown()) { tNext = setTimeout(auto, 3000); return; }
    autoCount++;
    play();
  }

  var fab, svg, clipw, look, head, cid, busy = false, napping = false, napStart = 0, sx = -1, sy = -1;
  var tMove = 0, tH1 = 0, tH2 = 0, tIdle = 0, tNap = 0, thanks = false;

  function shown() {
    if (!fab || !d.body.contains(fab) || d.hidden || !svg.getClientRects().length) return false;
    var c = root.classList;
    if (c.contains('ssy-fb-off') || c.contains('ssy-fb-shown')) return false;
    if (fab.classList.contains('ssy-fb-inl')) {   // on the pill in the page: only while it is on the screen
      var r = fab.getBoundingClientRect();
      return r.bottom > 0 && r.top < (w.innerHeight || 0);
    }
    return !c.contains('ssy-fb-away') && !c.contains('ssy-fb-toast') && !c.contains('bq-typing');
  }
  function cls(c) { svg.setAttribute('class', 'bq-pup bq-onbtn' + (c ? ' ' + c : '')); }
  function tight(on) { clipw.setAttribute('clip-path', 'url(#' + cid + (on ? 'b' : 'a') + ')'); }
  function clearLook() { if (look) { look.style.transform = ''; head.style.transform = ''; } }

  function play(id) {
    if (still || !svg) return;
    if (!id) id = next();
    var dur = M[id];
    clearTimeout(tMove); clearTimeout(tH1); clearTimeout(tH2); clearTimeout(tNap);
    tight(false); clearLook(); napping = false; busy = true;
    cls('');
    void svg.getBoundingClientRect();   // start the move from the beginning
    svg.style.setProperty('--d', (dur / 1000) + 's');
    cls('bq-mv-' + id);
    if (HIDE[id]) {
      tH1 = setTimeout(function () { tight(true); }, HIDE[id][0]);
      tH2 = setTimeout(function () { tight(false); }, HIDE[id][1]);
    }
    tMove = setTimeout(function () { cls(''); tight(false); busy = false; if (!napping) schedule(); }, dur + 60);
  }

  /* ---- nap when the screen is left alone ---- */
  function doze() {
    if (still || !svg) return;
    if (busy || !shown()) { tIdle = setTimeout(doze, 5000); return; }
    napping = true; napStart = Date.now(); sx = sy = -1; clearTimeout(tNext);
    clearLook();
    cls('bq-mv-doze');
    tNap = setTimeout(function () { if (napping) cls('bq-napping'); }, 1200);
  }
  function activity(e) {
    if (napping) {
      if (Date.now() - napStart < 1500) return;
      if (e.type === 'pointermove') {   // a small nudge of the mouse is not enough to wake him
        if (sx < 0) { sx = e.clientX; sy = e.clientY; return; }
        if (Math.abs(e.clientX - sx) + Math.abs(e.clientY - sy) < 30) return;
      }
      napping = false; clearTimeout(tNap);
      if (shown()) play('wake'); else cls('');
    }
    clearTimeout(tIdle); tIdle = setTimeout(doze, IDLE_MS);
  }

  /* ---- his eyes and head follow the mouse while he sits still ----
     Decided by the pointer that really moves, not by what the screen says it is: a touchscreen laptop tells the
     browser "touch", yet its touchpad or mouse must still work. A finger never moves his eyes. */
  var px = 0, py = 0, raf = 0;
  function follow(e) {
    if (e.pointerType && e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    px = e.clientX; py = e.clientY;
    if (raf || busy || napping) return;
    raf = w.requestAnimationFrame(function () {
      raf = 0;
      if (busy || napping || !shown()) return;
      var r = svg.getBoundingClientRect(), dx = px - (r.left + r.width * 0.5), dy = py - (r.top + r.height * 0.4);
      var dist = Math.sqrt(dx * dx + dy * dy) || 1, k = Math.min(1, dist / 160);
      look.style.transform = 'translate(' + (dx / dist * 1.5 * k).toFixed(2) + 'px,' + (dy / dist * 1.1 * k).toFixed(2) + 'px)';
      head.style.transform = still ? '' : 'rotate(' + Math.max(-6, Math.min(6, dx / dist * 6 * k)).toFixed(1) + 'deg)';
    });
  }

  // where he sits: the pill next to the channel name when it is shown (YouTube page, under 900px), else the corner button
  function host() {
    var p = d.querySelector('.ssy-fb-inl');
    if (p && p.getClientRects().length) return p;
    return d.querySelector('.ssy-fb-fab');
  }
  function rehost() {
    if (!svg) return;
    var h = host();
    if (h && svg.parentNode !== h) { h.appendChild(svg); fab = h; }
  }

  function build() {
    fab = host();
    if (!fab || d.querySelector('svg.bq-onbtn')) return false;
    cid = 'bq' + Math.random().toString(36).slice(2, 8);
    fab.insertAdjacentHTML('beforeend',
      '<svg class="bq-pup bq-onbtn" viewBox="0 0 60 52" aria-hidden="true" focusable="false"><defs>' +
      '<clipPath id="' + cid + 'a"><rect x="-60" y="-80" width="180" height="131.4"/></clipPath>' +
      '<clipPath id="' + cid + 'b"><rect x="-60" y="-80" width="180" height="124.73"/></clipPath></defs>' +
      '<g class="bq-clipw" clip-path="url(#' + cid + 'a)">' + SIT + '</g>' + STAND + FX + '</svg>');
    svg = fab.querySelector('svg.bq-onbtn'); clipw = svg.querySelector('.bq-clipw');
    look = svg.querySelector('.bq-sit .bq-look'); head = svg.querySelector('.bq-sit .bq-head');
    return true;
  }

  /* ---- for the feedback form: a Biscuit of its own, the moves, and its own list of moves ---- */
  function markup(extra) { return '<svg class="bq-pup ' + (extra || '') + '" viewBox="0 0 60 52" aria-hidden="true" focusable="false">' + SIT + STAND + FX + '</svg>'; }
  function moveOn(el, id) {   // plays a move on any Biscuit; returns how long it takes (0 = nothing played)
    if (still || !el || !M[id]) return 0;
    var base = (el.getAttribute('class') || '').replace(/\s*bq-mv-\S+/g, '');
    el.setAttribute('class', base);
    void el.getBoundingClientRect();   // start the move from the beginning
    el.style.setProperty('--d', (M[id] / 1000) + 's');
    el.setAttribute('class', base + ' bq-mv-' + id);
    clearTimeout(el._bqT);
    el._bqT = setTimeout(function () { el.setAttribute('class', base); }, M[id] + 60);
    return M[id];
  }

  function start() {
    w.SSYFB_PUP = { play: play, nap: doze, next: next, markup: markup, move: moveOn, formNext: function () { return formDeck.next(); }, still: still };
    try { d.dispatchEvent(new CustomEvent('bq:ready')); } catch (e) {}
    if (build()) { start2(); return; }
    // no button yet: try again when the page says the pill or the button is there
    var again = function () { if (build()) { d.removeEventListener('ssyfb:host', again); start2(); } };
    d.addEventListener('ssyfb:host', again);
  }
  function start2() {
    d.addEventListener('ssyfb:host', rehost);
    var tR = 0;
    w.addEventListener('resize', function () { clearTimeout(tR); tR = setTimeout(rehost, 200); }, { passive: true });
    // eyes: on every device, whenever a mouse / touchpad / pen moves (old browsers without pointer events: mousemove)
    w.addEventListener(w.PointerEvent ? 'pointermove' : 'mousemove', follow, { passive: true });
    if (still) return;

    // the move for this page load: first visit = climbs up onto the button, after that = a random one
    var first = !get('ssy-pup-seen');
    set('ssy-pup-seen', '1');
    var tries = 0;
    (function opening() {
      if (!shown()) { if (++tries < 30) setTimeout(opening, 2000); return; }
      play(first ? 'jump' : null);
    })();

    ['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchstart', 'wheel'].forEach(function (t) {
      w.addEventListener(t, activity, { passive: true, capture: true });
    });
    tIdle = setTimeout(doze, IDLE_MS);

    // phones: while the visitor types in a box (keyboard open), he steps out of the way (see biscuit.css)
    var FIELD = 'input:not([type="button"]):not([type="submit"]):not([type="checkbox"]):not([type="radio"]):not([type="range"]):not([type="file"]),textarea,select,[contenteditable="true"],[contenteditable=""]';
    d.addEventListener('focusin', function (e) {
      var el = e.target;
      if (el && el.matches && el.matches(FIELD)) root.classList.add('bq-typing');
    });
    d.addEventListener('focusout', function () { root.classList.remove('bq-typing'); });

    // thank-you: heart eyes when the form closes after a message was sent
    d.addEventListener('ssyfb:sent', function () { thanks = true; });
    if (w.MutationObserver) new MutationObserver(function () {
      if (thanks && shown()) { thanks = false; setTimeout(function () { play('love'); }, 500); }
    }).observe(root, { attributes: true, attributeFilter: ['class'] });
  }

  // styles first, so he never shows unstyled
  if (C.pupCss && !d.getElementById('bq-css')) {
    var l = d.createElement('link');
    l.id = 'bq-css'; l.rel = 'stylesheet'; l.href = C.pupCss;
    l.onload = start;
    d.head.appendChild(l);
  } else start();
})();