// Guided tour: tabs move the sample system between views; the button opens it full size to click through.
(function () {
  var t = document.querySelector('.tr'), view = t.querySelector('.tr-view'), f = view.querySelector('iframe'), cap = t.querySelector('.tr-cap'), tabs = [].slice.call(t.querySelectorAll('.tr-t')), cur = tabs[0].dataset.v, DEMO = f.getAttribute('src').split('#')[0];
  function fit() {
    var w = view.clientWidth, small = innerWidth <= 760, nat = small ? 400 : 1280, s = w / nat;
    var h = Math.max(260, small ? innerHeight - 330 : Math.min(w * .52, innerHeight - 330));
    view.style.height = h + 'px'; f.style.width = nat + 'px'; var skip = small ? (cur === 'inbox' ? 560 : 150) : 0; f.style.height = Math.ceil(h / s) + skip + 'px'; f.style.top = -skip * s + 'px'; f.style.transform = 'scale(' + s + ')';
  }
  fit(); addEventListener('resize', fit);
  tabs.forEach(function (b) { b.addEventListener('click', function () {
    cur = b.dataset.v; f.src = DEMO + '#' + cur; fit(); cap.innerHTML = b.dataset.c;
    tabs.forEach(function (x) { var on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on); });
    if (t.querySelector('.tr-tabs').scrollWidth > innerWidth) t.querySelector('.tr-tabs').scrollTo({ left: b.offsetLeft - 40, behavior: 'smooth' });
  }); });
  var d = document.querySelector('.tr-dlg'), slot = d.querySelector('.tr-slot');
  function shut() { d.close(); }
  [].slice.call(document.querySelectorAll('[data-demo]')).forEach(function (b) { b.addEventListener('click', function () { slot.innerHTML = '<iframe title="Sample operating system" src="' + DEMO + '#' + cur + '"></iframe>'; d.showModal(); }); });
  d.querySelector('.tr-x').addEventListener('click', shut); d.addEventListener('click', function (e) { if (e.target === d) shut(); });
  d.addEventListener('close', function () { slot.innerHTML = ''; });
  // stories and testimonials (the homepage's zoom.js already opens these)
  if (!document.querySelector('.zworld:not(.svworld)')) {
  function dialog(btn, el) { if (!btn || !el) return; btn.addEventListener('click', function () { el.showModal(); }); el.querySelector('.aclose').addEventListener('click', function () { el.close(); }); el.addEventListener('click', function (e) { if (e.target === el) el.close(); }); }
  [].slice.call(document.querySelectorAll('.tread')).forEach(function (b) { dialog(b, document.getElementById(b.dataset.open)); });
  dialog(document.querySelector('.aread'), document.querySelector('dialog.astory:not(.tdlg)'));
  }
  var toast = document.querySelector('.os-toast'), tm;
  if (toast) document.addEventListener('click', function (e) { if (!e.target.closest('[data-buy]')) return; toast.textContent = 'Preview only. On the live page this opens the $97 payment, then the questionnaire.'; toast.classList.add('on'); clearTimeout(tm); tm = setTimeout(function () { toast.classList.remove('on'); }, 4500); });
})();
