/* Etno selo Boškova voda · ponašanje strane. Bez spoljnih biblioteka. */
(function () {
  'use strict';

  var WHATSAPP = '381695205777';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* Godina u futeru */
  $$('[data-year]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* Header: providan na vrhu, pun pri skrolu, sakriva se pri skrolu nadole */
  var hdr = $('[data-hdr]');
  var dock = $('[data-dock]');
  var lastY = window.scrollY;
  var ticking = false;
  function onScroll() {
    var y = window.scrollY;
    hdr.classList.toggle('is-solid', y > 40);
    hdr.classList.toggle('is-hidden', y > 600 && y > lastY + 2);
    if (y < lastY - 2) hdr.classList.remove('is-hidden');
    if (dock) dock.classList.toggle('is-on', y > window.innerHeight * 0.6);
    lastY = y;
    parallax();
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });

  /* Paralaks */
  var px = reduce ? [] : $$('[data-parallax]');
  function parallax() {
    var vh = window.innerHeight;
    px.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      if (r.bottom < -100 || r.top > vh + 100) return;
      var k = parseFloat(el.getAttribute('data-parallax')) || 0.2;
      var offset = (r.top + r.height / 2 - vh / 2) * -k;
      el.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
    });
  }
  onScroll();

  /* Naslovna: smena fotografija */
  var slides = $$('[data-slides] img');
  var dots = $$('[data-dots] i');
  var video = $('[data-hero-video]');
  var conn = navigator.connection || {};
  var useVideo = video && !reduce && !conn.saveData;
  var slideTimer = null;
  if (useVideo) {
    video.src = video.getAttribute(window.innerWidth / window.innerHeight < 0.9 ? 'data-src-sm' : 'data-src-lg');
    video.addEventListener('playing', function () {
      video.classList.add('is-playing');
      if (slideTimer) clearInterval(slideTimer);
      dots.forEach(function (d) { d.style.display = 'none'; });
    }, { once: true });
    var play = function () { var pr = video.play(); if (pr && pr.catch) pr.catch(function () {}); };
    if (document.readyState === 'complete') play(); else window.addEventListener('load', play);
  }
  if (slides.length > 1 && !reduce) {
    var si = 0;
    var next = function () {
      var prev = slides[si];
      si = (si + 1) % slides.length;
      var img = slides[si];
      img.loading = 'eager';
      slides.forEach(function (s) { s.classList.remove('was-on'); });
      prev.classList.add('was-on');
      prev.classList.remove('is-on');
      img.classList.remove('is-kb');
      void img.offsetWidth;
      img.classList.add('is-on', 'is-kb');
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === si); });
      setTimeout(function () { prev.classList.remove('was-on'); }, 2100);
    };
    window.addEventListener('load', function () {
      slides.slice(1).forEach(function (s) { s.loading = 'eager'; });
    });
    slideTimer = setInterval(function () { if (!document.hidden) next(); }, 7000);
  } else {
    dots.forEach(function (d) { d.style.display = 'none'; });
  }

  /* Traka sa enterijerima */
  var rail = $('[data-rail]');
  if (rail) {
    var rp = $('[data-rail-prev]'), rn = $('[data-rail-next]');
    var step = function (dir) {
      var li = rail.querySelector('li');
      rail.scrollBy({ left: dir * (li ? li.offsetWidth * 1.5 : 400), behavior: reduce ? 'auto' : 'smooth' });
    };
    var upd = function () {
      rp.disabled = rail.scrollLeft < 8;
      rn.disabled = rail.scrollLeft + rail.clientWidth > rail.scrollWidth - 8;
    };
    rp.addEventListener('click', function () { step(-1); });
    rn.addEventListener('click', function () { step(1); });
    rail.addEventListener('scroll', upd, { passive: true });
    window.addEventListener('resize', upd);
    upd();
  }

  /* Pojavljivanje pri skrolu */
  var revealEls = $$('[data-reveal], .masonry li');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var el = e.target;
        var sibs = el.parentElement ? $$(':scope > [data-reveal], :scope > li', el.parentElement) : [];
        var i = Math.max(0, sibs.indexOf(el));
        el.style.transitionDelay = Math.min(i * 90, 450) + 'ms';
        el.classList.add('is-in');
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Aktivna stavka u navigaciji */
  var navLinks = $$('.nav a');
  if ('IntersectionObserver' in window) {
    var secIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (a) { var s = $(a.getAttribute('href')); if (s) secIO.observe(s); });
  }

  /* Meni za telefon */
  var menu = $('[data-menu]');
  var openBtn = $('[data-menu-open]');
  if (menu && openBtn && menu.showModal) {
    openBtn.addEventListener('click', function () { menu.showModal(); openBtn.setAttribute('aria-expanded', 'true'); });
    $('[data-menu-close]').addEventListener('click', function () { menu.close(); });
    menu.addEventListener('close', function () { openBtn.setAttribute('aria-expanded', 'false'); });
    $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { menu.close(); }); });
  }

  /* Galerija i lightbox */
  var lb = $('[data-lightbox]');
  var items = [];
  var cur = 0;
  function show(i) {
    cur = (i + items.length) % items.length;
    var img = items[cur];
    var big = $('[data-lb-img]');
    big.src = img.getAttribute('data-full') || img.currentSrc || img.src;
    big.alt = img.alt;
    $('[data-lb-cap]').textContent = img.alt + '  ·  ' + (cur + 1) + ' / ' + items.length;
  }
  if (lb && lb.showModal) {
    $$('[data-gallery]').forEach(function (group) {
      var imgs = $$('img', group);
      imgs.forEach(function (img, i) {
        img.parentElement.setAttribute('aria-label', 'Otvorite fotografiju: ' + img.alt);
        img.parentElement.addEventListener('click', function () { items = imgs; show(i); lb.showModal(); });
      });
    });
    $('[data-lb-close]').addEventListener('click', function () { lb.close(); });
    $('[data-lb-prev]').addEventListener('click', function () { show(cur - 1); });
    $('[data-lb-next]').addEventListener('click', function () { show(cur + 1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) lb.close(); });
    lb.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') show(cur - 1);
      if (e.key === 'ArrowRight') show(cur + 1);
    });
    var sx = null;
    lb.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) {
      if (sx === null) return;
      var dx = e.changedTouches[0].clientX - sx;
      if (Math.abs(dx) > 50) show(cur + (dx < 0 ? 1 : -1));
      sx = null;
    });
  }

  /* Linkovi koji biraju temu upita */
  $$('[data-interest]').forEach(function (a) {
    a.addEventListener('click', function () {
      var r = $('.form input[value="' + a.getAttribute('data-interest') + '"]');
      if (r) r.checked = true;
    });
  });

  /* Forma: sastavlja poruku i otvara WhatsApp */
  var form = $('[data-form]');
  if (form) {
    var labels = { sto: 'želim da rezervišem sto', koliba: 'zanima me smeštaj u kolibi', proslava: 'zanima me organizacija proslave', vaucer: 'zanima me poklon vaučer' };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var err = $('[data-form-err]', form);
      var name = form.name.value.trim();
      var phone = form.phone.value.trim();
      $$('.field', form).forEach(function (f) { f.classList.remove('is-invalid'); });
      if (!name || phone.replace(/\D/g, '').length < 6) {
        if (!name) form.name.closest('.field').classList.add('is-invalid');
        if (phone.replace(/\D/g, '').length < 6) form.phone.closest('.field').classList.add('is-invalid');
        err.textContent = 'Upišite ime i broj telefona, da bismo mogli da vam odgovorimo.';
        (name ? form.phone : form.name).focus();
        return;
      }
      err.textContent = '';
      var interest = (form.querySelector('input[name="interest"]:checked') || {}).value || 'sto';
      var lines = ['Dobar dan, ' + labels[interest] + '.', '', 'Ime: ' + name, 'Telefon: ' + phone];
      if (form.date.value) {
        var d = form.date.value.split('-');
        lines.push('Datum: ' + d[2] + '.' + d[1] + '.' + d[0] + '.');
      }
      if (form.guests.value) lines.push('Broj osoba: ' + form.guests.value);
      if (form.msg.value.trim()) lines.push('', form.msg.value.trim());
      window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    });
  }
})();
