/* Homepage Blueprint board: an example venue's eight scores climbing over six months, plus tap-to-explore
   and "sounds like us" marking that feeds the assessment call to action. */
(function () {
  var b = document.querySelector('[data-bp]'); if (!b) return;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ps = [].slice.call(b.querySelectorAll('.bp-p'));
  var knob = b.querySelector('.bp-knob'), total = b.querySelector('.bp-total');
  var dn = b.querySelector('.bp-dn'), dk = b.querySelector('.bp-dk'), dprob = b.querySelector('.bp-dprob'), dfix = b.querySelector('.bp-dfix');
  var dsvc = b.querySelector('.bp-dsvc a'), like = b.querySelector('.bp-like'), chips = b.querySelector('.bp-chips'), mine = b.querySelector('.bp-mine');
  var cta = b.querySelector('.bp-book');
  var T = 24, t = 0, last = 0, playing = false, raf, cur = 5, touched = false, auto = 0, marked = {};
  function ease(x) { return x * x * (3 - 2 * x); }
  function draw() {
    var p = ease(Math.min(1, t / T)), sum = 0;
    ps.forEach(function (el) {
      var v = Math.round(+el.dataset.a + (+el.dataset.b - +el.dataset.a) * p); sum += v;
      el.querySelector('.bp-bar i').style.width = v + '%';
      el.querySelector('.bp-v').textContent = v;
      el.classList.toggle('low', v < 55);
    });
    total.textContent = Math.round(sum / ps.length);
    knob.style.left = (p * 100) + '%';
  }
  function show(i, user) {
    cur = i; var el = ps[i];
    ps.forEach(function (x, j) { x.classList.toggle('on', j === i); x.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    dk.textContent = user || touched ? 'Area ' + (i + 1) + ' of 8' : 'Tap any area';
    dn.textContent = el.querySelector('.bp-n').textContent;
    dprob.textContent = el.dataset.prob; dfix.textContent = el.dataset.fix;
    dsvc.textContent = el.dataset.svc + ' →'; dsvc.href = el.dataset.href;
    like.classList.toggle('on', !!marked[el.dataset.k]);
    like.textContent = marked[el.dataset.k] ? 'Marked as ours ✓' : 'This sounds like us';
  }
  function renderMine() {
    var ks = Object.keys(marked);
    chips.innerHTML = ks.map(function (k) { var el = b.querySelector('.bp-p[data-k="' + k + '"]'); return '<span>' + el.querySelector('.bp-n').textContent + '</span>'; }).join('');
    mine.classList.toggle('has', ks.length > 0);
    ps.forEach(function (el) { el.classList.toggle('mk', !!marked[el.dataset.k]); });
    var sm = window.innerWidth < 761;
    if (cta) cta.innerHTML = ks.length ? (sm ? 'Book your assessment' : 'Book your complimentary assessment') + ' &middot; ' + ks.length + ' marked &rarr;' : 'See where your venue stands &rarr;';
  }
  ps.forEach(function (el, i) { el.addEventListener('click', function () { touched = true; show(i, true); }); });
  like.addEventListener('click', function () {
    touched = true; var k = ps[cur].dataset.k;
    if (marked[k]) delete marked[k]; else marked[k] = 1;
    show(cur, true); renderMine();
  });
  function step(now) {
    if (!playing) return;
    var dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now;
    t += dt; if (t > T + 4) t = 0;
    if (!touched) { auto += dt; if (auto > 3.2) { auto = 0; show((cur + 1) % ps.length); } }
    draw(); raf = requestAnimationFrame(step);
  }
  show(cur); renderMine();
  if (reduce) { t = T; draw(); return; }
  draw();
  if ('IntersectionObserver' in window) new IntersectionObserver(function (es) {
    es.forEach(function (e) { playing = e.isIntersecting; last = 0; cancelAnimationFrame(raf); if (playing) raf = requestAnimationFrame(step); });
  }, { threshold: .25 }).observe(b);
})();
