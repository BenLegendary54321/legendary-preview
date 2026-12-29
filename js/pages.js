/* What each page shows. Runs after app.js. */
(function () {
  'use strict';
  var L = LG, C = L.config, $ = L.$, $$ = L.$$, esc = L.esc, rm = L.rm, main = $('#main'), pages = {};
  var cards = function (list, cmp) { return list.map(function (p) { return L.card(p, cmp); }).join(''); };
  var fmt = function (d) { return new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }); };
  var md = function (t) { return esc(t).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\[([^\]]+)\]\(((?:https?:\/\/|mailto:|tel:)?[^)\s]+)\)/g, function (_, a, h) { return /^\s*javascript/i.test(h) ? a : '<a href="' + h + '"' + (/^http/.test(h) ? ' target="_blank" rel="noopener"' : '') + '>' + a + '</a>'; }); };
  function setTitle(t, d) { document.title = t + ' | Legendary'; if (d) $('meta[name=description]').content = d; }
  function tray() { document.body.insertAdjacentHTML('beforeend', '<div class="tray" aria-label="Compare perfumes"></div>'); L.drawCompare(); }

  pages.home = function () {
    $('#shelf-body').innerHTML = cards(L.bodycare.slice(0, 8));
    var best = ['orchid', 'violet', 'man', 'kebaya-blooms', 'mahsuri', 'ondeh-delights', 'nyonya-aromatic', 'hope'].map(L.find);
    $('#shelf-perfume').innerHTML = cards(best);
  };

  pages.shop = function () {
    var store = $('.store'), nav = $('.subnav'), all = L.perfumes, view, who, col;
    var vials = all.filter(function (p) { return /^3 × 3 ml/.test(p.size); });
    var full = all.filter(function (p) { return p.type === 'perfume'; });
    full = ['orchid', 'man'].map(L.find).concat(full.filter(function (p) { return p.id !== 'orchid' && p.id !== 'man'; }));
    var views = {
      all: { tab: 'All Perfume', title: 'All Products' },
      best: { tab: 'Best Sellers', list: all.filter(function (p) { return p.bestseller; }) },
      full: { tab: 'Full Size', head: 'Full size<br>perfumes', img: 'shop-fullsize.jpg', list: full },
      vials: { tab: '3ml Vials', head: '3ml vials', img: 'shop-vials.jpg', list: vials },
      gifts: { tab: 'Gifts & Sets', head: 'Gifts &amp; Sets', img: 'shop-gifts.jpg', list: all.filter(function (p) { return p.type === 'gift' && vials.indexOf(p) < 0; }) }
    };
    var people = { all: 'All', her: 'For Her', him: 'For Him', unisex: 'Unisex' };
    var names = { signature: 'Signature', nyonya: 'Nyonya Collection', spirit: 'Spirit Collection', 'three-wishes': '3 Wishes' };
    var own = function (o, k) { return Object.prototype.hasOwnProperty.call(o, k) ? k : ''; };
    var link = function (v, w) { var q = []; if (v !== 'all') q.push(v ? 'show=' + v : 'collection=' + col); if (w !== 'all') q.push('for=' + w); return 'shop.html' + (q.length ? '?' + q.join('&') : ''); };
    var pick = function (list) { return who === 'all' ? list : list.filter(function (p) { return p.audience === who; }); };
    var section = function (k) { var v = views[k], list = pick(v.list); return list.length ? '<section class="grid" aria-label="' + esc(v.tab) + '"><div class="promo"><img src="img/banners/' + v.img + '" alt=""><h2>' + v.head + '</h2></div>' + cards(list, true) + '</section>' : ''; };
    function read() {
      var q = new URLSearchParams(location.search), old = { '#full-size': 'full', '#vials': 'vials', '#gifts': 'gifts' }[location.hash];
      col = own(names, q.get('collection')); view = own(views, q.get('show')) || old || (col ? '' : 'all'); who = own(people, q.get('for')) || 'all';
    }
    function draw() {
      var v = views[view], name = v ? v.title || v.tab : names[col], html;
      $('.banner h1').textContent = name; setTitle(name);
      nav.innerHTML = '<nav aria-label="Perfume categories">' + Object.keys(views).map(function (k) { return '<a href="' + link(k, who) + '" data-t="' + esc(views[k].tab) + '"' + (k === view ? ' aria-current="page"' : '') + '>' + esc(views[k].tab) + '</a>'; }).join('') + '</nav>' +
        '<div class="for" role="group" aria-label="Who it is for">' + Object.keys(people).map(function (k) { return '<button data-for="' + k + '" aria-pressed="' + (k === who) + '">' + people[k] + '</button>'; }).join('') + '</div>';
      if (view === 'all') html = ['full', 'vials', 'gifts'].map(section).join('');
      else if (v && v.img) html = section(view);
      else { var list = pick(v ? v.list : all.filter(function (p) { return p.collection === col; })); html = list.length ? '<div class="grid">' + cards(list, true) + '</div>' : ''; }
      store.innerHTML = html || '<div class="empty"><p>There is nothing ' + (who === 'unisex' ? 'unisex' : people[who].toLowerCase()) + ' in ' + esc(name) + ' yet.</p><button class="btn" data-for="all">Show all ' + esc(name) + '</button></div>';
      L.drawCompare();
      var on = $('.subnav [aria-current]'), bar = $('.subnav nav'); if (on) bar.scrollLeft = on.offsetLeft - bar.offsetLeft - 16;
    }
    function go(v, w) {
      var u = link(v, w); try { history.pushState(null, '', u); } catch (e) { location.href = u; return; }
      read(); draw();
    }
    main.addEventListener('click', function (e) {
      var b = e.target.closest('[data-for]'), a = e.target.closest('.subnav a');
      if (b) { var k = b.dataset.for; go(view, k); var f = $('.for [data-for="' + k + '"]'); if (f) f.focus({ preventScroll: true }); }
      else if (a && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)) { e.preventDefault(); go(Object.keys(views)[$$('.subnav a').indexOf(a)], who); $('.subnav [aria-current]').focus({ preventScroll: true }); }
    });
    window.addEventListener('popstate', function () { read(); draw(); });
    read(); tray(); draw();
  };

  pages.bodycare = function () {
    if (L.stage === 'teaser') { main.innerHTML = '<section class="teaser"><div><h1>Body Care</h1><p>Coming to you in<br>' + esc(C.launchLabel) + '</p></div></section>'; return; }
    main.innerHTML = '<section class="banner shop" style="background-image:url(img/banners/store.jpg)"><div><h1>Body Care</h1><p>A small note of care you can carry anywhere</p></div></section><div class="store"><div class="grid">' + cards(L.bodycare) + '</div></div>';
  };

  pages.product = function () {
    var p = L.find(L.params.get('id') || 'orchid');
    if (!p) { main.innerHTML = '<div class="empty"><p>We could not find that product.</p><a class="btn" href="shop.html">See all perfume</a></div>'; return; }
    setTitle(p.name, p.name + ', ' + p.size + '. ' + p.description.slice(0, 120));
    var body = p.type === 'bodycare', s = L.state(p), n = p.notes || {}, has = n.top && n.top.length;
    var crumbs = '<a href="index.html">Home</a> / ' + (body ? '<a href="body-care.html">Bodycare</a> / ' + 'Unwritten Collection / ' : '<a href="shop.html">Perfume</a> / <a href="shop.html?show=' + (p.type === 'gift' ? 'gifts">Gifts &amp; Sets' : 'full">Full Size') + '</a> / ') + esc(p.name);
    var notes = has ? '<details><summary>Notes</summary><div class="in"><dl><dt>Top notes:</dt><dd>' + n.top.join(', ') + '</dd><dt>Heart notes:</dt><dd>' + n.heart.join(', ') + '</dd><dt>Base notes:</dt><dd>' + n.base.join(', ') + '</dd></dl></div></details>' : p.scent ? '<details><summary>Notes</summary><div class="in">Lead note: ' + esc(p.scent) + '</div></details>' : '';
    var ing = body ? '<details><summary>Ingredient list</summary><div class="in">' + (p.ingredients ? esc(p.ingredients) : 'For the full ingredient list of this scent, <a href="' + L.wa('Hi Legendary, may I have the ingredient list for ' + p.name + '?') + '" target="_blank" rel="noopener"><u>message us on WhatsApp</u></a>.') + '</div></details>' : '';
    var qty = '<div class="qty"><button data-step="-1" aria-label="One less">−</button><input type="number" min="1" max="20" value="1" aria-label="Quantity"><button data-step="1" aria-label="One more">+</button></div>';
    var buy = s === 'sold' ? '<p class="stock">This one is out of stock right now. Message us and we will let you know when it is back.</p><a class="btn wide" target="_blank" rel="noopener" href="' + L.wa('Hi Legendary, please let me know when ' + p.name + ' is back in stock.') + '">ASK ON WHATSAPP</a>'
      : s === 'teaser' ? '<button class="btn wide" disabled>COMING ' + esc(C.launchLabel.toUpperCase()) + '</button>'
      : s === 'preorder' ? qty + '<button class="btn" id="buy-add">PRE-ORDER</button>'
      : qty + '<button class="btn dark" id="buy-add">ADD TO CART</button><button class="btn wide" id="buy-now">BUY IT NOW</button>';
    var note = function (img, k, arr) { return '<div class="note"><img src="img/banners/' + img + '" alt="' + k + ' notes" loading="lazy">' + (arr ? '<p>' + arr.join(', ') + '</p>' : '') + '</div>'; };
    var right = p.accords ? '<h3 class="tag">Accords</h3>' + L.radar([p], { line: '#b3a49e', text: '#2a1311', colors: ['#4A1D21'], dots: true }) +
        '<h3 class="tag">Gender lean</h3><div class="rows">' + L.lean(p) + '</div><h3 class="tag">Strength</h3><div class="rows str"><div class="split"><span>Longevity</span><span>around ' + p.hours + ' hours</span></div>' + L.meter(p) + '<div class="split" style="margin-top:1.4rem"><span>Sillage</span><span>' + L.sill[p.sillage] + '</span></div>' + L.segs(p) + '</div><h3 class="tag">Best for</h3><div class="rows best">' + L.chips(p) + '</div>'
      : p.included && p.included.length ? '<h3 class="tag">What\'s inside</h3><div class="inside">' + p.included.map(function (i) { return '<div><b>' + esc(i.label) + '</b>' + esc(i.detail) + '</div>'; }).join('') + '</div>'
      : '<h3 class="tag">' + esc(p.family || 'Notes') + '</h3><div class="inside"><div>' + esc(p.description) + '</div></div>';
    var usp = body ? '<section class="usp"><img src="img/banners/honey.jpg" alt="Honey and cream" loading="lazy"><div><h3>Double honey care</h3><p>Honey has been used to care for skin for centuries. We chose two: Manuka Honey from New Zealand and Black Bee Honey from France. Together, they help soften and nourish dry hands, leaving them feeling smooth and comfortable from morning to night.</p></div></section>' +
      '<section class="usp flip"><div><h3>Brightening</h3><p>Niacinamide is one of skincare\'s most trusted ingredients, usually found in face serums. We added it to our hand cream to help brighten dull-looking hands and even out skin tone over time, because your hands deserve the same care as your face.</p></div><img src="img/banners/hand.jpg" alt="Hand cream on the back of a hand" loading="lazy"></section>' : '';
    var scent = !body || has ? '<section class="scent"><div class="left">' + note('notes-top.jpg', 'Top', n.top) + note('notes-heart.jpg', 'Heart', n.heart) + note('notes-base.jpg', 'Base', n.base) + '<div class="note gift"><img src="img/banners/gifts.jpg" alt="Gifts with your order: gift bag, postcards, stickers and a free sample" loading="lazy"></div></div><div class="profile">' + right + '</div></section>' : '';
    var more = L.products.filter(function (x) { return x.id !== p.id && x.type === p.type && L.buyable(x); }).slice(0, 4);
    main.innerHTML = '<section class="pdp"><div class="shot"><img src="' + p.image + '" alt="' + esc(p.name + ', ' + p.size) + '"></div><div class="info"><nav class="crumbs" aria-label="Breadcrumb">' + crumbs + '</nav><h1>' + esc(p.name) + '</h1><p class="size">' + esc(p.pdpSize) + '<b>' + rm(p.price) + (p.compareAt ? '<s><span class="sr">Usual price </span>' + rm(p.compareAt) + '</s>' : '') + '</b></p><p class="copy">' + esc(p.description) + '</p><div class="acc">' + ing + notes + '</div><div class="buy">' + buy + '</div></div></section>' +
      '<div class="more"><h2>More details</h2></div>' + usp + scent + (more.length ? '<section class="also"><h2>You may also like</h2><div class="grid">' + cards(more) + '</div></section>' : '');
    var input = $('.qty input'), val = function () { return Math.max(1, Math.min(20, parseInt(input.value, 10) || 1)); };
    $$('.qty button').forEach(function (b) { b.addEventListener('click', function () { input.value = Math.max(1, Math.min(20, val() + +b.dataset.step)); }); });
    if (input) input.addEventListener('change', function () { input.value = val(); });
    if ($('#buy-add')) $('#buy-add').addEventListener('click', function () { L.add(p.id, val()); });
    if ($('#buy-now')) $('#buy-now').addEventListener('click', function () { L.add(p.id, val(), true); location.href = 'checkout.html'; });
  };

  pages.compare = function () {
    var all = L.perfumes.filter(L.comparable), colors = ['#E0B65C', '#D9738C', '#6CC3A5'];
    function draw() {
      var ids = L.compared(), used = ids.slice();
      all.forEach(function (p) { if (used.length < 3 && used.indexOf(p.id) < 0) used.push(p.id); });
      var ps = used.map(L.find);
      var row = function (label, f, plain) { return '<tr' + (plain ? ' class="plain"' : '') + '><th scope="row" class="lab"><span>' + label + '</span></th>' + ps.map(function (p) { return '<td>' + f(p) + '</td>'; }).join('') + '</tr>'; };
      var mini = function (f) { return function (p) { return '<div class="mini">' + f(p) + '</div>'; }; };
      main.innerHTML = '<div class="compare"><div class="cmp-radar">' + L.radar(ps, { line: 'rgba(255,255,255,.45)', text: '#fff', colors: colors }) + '<ul>' + ps.map(function (p, i) { return '<li><i style="background:' + colors[i] + '"></i>' + esc(p.name) + '</li>'; }).join('') + '</ul></div><div class="cmp-wrap"><table class="cmp-table"><tbody><tr class="top"><td class="lab"></td>' +
        ps.map(function (p, i) { return '<td><a href="' + L.url(p) + '"><img src="' + p.image + '" alt="' + esc(p.name) + '"></a><span class="pick"><select data-i="' + i + '" aria-label="Perfume ' + (i + 1) + '">' + all.map(function (x) { return '<option value="' + x.id + '"' + (x.id === p.id ? ' selected' : '') + (x.id !== p.id && used.indexOf(x.id) > -1 ? ' disabled' : '') + '>' + esc(x.name) + '</option>'; }).join('') + '</select></span></td>'; }).join('') + '</tr>' +
        row('Price', function (p) { return rm(p.price) + ' • ' + p.ml + ' ml'; }) + row('Family', function (p) { return esc(p.family); }) + row('Top<br>note', function (p) { return p.notes.top.join(', '); }) + row('Heart<br>note', function (p) { return p.notes.heart.join(', '); }) + row('Base<br>note', function (p) { return p.notes.base.join(', '); }) +
        row('Gender<br>lean', mini(L.lean), true) + row('Longevity', mini(function (p) { return '<b>Around ' + p.hours + ' hours</b>' + L.meter(p); }), true) + row('Sillage', mini(function (p) { var s = L.sill[p.sillage]; return '<b>' + s[0].toUpperCase() + s.slice(1) + '</b>' + L.segs(p) + '<div class="scale"><span>Weak</span><span>Strong</span></div>'; }), true) + row('Best<br>for', mini(L.chips), true) +
        '<tr class="plain"><td class="lab"></td>' + ps.map(function (p) { return '<td><button class="btn" data-add="' + p.id + '"' + (L.buyable(p) ? '' : ' disabled') + '>' + (L.buyable(p) ? 'ADD TO CART' : 'SOLD OUT') + '</button></td>'; }).join('') + '</tr></tbody></table></div></div>';
      $$('.pick select').forEach(function (s) { s.addEventListener('change', function () { used[+s.dataset.i] = s.value; L.setCompare(used.slice()); draw(); $$('.pick select')[+s.dataset.i].focus(); }); });
    }
    draw();
  };

  var statusChip = function (s) { return '<span class="chip">' + L.icon.truck + esc(s) + '</span>'; };
  pages.membership = function () {
    var M = L.member, tabs = $$('.tabs button'), pane = $('#pane');
    function hello() { var n = (M.profile().name || '').trim().split(/\s+/)[0]; $('.banner h1').textContent = n ? 'Hi, ' + n : 'Hi, there'; }
    function rewards() {
      var pts = M.points(), k = M.tier(), gifts = C.tiers.filter(function (t, i) { return t.gift && i <= k; }), sp = M.spend(), next = C.tiers[k + 1], open = M.claims().filter(function (c) { return !c.used; }), claimed = M.claims().map(function (c) { return c.id; });
      return '<div class="box points"><div><img src="img/ui/ld.png" alt="" width="98" height="72"><strong>' + pts + ' Points</strong></div><div class="track" style="display:block"><i style="width:' + (next ? Math.min(100, sp / next.from * 100) : 100) + '%"></i></div><p>' + (next ? 'Spend RM ' + (next.from - sp).toFixed(2) + ' more to reach ' + next.name : 'You have reached our highest tier') + '</p></div>' +
        '<h2>Membership tier</h2><div class="tiers">' + C.tiers.map(function (t, i) { return '<div class="box"><div class="t"><span>' + t.name + '</span>' + (i === k ? 'Your Tier' : '') + '</div><b>' + t.title + '</b><em>RM 1 = 1 point</em>' + (t.perks.length ? '<ul>' + t.perks.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : '') + '</div>'; }).join('') + '</div>' +
        '<h2>Your rewards</h2><div class="box mine">' + (open.length || gifts.length ? '<ul>' + gifts.map(function (t) { return '<li><b>' + t.gift + '</b><span>Unlocked at ' + t.name + '</span></li>'; }).join('') + open.map(function (c) { var v = voucher(c.id); return '<li><b>' + v.name + '</b><span>' + (v.minSpend ? 'Min spend RM' + v.minSpend : 'Ready to use at checkout') + '</span></li>'; }).join('') + '</ul>' : 'You currently have no rewards.') + '</div>' +
        '<h2>Rewards redemption</h2><div class="vouchers">' + C.vouchers.map(function (v) {
          var got = v.once && claimed.indexOf(v.id) > -1, togo = Math.max(0, v.points - pts);
          return '<div class="box voucher"><div class="art" style="background-image:url(' + v.art + ');background-position:center ' + (v.once ? 'bottom' : 'center') + '"><div>RM' + v.off + ' off' + (v.minSpend ? '<small>with a min spend<br>of RM' + v.minSpend + '</small>' : '') + '</div></div><b>' + v.name + '</b><div class="track"><i style="width:' + (v.points ? Math.min(100, pts / v.points * 100) : 100) + '%"></i></div><div class="split"><strong>' + (v.points ? v.points + ' pts' : 'Free') + '</strong><span>' + (got ? 'Redeemed' : togo ? togo + ' pts to go' : '') + '</span></div><button class="btn" data-v="' + v.id + '">View Details</button></div>';
        }).join('') + '</div>';
    }
    function voucher(id) { return C.vouchers.filter(function (v) { return v.id === id; })[0]; }
    function orders() {
      var o = M.orders(); if (!o.length) return '<div class="box mine" style="margin-top:2.4rem">You have no orders yet.</div>';
      return '<div class="box orders">' + o.map(function (x, i) {
        var a = x.address;
        return '<details' + (i ? '' : ' open') + '><summary><span>' + fmt(x.date) + '</span><b>' + esc(x.ref) + '</b>' + statusChip(x.status) + '<span>' + rm(x.total) + '</span></summary><div class="body"><div class="cols"><div><h3>Items</h3><ul>' + x.items.map(function (l) { return '<li><span>' + esc(l.name) + ' x ' + l.qty + '</span><span>' + rm(l.price * l.qty) + '</span></li>'; }).join('') + (x.discount ? '<li><span>Voucher</span><span>−' + rm(x.discount) + '</span></li>' : '') + '</ul></div><div><h3>Deliver to</h3>' + [a.name, a.line1, a.line2, a.postcode + ' ' + a.city, a.state + ', Malaysia'].filter(Boolean).map(function (t) { return esc(t).toUpperCase(); }).join('<br>') + '<br><br>' + esc(a.email) + '<br>' + esc(a.phone) + '</div></div><div class="ship">' + (x.tracking ? L.icon.truck + 'DHL eCommerce &nbsp; ' + esc(x.tracking) + '<a class="btn" target="_blank" rel="noopener" href="https://www.dhl.com/my-en/home/tracking.html?tracking-id=' + encodeURIComponent(x.tracking) + '">TRACK</a>' : 'Tracking will appear here once your order ships.') + '</div></div></details>';
      }).join('') + '</div>';
    }
    function profile() {
      var p = M.profile(), v = function (k) { return ' value="' + esc(p[k] || '') + '"'; }, months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      return '<div class="box profile-box"><form class="form" id="pf"><label>Name<input name="name" autocomplete="name" required maxlength="60"' + v('name') + '></label><label>Email<input name="email" type="email" autocomplete="email"' + v('email') + '></label><label>Phone<input name="phone" type="tel" autocomplete="tel"' + v('phone') + '></label><label>Birthday month<select name="birthday"><option value="">Choose a month</option>' + months.map(function (m, i) { return '<option value="' + (i + 1) + '"' + (+p.birthday === i + 1 ? ' selected' : '') + '>' + m + '</option>'; }).join('') + '</select></label><p class="hint full">Your details are saved in this browser only.</p><div><button class="btn">Save profile</button></div></form></div>';
    }
    var view = { rewards: rewards, orders: orders, profile: profile };
    function go(t) { tabs.forEach(function (b) { var on = b.dataset.tab === t; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; }); pane.innerHTML = view[t](); pane.setAttribute('aria-labelledby', 'tab-' + t); history.replaceState(null, '', t === 'rewards' ? 'membership.html' : '?tab=' + t); }
    tabs.forEach(function (b, i) { b.addEventListener('click', function () { go(b.dataset.tab); }); b.addEventListener('keydown', function (e) { var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? 2 : 0; if (d) { var n = tabs[(i + d) % 3]; go(n.dataset.tab); n.focus(); } }); });
    pane.addEventListener('submit', function (e) { e.preventDefault(); L.store.set('profile', Object.fromEntries(new FormData(e.target))); hello(); L.toast('Profile saved'); });
    var dlg = $('#voucher');
    pane.addEventListener('click', function (e) {
      var b = e.target.closest('[data-v]'); if (!b) return; var v = voucher(b.dataset.v), got = v.once && M.claims().some(function (c) { return c.id === v.id; }), can = !got && M.points() >= v.points;
      dlg.innerHTML = '<h2>' + v.name + '</h2><p>RM' + v.off + ' off your order' + (v.minSpend ? ' when you spend RM' + v.minSpend + ' or more' : '') + '. ' + (v.points ? 'Costs ' + v.points + ' points.' : 'Free for every member, once.') + ' One voucher per order, chosen at checkout.</p><button class="btn" id="redeem"' + (can ? '' : ' disabled') + '>' + (got ? 'Already redeemed' : can ? 'Redeem' : (v.points - M.points()) + ' points to go') + '</button><button class="btn line" id="shut">Close</button>';
      dlg.showModal(); $('#shut').onclick = function () { dlg.close(); };
      $('#redeem').onclick = function () { var c = M.claims(); c.push({ id: v.id, points: v.points, used: false }); L.store.set('claims', c); dlg.close(); go('rewards'); L.toast(v.name + ' added to your rewards'); };
    });
    hello(); go(view[L.params.get('tab')] ? L.params.get('tab') : 'rewards');
  };

  pages.checkout = function () {
    var M = L.member, box = $('#checkout'), p = M.profile(), last = L.store.get('address', {}), chosen = '';
    var v = function (k) { return ' value="' + esc(last[k] || p[k] || '') + '"'; };
    var open = function () { return M.claims().filter(function (c) { return !c.used; }); }, vo = function (id) { return C.vouchers.filter(function (x) { return x.id === id; })[0]; };
    function money() { var s = L.subtotal(), d = chosen && s >= vo(chosen).minSpend ? Math.min(s, vo(chosen).off) : 0; return { sub: s, off: d, total: s - d }; }
    function items() { return L.cart().map(function (l) { var x = L.find(l.id); return { id: x.id, name: x.name, qty: l.qty, price: x.price, pre: L.state(x) === 'preorder' }; }); }
    function sum() {
      if (!$('.sum')) return; if (!L.cart().length) return empty();
      if (chosen && L.subtotal() < vo(chosen).minSpend) chosen = '';
      var m = money();
      $('.sum').innerHTML = '<h2>Your order</h2>' + items().map(function (i) { return '<div class="tot"><span>' + esc(i.name) + ' x ' + i.qty + (i.pre ? ' (pre-order)' : '') + '</span><span>' + rm(i.price * i.qty) + '</span></div>'; }).join('') +
        (open().length ? '<label class="hint">Voucher<select id="vou"><option value="">No voucher</option>' + open().map(function (c) { var x = vo(c.id), bad = m.sub < x.minSpend; return '<option value="' + c.id + '"' + (c.id === chosen ? ' selected' : '') + (bad ? ' disabled' : '') + '>' + x.name + (bad ? ' (min spend RM' + x.minSpend + ')' : '') + '</option>'; }).join('') + '</select></label>' : '') +
        (m.off ? '<div class="tot"><span>Voucher</span><span>−' + rm(m.off) + '</span></div>' : '') + '<div class="tot"><span>Shipping within Malaysia</span><span>Free</span></div><div class="tot big"><span>Total</span><span>' + rm(m.total) + '</span></div><button class="btn" form="cf" name="how" value="test">PLACE TEST ORDER</button><button class="btn line" form="cf" name="how" value="wa">SEND ORDER ON WHATSAPP</button>';
      if ($('#vou')) $('#vou').onchange = function () { chosen = this.value; sum(); };
    }
    function empty() { box.innerHTML = '<div class="empty" style="grid-column:1/-1"><h1>Your bag is empty</h1><a class="btn" href="shop.html">Shop all perfume</a></div>'; }
    if (!L.cart().length) return empty();
    var states = ['Johor', 'Kedah', 'Kelantan', 'Kuala Lumpur', 'Labuan', 'Melaka', 'Negeri Sembilan', 'Pahang', 'Penang', 'Perak', 'Perlis', 'Putrajaya', 'Sabah', 'Sarawak', 'Selangor', 'Terengganu'];
    box.innerHTML = '<div><h1>Checkout</h1><p class="notice"><b>Online payment is not connected yet.</b> A test order is saved in this browser only and nothing is charged. To place a real order, send it to us on WhatsApp.</p><form class="form" id="cf"><label>Full name<input name="name" autocomplete="name" required' + v('name') + '></label><label>Email<input name="email" type="email" autocomplete="email" required' + v('email') + '></label><label>Phone<input name="phone" type="tel" autocomplete="tel" required pattern="[0-9+ \\-]{8,16}" title="A phone number, for example 012 345 6789"' + v('phone') + '></label><label>Postcode<input name="postcode" inputmode="numeric" autocomplete="postal-code" required pattern="[0-9]{5}" title="Five digits"' + v('postcode') + '></label><label class="full">Address<input name="line1" autocomplete="address-line1" required' + v('line1') + '></label><label class="full">Apartment, taman (optional)<input name="line2" autocomplete="address-line2"' + v('line2') + '></label><label>City<input name="city" autocomplete="address-level2" required' + v('city') + '></label><label>State<select name="state" required autocomplete="address-level1"><option value="">Choose a state</option>' + states.map(function (s) { return '<option' + (last.state === s ? ' selected' : '') + '>' + s + '</option>'; }).join('') + '</select></label></form></div><aside class="box sum" aria-label="Order summary"></aside>';
    sum(); document.addEventListener('cart', sum);
    $('#cf').addEventListener('submit', function (e) {
      e.preventDefault(); var a = Object.fromEntries(new FormData(e.target)); delete a.how; var m = money(), it = items();
      L.store.set('address', a);
      if (e.submitter && e.submitter.value === 'wa') {
        window.open(L.wa('Hi Legendary! I would like to order:\n' + it.map(function (i) { return '- ' + i.name + ' x ' + i.qty + (i.pre ? ' (pre-order)' : '') + ' = ' + rm(i.price * i.qty); }).join('\n') + (m.off ? '\nVoucher: ' + vo(chosen).name : '') + '\nTotal: ' + rm(m.total) + '\n\nDeliver to:\n' + [a.name, a.line1, a.line2, a.postcode + ' ' + a.city, a.state, a.phone, a.email].filter(Boolean).join('\n')), '_blank', 'noopener');
        L.toast('Your order is ready in WhatsApp. Press send there to finish.'); return;
      }
      var rnd = function () { var s = '', k = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; for (var i = 0; i < 4; i++) s += k[Math.floor(Math.random() * k.length)]; return s; };
      var mult = +p.birthday === new Date().getMonth() + 1 ? C.tiers[M.tier()].birthday : 1, orders = M.orders();
      var order = { ref: 'LG-' + rnd() + '-' + rnd(), date: new Date().toISOString(), status: it.some(function (i) { return i.pre; }) ? 'pre-order' : 'to ship', items: it, discount: m.off, total: m.total, points: Math.floor(m.total * mult), address: a, test: true };
      orders.unshift(order); L.store.set('orders', orders);
      if (m.off) { var used = false; L.store.set('claims', M.claims().map(function (c) { if (!used && !c.used && c.id === chosen) { used = true; c.used = true; } return c; })); }
      if (!p.name) L.store.set('profile', { name: a.name, email: a.email, phone: a.phone });
      document.removeEventListener('cart', sum); L.emptyCart();
      box.innerHTML = '<div class="empty" style="grid-column:1/-1"><h1>Test order saved</h1><p>' + order.ref + ' · ' + rm(order.total) + ' · ' + order.points + ' points added</p><p class="hint">No payment was taken and nothing will be sent.</p><a class="btn" href="membership.html?tab=orders">See your orders</a></div>'; window.scrollTo(0, 0);
    });
  };

  pages.locations = function () {
    var sel = $('.filter select'), list = $('.loc-list'), det = $('.loc-map'), regions = L.stores.map(function (s) { return s.region; }).filter(function (r, i, a) { return a.indexOf(r) === i; });
    sel.innerHTML = '<option>All</option>' + regions.map(function (r) { return '<option>' + esc(r) + '</option>'; }).join('');
    function show(s) {
      $$('button', list).forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.id === s.id); });
      det.innerHTML = '<iframe title="Map of ' + esc(s.name) + '" referrerpolicy="no-referrer-when-downgrade" src="' + L.mapSrc(s.mapQuery) + '"></iframe><div class="d"><span class="region">' + esc(s.region) + '</span><h3>' + esc(s.name) + '</h3><ul><li>' + L.icon.pin + esc(s.address) + '</li>' + (s.phone ? '<li>' + L.icon.phone + '<a href="tel:' + s.phone.replace(/\s/g, '') + '">' + esc(s.phone) + '</a></li>' : '') + (s.hours || []).map(function (h) { return '<li>' + L.icon.clock + esc(h) + '</li>'; }).join('') + '</ul><div class="go2"><a class="btn dark" target="_blank" rel="noopener" href="' + L.mapGo(s.mapQuery) + '">Get directions ↗</a><a class="btn line" target="_blank" rel="noopener" href="' + L.wa('Hi Legendary, I have a question about your ' + s.name + ' store.') + '">Ask us</a></div></div>';
    }
    function draw() {
      var l = L.stores.filter(function (s) { return sel.value === 'All' || s.region === sel.value; });
      list.innerHTML = l.map(function (s) { return '<button data-id="' + s.id + '" aria-pressed="false"><img src="' + s.image + '" alt=""><span><span class="region">' + esc(s.region) + '</span><h3>' + esc(s.name) + '</h3><p>' + esc(s.address) + '</p><p class="h">' + esc((s.hours || [])[0] || '') + '</p></span></button>'; }).join('');
      list.scrollTop = 0; show(l[0]);
    }
    list.addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) { show(L.stores.filter(function (s) { return s.id === b.dataset.id; })[0]); if (innerWidth <= 900) det.scrollIntoView({ block: 'center' }); } });
    sel.addEventListener('change', draw); draw();
    $('.sellers ul').innerHTML = L.partners.map(function (p) { return '<li><img src="' + p.logo + '" alt="' + esc(p.name) + '"></li>'; }).join('');
  };

  pages.contact = function () {
    var o = C.office; $('.find h2').textContent = o.name; $('.find .addr').textContent = o.address; $('.find iframe').src = L.mapSrc(o.mapQuery); $('#dir').href = L.mapGo(o.mapQuery); $('#wa1').href = $('#wa2').href = L.wa();
    $('.ask').addEventListener('submit', function (e) { e.preventDefault(); var f = Object.fromEntries(new FormData(e.target)); window.open(L.wa(f.message + '\n\nFrom ' + f.name + ' (' + f.email + ')'), '_blank', 'noopener'); $('.ask .ok').textContent = 'Your message is ready in WhatsApp. Press send there to reach us.'; });
  };

  function blocks(list) {
    var seen = false;
    return list.map(function (b) {
      switch (b.t) {
        case 'lead': return '<p class="lead">' + md(b.text) + '</p>';
        case 'p': return '<p>' + md(b.text) + '</p>';
        case 'h2': return '<h2>' + md(b.text) + '</h2>';
        case 'h3': return '<h3>' + md(b.text) + '</h3>';
        case 'ul': case 'ol': return '<' + b.t + '>' + b.items.map(function (i) { return '<li>' + md(typeof i === 'string' ? i : i.text || '') + '</li>'; }).join('') + '</' + b.t + '>';
        case 'refs': return '<ol class="refs">' + b.items.map(function (i) { return '<li>' + md(i) + '</li>'; }).join('') + '</ol>';
        case 'quote': return '<blockquote>' + md(b.text) + '</blockquote>';
        case 'tip': return '<p class="tip">' + (b.title ? '<b>' + md(b.title) + '</b><br>' : '') + md(b.text) + '</p>';
        case 'image': seen = true; return '<figure><img src="' + b.src + '" alt="' + esc(b.alt || '') + '" loading="lazy">' + (b.caption ? '<figcaption>' + md(b.caption) + '</figcaption>' : '') + '</figure>';
        case 'table': return '<div class="tw"><table><thead><tr>' + b.head.map(function (h) { return '<th>' + md(h) + '</th>'; }).join('') + '</tr></thead><tbody>' + b.rows.map(function (r) { return '<tr>' + r.map(function (c) { return '<td>' + md(c) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
        case 'faq': return faq(b.items);
        case 'cta': return '<p><a class="btn" href="' + b.to + '">' + esc(b.label) + '</a></p>';
      } return '';
    }).join('');
  }
  var faq = function (items) { return items.map(function (i) { return '<details><summary>' + md(i.q) + '</summary><p>' + md(i.a) + '</p></details>'; }).join(''); };
  pages.blogs = function () { $('.posts').innerHTML = L.posts.map(function (p) { return '<a href="blog.html?slug=' + p.slug + '"><div class="ph"><img src="' + p.card + '" alt="" loading="lazy"></div><p class="meta">' + esc(p.category) + ' · ' + fmt(p.published) + '</p><h2>' + esc(p.cardTitle) + '</h2><p>' + esc(p.excerpt) + '</p></a>'; }).join(''); };
  pages.blog = function () {
    var p = L.posts.filter(function (x) { return x.slug === L.params.get('slug'); })[0]; if (!p) { main.innerHTML = '<div class="empty"><p>We could not find that article.</p><a class="btn" href="blogs.html">All blogs</a></div>'; return; }
    setTitle(p.title, p.excerpt);
    main.innerHTML = '<article class="article"><p class="crumbs"><a href="blogs.html">Blogs</a> / ' + esc(p.category) + '</p><h1>' + esc(p.title) + '</h1><p class="meta">' + fmt(p.published) + (p.minutes ? ' · ' + p.minutes + ' min read' : '') + '</p><img class="hero-img" src="' + p.hero + '" alt="' + esc(p.heroAlt || '') + '">' + blocks(p.body) + '</article>';
  };
  pages.policy = function () {
    var p = L.policies.filter(function (x) { return x.slug === L.params.get('p'); })[0] || L.policies[0]; setTitle(p.title, p.intro);
    main.innerHTML = '<article class="article"><h1>' + esc(p.title) + '</h1><p>' + esc(p.intro) + '</p><p class="meta">Updated ' + esc(p.updated) + '</p>' + blocks(p.body) + '</article>';
  };
  pages.faq = function () { main.innerHTML = '<article class="article"><h1>Frequently asked questions</h1>' + L.faq.map(function (g) { return '<h2>' + esc(g.title || g.name || g.heading) + '</h2>' + faq(g.items); }).join('') + '</article>'; };

  if (pages[L.page]) pages[L.page]();
  L.drawCompare();
})();
