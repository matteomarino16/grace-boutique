/* =========================================================
   GRACE BOUTIQUE — script.js
   ---------------------------------------------------------
    1. Utility                7. Contatori
    2. Preloader              8. Parallasse
    3. Header + menu          9. Anteprima collezioni
    4. Scroll (spy/progress) 10. Lightbox vetrina
    5. Split del testo       11. Slider recensioni
    6. Reveal on scroll      12. Form -> WhatsApp
                             13. Stato negozio + cursore
   ========================================================= */
(function () {
  'use strict';

  /* ---------------------------------------------------------
     1. UTILITY
     --------------------------------------------------------- */
  var WHATSAPP = '393892596665';

  var $  = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  var reduce   = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------------------------------------------------------
     2. PRELOADER
     --------------------------------------------------------- */
  var loader    = $('#loader');
  var loaderNum = $('#loaderNum');
  var loaderBar = $('.loader__rule i');
  var pct = 0, loaderTimer = null, finished = false;

  function paintLoader() {
    if (loaderNum) loaderNum.textContent = Math.round(pct);
    if (loaderBar) loaderBar.style.width = pct + '%';
  }

  if (loader && !reduce) {
    loaderTimer = setInterval(function () {
      pct = Math.min(pct + Math.random() * 9 + 3, 92);
      paintLoader();
    }, 90);
  }

  function finish() {
    if (finished) return;
    finished = true;
    clearInterval(loaderTimer);
    pct = 100; paintLoader();

    setTimeout(function () {
      if (loader) {
        loader.classList.add('done');
        setTimeout(function () { loader.remove(); }, 800);
      }
      document.body.classList.add('ready');   // avvia l'animazione dell'hero
      onScroll();
    }, reduce ? 0 : 320);
  }

  window.addEventListener('load', function () { setTimeout(finish, reduce ? 0 : 420); });
  setTimeout(finish, 3600);                    // rete lenta: non bloccare mai la pagina

  /* ritardi progressivi sulle righe dell'hero */
  $$('.hero .ln > i').forEach(function (el, i) {
    el.style.setProperty('--d', (0.12 + i * 0.11) + 's');
  });

  /* ---------------------------------------------------------
     3. HEADER + MENU MOBILE
     --------------------------------------------------------- */
  var header = $('#header');
  var burger = $('#burger');
  var nav    = $('#nav');
  var lastY  = window.pageYOffset;

  function toggleMenu(force) {
    var open = typeof force === 'boolean' ? force : !nav.classList.contains('open');
    nav.classList.toggle('open', open);
    burger.classList.toggle('open', open);
    header.classList.toggle('menu-open', open);
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    document.body.classList.toggle('is-locked', open);
    if (open) header.classList.remove('hide');
  }

  burger.addEventListener('click', function () { toggleMenu(); });
  $$('.nav__link, .nav__social a').forEach(function (a) {
    a.addEventListener('click', function () { toggleMenu(false); });
  });
  window.addEventListener('resize', function () {
    if (window.innerWidth > 900 && nav.classList.contains('open')) toggleMenu(false);
  });

  /* ---------------------------------------------------------
     4. SCROLL: header, scrollspy, barra di avanzamento
     --------------------------------------------------------- */
  var progressBar = $('#progressBar');
  var toTop       = $('#toTop');
  var links       = $$('.nav__link');
  var sections    = links.map(function (l) { return $(l.getAttribute('href')); }).filter(Boolean);

  function onScroll() {
    var y   = window.pageYOffset;
    var max = document.documentElement.scrollHeight - window.innerHeight;

    header.classList.toggle('solid', y > 40);
    if (!nav.classList.contains('open')) {
      header.classList.toggle('hide', y > 460 && y > lastY);
    }
    lastY = y;

    toTop.classList.toggle('show', y > 720);
    if (progressBar) progressBar.style.width = (max > 0 ? clamp(y / max, 0, 1) * 100 : 0) + '%';

    /* scrollspy */
    var pos = y + window.innerHeight * 0.32, current = null;
    sections.forEach(function (s) { if (s.offsetTop <= pos) current = s.id; });
    links.forEach(function (l) {
      l.classList.toggle('active', l.getAttribute('href') === '#' + current);
    });

    onParallax();
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { onScroll(); ticking = false; });
  }, { passive: true });

  /* ---------------------------------------------------------
     5. SPLIT DEL TESTO — ogni parola in una maschera
     --------------------------------------------------------- */
  function splitWords(el) {
    var idx = 0;

    (function walk(node) {
      Array.prototype.slice.call(node.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          if (!n.textContent.trim()) return;
          var frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(function (tok) {
            if (!tok) return;
            if (!tok.trim()) { frag.appendChild(document.createTextNode(' ')); return; }
            var w = document.createElement('span');
            var i = document.createElement('i');
            w.className = 'w';
            i.textContent = tok;
            i.style.setProperty('--d', (idx++ * 0.042) + 's');
            w.appendChild(i);
            frag.appendChild(w);
          });
          n.parentNode.replaceChild(frag, n);
        } else if (n.nodeType === 1) {
          walk(n);
        }
      });
    })(el);
  }

  if (!reduce) $$('[data-split]').forEach(splitWords);

  /* ---------------------------------------------------------
     6. REVEAL ON SCROLL
     --------------------------------------------------------- */
  var revealables = $$('[data-reveal]');

  if (reduce || !('IntersectionObserver' in window)) {
    revealables.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var d  = parseInt(el.getAttribute('data-delay') || '0', 10);
        setTimeout(function () { el.classList.add('in'); }, d);
        io.unobserve(el);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });

    revealables.forEach(function (el) { io.observe(el); });
  }

  /* ---------------------------------------------------------
     7. CONTATORI
     --------------------------------------------------------- */
  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    var suffix = el.getAttribute('data-suffix') || '';

    if (reduce) { el.textContent = target.toLocaleString('it-IT') + suffix; return; }

    var dur = 1700, t0 = null;
    (function step(ts) {
      if (t0 === null) t0 = ts;
      var p = Math.min((ts - t0) / dur, 1);
      var e = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * e).toLocaleString('it-IT') + suffix;
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }

  var counters = $$('[data-count]');
  if ('IntersectionObserver' in window) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { runCounter(e.target); cio.unobserve(e.target); }
      });
    }, { threshold: 0.45 });
    counters.forEach(function (el) { cio.observe(el); });
  } else {
    counters.forEach(runCounter);
  }

  /* ---------------------------------------------------------
     8. PARALLASSE
     --------------------------------------------------------- */
  var parallaxEls = $$('[data-parallax]');

  function onParallax() {
    if (reduce || window.innerWidth < 900) return;
    parallaxEls.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > window.innerHeight + 200) return;
      var speed  = parseFloat(el.getAttribute('data-parallax')) || 0.1;
      var offset = (r.top + r.height / 2 - window.innerHeight / 2) * speed;
      el.style.transform = 'translate3d(0,' + offset.toFixed(1) + 'px,0)';
    });
  }

  /* ---------------------------------------------------------
     9. ANTEPRIMA COLLEZIONI (segue il cursore)
     --------------------------------------------------------- */
  var list    = $('#collectionList');
  var preview = $('#crowPreview');

  if (list && preview && canHover) {
    var thumbs = $$('.crow-preview__img', preview);
    var px = 0, py = 0, cx = 0, cy = 0, raf = null;

    /* la larghezza si controlla a ogni evento: così l'effetto resta
       coerente anche se la finestra viene ridimensionata */
    var wide = function () { return window.innerWidth > 900; };

    function loop() {
      cx += (px - cx) * 0.12;
      cy += (py - cy) * 0.12;
      preview.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)';
      raf = requestAnimationFrame(loop);
    }

    function stop() {
      preview.classList.remove('on');
      if (raf) { cancelAnimationFrame(raf); raf = null; }
    }

    list.addEventListener('mousemove', function (e) {
      if (!wide()) return;
      var box = list.getBoundingClientRect();
      px = e.clientX - box.left - preview.offsetWidth / 2;
      py = e.clientY - box.top  - preview.offsetHeight / 2;
      if (!raf) { cx = px; cy = py; loop(); }
    });

    $$('.crow', list).forEach(function (row) {
      row.addEventListener('mouseenter', function () {
        if (!wide()) return;
        var key = row.getAttribute('data-img');
        preview.classList.add('on');
        thumbs.forEach(function (t) { t.classList.toggle('on', t.getAttribute('data-key') === key); });
      });
    });

    list.addEventListener('mouseleave', stop);
    window.addEventListener('resize', function () { if (!wide()) stop(); });
  }

  /* ---------------------------------------------------------
     10. LIGHTBOX VETRINA
     --------------------------------------------------------- */
  var shots   = $$('.shot');
  var lb      = $('#lightbox');
  var lbImg   = $('#lbImg');
  var lbCap   = $('#lbCap');
  var lbCount = $('#lbCount');
  var lbIndex = 0;
  var lastFocus = null;

  function paintLightbox() {
    var shot = shots[lbIndex];
    lbImg.style.backgroundImage = getComputedStyle($('.shot__img', shot)).backgroundImage;
    var cap = $('figcaption', shot);
    lbCap.textContent   = cap ? cap.lastChild.textContent.trim() : '';
    lbCount.textContent = (lbIndex + 1) + ' / ' + shots.length;
  }

  function openLightbox(i) {
    lastFocus = document.activeElement;
    lbIndex = i;
    paintLightbox();
    lb.hidden = false;
    document.body.classList.add('is-locked');
    requestAnimationFrame(function () { lb.classList.add('on'); });
    $('#lbClose').focus();
  }

  function closeLightbox() {
    lb.classList.remove('on');
    document.body.classList.remove('is-locked');
    setTimeout(function () { lb.hidden = true; }, 380);
    if (lastFocus) lastFocus.focus();
  }

  function moveLightbox(step) {
    lbIndex = (lbIndex + step + shots.length) % shots.length;
    paintLightbox();
  }

  shots.forEach(function (shot, i) {
    shot.setAttribute('tabindex', '0');
    shot.setAttribute('role', 'button');
    var capEl = shot.querySelector('figcaption');
    shot.setAttribute('aria-label', 'Ingrandisci: ' + (capEl ? capEl.lastChild.textContent.trim() : 'foto ' + (i + 1)));
    shot.addEventListener('click', function () { openLightbox(i); });
    shot.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(i); }
    });
  });

  $('#lbClose').addEventListener('click', closeLightbox);
  $('#lbPrev').addEventListener('click', function () { moveLightbox(-1); });
  $('#lbNext').addEventListener('click', function () { moveLightbox(1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });

  var tx = 0;
  lb.addEventListener('touchstart', function (e) { tx = e.changedTouches[0].clientX; }, { passive: true });
  lb.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - tx;
    if (Math.abs(dx) > 50) moveLightbox(dx > 0 ? -1 : 1);
  }, { passive: true });

  /* Escape: chiude prima la lightbox, poi il menu */
  document.addEventListener('keydown', function (e) {
    if (!lb.hidden) {
      if (e.key === 'Escape')     closeLightbox();
      if (e.key === 'ArrowLeft')  moveLightbox(-1);
      if (e.key === 'ArrowRight') moveLightbox(1);
      return;
    }
    if (e.key === 'Escape' && nav.classList.contains('open')) toggleMenu(false);
  });

  /* ---------------------------------------------------------
     11. SLIDER RECENSIONI
     --------------------------------------------------------- */
  var stage = $('#quotesStage');
  var dots  = $('#quotesDots');

  if (stage && dots) {
    var quotes = $$('.q', stage);
    var qi = 0, qTimer = null;

    quotes.forEach(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', 'Recensione ' + (i + 1));
      b.setAttribute('aria-selected', String(i === 0));
      b.addEventListener('click', function () { showQuote(i); restart(); });
      dots.appendChild(b);
    });

    var dotEls = $$('button', dots);

    function showQuote(i) {
      qi = (i + quotes.length) % quotes.length;
      quotes.forEach(function (q, k) { q.classList.toggle('is-on', k === qi); });
      dotEls.forEach(function (d, k) { d.setAttribute('aria-selected', String(k === qi)); });
    }
    function restart() {
      clearInterval(qTimer);
      if (!reduce) qTimer = setInterval(function () { showQuote(qi + 1); }, 6500);
    }
    restart();

    stage.addEventListener('mouseenter', function () { clearInterval(qTimer); });
    stage.addEventListener('mouseleave', restart);

    var qx = 0;
    stage.addEventListener('touchstart', function (e) { qx = e.changedTouches[0].clientX; }, { passive: true });
    stage.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - qx;
      if (Math.abs(dx) > 45) { showQuote(qi + (dx > 0 ? -1 : 1)); restart(); }
    }, { passive: true });
  }

  /* ---------------------------------------------------------
     12. FORM -> WHATSAPP
     --------------------------------------------------------- */
  var form = $('#contactForm');

  function setError(input, msg) {
    var field = input.closest('.field');
    var err   = $('.field__err', field);
    field.classList.toggle('invalid', !!msg);
    if (err) err.textContent = msg || '';
    return !msg;
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();

    var name  = $('#fName'), phone = $('#fPhone');
    var topic = $('#fTopic'), msg  = $('#fMsg');

    var okName = setError(name, name.value.trim().length < 2 ? 'Inserisci il tuo nome.' : '');
    var okMsg  = setError(msg,  msg.value.trim().length  < 5 ? 'Scrivi due righe su cosa cerchi.' : '');
    if (!okName || !okMsg) { (!okName ? name : msg).focus(); return; }

    var text =
      'Ciao Grace Boutique! Sono ' + name.value.trim() + '.\n' +
      'Motivo: ' + topic.value + '\n' +
      (phone.value.trim() ? 'Telefono: ' + phone.value.trim() + '\n' : '') +
      '\n' + msg.value.trim();

    window.open('https://wa.me/' + WHATSAPP + '?text=' + encodeURIComponent(text), '_blank', 'noopener');

    var btn  = $('button[type="submit"] span', form);
    var prev = btn.textContent;
    btn.textContent = 'WhatsApp aperto ✓';
    setTimeout(function () { btn.textContent = prev; }, 2800);
    form.reset();
  });

  $$('#contactForm input, #contactForm textarea').forEach(function (el) {
    el.addEventListener('input', function () { setError(el, ''); });
  });

  /* ---------------------------------------------------------
     13a. STATO DI APERTURA
     Lun-Sab 9:30-13:00 / 17:00-20:30 — Domenica chiuso
     --------------------------------------------------------- */
  var statusEl = $('#shopStatus');

  function refreshStatus() {
    if (!statusEl) return;
    var now = new Date();
    var day = now.getDay();                        // 0 = domenica
    var min = now.getHours() * 60 + now.getMinutes();
    var open = day !== 0 && ((min >= 570 && min < 780) || (min >= 1020 && min < 1230));
    statusEl.textContent = open ? 'Ora aperto' : 'Ora chiuso';
    statusEl.className   = 'shop-status ' + (open ? 'open' : 'closed');
  }
  refreshStatus();
  setInterval(refreshStatus, 60000);

  /* ---------------------------------------------------------
     13b. CURSORE CUSTOM (solo desktop con mouse)
     --------------------------------------------------------- */
  var cursor = $('#cursor');

  if (cursor && canHover && window.innerWidth > 1024 && !reduce) {
    var ring  = $('.cursor__ring', cursor);
    var label = document.createElement('span');
    label.className = 'cursor__label';
    ring.appendChild(label);

    var mx = window.innerWidth / 2, my = window.innerHeight / 2;
    var rx = mx, ry = my, dot = $('.cursor__dot', cursor);

    document.addEventListener('mousemove', function (e) {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate(' + mx + 'px,' + my + 'px) translate(-50%,-50%)';
    }, { passive: true });

    (function ringLoop() {
      rx += (mx - rx) * 0.16;
      ry += (my - ry) * 0.16;
      ring.style.transform = 'translate(' + rx.toFixed(1) + 'px,' + ry.toFixed(1) + 'px) translate(-50%,-50%)';
      requestAnimationFrame(ringLoop);
    })();

    var LABELS = { view: 'Vedi', zoom: 'Ingrandisci', link: '' };

    document.addEventListener('mouseover', function (e) {
      var t = e.target.closest('[data-cursor]');
      document.body.classList.remove('cur-link', 'cur-view', 'cur-zoom');
      if (!t) { label.textContent = ''; return; }
      var kind = t.getAttribute('data-cursor');
      document.body.classList.add('cur-' + kind);
      label.textContent = LABELS[kind] || '';
    });
  }

  /* ---------------------------------------------------------
     13c. VARIE
     --------------------------------------------------------- */
  var yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  onScroll();
})();
