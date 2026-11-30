(function () {
  'use strict';
  var D = window.CATALOGO, items = D.items, $ = function (id) { return document.getElementById(id); };
  var WA = 'https://wa.me/50660190789?text=';
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fmt = function (n) { return '₡' + n.toLocaleString('es-CR').replace(/\s|,/g, '.'); };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var waLink = function (it) { return WA + encodeURIComponent('Hola, me interesa la propiedad #' + it.id + ' (' + it.title + ') de la revista de alquileres por menos de ₡500.000. ¿Puedo agendar una visita?'); };
  var zone = function (it) { var p = it.location.split(',').map(function (s) { return s.trim(); }); return p[0] === 'San José' && p.length === 1 ? 'San José' : p[0]; };

  // ----- Hero & stats -----
  var zones = {}; items.forEach(function (it) { zones[zone(it)] = 1; });
  $('hero-count').textContent = $('stat-n').textContent = items.length;
  $('stat-min').textContent = fmt(Math.min.apply(null, items.map(function (i) { return i.crc; })));
  $('stat-zones').textContent = Object.keys(zones).length;
  [0, 7, 3].forEach(function (k, n) { var im = $('stack-' + (n + 1)); im.src = items[k].thumb; });
  $('rate-note').textContent = 'Tipo de cambio de referencia para los alquileres en dólares: ₡' + D.rate + ' por US$1 (' + D.rateDate + '). El contrato conserva la moneda anunciada. Inmobiliaria JMK® es marca registrada.';

  // ----- Pages -----
  var book = $('book'), pages = [];
  function page(html, hard) { var d = document.createElement('div'); d.className = 'page'; if (hard) d.setAttribute('data-density', 'hard'); d.innerHTML = html + '<div class="shade"></div>'; book.appendChild(d); pages.push(d); return d; }

  page('<div class="cover"><div class="c-top"><span>Inmobiliaria JMK®</span><img src="assets/logo-jmk.png" alt=""></div>' +
    '<h2>Alquileres<em>por menos de ₡500.000</em></h2>' +
    '<p class="c-sub">' + items.length + ' propiedades en alquiler en San José, Heredia, Cartago y Guanacaste.</p>' +
    '<div class="c-imgs"><img src="' + items[5].thumb + '" alt=""><img src="' + items[12].thumb + '" alt=""><img src="' + items[19].thumb + '" alt=""></div>' +
    '<div class="c-foot"><span>realestatejmk.com</span><span>+506 6019-0789</span></div></div>', true);

  var idx = items.map(function (it, i) { return '<li><span>' + (i + 3) + ' · #' + it.id + '</span><b>' + fmt(it.crc).replace('₡', '₡') + '</b></li>'; }).join('');
  page('<div class="inner idx"><span class="i-kick">En esta edición</span><h3>' + items.length + ' alquileres, de ' + fmt(items[0].crc) + ' a menos de ₡500.000</h3>' +
    '<p>Primero los alquileres en colones y después los alquileres en dólares, cada grupo de menor a mayor precio. Cada página es una propiedad con su número de referencia.</p>' +
    '<ul class="i-list">' + idx + '</ul></div>');

  items.forEach(function (it, i) {
    page('<img class="flyer" src="' + it.img + '" alt="' + esc(it.title + ', ' + it.price) + '" loading="' + (i < 4 ? 'eager' : 'lazy') + '" draggable="false"><span class="folio">' + (i + 3) + '</span>');
  });

  page('<div class="inner"><span class="i-kick">Cómo alquilar</span><h3>Agende su visita en tres pasos</h3><ol class="i-steps">' +
    '<li>Anote el número de propiedad que aparece en la página.</li>' +
    '<li>Escríbanos por WhatsApp al +506 6019-0789 con ese número.</li>' +
    '<li>Coordinamos la visita y le enviamos fotos y detalles completos.</li></ol>' +
    '<p>También puede ver cada propiedad en realestatejmk.com/propiedad/ seguido del número.</p>' +
    '<span class="i-big">+506 6019-0789</span><span class="i-sign">info@realestatejmk.com · www.inmobiliariajmk.com</span></div>');

  page('<div class="back"><img src="assets/logo-jmk.png" alt="Inmobiliaria JMK"><b>Inmobiliaria JMK®</b>' +
    '<p>Sabana Sur, Edificio Vistas del Parque, Piso 3<br>San José, Costa Rica<br><span class="gold">WhatsApp +506 6019-0789</span><br>linktr.ee/inmobiliariajmk</p></div>', true);

  var total = pages.length;
  var itemAt = function (p) { var i = p - 2; return i >= 0 && i < items.length ? items[i] : null; };
  var label = function (p) { if (p === 0) return 'Portada'; if (p === 1) return 'Índice'; if (p === total - 2) return 'Cómo alquilar'; if (p === total - 1) return 'Contraportada'; return 'Pág. ' + (p + 1) + ' · #' + itemAt(p).id; };

  var sel = $('page-select');
  for (var p = 0; p < total; p++) { var o = document.createElement('option'); o.value = p; o.textContent = label(p) + (itemAt(p) ? ' · ' + itemAt(p).price.split(' al mes')[0] : ''); sel.appendChild(o); }

  // ----- Flip engine -----
  var flip, current = 0;
  function dims() {
    var portrait = window.innerWidth < 760;
    var avail = document.querySelector('.book-wrap').clientWidth || window.innerWidth - 40;
    var maxH = Math.min(window.innerHeight * (portrait ? 0.66 : 0.8), 760);
    var pw = portrait ? Math.min(avail, maxH * 0.8) : Math.min(avail / 2, maxH * 0.8);
    pw = Math.max(220, Math.floor(pw));
    return { w: pw, h: Math.round(pw / 0.8), portrait: portrait };
  }
  function showState() {
    var vis = [current];
    if (flip && flip.getOrientation && flip.getOrientation() === 'landscape' && current > 0 && current < total - 1) vis = current % 2 ? [current, current + 1] : [current - 1, current];
    sel.value = current;
    $('page-label').textContent = (vis.length === 2 ? (vis[0] + 1) + '–' + (vis[1] + 1) : (current + 1)) + ' / ' + total;
    $('prev').disabled = current <= 0; $('next').disabled = current >= total - 1;
    var it = itemAt(vis[0]) || itemAt(vis[vis.length - 1]);
    var cap = $('caption');
    if (!it) { cap.hidden = true; return; }
    cap.hidden = false;
    if (vis.length === 2 && itemAt(vis[0]) && itemAt(vis[1])) {
      var a = itemAt(vis[0]), b = itemAt(vis[1]);
      $('cap-loc').textContent = 'Páginas ' + (vis[0] + 1) + ' y ' + (vis[1] + 1);
      $('cap-title').textContent = '#' + a.id + '  ·  #' + b.id;
      $('cap-price').textContent = a.title + ' — ' + a.price + '  |  ' + b.title + ' — ' + b.price;
      setCaptionLinks(a, b);
      return;
    }
    $('cap-loc').textContent = it.location + ' · #' + it.id;
    $('cap-title').textContent = it.title;
    $('cap-price').textContent = it.price;
    setCaptionLinks(it);
  }
  function setCaptionLinks(a, b) {
    var f = $('cap-ficha'), w = $('cap-wa');
    if (b) { f.textContent = 'Ficha #' + a.id; f.href = a.url; w.textContent = 'Ficha #' + b.id; w.href = b.url; w.className = 'btn btn-gold'; }
    else { f.textContent = 'Ver fotos y detalles'; f.href = a.url; w.textContent = 'Agendar visita'; w.href = waLink(a); w.className = 'btn btn-wa'; }
  }
  function go(p) {
    p = Math.max(0, Math.min(total - 1, +p));
    if (flip) { reduced ? flip.turnToPage(p) : flip.flip(p); if (reduced) { current = p; showState(); } }
  }
  function hashTarget() {
    var m = location.hash.match(/^#propiedad-(\d+)$/);
    if (m) { var k = items.findIndex(function (i) { return i.id === m[1]; }); return k < 0 ? -1 : k + 2; }
    m = location.hash.match(/^#p(\d+)$/); return m ? Math.min(total, +m[1]) - 1 : -1;
  }
  window.addEventListener('hashchange', function () { var t = hashTarget(); if (t >= 0 && t !== current) { $('revista').scrollIntoView(); go(t); } });
  function init() {
    var d = dims();
    book.style.width = (d.portrait ? d.w : d.w * 2) + 'px'; book.style.height = d.h + 'px';
    flip = new St.PageFlip(book, {
      width: d.w, height: d.h, size: 'fixed', showCover: true, usePortrait: d.portrait, autoSize: false,
      drawShadow: true, maxShadowOpacity: 0.35, flippingTime: reduced ? 1 : 900, mobileScrollSupport: true,
      showPageCorners: !reduced, swipeDistance: 25, startPage: 0
    });
    flip.loadFromHTML(pages);
    flip.on('flip', function (e) { current = e.data; showState(); history.replaceState(null, '', current ? '#p' + (current + 1) : location.pathname + location.search); });
    flip.on('changeOrientation', showState);
    var target = hashTarget();
    if (target >= 0) { flip.turnToPage(target); current = target; }
    showState();
  }
  if (window.St && St.PageFlip) init();

  $('prev').addEventListener('click', function () { reduced ? go(current - 1) : flip.flipPrev(); });
  $('next').addEventListener('click', function () { reduced ? go(current + 1) : flip.flipNext(); });
  sel.addEventListener('change', function () { go(sel.value); });
  document.addEventListener('keydown', function (e) {
    if (/INPUT|SELECT|TEXTAREA/.test(e.target.tagName)) return;
    var r = $('revista').getBoundingClientRect(); if (r.bottom < 0 || r.top > window.innerHeight) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); $('next').click(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); $('prev').click(); }
  });
  var rt; window.addEventListener('resize', function () {
    clearTimeout(rt); rt = setTimeout(function () {
      var d = dims(), old = flip; if (!old) return;
      var keep = current; old.destroy();
      book = document.createElement('div'); book.id = 'book'; document.querySelector('.book-wrap').appendChild(book);
      pages.forEach(function (pg) { book.appendChild(pg); });
      init(); flip.turnToPage(keep); current = keep; showState();
    }, 300);
  });

  // ----- Listado -----
  var grid = $('grid'), minP = 0, maxP = 500000, q = '';
  grid.innerHTML = items.map(function (it, i) {
    return '<article class="card" data-i="' + i + '"><button class="thumb" data-page="' + (i + 2) + '" aria-label="Abrir en la revista: ' + esc(it.title) + '"><img src="' + it.thumb + '" alt="" loading="lazy" width="432" height="540"><span>Ver en revista</span></button>' +
      '<div class="body"><span class="loc">' + esc(it.location) + '</span><h3>' + esc(it.title) + '</h3>' +
      '<div class="price">' + esc(it.price.split(' (')[0]) + (it.currency === 'USD' ? '<small>aprox. ' + fmt(it.crc) + ' · #' + it.id + '</small>' : '<small>#' + it.id + '</small>') + '</div>' +
      '<div class="acts"><a class="btn btn-gold" href="' + it.url + '" target="_blank" rel="noopener">Ver ficha</a><a class="btn btn-wa" href="' + waLink(it) + '" target="_blank" rel="noopener">WhatsApp</a></div></div></article>';
  }).join('');
  grid.addEventListener('click', function (e) {
    var b = e.target.closest('button.thumb'); if (!b) return;
    $('revista').scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
    setTimeout(function () { go(b.getAttribute('data-page')); }, reduced ? 0 : 450);
  });
  function filter() {
    var n = 0, norm = function (s) { return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase(); }, nq = norm(q);
    [].forEach.call(grid.children, function (c) {
      var it = items[+c.getAttribute('data-i')];
      var ok = it.crc >= minP && it.crc <= maxP && (!nq || norm(it.title + ' ' + it.location + ' ' + it.id).indexOf(nq) > -1);
      c.hidden = !ok; if (ok) n++;
    });
    $('empty').hidden = n > 0;
  }
  document.querySelectorAll('.chip').forEach(function (c) {
    c.addEventListener('click', function () {
      document.querySelectorAll('.chip').forEach(function (x) { x.classList.remove('active'); });
      c.classList.add('active'); minP = +c.dataset.min; maxP = +c.dataset.max; filter();
    });
  });
  $('search').addEventListener('input', function (e) { q = e.target.value.trim(); filter(); });
})();
