/* Genesis host: the look back at the crew seat. window.GenesisHost.Glance, or require() in Node.
   On the bridge, once Vale is aboard, one button turns the view to the fixed pose in look/cabin.js and back. It owns the timing,
   the button and the words for who is aboard. It reads the mission and changes nothing in it: not the heading, not the look
   angle, not the save. Leaving the bridge, pausing or losing the picture is a cut back to the forward view. */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.GenesisHost = root.GenesisHost || {}; root.GenesisHost.Glance = api; }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
'use strict';
var TURN_S = .7, BACK = 'Look back at the crew seat', AHEAD = 'Look ahead';
function rescued(m) { return !!(m && m.sims && m.sims.rescue && m.sims.rescue.stage === 'done'); }
/* Only what the mission has reached; empty before the rescue and in the preview without a story. */
function words(m) {
  if (!rescued(m)) return '';
  return 'Vale is strapped into the seat behind you.' + (m.flags && m.flags.recorder ? ' The recorder is clipped to the mount beside her.' : '');
}
/* o: { document, session, picture(): is the 3D view being drawn, turn(k): 0 ahead to 1 back, say(text) } */
function create(o) {
  var doc = o.document, session = o.session, button = doc.getElementById('gx-glance-btn'), line = doc.getElementById('gx-crew');
  var on = false, k = 0, sent = 0;
  function here() { return session.scenes.scene() === 'bridge' && rescued(session.mission()); }
  function able() { return here() && o.picture() && !session.scenes.paused(); }
  function send() { var e = k * k * (3 - 2 * k); if (e !== sent) { sent = e; o.turn(e); } }
  function paint() {
    var show = here(), picture = o.picture(), label = on ? AHEAD : BACK, text = show && !picture ? words(session.mission()) : '';
    if (button.hidden !== !(show && picture)) button.hidden = !(show && picture);
    if (button.textContent !== label) button.textContent = label;
    if (line.textContent !== text) line.textContent = text;
    if (line.hidden !== !text) line.hidden = !text;
    doc.body.classList.toggle('gx-glancing', on);
  }
  function stop() { on = false; k = 0; send(); paint(); }
  function toggle() {
    if (on) { on = false; o.say('Looking ahead.'); } else if (able()) { on = true; o.say(words(session.mission())); } else return false;
    if (session.input.reducedMotion()) k = on ? 1 : 0;
    send(); paint(); return true;
  }
  button.addEventListener('click', toggle);
  paint();
  return {
    toggle: toggle, stop: stop,
    /* Once per drawn frame, before the view. */
    frame: function (dt) {
      if ((on || k) && !able()) stop();
      var to = on ? 1 : 0;
      if (k !== to) { var step = Math.min(dt > 0 ? dt : 0, .1) / TURN_S; k = session.input.reducedMotion() ? to : on ? Math.min(1, k + step) : Math.max(0, k - step); }
      send(); paint();
    },
    active: function () { return on || k > 0; }, amount: function () { return sent; },
    /* For Read view: true anywhere aboard, and silent on foot. */
    words: function () { var where = session.scenes.scene(); return where === 'surface' || where === 'boot' ? '' : words(session.mission()); }
  };
}
return { create: create, words: words, rescued: rescued, TURN_S: TURN_S };
});
