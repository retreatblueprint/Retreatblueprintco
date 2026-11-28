/* Homepage Blueprint board: an example venue's eight area scores across three steps (audit, fixes, result),
   tap any area for what fixes it, and mark the ones that sound like yours. */
(function () {
  var b = document.querySelector('.bx[data-bp]'); if (!b) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = function (s) { return b.querySelector(s); };
  var bs = [].slice.call(b.querySelectorAll('.bx-b')), steps = [].slice.call(b.querySelectorAll('.bx-step'));
  var STORY = [
    'We score all eight areas from your bookings, finances, reviews and a walkthrough. Casa Ceiba’s lowest area is Systems, at 32.',
    'We fix the lowest areas first. Systems and Finances climb as bookings, payments and cash tracking come together.',
    'Every area is now holding or strong, and the overall score has gone from 45 to 81.'
  ];
  var FOCUS = ['sy', 'fc', 'tl'];
  var step = 0, shown = bs.map(function (el) { return +el.dataset.s.split(',')[0]; }), cur = 5, touched = false, timer, marked = {};
  function band(v) { return v < 50 ? 'w' : v < 75 ? 'h' : 's'; }
  function paint(vals) {
    var sum = 0, strong = 0, weak = 0;
    bs.forEach(function (el, i) {
      var v = Math.round(vals[i]); sum += v; if (v >= 75) strong++; if (v < 50) weak++;
      el.querySelector('b').textContent = v;
      el.querySelector('.r').style.strokeDasharray = v + ' 100';
      el.dataset.band = band(v);
    });
    q('.bx-total').textContent = Math.round(sum / bs.length);
    q('.bx-strong').textContent = strong; q('.bx-weak').textContent = weak;
    var v = Math.round(vals[cur]); q('.bx-ps b').textContent = v; q('.bx-ps').dataset.band = band(v);
  }
  function tween(to) {
    var from = shown.slice(), t0 = performance.now(), D = reduce ? 0 : 1100;
    function f(now) {
      var k = D ? Math.min(1, (now - t0) / D) : 1, e = k * k * (3 - 2 * k);
      shown = from.map(function (a, i) { return a + (to[i] - a) * e; }); paint(shown);
      if (k < 1) requestAnimationFrame(f);
    }
    requestAnimationFrame(f);
  }
  function go(i) {
    step = i;
    steps.forEach(function (s, j) { s.classList.toggle('on', j === i); s.setAttribute('aria-selected', j === i); });
    q('.bx-story').textContent = STORY[i];
    if (!touched) select(bs.findIndex(function (el) { return el.dataset.k === (i === 1 ? 'fc' : 'sy'); }));
    tween(bs.map(function (el) { return +el.dataset.s.split(',')[i]; }));
    bs.forEach(function (el) { el.classList.toggle('focus', i === 1 && FOCUS.indexOf(el.dataset.k) > -1); });
    renderChecks();
  }
  function select(i) {
    cur = i; var el = bs[i];
    bs.forEach(function (x, j) { x.classList.toggle('on', j === i); x.setAttribute('aria-pressed', j === i); });
    q('.bx-pn').textContent = el.dataset.name;
    q('.bx-pfix').textContent = el.dataset.fix; renderChecks();
    var a = q('.bx-psvc a'); a.textContent = el.dataset.svc + ' →'; a.href = el.dataset.href;
    var v = Math.round(shown[i]); q('.bx-ps b').textContent = v; q('.bx-ps').dataset.band = band(v);
    var on = !!marked[el.dataset.k], like = q('.bx-like');
    like.classList.toggle('on', on); like.textContent = on ? 'Marked as ours ✓' : 'This sounds like us';
  }
  function renderChecks() {
    var el = bs[cur], v = Math.round(+el.dataset.s.split(',')[step]), met = v < 45 ? 0 : v < 60 ? 1 : v < 75 ? 2 : 3;
    q('.bx-checks').innerHTML = el.dataset.checks.split('|').map(function (c, i) {
      var st = i < met ? 'y' : 'n';
      return '<li data-st="' + st + '"><i aria-hidden="true"></i>' + c + '<span class="sr">' + (st === 'y' ? ' (in place)' : ' (not yet)') + '</span></li>';
    }).join('');
    q('.bx-plfix').textContent = met === 3 ? 'Now in place' : 'What we put in place';
  }
  function renderMine() {
    var n = Object.keys(marked).length;
    bs.forEach(function (el) { el.classList.toggle('mk', !!marked[el.dataset.k]); });
    q('.bx-book').innerHTML = n ? (window.innerWidth < 761 ? 'Book your assessment' : 'Book your complimentary assessment') + ' &middot; ' + n + ' marked &rarr;' : 'See where your venue stands &rarr;';
  }
  function stopAuto() { clearInterval(timer); timer = null; }
  steps.forEach(function (s, i) { s.addEventListener('click', function () { stopAuto(); go(i); }); });
  bs.forEach(function (el, i) { el.addEventListener('click', function () { touched = true; stopAuto(); select(i); }); });
  if (window.matchMedia('(hover: hover) and (pointer: fine)').matches)
    bs.forEach(function (el, i) { el.addEventListener('mouseenter', function () { touched = true; b.classList.add('used'); if (cur !== i) select(i); }); });
  q('.bx-like').addEventListener('click', function () {
    touched = true; stopAuto(); var k = bs[cur].dataset.k;
    if (marked[k]) delete marked[k]; else marked[k] = 1; select(cur); renderMine();
  });
  q('.bx-next').addEventListener('click', function () { touched = true; select((cur + 1) % bs.length); });
  steps.forEach(function (s) { s.addEventListener('click', function () { b.classList.add('used'); }); });
  bs.forEach(function (x) { x.addEventListener('click', function () { b.classList.add('used'); }); });
  paint(shown); go(0); renderMine();
})();
