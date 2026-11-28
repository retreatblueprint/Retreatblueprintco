/* Service-page demo boards: a sample venue's week (Concierge Ops) or half-year (Director) that plays on a loop.
   Numbers are illustrative and labelled as such on the board. Plays only while the board is on screen. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(r, s) { return r.querySelector(s); }
  function $$(r, s) { return [].slice.call(r.querySelectorAll(s)); }
  function fmt(n) { return n.toLocaleString('en-US'); }
  function onScreen(el, cb) {
    if (!('IntersectionObserver' in window)) { cb(true); return; }
    new IntersectionObserver(function (es) { es.forEach(function (e) { cb(e.isIntersecting); }); }, { threshold: .25 }).observe(el);
  }
  function logLine(list, html, max) {
    var li = document.createElement('li'); li.innerHTML = html; li.className = 'dm-new';
    list.insertBefore(li, list.firstChild);
    requestAnimationFrame(function () { requestAnimationFrame(function () { li.className = ''; }); });
    while (list.children.length > max) list.removeChild(list.lastChild);
  }

  /* ---------- Concierge Ops: one week of the inbox ---------- */
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var CEV = [ // [hour of week, source, lang, role, text, flagged]
    [1.2, 0, 'EN', 0, 'Inquiry for a 5-night yoga retreat · replied in your voice', 0],
    [3.5, 1, 'ES', 1, 'Guest asks about airport pickup · answered, details sent', 0],
    [6.0, 2, 'EN', 0, 'Booking.com request · calendar updated, confirmation sent', 0],
    [9.4, 0, 'EN', 0, 'Group of 14 asks for a custom rate · sent for owner approval', 1],
    [13.1, 3, 'ES', 2, 'Retreat leader sends rooming changes · list updated', 0],
    [17.8, 0, 'EN', 0, 'Interested guest went quiet · day-2 follow-up sent', 0],
    [22.0, 1, 'FR', 1, 'Pre-arrival form and dietary intake sent, in French for this group', 0],
    [27.5, 0, 'EN', 3, 'Deposit received · invoice marked paid', 0],
    [31.0, 0, 'ES', 0, 'Inquiry for a couples retreat · replied in Spanish', 0],
    [36.2, 1, 'EN', 1, 'Reminders sent for Friday arrivals', 0],
    [41.5, 2, 'DE', 0, 'Airbnb message about late check-in · answered in German', 0],
    [45.0, 0, 'EN', 0, 'Request for a private chef night · sent for owner approval', 1],
    [50.3, 3, 'EN', 2, 'Schedule and meal plan ready for next week&rsquo;s group', 0],
    [55.8, 1, 'EN', 1, 'Review requests sent after Sunday checkout', 0],
    [60.4, 0, 'EN', 3, 'Month-end summary drafted: what came in, what&rsquo;s owed', 0]
  ];
  function concierge(b) {
    var T = 64, t = 0, i = 0, last = 0, playing = false, raf;
    var clock = $(b, '.dm-clock'), knob = $(b, '.dm-knob'), list = $(b, '.dm-log ul');
    var k = $$(b, '.dm-kpi b'), src = $$(b, '.dm-src'), roles = $$(b, '.dm-role'), q = $(b, '.dm-q');
    var rc = [0, 0, 0, 0], flagged = 0;
    function reset() { t = 0; i = 0; rc = [0, 0, 0, 0]; flagged = 0; list.innerHTML = ''; q.innerHTML = '';
      roles.forEach(function (r) { $(r, 'i').textContent = '0'; }); }
    function draw() {
      var p = t / T, hw = p * 168, d = Math.min(6, Math.floor(hw / 24)), hh = Math.floor(hw % 24), mm = Math.floor((hw * 60) % 60);
      clock.textContent = DAYS[d] + ' ' + (hh < 10 ? '0' : '') + hh + ':' + (mm < 10 ? '0' : '') + mm;
      knob.style.left = (p * 100) + '%';
      k[0].textContent = fmt(Math.round(214 * p));
      k[1].textContent = (34 + Math.round(10 * Math.abs(Math.sin(t / 5)))) + ' min';
      k[2].textContent = flagged;
      k[3].textContent = Math.round(19 * p) + ' h';
    }
    function fire(e) {
      var s = src[e[1]], r = roles[e[3]];
      s.classList.add('on'); r.classList.add('on');
      setTimeout(function () { s.classList.remove('on'); r.classList.remove('on'); }, 900);
      rc[e[3]]++; $(r, 'i').textContent = rc[e[3]];
      if (e[5]) { flagged++; var c = document.createElement('span'); c.textContent = ['Pricing', 'Special request'][flagged % 2 ? 0 : 1]; q.appendChild(c); }
      var hw = e[0] / 64 * 168, d = Math.floor(hw / 24), hh = Math.floor(hw % 24);
      logLine(list, '<time>' + DAYS[d] + ' ' + (hh < 10 ? '0' : '') + hh + ':00</time><em class="dm-lang">' + e[2] + '</em>' + e[4] + '', 4);
    }
    function step(now) {
      if (!playing) return;
      var dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; t += dt;
      while (i < CEV.length && CEV[i][0] <= t) fire(CEV[i++]);
      if (t >= T) { reset(); }
      draw(); raf = requestAnimationFrame(step);
    }
    if (reduce) { t = T * .97; CEV.forEach(fire); draw(); return; }
    draw();
    onScreen(b, function (vis) { playing = vis; last = 0; cancelAnimationFrame(raf); if (vis) raf = requestAnimationFrame(step); });
  }

  /* ---------- Director: six months of numbers ---------- */
  var M = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
  var D = { occ: [48, 50, 54, 57, 60, 63], be: [52, 52, 50, 49, 48, 48], adr: [138, 138, 142, 146, 149, 152], cpor: [71, 72, 69, 65, 64, 63], cash: [-4.2, -2.6, -0.4, 1.8, 3.1, 4.6] };
  var DEV = [ // [month position 0..6, text]
    [0.15, 'Monthly owner report set up from your booking and payment records'],
    [0.7, 'Break-even occupancy calculated for the first time'],
    [1.3, 'Booking-mix review: midweek retreats priced below cost'],
    [2.1, 'Midweek package repriced against cost per occupied room'],
    [2.8, 'Linen and laundry re-quoted with two vendors'],
    [3.5, 'Budget versus actuals reviewed with the owner'],
    [4.3, 'Shoulder-season cash plan agreed'],
    [5.1, 'High-season forecast: staffing set to confirmed bookings']
  ];
  function lerp(a, p) { var x = Math.min(a.length - 1, p), i0 = Math.floor(x), i1 = Math.min(a.length - 1, i0 + 1), f = x - i0; return a[i0] + (a[i1] - a[i0]) * f; }
  function director(b) {
    var T = 42, t = 0, i = 0, last = 0, playing = false, raf;
    var clock = $(b, '.dm-clock'), knob = $(b, '.dm-knob'), list = $(b, '.dm-log ul'), k = $$(b, '.dm-kpi b');
    var occ = $(b, '.dm-occ'), be = $(b, '.dm-be'), dot = $(b, '.dm-dot');
    var W = 600, H = 200, x = function (m) { return 20 + m * (W - 40) / 5; }, y = function (v) { return H - 20 - (v - 40) * (H - 40) / 30; };
    function path(a, p) { var s = ''; for (var m = 0; m <= Math.min(5, p); m += .05) s += (s ? 'L' : 'M') + x(m).toFixed(1) + ' ' + y(lerp(a, m)).toFixed(1); return s; }
    function draw() {
      var p = Math.min(5, t / T * 6);
      clock.textContent = M[Math.min(5, Math.floor(t / T * 6))] + ' report';
      knob.style.left = (p / 5 * 100) + '%';
      var o = lerp(D.occ, p), adr = lerp(D.adr, p), c = lerp(D.cash, p);
      k[0].textContent = Math.round(o) + '%';
      k[1].textContent = '$' + Math.round(adr);
      k[2].textContent = '$' + Math.round(adr * o / 100);
      k[3].textContent = '$' + Math.round(lerp(D.cpor, p));
      k[4].textContent = Math.round(lerp(D.be, p)) + '%';
      k[5].textContent = (c < 0 ? '−$' : '+$') + Math.abs(c).toFixed(1) + 'k';
      k[5].parentNode.classList.toggle('neg', c < 0);
      occ.setAttribute('d', path(D.occ, p)); be.setAttribute('d', path(D.be, 5));
      dot.setAttribute('cx', x(p)); dot.setAttribute('cy', y(o));
    }
    function step(now) {
      if (!playing) return;
      var dt = last ? Math.min(.1, (now - last) / 1000) : 0; last = now; t += dt;
      var p = t / T * 6;
      while (i < DEV.length && DEV[i][0] <= p) { logLine(list, '<time>' + M[Math.min(5, Math.floor(DEV[i][0]))] + '</time>' + DEV[i][1], 4); i++; }
      if (t >= T + 3) { t = 0; i = 0; list.innerHTML = ''; }
      draw(); raf = requestAnimationFrame(step);
    }
    if (reduce) { t = T; DEV.slice(-4).forEach(function (e) { logLine(list, '<time>' + M[Math.floor(e[0])] + '</time>' + e[1], 4); }); draw(); return; }
    draw();
    onScreen(b, function (vis) { playing = vis; last = 0; cancelAnimationFrame(raf); if (vis) raf = requestAnimationFrame(step); });
  }


  /* ---------- Foundation Sprint: six scattered tools become one connected flow ---------- */
  function foundation(b) {
    var ns = $$(b, '.fx-n'), tabs = $$(b, '.fx-tab'), svg = $(b, '.fx-lines'), field = $(b, '.fx-field');
    var view = 0, cur = 0, touched = false;
    var ST = [[6, 9, 14], [1, 2, 5]];
    var BEFORE = [[6, 10], [58, 4], [30, 40], [70, 46], [8, 70], [48, 76]];
    var AFTER = [[4, 14], [36, 14], [68, 14], [68, 64], [36, 64], [4, 64]];
    function place() {
      var P = view ? AFTER : BEFORE;
      ns.forEach(function (n, i) { n.style.left = P[i][0] + '%'; n.style.top = P[i][1] + '%'; });
      setTimeout(lines, 620); lines();
    }
    function centers() {
      var r = field.getBoundingClientRect();
      return ns.map(function (n) { var q = n.getBoundingClientRect(); return [q.left - r.left + q.width / 2, q.top - r.top + q.height / 2]; });
    }
    function lines() {
      var r = field.getBoundingClientRect(), c = centers(), d = '';
      svg.setAttribute('viewBox', '0 0 ' + Math.round(r.width) + ' ' + Math.round(r.height));
      if (view) { d = c.map(function (p, i) { return (i ? 'L' : 'M') + p[0].toFixed(0) + ' ' + p[1].toFixed(0); }).join(''); svg.innerHTML = '<path class="fx-flow" d="' + d + '"/>'; }
      else {
        var pairs = [[0, 3], [1, 4], [2, 5], [0, 4], [3, 5], [1, 2]];
        svg.innerHTML = pairs.map(function (pq) { var a = c[pq[0]], z = c[pq[1]], mx = (a[0] + z[0]) / 2 + (pq[0] % 2 ? 40 : -40), my = (a[1] + z[1]) / 2 + (pq[1] % 2 ? -30 : 30);
          return '<path class="fx-mess" d="M' + a[0].toFixed(0) + ' ' + a[1].toFixed(0) + ' Q' + mx.toFixed(0) + ' ' + my.toFixed(0) + ' ' + z[0].toFixed(0) + ' ' + z[1].toFixed(0) + '"/>'; }).join('');
      }
    }
    function stats() {
      var e = $$(b, '.fx-stat b'); e.forEach(function (x, i) { x.textContent = ST[view][i]; });
    }
    function select(i) {
      cur = i; var n = ns[i];
      ns.forEach(function (x, j) { x.classList.toggle('on', j === i); });
      $(b, '.fx-pk').textContent = view ? 'After the Sprint' : 'Before';
      $(b, '.fx-pn').textContent = view ? n.dataset.al : n.dataset.bl;
      $(b, '.fx-pt').textContent = view ? n.dataset.at : n.dataset.bpr;
      $(b, '.fx-pb b').textContent = n.dataset.pn; $(b, '.fx-pb span').textContent = n.dataset.pr.charAt(0).toUpperCase() + n.dataset.pr.slice(1);
      $(b, '.fx-pb').style.visibility = view ? 'visible' : 'hidden';
      var add = $(b, '.fx-add'), box = document.getElementById('qbc_' + n.dataset.q);
      var inq = view && box && box.checked;
      add.textContent = !view ? 'See the fix \u2192' : inq ? 'In your quote \u2713' : 'Add to my quote';
      add.classList.toggle('in', !!inq);
    }
    function setView(v) {
      view = v; b.classList.toggle('after', !!v);
      tabs.forEach(function (t, j) { t.classList.toggle('on', j === v); t.setAttribute('aria-selected', j === v); });
      place(); stats(); select(cur);
    }
    tabs.forEach(function (t, j) { t.addEventListener('click', function () { setView(j); }); });
    ns.forEach(function (n, i) {
      n.addEventListener('click', function () { touched = true; select(i); });
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) n.addEventListener('mouseenter', function () { touched = true; select(i); });
    });
    $(b, '.fx-next').addEventListener('click', function () { select((cur + 1) % ns.length); });
    $(b, '.fx-add').addEventListener('click', function (e) {
      if (!view) { e.preventDefault(); setView(1); return; }
      var box = document.getElementById('qbc_' + ns[cur].dataset.q);
      if (box && !box.checked) box.click();
      select(cur);
    });
    window.addEventListener('resize', lines);
    setView(0); select(0);
    onScreen(b, function (vis) { if (vis) setTimeout(lines, 50); });
  }


  /* ---------- Growth Marketing: guest journey funnel, click months, hover stages ---------- */
  function growth(b) {
    var ss = $$(b, '.gx-s'), tabs = $$(b, '.fx-tab'), m = 0, cur = 0;
    var V = [[1200, 18, 4, 0], [4800, 46, 14, 2], [9600, 82, 27, 6]];
    var CAP = ['Before: a beautiful property few people find, and inquiries that go quiet.',
               'Positioning and content are live, outreach has started, and every inquiry gets a follow-up.',
               'More of the right people find Wairua, a third of inquiries book, and past guests come back.'];
    function fmtn(n) { return Math.round(n).toLocaleString('en-US'); }
    function paint() {
      var v = V[m];
      ss.forEach(function (el, i) {
        var w = i === 0 ? 100 : Math.max(6, Math.log10(v[i] + 1) / Math.log10(10000) * 100);
        el.querySelector('.gx-bar i').style.width = w + '%';
        el.querySelector('.gx-v').textContent = fmtn(v[i]);
      });
      $(b, '.gx-k1').textContent = Math.round(v[2] / v[1] * 100) + '%';
      $(b, '.gx-k2').textContent = v[2]; $(b, '.gx-k3').textContent = v[3];
      $(b, '.gx-cap').textContent = CAP[m];
      tabs.forEach(function (t, j) { t.classList.toggle('on', j === m); t.setAttribute('aria-selected', j === m); });
      b.dataset.m = m; select(cur);
    }
    function select(i) {
      cur = i; var el = ss[i], v = V[m][i], v0 = V[0][i];
      ss.forEach(function (x, j) { x.classList.toggle('on', j === i); });
      $(b, '.fx-pk').textContent = 'Stage ' + (i + 1) + ' of 4';
      $(b, '.fx-pn').textContent = el.querySelector('.gx-sn').textContent;
      $(b, '.gx-pv').textContent = fmtn(v);
      $(b, '.gx-pchg').textContent = m === 0 ? el.querySelector('.gx-sub').textContent + ', month 1' : (v0 ? '↑ ' + Math.round((v - v0) / v0 * 100) + '% since month 1' : '↑ from none in month 1');
      $(b, '.fx-pt').textContent = el.dataset.w;
    }
    tabs.forEach(function (t, j) { t.addEventListener('click', function () { m = j; paint(); }); });
    ss.forEach(function (el, i) {
      el.addEventListener('click', function () { select(i); });
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) el.addEventListener('mouseenter', function () { select(i); });
    });
    $(b, '.fx-next').addEventListener('click', function () { select((cur + 1) % ss.length); });
    paint();
  }


  /* ---------- Fractional Director: Wairua operations dashboard (click a week; short guided tour on first view) ---------- */
  function ops(b) {
    var wks = $$(b, '.ox-wk'), cells = $$(b, '.ox-c'), sel = -1, fixed = false, touched = false, tm = [];
    var NAMES = ['14 Apr', '21 Apr', '28 Apr', '5 May', '12 May', '19 May', '26 May', '2 Jun', '9 Jun', '16 Jun', '23 Jun', '30 Jun'];
    var EASTER = { rev: 21900, rows: [['Food', 6800], ['Staff', 7200, 6400], ['Midweek package extras', 4460, 1200, 1], ['Booking fees', 2140], ['Laundry and housekeeping', 1350], ['Utilities', 700]] };
    var SH = [['Food', .27], ['Staff', .27], ['Package extras', .05], ['Booking fees', .09], ['Laundry and housekeeping', .06], ['Utilities', .04]];
    function booked(w) { return cells.filter(function (c) { return +c.dataset.w === w && (c.classList.contains('g') || c.classList.contains('b')); }).length; }
    function money(n) { return (n < 0 ? '−$' : '$') + Math.abs(Math.round(n)).toLocaleString('en-US'); }
    function cap(t) { $(b, '.ox-cap').textContent = t; }
    function show(w) {
      sel = w; b.classList.add('open');
      wks.forEach(function (x, i) { x.classList.toggle('on', i === w); });
      cells.forEach(function (c) { c.classList.toggle('sel', +c.dataset.w === w); });
      var n = booked(w), occ = Math.round(n / 8 * 100), rows, rev, tot = 0, html = '';
      if (w === 2) {
        rev = EASTER.rev;
        rows = EASTER.rows.map(function (r) { return [r[0], fixed && r[2] !== undefined ? r[2] : r[1], r[3] && !fixed]; });
        $(b, '.ox-n').textContent = 'Easter week';
        $(b, '.ox-sub').textContent = 'Two group retreats, midweek package, full house';
      } else {
        rev = n * 2350;
        rows = SH.map(function (r) { return [r[0], rev * r[1]]; });
        $(b, '.ox-n').textContent = 'Week of ' + NAMES[w];
        $(b, '.ox-sub').textContent = n ? n + ' of 8 spaces booked' : 'Open week';
      }
      $(b, '.ox-k').textContent = 'Week of ' + NAMES[w] + ' · ' + occ + '% booked';
      html += '<div class="ox-r"><span>Room and package revenue</span><i><em style="width:100%"></em></i><b>' + money(rev) + '</b></div>';
      rows.forEach(function (r) { tot += r[1]; html += '<div class="ox-r' + (r[2] ? ' bad' : '') + '"><span>' + r[0] + '</span><i><em style="width:' + (rev ? Math.round(r[1] / rev * 100) : 0) + '%"></em></i><b>−' + money(r[1]).replace('−', '') + '</b></div>'; });
      $(b, '.ox-rows').innerHTML = html;
      var kept = rev - tot, k = $(b, '.ox-kept');
      k.textContent = (kept > 0 ? '+' : '') + money(kept); k.className = 'ox-kept ' + (kept < 0 ? 'neg' : 'pos');
      b.classList.toggle('easter', w === 2);
      b.classList.toggle('loss', kept < 0);
    }
    function reprice() {
      fixed = true; b.classList.add('fixed'); $(b, '.ox-fix').textContent = 'Repriced ✓';
      $(b, '.ox-mg').textContent = '15'; $(b, '.ox-a1').classList.add('done'); $(b, '.ox-a1').classList.remove('glow');
      show(2); cap('Repriced and staffed to bookings: the same week now keeps $3,310.');
    }
    function reset() {
      fixed = false; b.classList.remove('fixed'); $(b, '.ox-fix').textContent = 'Reprice the midweek package';
      $(b, '.ox-mg').textContent = '11'; $(b, '.ox-a1').classList.remove('done');
      show(2); cap('Easter week is fully booked. After food, staff and package extras, it loses $750.');
    }
    function stopTour() { tm.forEach(clearTimeout); tm = []; }
    wks.forEach(function (x, i) { x.addEventListener('click', function () { touched = true; stopTour(); show(i); cap(i === 2 ? (fixed ? 'Repriced: the same week now keeps $3,310.' : 'Easter week is fully booked. After food, staff and package extras, it loses $750.') : 'A regular week: costs covered, margin kept.'); }); });
    cells.forEach(function (c) { c.addEventListener('click', function () { wks[+c.dataset.w].click(); }); });
    $(b, '.ox-fix').addEventListener('click', function () { touched = true; stopTour(); if (sel !== 2) show(2); reprice(); });
    $(b, '.ox-reset').addEventListener('click', function () { touched = true; stopTour(); reset(); });
    // runway bars
    var M = ['A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D', 'J', 'F', 'M'], V = [4.2, 4.6, 4.4, 3.6, 2.6, 1.8, 2.0, 2.9, 3.8, 4.5, 4.8, 4.9];
    $(b, '.ox-rw').innerHTML = V.map(function (v, i) { return '<span class="' + (v < 2.1 ? 'lo' : '') + '"><i style="height:' + (v / 5 * 100) + '%"></i><em>' + M[i] + '</em></span>'; }).join('');
    cap('Wairua Retreat is fully booked for Easter. Click the week to see what it really earns.');
    show(2); b.classList.remove('open');
    var played = false;
    function tour() {
      if (played || touched || reduce) return; played = true;
      tm.push(setTimeout(function () { show(2); cap('Easter week is fully booked. After food, staff and package extras, it loses $750.'); }, 900));
      tm.push(setTimeout(function () { $(b, '.ox-a1').classList.add('glow'); cap('The midweek package is priced below cost.'); }, 4200));
      tm.push(setTimeout(function () { reprice(); }, 7600));
    }
    onScreen(b, function (vis) { if (vis) tour(); });
  }

  $$(document, '.ox[data-demo="ops"]').forEach(ops);
  $$(document, '.gx[data-demo="growth"]').forEach(growth);
  $$(document, '.fx[data-demo="foundation"]').forEach(foundation);
  $$(document, '.dm[data-demo="concierge"]').forEach(concierge);
  $$(document, '.dm[data-demo="director"]').forEach(director);
})();
