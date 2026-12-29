/* Shared parts of every page: header, footer, cart, compare tray, search, product cards. */
(function () {
  'use strict';
  var C = LG.config, doc = document, page = doc.body.dataset.page || '', base = doc.body.dataset.base || '';
  var $ = function (s, el) { return (el || doc).querySelector(s); }, $$ = function (s, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(s)); };
  var esc = function (v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var params = new URLSearchParams(location.search);
  var store = {
    get: function (k, d) { try { var v = JSON.parse(localStorage.getItem('lg-' + k)); return v == null ? d : v; } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem('lg-' + k, JSON.stringify(v)); } catch (e) { toast('Your browser is blocking storage, so this will not be remembered.'); } }
  };
  var rm = function (n) { return 'RM' + (n % 1 ? n.toFixed(2) : n); };

  /* Body Care stage */
  var stages = ['teaser', 'preorder', 'live', 'auto'], asked = params.get('stage');
  if (stages.indexOf(asked) > -1) { try { sessionStorage.setItem('lg-stage', asked); } catch (e) {} }
  var stage = C.bodyCareStage; try { stage = sessionStorage.getItem('lg-stage') || stage; } catch (e) {}
  if (stage === 'auto') stage = new Date() >= new Date(C.preorderDate + 'T00:00:00+08:00') ? 'preorder' : 'teaser';

  LG.products = LG.perfumes.concat(LG.bodycare);
  var find = function (id) { return LG.products.filter(function (p) { return p.id === id; })[0]; };
  var url = function (p) { return base + 'product.html?id=' + p.id; };
  var state = function (p) { return p.type === 'bodycare' && stage !== 'live' ? stage : p.soldOut ? 'sold' : 'sale'; };
  var buyable = function (p) { var s = state(p); return s === 'sale' || s === 'preorder'; };
  var addLabel = function (p) {
    return { sale: 'ADD <span class="dot">•</span> ' + rm(p.price), preorder: 'PRE-ORDER <span class="dot">•</span> ' + rm(p.price), sold: 'SOLD OUT', teaser: 'COMING ' + C.launchLabel.toUpperCase() }[state(p)];
  };
  var wa = function (text) { return 'https://wa.me/' + C.whatsapp + (text ? '?text=' + encodeURIComponent(text) : ''); };
  var mapSrc = function (q) { return 'https://www.google.com/maps?q=' + encodeURIComponent(q) + '&output=embed'; };
  var mapGo = function (q) { return 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(q); };

  var icon = {
    search: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 6 6"/></svg>',
    user: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="4.6"/><path d="M3 22c.4-5 3.7-7.5 9-7.5s8.6 2.5 9 7.5"/></svg>',
    bag: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h16l1 14H3zM8 11V6a4 4 0 0 1 8 0v5"/></svg>',
    arrow: '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17M13 5l7 7-7 7"/></svg>',
    truck: '<svg viewBox="0 0 28 20" aria-hidden="true"><path d="M2 3h15v12H2zM17 7h5l4 4v4h-9z"/><circle cx="7" cy="16" r="2.2" fill="#F1EDE9"/><circle cx="21" cy="16" r="2.2" fill="#F1EDE9"/></svg>',
    pin: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22s7-7 7-12.5A7 7 0 0 0 5 9.5C5 15 12 22 12 22z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
    phone: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3 3.5 6.5C4 14 10 20 17.5 20.5L21 17l-5-3-2 2c-2.5-1-5-3.5-6-6l2-2z"/></svg>',
    clock: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
  };

  /* cart */
  var cart = store.get('cart', []).filter(function (l) { return find(l.id) && buyable(find(l.id)); });
  function count() { return cart.reduce(function (n, l) { return n + l.qty; }, 0); }
  function subtotal() { return cart.reduce(function (n, l) { return n + l.qty * find(l.id).price; }, 0); }
  function saveCart() { store.set('cart', cart); drawCart(); doc.dispatchEvent(new Event('cart')); }
  function add(id, qty, quiet) {
    var p = find(id); if (!p || !buyable(p)) return false;
    var line = cart.filter(function (l) { return l.id === id; })[0];
    if (line) line.qty = Math.min(20, line.qty + qty); else cart.push({ id: id, qty: qty });
    saveCart(); if (!quiet) open('cart'); return true;
  }
  function setQty(id, q) { cart = cart.map(function (l) { return l.id === id ? { id: id, qty: Math.min(20, q) } : l; }).filter(function (l) { return l.qty > 0; }); saveCart(); }
  function lineHTML(l) {
    var p = find(l.id);
    return '<li class="line-item"><a href="' + url(p) + '"><img src="' + base + p.image + '" alt=""></a><div><b>' + esc(p.name) + '</b><small>' + esc(p.size) + (state(p) === 'preorder' ? ' · Pre-order' : '') + '</small>' +
      '<div class="step"><button data-q="' + p.id + '" data-n="' + (l.qty - 1) + '" aria-label="One less ' + esc(p.name) + '">−</button><span>' + l.qty + '</span><button data-q="' + p.id + '" data-n="' + (l.qty + 1) + '" aria-label="One more ' + esc(p.name) + '">+</button></div></div>' +
      '<div>' + rm(p.price * l.qty) + '<button class="rm" data-q="' + p.id + '" data-n="0" aria-label="Remove ' + esc(p.name) + '">Remove</button></div></li>';
  }
  function drawCart() {
    var n = count();
    $('#cart .body').innerHTML = cart.length ? '<ul>' + cart.map(lineHTML).join('') + '</ul>' : '<div class="empty"><p>Your bag is empty.</p><a class="btn" href="' + base + 'shop.html">Shop all perfume</a></div>';
    $('#cart footer').hidden = !cart.length;
    $('#cart .t').textContent = rm(subtotal());
    var c = $('.count'); c.hidden = !n; c.textContent = n; $('#bag').setAttribute('aria-label', 'Shopping bag, ' + n + ' item' + (n === 1 ? '' : 's'));
  }

  /* compare: up to three perfumes */
  var comparable = function (p) { return p && p.type === 'perfume' && p.accords; };
  var cmp = store.get('compare', []).filter(function (id) { return comparable(find(id)); }).slice(0, 3);
  function setCompare(list) { cmp = list; store.set('compare', cmp); drawCompare(); }
  function toggleCompare(id) {
    if (cmp.indexOf(id) > -1) return setCompare(cmp.filter(function (x) { return x !== id; }));
    if (cmp.length >= 3) return toast('You can compare up to 3 perfumes. Remove one first.');
    setCompare(cmp.concat(id));
  }
  function drawCompare() {
    $$('[data-cmp]').forEach(function (b) { var on = cmp.indexOf(b.dataset.cmp) > -1; b.setAttribute('aria-pressed', on); b.textContent = on ? '✓ COMPARING' : '+ COMPARE'; });
    var t = $('.tray'); if (!t) return;
    t.classList.toggle('show', cmp.length > 0);
    t.innerHTML = cmp.map(function (id) { return '<img src="' + base + find(id).image + '" alt="' + esc(find(id).name) + '">'; }).join('') +
      '<span role="status">' + cmp.length + ' of 3 chosen</span><a href="' + base + 'compare.html"' + (cmp.length < 2 ? ' aria-disabled="true" tabindex="-1"' : '') + '>Compare</a><button data-clear>Clear</button>';
  }

  /* product cards */
  function card(p, withCompare) {
    var s = state(p);
    return '<article class="card"><a class="pic" href="' + url(p) + '" tabindex="-1" aria-hidden="true"><img src="' + base + p.image + '" alt="" loading="lazy" width="600" height="600"></a>' +
      (s === 'sold' ? '<span class="badge out">SOLD OUT</span>' : p.bestseller ? '<span class="badge">BEST SELLER</span>' : '') +
      '<h3><a href="' + url(p) + '">' + esc(p.name) + '</a></h3><p class="sub">' + esc(p.size) + '</p><div class="acts">' +
      '<button class="btn add" data-add="' + p.id + '"' + (buyable(p) ? ' aria-label="Add ' + esc(p.name) + ' to bag, ' + rm(p.price) + '"' : ' disabled') + '>' + addLabel(p) + '</button>' +
      (withCompare && comparable(p) ? '<button class="cmp" data-cmp="' + p.id + '" aria-pressed="false">+ COMPARE</button>' : '') + '</div></article>';
  }

  /* radar chart */
  var AX = ['Citrus', 'Fresh', 'Floral', 'Fruity', 'Sweet', 'Powdery', 'Woody', 'Spicy & smoky'];
  function radar(list, o) {
    var R = 148, cx = 290, cy = 200, pt = function (i, v) { var a = -Math.PI / 2 + i * Math.PI / 4; return [(cx + Math.cos(a) * R * v / 10).toFixed(1), (cy + Math.sin(a) * R * v / 10).toFixed(1)]; }, g = '';
    for (var r = 2; r <= 10; r += 2) g += '<polygon points="' + AX.map(function (_, i) { return pt(i, r).join(); }).join(' ') + '" fill="none" stroke="' + o.line + '"/>';
    AX.forEach(function (l, i) {
      var e = pt(i, 10), t = pt(i, 11.7), dx = t[0] - cx;
      g += '<line x1="' + cx + '" y1="' + cy + '" x2="' + e[0] + '" y2="' + e[1] + '" stroke="' + o.line + '"/><text x="' + t[0] + '" y="' + (+t[1] + 6) + '" fill="' + o.text + '" font-size="18" text-anchor="' + (Math.abs(dx) < 5 ? 'middle' : dx > 0 ? 'start' : 'end') + '">' + esc(l) + '</text>';
    });
    list.forEach(function (p, k) {
      g += '<polygon points="' + p.accords.map(function (v, i) { return pt(i, v).join(); }).join(' ') + '" fill="' + o.colors[k] + '" fill-opacity=".3" stroke="' + o.colors[k] + '" stroke-width="2"/>';
      if (o.dots) p.accords.forEach(function (v, i) { var q = pt(i, v); g += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="4" fill="' + o.colors[k] + '"/>'; });
    });
    var label = list.map(function (p) { return p.name + ': ' + AX.map(function (a, i) { return a + ' ' + p.accords[i]; }).join(', '); }).join('. ');
    return '<svg class="radar" viewBox="0 0 580 400" role="img" aria-label="Scent accords out of 10. ' + esc(label) + '">' + g + '</svg>';
  }
  var sill = ['', 'soft', 'light', 'moderate', 'strong', 'very strong'];
  var lean = function (p) { return '<div class="lean" role="img" aria-label="' + (p.gender <= 35 ? 'Leans feminine' : p.gender >= 65 ? 'Leans masculine' : 'Unisex') + '"><i style="left:' + p.gender + '%"></i></div><div class="scale"><span>feminine</span><span>unisex</span><span>masculine</span></div>'; };
  var meter = function (p) { return '<div class="meter"><i style="width:' + p.hours / 12 * 100 + '%"></i></div><div class="scale"><span>0h</span><span>6h</span><span>12h</span></div>'; };
  var segs = function (p) { return '<div class="segs">' + [1, 2, 3, 4, 5].map(function (i) { return '<i' + (i <= p.sillage ? ' class="on"' : '') + '></i>'; }).join('') + '</div>'; };
  var chips = function (p) {
    return [['Occasion', ['Everyday', 'Work', 'Dates', 'Social'], p.occasion], ['Time of day', ['Day', 'Night'], p.time], ['Season', ['Spring', 'Summer', 'Autumn', 'Winter'], p.season]].map(function (r) {
      return '<div>' + r[0] + '</div><div class="chips">' + r[1].map(function (c) { var on = r[2].indexOf(c) > -1; return '<span' + (on ? ' class="on"' : '') + '>' + c + (on ? '<span class="sr"> (recommended)</span>' : '') + '</span>'; }).join('') + '</div>';
    }).join('');
  };

  /* header and footer */
  var cur = function (names) { return names.split(' ').indexOf(page) > -1 ? ' aria-current="page"' : ''; };
  var shopLinks = [['Best Sellers', 'shop.html?show=best'], ['Full Size', 'shop.html?show=full'], ['3ml Vials', 'shop.html?show=vials'], ['Gifts &amp; Sets', 'shop.html?show=gifts']];
  var li = C.announcements.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
  var bar = '<div class="bar"><button aria-label="Pause or play announcements: ' + esc(C.announcements.join('. ')) + '"><ul aria-hidden="true">' + li + li + li + li + '</ul></button></div>';
  var featured = '<img src="' + base + 'img/banners/featured-agarwood.jpg" alt="Agarwood Collection" width="507" height="137">';
  var head = page === 'compare' ? bar + '<header class="head"><div class="cmp-head"><a href="shop.html"><svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12H4M11 5l-7 7 7 7"/></svg>Back</a><h1 style="font:inherit">Side by side comparison</h1><button id="bag" hidden><span class="count" hidden></span></button></div></header>' :
    '<a class="skip" href="#main">Skip to content</a>' + bar + '<header class="head"><div class="nav"><button class="burger" aria-label="Menu" data-open="menu"><svg viewBox="0 0 24 24"><path d="M2 6h20M2 12h20M2 18h20"/></svg></button>' +
    '<a class="logo" href="' + base + 'index.html"><img src="' + base + 'img/ui/logo.png" alt="Legendary" width="276" height="36"></a>' +
    '<nav class="shop-tabs" aria-label="Shop"><button id="perfume-tab" aria-expanded="false" aria-controls="drop"' + cur('shop') + '>Perfume</button><a href="' + base + 'body-care.html"' + cur('bodycare') + '>Body Care</a><a href="' + base + 'membership.html"' + cur('membership') + '>Membership</a></nav>' +
    '<nav class="brand-tabs" aria-label="Brand"><a href="' + base + 'about.html"' + cur('about') + '>About Us</a><a href="' + base + 'blogs.html"' + cur('blogs blog') + '>Blogs</a><a href="' + base + 'locations.html"' + cur('locations') + '>Locations</a></nav>' +
    '<div class="icons"><button aria-label="Search" data-open="search">' + icon.search + '</button><a href="' + base + 'membership.html?tab=profile" aria-label="Your account">' + icon.user + '</a><button id="bag" aria-label="Shopping bag" data-open="cart">' + icon.bag + '<span class="count" hidden></span></button></div></div>' +
    '<div class="drop" id="drop"><div class="list"><a href="' + base + 'shop.html">All Perfume</a><ul>' + shopLinks.map(function (l) { return '<li><a href="' + base + l[1] + '">' + l[0] + '</a></li>'; }).join('') + '</ul></div><div class="feat"><span>FEATURED</span><a href="' + base + 'shop.html">' + featured + '</a></div></div></header>';
  doc.body.insertAdjacentHTML('afterbegin', head);

  var col = function (t, links) { return '<div><h2>' + t + '</h2><ul>' + links.map(function (l) { return '<li><a href="' + (/^http/.test(l[1]) ? l[1] + '" target="_blank" rel="noopener' : base + l[1]) + '">' + l[0] + '</a></li>'; }).join('') + '</ul></div>'; };
  var overlays = '<div class="shade"></div>' +
    '<aside class="drawer" id="cart" role="dialog" aria-label="Shopping bag"><header><h2>Your bag</h2><button class="x" data-close aria-label="Close">×</button></header><div class="body"></div><footer><div class="split"><b>Subtotal</b><b class="t"></b></div><p class="hint">Free shipping across Malaysia</p><a class="btn" href="' + base + 'checkout.html">CHECKOUT</a></footer></aside>' +
    '<aside class="drawer" id="menu" role="dialog" aria-label="Menu"><header><h2>Menu</h2><button class="x" data-close aria-label="Close">×</button></header><div class="body menu"><a href="' + base + 'shop.html">All Perfume</a>' + shopLinks.map(function (l) { return '<a class="in" href="' + base + l[1] + '">' + l[0] + '</a>'; }).join('') +
    [['Body Care', 'body-care.html'], ['Membership', 'membership.html'], ['About Us', 'about.html'], ['Blogs', 'blogs.html'], ['Locations', 'locations.html'], ['Contact Us', 'contact.html']].map(function (l) { return '<a href="' + base + l[1] + '">' + l[0] + '</a>'; }).join('') + '<a href="' + base + 'shop.html" style="border:0">' + featured + '</a></div></aside>' +
    '<div class="search" id="search" role="dialog" aria-label="Search"><div class="f"><input type="search" placeholder="Search perfumes, notes, body care" aria-label="Search"><button class="x" data-close aria-label="Close search">×</button></div><div class="res" aria-live="polite"></div></div><div class="toast" role="status"></div>';
  var foot = page === 'compare' ? '' : '<footer class="foot"><div class="g"><div class="blurb"><img src="' + base + 'img/ui/logo.png" alt="Legendary" width="276" height="36"><p>A Malaysian perfume house on a mission to share the best of Malaysia’s fragrances with the world.</p></div>' +
    col('Shop', [['All Perfume', 'shop.html'], ['Best Sellers', 'shop.html?show=best'], ['Gifts &amp; Sets', 'shop.html?show=gifts'], ['Body Care', 'body-care.html'], ['Compare', 'compare.html']]) +
    col('Legendary', [['About Us', 'about.html'], ['Blogs', 'blogs.html'], ['Locations', 'locations.html'], ['Membership', 'membership.html']]) +
    col('Help', [['Contact Us', 'contact.html'], ['FAQ', 'faq.html'], ['Shipping', 'policy.html?p=shipping'], ['Returns', 'policy.html?p=returns']]) +
    col('Find us', [['WhatsApp ' + C.whatsappLabel, wa()], ['Instagram', C.instagram.url], ['Facebook', C.facebook.url], ['TikTok', C.tiktok], ['Shopee', C.shopee]]) +
    '</div><div class="end"><span>© ' + new Date().getFullYear() + ' Legendary Perfume · Crafted in Malaysia</span><ul><li><a href="' + base + 'policy.html?p=terms">Terms</a></li><li><a href="' + base + 'policy.html?p=privacy">Privacy</a></li></ul></div></footer>';
  doc.body.insertAdjacentHTML('beforeend', foot + overlays);

  /* overlays */
  var opened = null, back = null;
  function open(id) {
    if (opened) close(); opened = doc.getElementById(id); back = doc.activeElement; opened.classList.add('open'); $('.shade').classList.add('open'); doc.body.classList.add('locked');
    var f = $('input', opened) && id === 'search' ? $('input', opened) : $('[data-close]', opened); setTimeout(function () { f.focus(); }, 60);
    if (id === 'search') search('');
  }
  function close() { if (!opened) return; opened.classList.remove('open'); $('.shade').classList.remove('open'); doc.body.classList.remove('locked'); opened = null; if (back) back.focus({ preventScroll: true }); }
  var tt; function toast(m) { var t = $('.toast'); if (!t) return; t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('show'); }, 3200); }
  function search(q) {
    q = q.trim().toLowerCase();
    var hit = LG.products.filter(function (p) { var n = p.notes || {}; return !q ? p.bestseller : [p.name, p.family, p.scent, p.size, p.collection, p.type === 'bodycare' ? 'body care hand cream' : 'perfume', p.type === 'gift' ? 'gift set' : ''].concat(n.top, n.heart, n.base).join(' ').toLowerCase().indexOf(q) > -1; }).slice(0, 9);
    $('#search .res').innerHTML = hit.length ? hit.map(function (p) { return '<a href="' + url(p) + '"><img src="' + base + p.image + '" alt=""><span><b>' + esc(p.name) + '</b><br>' + esc(p.size) + '<br>' + rm(p.price) + '</span></a>'; }).join('') : '<p>Nothing matches “' + esc(q) + '”. Try a note such as jasmine, or a perfume name.</p>';
  }
  $('#search input').addEventListener('input', function () { search(this.value); });
  $('#search input').addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = $('#search .res a'); if (a && this.value.trim()) location.href = a.href; } });

  /* perfume dropdown: hover, click and keyboard */
  var tab = $('#perfume-tab'), drop = $('#drop'), timer;
  if (tab) {
    var show = function (on) { clearTimeout(timer); drop.classList.toggle('open', on); tab.setAttribute('aria-expanded', on); };
    var later = function () { clearTimeout(timer); timer = setTimeout(function () { show(false); }, 180); };
    var byMouse = 0;
    tab.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { if (!drop.classList.contains('open')) byMouse = Date.now(); show(true); } });
    tab.addEventListener('pointerleave', later); drop.addEventListener('pointerleave', later); drop.addEventListener('pointerenter', function () { clearTimeout(timer); });
    tab.addEventListener('click', function () { if (Date.now() - byMouse < 400) return; show(!drop.classList.contains('open')); });
    drop.addEventListener('focusout', function (e) { if (!drop.contains(e.relatedTarget) && e.relatedTarget !== tab) show(false); });
    doc.addEventListener('keydown', function (e) { if (e.key === 'Escape' && drop.classList.contains('open')) { show(false); tab.focus(); } });
    drop.addEventListener('click', function () { show(false); });
  }
  $('.bar button').addEventListener('click', function () { this.parentNode.classList.toggle('paused'); });
  $('.shade').addEventListener('click', close);
  doc.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
    if (e.key === 'Tab' && opened) { var f = $$('a[href],button,input', opened).filter(function (x) { return x.offsetParent; }); if (!f.length) return; if (e.shiftKey && doc.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && doc.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
  });
  doc.addEventListener('click', function (e) {
    var b = e.target.closest('[data-open],[data-close],[data-add],[data-cmp],[data-clear],[data-q]'); if (!b) { if (e.target.closest('.menu a')) close(); return; }
    var d = b.dataset;
    if ('open' in d && b.closest('.head')) open(d.open); else if ('close' in d) close(); else if (d.add) add(d.add, 1); else if (d.cmp) toggleCompare(d.cmp); else if ('clear' in d) setCompare([]); else if (d.q) setQty(d.q, +d.n);
  });
  window.addEventListener('storage', function (e) { if (e.key === 'lg-cart') { cart = store.get('cart', []); drawCart(); doc.dispatchEvent(new Event('cart')); } if (e.key === 'lg-compare') { cmp = store.get('compare', []); drawCompare(); } });

  /* membership maths, shared with checkout */
  var member = {
    profile: function () { return store.get('profile', {}); }, orders: function () { return store.get('orders', []); }, claims: function () { return store.get('claims', []); },
    spend: function () { return member.orders().reduce(function (n, o) { return n + o.total; }, 0); },
    points: function () { return member.orders().reduce(function (n, o) { return n + o.points; }, 0) - member.claims().reduce(function (n, c) { return n + c.points; }, 0); },
    tier: function () { var s = member.spend(); return C.tiers.reduce(function (k, t, i) { return s >= t.from ? i : k; }, 0); }
  };

  Object.assign(LG, { $: $, $$: $$, esc: esc, params: params, store: store, rm: rm, stage: stage, find: find, url: url, state: state, buyable: buyable, addLabel: addLabel, wa: wa, mapSrc: mapSrc, mapGo: mapGo, icon: icon, card: card, radar: radar,
    lean: lean, meter: meter, segs: segs, chips: chips, sill: sill, comparable: comparable, add: add, toast: toast, member: member, drawCompare: drawCompare, setCompare: setCompare, compared: function () { return cmp.slice(); },
    cart: function () { return cart.slice(); }, subtotal: subtotal, emptyCart: function () { cart = []; saveCart(); }, page: page });
  drawCart();
})();
