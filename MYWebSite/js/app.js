// ===== Al-Najm Mobile - main app v8 (Auth + Deposit + Cart + Multi-WhatsApp) =====
(function () {
  const STORE_KEY = 'alnajm_data_v1';
  const CART_KEY = 'alnajm_cart_v1';
  const ORDERS_KEY = 'alnajm_orders_v1';
  const CUST_AUTH = 'alnajm_cust_auth';

  function loadData() {
    let d;
    try { d = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); } catch (e) { d = null; }
    if (!d) d = JSON.parse(JSON.stringify(window.DEFAULT_DATA));
    d = mergeDefaults(d, window.DEFAULT_DATA);
    return d;
  }
  function mergeDefaults(cur, def) {
    if (typeof def !== 'object' || def === null || Array.isArray(def)) return cur !== undefined ? cur : def;
    const out = Array.isArray(cur) ? [...(cur||[])] : { ...(cur||{}) };
    for (const k of Object.keys(def)) out[k] = mergeDefaults(cur ? cur[k] : undefined, def[k]);
    return out;
  }

  const DATA = loadData();
  const I18N = window.I18N;
  let currentLang = localStorage.getItem('alnajm_lang') || 'ar';
  let activeCat = 'all';
  let CART = loadCart();
  let CURRENT_CUSTOMER = loadCustomer();
  let PENDING_DEPOSIT = null; // { product?, cart? }

  function loadCart() { try { return JSON.parse(localStorage.getItem(CART_KEY) || '[]'); } catch (e) { return []; } }
  function saveCart() { localStorage.setItem(CART_KEY, JSON.stringify(CART)); renderCart(); updateCartCount(); }
  function loadCustomer() { try { return JSON.parse(localStorage.getItem(CUST_AUTH) || 'null'); } catch (e) { return null; } }
  function saveCustomer(c) { if (c) localStorage.setItem(CUST_AUTH, JSON.stringify(c)); else localStorage.removeItem(CUST_AUTH); CURRENT_CUSTOMER = c; renderCustomerAuth(); }

  function updateCartCount() {
    const el = document.getElementById('cartCount');
    if (el) {
      const n = CART.reduce((a, c) => a + c.qty, 0);
      el.textContent = n;
      el.style.display = n > 0 ? 'flex' : 'none';
    }
  }

  // ====== Theme ======
  function applyTheme() {
    const c = DATA.brand.colors;
    const root = document.documentElement.style;
    root.setProperty('--red', c.primary);
    root.setProperty('--red-dark', c.primaryDark);
    root.setProperty('--red-darker', c.primaryDarker);
    root.setProperty('--gold', c.gold);
    root.setProperty('--gold-light', c.goldLight || '#f0c14b');
    root.setProperty('--bg', c.bg);
    root.setProperty('--bg-alt', c.bgAlt);
    root.setProperty('--ink', c.text);
    const logo = document.getElementById('brandLogo');
    if (logo && DATA.brand.logo_url) logo.src = DATA.brand.logo_url;
    const body = document.body;
    body.style.backgroundColor = DATA.brand.page_bg_color || c.bg;
    body.style.backgroundImage = '';
    if (DATA.brand.page_bg_url) {
      body.style.backgroundImage = `url(${DATA.brand.page_bg_url})`;
      body.style.backgroundSize = 'cover'; body.style.backgroundAttachment = 'fixed';
    } else if (DATA.brand.page_bg_pattern && DATA.brand.page_bg_pattern !== 'none') {
      const patterns = {
        dots: 'radial-gradient(circle, rgba(0,0,0,0.08) 1px, transparent 1px)',
        grid: 'linear-gradient(rgba(0,0,0,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.04) 1px, transparent 1px)',
        lines: 'repeating-linear-gradient(45deg, transparent 0, transparent 14px, rgba(0,0,0,0.03) 14px, rgba(0,0,0,0.03) 15px)'
      };
      body.style.backgroundImage = patterns[DATA.brand.page_bg_pattern];
    }
    const hero = document.querySelector('.hero');
    if (hero) hero.style.background = DATA.brand.hero_bg_url ? `linear-gradient(rgba(0,0,0,.65), rgba(0,0,0,.75)), url(${DATA.brand.hero_bg_url}) center/cover` : '';
    if (DATA.sections) {
      const map = { features: 'features', phones: 'phones', accessories: 'accessories', services: 'services', about: 'about', contact: 'contact', featured: 'featured' };
      Object.entries(map).forEach(([k, id]) => {
        const el = document.getElementById(id);
        if (el) el.style.display = (DATA.sections[k] !== false) ? '' : 'none';
      });
    }
  }

  // ====== i18n ======
  function getPath(obj, path) { return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj); }
  function applyBinds() {
    document.querySelectorAll('[data-bind]').forEach(el => {
      const path = el.getAttribute('data-bind');
      const langSuffix = currentLang === 'ar' ? '_ar' : '_en';
      let p = path;
      if (!p.endsWith('_ar') && !p.endsWith('_en')) p = path + langSuffix;
      const v = getPath(DATA, p);
      if (v !== undefined) el.innerHTML = v;
    });
    document.querySelectorAll('.brand-text h1').forEach(el => el.textContent = currentLang === 'ar' ? DATA.brand.name_ar : DATA.brand.name_en);
    document.querySelectorAll('.brand-text small').forEach(el => el.textContent = currentLang === 'ar' ? DATA.brand.name_en : DATA.brand.name_ar);
    document.querySelectorAll('.t-i').forEach(el => el.textContent = currentLang === 'ar' ? DATA.brand.sub_tagline_ar : DATA.brand.sub_tagline_en);
    document.querySelectorAll('footer h3').forEach(el => el.textContent = currentLang === 'ar' ? DATA.brand.name_ar : DATA.brand.name_en);
    document.querySelectorAll('footer [data-i18n="footTag"]').forEach(el => el.textContent = currentLang === 'ar' ? DATA.brand.tagline_ar : DATA.brand.tagline_en);
    const heroBadge = document.querySelector('[data-i18n="heroBadge"]');
    if (heroBadge) heroBadge.textContent = currentLang === 'ar' ? DATA.hero.badge_ar : DATA.hero.badge_en;
    const heroTitle = document.querySelector('[data-i18n="heroTitle"]');
    if (heroTitle) heroTitle.innerHTML = currentLang === 'ar' ? DATA.hero.title_ar : DATA.hero.title_en;
    const heroDesc = document.querySelector('[data-i18n="heroDesc"]');
    if (heroDesc) heroDesc.textContent = currentLang === 'ar' ? DATA.hero.desc_ar : DATA.hero.desc_en;
    const cta1 = document.querySelector('[data-i18n="cta1"]');
    if (cta1) cta1.textContent = currentLang === 'ar' ? DATA.hero.cta1_ar : DATA.hero.cta1_en;
    const cta2 = document.querySelector('[data-i18n="cta2"]');
    if (cta2) cta2.textContent = currentLang === 'ar' ? DATA.hero.cta2_ar : DATA.hero.cta2_en;
  }

  function applyLang(lang) {
    currentLang = lang;
    localStorage.setItem('alnajm_lang', lang);
    const dict = I18N[lang];
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const k = el.getAttribute('data-i18n');
      if (dict[k] !== undefined) el.innerHTML = dict[k];
    });
    document.querySelectorAll('.lang-btn').forEach(b => b.classList.toggle('active', b.dataset.lang === lang));
    applyBinds();
    renderAll();
  }

  function renderAll() {
    renderFeatures();
    renderFeatured();
    renderPhones();
    renderAccessories();
    renderServices();
    renderAbout();
    renderContact();
    renderSocial();
    renderCustomerAuth();
    updateCartCount();
  }

  document.querySelectorAll('.lang-btn').forEach(btn => btn.addEventListener('click', () => applyLang(btn.dataset.lang)));

  // ====== Mobile menu ======
  const menuToggle = document.getElementById('menuToggle');
  const nav = document.getElementById('nav');
  if (menuToggle) {
    menuToggle.addEventListener('click', () => nav.classList.toggle('open'));
    nav.addEventListener('click', e => { if (e.target.tagName === 'A') nav.classList.remove('open'); });
  }

  // ====== Filters ======
  document.querySelectorAll('.filter-btn').forEach(b => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      activeCat = b.dataset.cat;
      renderPhones();
    });
  });

  function waLinkFor(phone) {
    const clean = (phone || '').replace(/[^0-9+]/g, '');
    return `https://wa.me/${clean.replace(/^\+/, '')}`;
  }

  // Send WhatsApp message to multiple numbers
  function sendWhatsAppToMany(numbers, message, imageBase64) {
    if (!numbers || !numbers.length) return;
    // Open first number with the message, rest are informational
    const first = numbers[0];
    let url = waLinkFor(first) + '?text=' + encodeURIComponent(message);
    window.open(url, '_blank');
    // For image, we attach it to the message URL (base64 can be large, so we just send text + path)
    if (imageBase64) {
      console.log('[WhatsApp] Image would be sent (length: ' + imageBase64.length + ')');
    }
    // Inform user about other numbers
    if (numbers.length > 1) {
      const others = numbers.slice(1).map(n => n.replace('+', '')).join(', ');
      setTimeout(() => {
        alert(currentLang === 'ar'
          ? 'تم فتح الواتساب على الرقم الأول. الرجاء إرسال نفس الرسالة يدوياً للأرقام: ' + others
          : 'WhatsApp opened on first number. Please send the same message to: ' + others);
      }, 500);
    }
  }

  // ====== Render ======
  function renderFeatures() {
    const grid = document.getElementById('featuresGrid');
    if (!grid) return;
    const isAr = currentLang === 'ar';
    grid.innerHTML = DATA.features.map(f => `
      <div class="feature">
        <div class="f-icon">${f.icon || '⭐'}</div>
        <h3>${isAr ? f.title_ar : f.title_en}</h3>
        <p>${isAr ? f.desc_ar : f.desc_en}</p>
      </div>
    `).join('');
  }

  function productCard(item, kind, opts = {}) {
    const isAr = currentLang === 'ar';
    const name = isAr ? item.name_ar : item.name_en;
    const desc = isAr ? item.desc_ar : item.desc_en;
    const price = item.price || '';
    const img = item.image ? `<img src="${item.image}" alt="${name}">` : (item.icon || '📱');
    const wa = waLinkFor(DATA.contact.whatsapp || DATA.contact.phones[0]);
    const msg = encodeURIComponent((isAr ? 'استفسار عن: ' : 'Inquiry about: ') + name);
    return `
      <div class="product" data-id="${item.id}" data-kind="${kind}">
        <div class="product-img">${img}</div>
        <div class="product-body">
          <div class="product-brand">${item.brand || (isAr ? 'إكسسوار' : 'Accessory')}</div>
          <div class="product-name">${name}</div>
          <div class="product-desc">${desc}</div>
          <div class="product-foot">
            <span class="product-price">${price}</span>
            <div style="display:flex;gap:6px;flex-wrap:wrap">
              <button class="product-cta" data-book-deposit="${item.id}" data-kind="${kind}" style="background:var(--gradient-red);color:#fff">💰 ${isAr ? 'حجز' : 'Book'}</button>
              <button class="product-cta" data-add-cart="${item.id}" data-kind="${kind}">🛒</button>
              <a class="product-cta" href="${wa}?text=${msg}" target="_blank" rel="noopener" style="background:#25D366">${isAr ? 'واتساب' : 'WA'}</a>
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function renderFeatured() {
    const grid = document.getElementById('featuredGrid');
    if (!grid) return;
    const items = DATA.featured || [];
    if (!items.length) { grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:#888;padding:30px">${currentLang === 'ar' ? 'لا توجد أرقام مميزة حالياً' : 'No featured items yet'}</p>`; return; }
    grid.innerHTML = items.map(it => productCard(it, 'featured')).join('');
    bindProductActions(grid);
  }
  function renderPhones() {
    const grid = document.getElementById('phonesGrid');
    if (!grid) return;
    const list = DATA.phones.filter(p => activeCat === 'all' || p.brand === activeCat);
    if (!list.length) { grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:#888;padding:40px">${I18N[currentLang].noProducts}</p>`; return; }
    grid.innerHTML = list.map(p => productCard(p, 'phone')).join('');
    bindProductActions(grid);
  }
  function renderAccessories() {
    const grid = document.getElementById('accessoriesGrid');
    if (!grid) return;
    if (!DATA.accessories.length) { grid.innerHTML = `<p style="grid-column:1/-1;text-align:center;color:#888;padding:40px">${I18N[currentLang].noAcc}</p>`; return; }
    grid.innerHTML = DATA.accessories.map(a => productCard(a, 'accessory')).join('');
    bindProductActions(grid);
  }
  function bindProductActions(scope) {
    scope = scope || document;
    scope.querySelectorAll('[data-add-cart]').forEach(b => b.addEventListener('click', e => {
      e.preventDefault(); addToCart(b.dataset.addCart, b.dataset.kind);
    }));
    scope.querySelectorAll('[data-book-deposit]').forEach(b => b.addEventListener('click', e => {
      e.preventDefault(); openDepositForProduct(b.dataset.bookDeposit, b.dataset.kind);
    }));
  }

  function renderServices() {
    const grid = document.getElementById('servicesGrid');
    if (!grid) return;
    const isAr = currentLang === 'ar';
    grid.innerHTML = DATA.services.map(s => `
      <div class="srv-card">
        <div class="srv-icon">${s.icon}</div>
        <h3>${isAr ? s.title_ar : s.title_en}</h3>
        <ul>${(isAr ? s.items_ar : s.items_en).map(it => `<li>${it}</li>`).join('')}</ul>
      </div>
    `).join('');
  }

  function renderAbout() {
    const isAr = currentLang === 'ar';
    const a = DATA.about;
    const aboutH2 = document.querySelector('#about h2');
    if (aboutH2) aboutH2.innerHTML = (isAr ? a.title_ar : a.title_en);
    const ps = document.querySelectorAll('#about p');
    if (ps[0]) ps[0].textContent = isAr ? a.p1_ar : a.p1_en;
    if (ps[1]) ps[1].textContent = isAr ? a.p2_ar : a.p2_en;
    const cardH3 = document.querySelector('.about-card h3');
    if (cardH3) cardH3.innerHTML = isAr ? a.why_title_ar : a.why_title_en;
    const cardP = document.querySelector('.about-card p');
    if (cardP) cardP.textContent = isAr ? a.why_desc_ar : a.why_desc_en;
    const cardBtn = document.querySelector('.about-card .btn');
    if (cardBtn) cardBtn.textContent = isAr ? a.why_btn_ar : a.why_btn_en;
    const pts = document.getElementById('aboutPoints');
    if (pts) pts.innerHTML = a.points.map(p => `<div class="ap"><span>${isAr ? p.text_ar : p.text_en}</span></div>`).join('');
  }

  function renderContact() {
    const isAr = currentLang === 'ar';
    const c = DATA.contact;
    const addrEl = document.getElementById('ctAddress');
    if (addrEl) addrEl.textContent = isAr ? c.address_ar : c.address_en;
    const phonesEl = document.getElementById('ctPhones');
    if (phonesEl) phonesEl.innerHTML = c.phones.map(p => `<li><a href="tel:${p}" dir="ltr">${p}</a></li>`).join('');
    const hoursEl = document.getElementById('ctHours');
    if (hoursEl) hoursEl.textContent = isAr ? c.hours_ar : c.hours_en;
    const ftAddr = document.getElementById('ftAddress');
    if (ftAddr) ftAddr.textContent = isAr ? c.address_ar : c.address_en;
    const ftPhones = document.getElementById('ftPhones');
    if (ftPhones) ftPhones.innerHTML = c.phones.slice(0, 2).map(p => `<li><a href="tel:${p}" dir="ltr">${p}</a></li>`).join('');
    const wa = document.getElementById('whatsBtn');
    if (wa) wa.href = waLinkFor(c.whatsapp || c.phones[0]);
    const mapWrap = document.getElementById('mapWrap');
    const mapFrame = document.getElementById('mapFrame');
    if (mapWrap && mapFrame) {
      if (c.map_enabled) {
        mapWrap.style.display = '';
        const lat = c.map_lat || 15.3694; const lng = c.map_lng || 44.1910; const zoom = c.map_zoom || 16;
        const delta = 0.005;
        const bbox = `${lng - delta}%2C${lat - delta}%2C${lng + delta}%2C${lat + delta}`;
        mapFrame.src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lng}`;
        const gmapLink = document.getElementById('gmapLink');
        if (gmapLink) gmapLink.href = `https://www.google.com/maps/dir/?api=1&destination=${lat}%2C${lng}&travelmode=driving`;
      } else { mapWrap.style.display = 'none'; }
    }
  }

  function renderSocial() {
    const isAr = currentLang === 'ar';
    const el = document.getElementById('footerSocial');
    if (!el) return;
    if (!DATA.social || !DATA.social.enabled) { el.innerHTML = ''; return; }
    const active = (DATA.social.links || []).filter(l => l.url && l.url.trim());
    el.innerHTML = active.map(l => `
      <a href="${l.url}" target="_blank" rel="noopener" class="social-link">
        <span class="s-icon">${l.icon || '🔗'}</span>
        <span class="s-label">${isAr ? l.label_ar : l.label_en}</span>
      </a>
    `).join('');
    if (!active.length) el.innerHTML = '';
  }

  // ====== Customer Auth ======
  function renderCustomerAuth() {
    const area = document.getElementById('customerAuthArea');
    if (!area) return;
    const isAr = currentLang === 'ar';
    if (CURRENT_CUSTOMER) {
      const initials = (CURRENT_CUSTOMER.name || '?').charAt(0);
      area.innerHTML = `
        <div class="customer-chip">
          <span class="c-avatar">${initials}</span>
          <span>${CURRENT_CUSTOMER.name}</span>
          <button id="custLogoutBtn" title="${isAr ? 'خروج' : 'Logout'}">✕</button>
        </div>
      `;
      document.getElementById('custLogoutBtn').addEventListener('click', e => {
        e.preventDefault();
        if (confirm(isAr ? 'تسجيل الخروج؟' : 'Logout?')) saveCustomer(null);
      });
    } else {
      area.innerHTML = `<a href="#" id="customerLoginBtn" class="admin-link" data-i18n="login_register">${isAr ? 'تسجيل الدخول' : 'Login'}</a>`;
      document.getElementById('customerLoginBtn').addEventListener('click', e => {
        e.preventDefault();
        openAuthModal('login');
      });
    }
  }

  function openAuthModal(tab) {
    tab = tab || 'login';
    const m = document.getElementById('customerAuthModal');
    m.style.display = 'flex';
    switchAuthTab(tab);
  }
  function closeAuthModal() { document.getElementById('customerAuthModal').style.display = 'none'; }
  function switchAuthTab(tab) {
    document.querySelectorAll('.auth-tab').forEach(t => t.classList.toggle('active', t.dataset.authTab === tab));
    document.getElementById('loginForm').style.display = tab === 'login' ? '' : 'none';
    document.getElementById('registerForm').style.display = tab === 'register' ? '' : 'none';
    document.getElementById('authTitle').setAttribute('data-i18n', tab === 'login' ? 'auth_login' : 'auth_register');
    document.getElementById('authTitle').textContent = I18N[currentLang][tab === 'login' ? 'auth_login' : 'auth_register'];
  }
  document.querySelectorAll('.auth-tab').forEach(t => t.addEventListener('click', () => switchAuthTab(t.dataset.authTab)));
  document.getElementById('authClose').addEventListener('click', closeAuthModal);
  document.getElementById('customerAuthModal').addEventListener('click', e => { if (e.target.id === 'customerAuthModal') closeAuthModal(); });

  document.getElementById('loginForm').addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const phone = fd.get('phone').trim();
    const pass = fd.get('pass');
    const customers = DATA.customers || [];
    const found = customers.find(c => c.phone === phone && c.pass === pass);
    if (found) {
      saveCustomer({ id: found.id, name: found.name, phone: found.phone });
      closeAuthModal();
      e.target.reset();
      toast(currentLang === 'ar' ? 'تم تسجيل الدخول ✓' : 'Logged in ✓', 'success');
      if (PENDING_DEPOSIT) {
        // continue with pending deposit
        setTimeout(() => {
          if (PENDING_DEPOSIT.type === 'product') showDepositProductStep(PENDING_DEPOSIT.product, PENDING_DEPOSIT.kind);
          else if (PENDING_DEPOSIT.type === 'cart') showDepositCartStep();
        }, 300);
      }
    } else {
      document.getElementById('loginErr').textContent = currentLang === 'ar' ? 'بيانات الدخول غير صحيحة' : 'Invalid credentials';
    }
  });

  document.getElementById('registerForm').addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const name = fd.get('name').trim();
    const phone = fd.get('phone').trim();
    const pass = fd.get('pass');
    const pass2 = fd.get('pass2');
    if (pass !== pass2) { document.getElementById('registerErr').textContent = currentLang === 'ar' ? 'كلمة المرور غير متطابقة' : 'Passwords do not match'; return; }
    if (phone.length < 7) { document.getElementById('registerErr').textContent = currentLang === 'ar' ? 'رقم الجوال غير صحيح' : 'Invalid phone'; return; }
    DATA.customers = DATA.customers || [];
    if (DATA.customers.find(c => c.phone === phone)) { document.getElementById('registerErr').textContent = currentLang === 'ar' ? 'الرقم مسجل مسبقاً' : 'Phone already registered'; return; }
    const id = 'c' + Date.now();
    DATA.customers.push({ id, name, phone, pass, created: new Date().toISOString() });
    localStorage.setItem(STORE_KEY, JSON.stringify(DATA));
    saveCustomer({ id, name, phone });
    closeAuthModal();
    e.target.reset();
    toast(currentLang === 'ar' ? 'تم إنشاء الحساب ✓' : 'Account created ✓', 'success');
    if (PENDING_DEPOSIT) {
      setTimeout(() => {
        if (PENDING_DEPOSIT.type === 'product') showDepositProductStep(PENDING_DEPOSIT.product, PENDING_DEPOSIT.kind);
        else if (PENDING_DEPOSIT.type === 'cart') showDepositCartStep();
      }, 300);
    }
  });

  // ====== Cart ======
  function findItem(id, kind) {
    if (kind === 'featured') return (DATA.featured || []).find(x => x.id === id);
    const list = kind === 'phone' ? DATA.phones : DATA.accessories;
    return list.find(x => x.id === id);
  }
  function addToCart(id, kind) {
    const it = findItem(id, kind);
    if (!it) return;
    const existing = CART.find(c => c.id === id && c.kind === kind);
    if (existing) existing.qty++;
    else CART.push({ id, kind, qty: 1, name_ar: it.name_ar, name_en: it.name_en, price: it.price, icon: it.icon, image: it.image });
    saveCart();
    openDrawer();
    toast(currentLang === 'ar' ? 'أضيف للسلة ✓' : 'Added ✓', 'success');
  }
  function removeFromCart(idx) { CART.splice(idx, 1); saveCart(); }
  function changeQty(idx, delta) { CART[idx].qty = Math.max(1, CART[idx].qty + delta); saveCart(); }
  function clearCart() { CART = []; saveCart(); }

  function renderCart() {
    const isAr = currentLang === 'ar';
    const items = document.getElementById('cartItems');
    const foot = document.getElementById('cartFoot');
    if (!items) return;
    if (!CART.length) {
      items.innerHTML = `<p class="muted" style="text-align:center;padding:60px 20px">🛒<br><br>${I18N[currentLang].cart_empty}</p>`;
      if (foot) foot.style.display = 'none';
      return;
    }
    if (foot) foot.style.display = '';
    items.innerHTML = CART.map((c, i) => {
      const name = isAr ? c.name_ar : c.name_en;
      const img = c.image ? `<img src="${c.image}">` : (c.icon || '📦');
      const price = c.price || '';
      return `
        <div class="cart-item">
          <div class="cart-item-img">${img}</div>
          <div class="cart-item-body">
            <div class="cart-item-name">${name}</div>
            <div class="cart-item-price">${price}</div>
            <div class="cart-item-qty">
              <button class="qty-btn" data-qty="-1" data-idx="${i}">−</button>
              <span class="qty-val">${c.qty}</span>
              <button class="qty-btn" data-qty="1" data-idx="${i}">+</button>
              <button class="cart-item-rm" data-rm="${i}">${isAr ? 'حذف' : 'Remove'}</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
    items.querySelectorAll('[data-qty]').forEach(b => b.addEventListener('click', () => changeQty(+b.dataset.idx, +b.dataset.qty)));
    items.querySelectorAll('[data-rm]').forEach(b => b.addEventListener('click', () => removeFromCart(+b.dataset.rm)));
  }
  function updateCartCount() {
    const el = document.getElementById('cartCount');
    if (el) {
      const n = CART.reduce((a, c) => a + c.qty, 0);
      el.textContent = n;
      el.style.display = n > 0 ? 'flex' : 'none';
    }
  }

  // Drawer
  const drawer = document.getElementById('cartDrawer');
  const drawerMask = document.getElementById('drawerMask');
  const cartBtn = document.getElementById('cartBtn');
  const drawerClose = document.getElementById('drawerClose');
  function openDrawer() { drawer.classList.add('open'); drawerMask.classList.add('open'); }
  function closeDrawer() { drawer.classList.remove('open'); drawerMask.classList.remove('open'); }
  if (cartBtn) cartBtn.addEventListener('click', openDrawer);
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (drawerMask) drawerMask.addEventListener('click', closeDrawer);
  document.getElementById('clearCartBtn').addEventListener('click', clearCart);

  // ====== Deposit Flow (Product) ======
  function openDepositForProduct(id, kind) {
    if (!CURRENT_CUSTOMER) {
      PENDING_DEPOSIT = { type: 'product', product: id, kind };
      openAuthModal('login');
      toast(I18N[currentLang].login_required_desc, 'error');
      return;
    }
    const item = findItem(id, kind);
    if (!item) return;
    showDepositProductStep(item, kind);
  }

  function showDepositProductStep(item, kind) {
    const isAr = currentLang === 'ar';
    const name = isAr ? item.name_ar : item.name_en;
    const price = item.price || '';
    const img = item.image ? `<img src="${item.image}">` : `<span style="font-size:48px">${item.icon || '📱'}</span>`;
    const body = document.getElementById('depositBody');
    body.innerHTML = `
      <div class="deposit-step">
        <div class="deposit-product">
          <div style="width:80px;height:80px;border-radius:10px;overflow:hidden;background:#f0f0f0;display:flex;align-items:center;justify-content:center">${img}</div>
          <div class="dp-info">
            <div class="dp-name">${name}</div>
            <div class="dp-price">${price}</div>
          </div>
        </div>
        <h3>${I18N[currentLang].pay_method}</h3>
        <div class="deposit-methods">
          <button class="deposit-method" data-method="transfer">
            <div class="dm-icon">🏦</div>
            <div>${I18N[currentLang].pay_transfer}</div>
          </button>
          <button class="deposit-method" data-method="ewallet">
            <div class="dm-icon">💳</div>
            <div>${I18N[currentLang].pay_ewallet}</div>
          </button>
        </div>
        <div id="paymentDetails"></div>
      </div>
    `;
    document.getElementById('depositModal').style.display = 'flex';
    body.querySelectorAll('.deposit-method').forEach(m => m.addEventListener('click', () => {
      body.querySelectorAll('.deposit-method').forEach(x => x.classList.remove('active'));
      m.classList.add('active');
      if (m.dataset.method === 'transfer') showTransferForm(body, item, kind);
      else showEwalletForm(body, item, kind);
    }));
  }

  function showTransferForm(body, item, kind) {
    const isAr = currentLang === 'ar';
    const name = isAr ? item.name_ar : item.name_en;
    body.querySelector('#paymentDetails').innerHTML = `
      <div class="transfer-box">
        <div style="font-size:13px;color:#8b6914;font-weight:700">${I18N[currentLang].transfer_to}</div>
        <div class="t-num">${DATA.payments.transfer_number}</div>
      </div>
      <div class="field full" style="margin-top:14px">
        <label>${I18N[currentLang].enter_transfer_num}</label>
        <input id="transferNum" type="text" dir="ltr" placeholder="رقم الحوالة" required />
      </div>
      <div class="field full">
        <label>${I18N[currentLang].your_name}</label>
        <input id="custName" type="text" value="${CURRENT_CUSTOMER ? CURRENT_CUSTOMER.name : ''}" required />
      </div>
      <div class="field full">
        <label>${I18N[currentLang].your_phone}</label>
        <input id="custPhone" type="text" dir="ltr" value="${CURRENT_CUSTOMER ? CURRENT_CUSTOMER.phone : ''}" required />
      </div>
      <button class="btn btn-primary" id="sendTransferBtn">📩 ${I18N[currentLang].send_deposit}</button>
    `;
    body.querySelector('#sendTransferBtn').addEventListener('click', () => {
      const transferNum = body.querySelector('#transferNum').value.trim();
      const custName = body.querySelector('#custName').value.trim();
      const custPhone = body.querySelector('#custPhone').value.trim();
      if (!transferNum) { toast(isAr ? 'أدخل رقم الحوالة' : 'Enter transfer number', 'error'); return; }
      if (!custName || !custPhone) { toast(isAr ? 'أكمل بياناتك' : 'Fill your info', 'error'); return; }
      const msg = [
        '🛒 *طلب حجز - النجم موبايل*',
        '',
        '*المنتج:*',
        `• ${name} (${item.price || ''})`,
        '',
        '*رقم الحوالة:*',
        `• ${transferNum}`,
        '',
        '*بيانات الزبون:*',
        `• الاسم: ${custName}`,
        `• الجوال: ${custPhone}`,
        '',
        `*رقم الطلب:* ORD${Date.now()}`
      ].join('\n');
      sendWhatsAppToMany(DATA.payments.transfer_numbers_receive, msg);
      saveOrderToHistory({
        id: 'ORD' + Date.now(),
        date: new Date().toISOString(),
        type: 'deposit_transfer',
        customer: { name: custName, phone: custPhone },
        items: [{ id: item.id, kind, name_ar: item.name_ar, name_en: item.name_en, qty: 1, price: item.price }],
        transfer_number: transferNum,
        status: 'pending'
      });
      document.getElementById('depositModal').style.display = 'none';
      toast(isAr ? 'تم إرسال طلبك ✓ سنتواصل معك' : 'Sent ✓ We will contact you', 'success');
    });
  }

  function showEwalletForm(body, item, kind) {
    const isAr = currentLang === 'ar';
    const name = isAr ? item.name_ar : item.name_en;
    const wallets = DATA.payments.ewallets || [];
    body.querySelector('#paymentDetails').innerHTML = `
      <h3 style="margin-top:14px">${I18N[currentLang].select_ewallet}</h3>
      <div class="ewallet-pick">
        ${wallets.map(w => `
          <button class="ew-item" data-ew="${w.id}">
            <span class="ew-icon">${w.icon}</span>
            <span class="ew-name">${isAr ? w.name_ar : w.name_en}</span>
          </button>
        `).join('')}
      </div>
      <div id="ewSelected"></div>
    `;
    body.querySelectorAll('.ew-item').forEach(b => b.addEventListener('click', () => {
      body.querySelectorAll('.ew-item').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      const ew = wallets.find(w => w.id === b.dataset.ew);
      body.querySelector('#ewSelected').innerHTML = `
        <div class="transfer-box" style="margin-top:14px">
          <div style="font-size:13px;color:#8b6914;font-weight:700">${I18N[currentLang].deposit_to}</div>
          <div class="t-num">${DATA.payments.transfer_number}</div>
          <div style="margin-top:8px;font-size:13px;color:#666">${isAr ? ew.name_ar : ew.name_en}</div>
        </div>
        <div class="field full" style="margin-top:14px">
          <label>${I18N[currentLang].upload_receipt}</label>
          <label class="btn btn-ghost" style="cursor:pointer;width:100%;padding:14px">
            📸 ${isAr ? 'اختر صورة السند' : 'Choose receipt image'}
            <input type="file" accept="image/*" capture="environment" id="receiptFile" style="display:none" />
          </label>
          <img id="receiptPreview" class="img-preview show" style="width:100%;max-height:200px;object-fit:contain;margin-top:8px;display:none" />
        </div>
        <div class="field full">
          <label>${I18N[currentLang].your_name}</label>
          <input id="custName" type="text" value="${CURRENT_CUSTOMER ? CURRENT_CUSTOMER.name : ''}" required />
        </div>
        <div class="field full">
          <label>${I18N[currentLang].your_phone}</label>
          <input id="custPhone" type="text" dir="ltr" value="${CURRENT_CUSTOMER ? CURRENT_CUSTOMER.phone : ''}" required />
        </div>
        <button class="btn btn-primary" id="sendReceiptBtn">📩 ${I18N[currentLang].send_receipt}</button>
      `;
      let receiptBase64 = '';
      const fileInput = body.querySelector('#receiptFile');
      const preview = body.querySelector('#receiptPreview');
      fileInput.addEventListener('change', e => {
        const f = e.target.files[0]; if (!f) return;
        const reader = new FileReader();
        reader.onload = ev => {
          receiptBase64 = ev.target.result;
          preview.src = receiptBase64;
          preview.style.display = 'block';
        };
        reader.readAsDataURL(f);
      });
      body.querySelector('#sendReceiptBtn').addEventListener('click', () => {
        const custName = body.querySelector('#custName').value.trim();
        const custPhone = body.querySelector('#custPhone').value.trim();
        if (!receiptBase64) { toast(isAr ? 'أرفق صورة السند' : 'Attach receipt', 'error'); return; }
        if (!custName || !custPhone) { toast(isAr ? 'أكمل بياناتك' : 'Fill your info', 'error'); return; }
        const msg = [
          '🛒 *طلب حجز (محفظة إلكترونية) - النجم موبايل*',
          '',
          '*المنتج:*',
          `• ${name} (${item.price || ''})`,
          '',
          '*المحفظة:* ' + (isAr ? ew.name_ar : ew.name_en),
          '',
          '*بيانات الزبون:*',
          `• الاسم: ${custName}`,
          `• الجوال: ${custPhone}`,
          '',
          '📎 *سند الإيداع مرفق*',
          '',
          `*رقم الطلب:* ORD${Date.now()}`
        ].join('\n');
        sendWhatsAppToMany(DATA.payments.ewallet_numbers_receive, msg, receiptBase64);
        saveOrderToHistory({
          id: 'ORD' + Date.now(),
          date: new Date().toISOString(),
          type: 'deposit_ewallet',
          customer: { name: custName, phone: custPhone },
          items: [{ id: item.id, kind, name_ar: item.name_ar, name_en: item.name_en, qty: 1, price: item.price }],
          ewallet: ew.id,
          receipt: receiptBase64,
          status: 'pending'
        });
        document.getElementById('depositModal').style.display = 'none';
        toast(isAr ? 'تم إرسال طلبك ✓' : 'Sent ✓', 'success');
      });
    }));
  }

  // ====== Cart Deposit Flow ======
  document.getElementById('checkoutBtn').addEventListener('click', () => {
    closeDrawer();
    if (!CURRENT_CUSTOMER) {
      PENDING_DEPOSIT = { type: 'cart' };
      openAuthModal('login');
      toast(I18N[currentLang].login_required_desc, 'error');
      return;
    }
    showDepositCartStep();
  });
  document.getElementById('cartDepositClose').addEventListener('click', () => document.getElementById('cartDepositModal').style.display = 'none');

  function showDepositCartStep() {
    const isAr = currentLang === 'ar';
    const itemsHtml = CART.map(c => {
      const n = isAr ? c.name_ar : c.name_en;
      return `<div class="cdi-row"><span>${n} × ${c.qty}</span><strong>${c.price || ''}</strong></div>`;
    }).join('');
    const body = document.getElementById('cartDepositBody');
    body.innerHTML = `
      <div class="deposit-step">
        <h3>${I18N[currentLang].order_summary}</h3>
        <div class="cart-deposit-items">${itemsHtml}</div>
        <div class="cart-deposit-total">
          <span>${I18N[currentLang].cart_total_label}</span>
          <strong>${CART.length} ${isAr ? 'منتجات' : 'items'}</strong>
        </div>
        <h3>${I18N[currentLang].pay_method}</h3>
        <div class="deposit-methods">
          <button class="deposit-method" data-method="transfer">
            <div class="dm-icon">🏦</div>
            <div>${I18N[currentLang].pay_transfer}</div>
          </button>
          <button class="deposit-method" data-method="ewallet">
            <div class="dm-icon">💳</div>
            <div>${I18N[currentLang].pay_ewallet}</div>
          </button>
        </div>
        <div id="cartPaymentDetails"></div>
      </div>
    `;
    document.getElementById('cartDepositModal').style.display = 'flex';
    body.querySelectorAll('.deposit-method').forEach(m => m.addEventListener('click', () => {
      body.querySelectorAll('.deposit-method').forEach(x => x.classList.remove('active'));
      m.classList.add('active');
      if (m.dataset.method === 'transfer') showCartTransferForm(body);
      else showCartEwalletForm(body);
    }));
  }

  function showCartTransferForm(body) {
    const isAr = currentLang === 'ar';
    body.querySelector('#cartPaymentDetails').innerHTML = `
      <div class="transfer-box">
        <div style="font-size:13px;color:#8b6914;font-weight:700">${I18N[currentLang].transfer_to}</div>
        <div class="t-num">${DATA.payments.transfer_number}</div>
      </div>
      <div class="field full" style="margin-top:14px"><label>${I18N[currentLang].enter_transfer_num}</label><input id="transferNum" type="text" dir="ltr" /></div>
      <div class="field full"><label>${I18N[currentLang].your_name}</label><input id="custName" type="text" value="${CURRENT_CUSTOMER.name}" required /></div>
      <div class="field full"><label>${I18N[currentLang].your_phone}</label><input id="custPhone" type="text" dir="ltr" value="${CURRENT_CUSTOMER.phone}" required /></div>
      <div class="field full"><label>${I18N[currentLang].your_city}</label><input id="custCity" type="text" /></div>
      <div class="field full"><label>${I18N[currentLang].your_address}</label><textarea id="custAddr" rows="2"></textarea></div>
      <button class="btn btn-primary" id="sendCartTransferBtn">📩 ${I18N[currentLang].send_deposit}</button>
    `;
    body.querySelector('#sendCartTransferBtn').addEventListener('click', () => {
      const transferNum = body.querySelector('#transferNum').value.trim();
      const custName = body.querySelector('#custName').value.trim();
      const custPhone = body.querySelector('#custPhone').value.trim();
      const city = body.querySelector('#custCity').value.trim();
      const addr = body.querySelector('#custAddr').value.trim();
      if (!transferNum) { toast(isAr ? 'أدخل رقم الحوالة' : 'Enter transfer number', 'error'); return; }
      if (!custName || !custPhone) { toast(isAr ? 'أكمل بياناتك' : 'Fill your info', 'error'); return; }
      const itemsList = CART.map(c => `• ${isAr ? c.name_ar : c.name_en} × ${c.qty} (${c.price || ''})`).join('\n');
      const msg = [
        '🛒 *طلب سلة (حوالة) - النجم موبايل*',
        '',
        '*المنتجات:*',
        itemsList,
        '',
        '*رقم الحوالة:* ' + transferNum,
        '',
        '*بيانات الزبون:*',
        `• الاسم: ${custName}`,
        `• الجوال: ${custPhone}`,
        city ? `• المدينة: ${city}` : '',
        addr ? `• العنوان: ${addr}` : '',
        '',
        `*رقم الطلب:* ORD${Date.now()}`
      ].filter(Boolean).join('\n');
      sendWhatsAppToMany(DATA.payments.transfer_numbers_receive, msg);
      saveOrderToHistory({
        id: 'ORD' + Date.now(),
        date: new Date().toISOString(),
        type: 'cart_transfer',
        customer: { name: custName, phone: custPhone, city, address: addr },
        items: CART.map(c => ({ id: c.id, kind: c.kind, name_ar: c.name_ar, name_en: c.name_en, qty: c.qty, price: c.price })),
        transfer_number: transferNum,
        status: 'pending'
      });
      document.getElementById('cartDepositModal').style.display = 'none';
      clearCart();
      closeDrawer();
      toast(isAr ? 'تم إرسال طلبك ✓' : 'Sent ✓', 'success');
    });
  }

  function showCartEwalletForm(body) {
    const isAr = currentLang === 'ar';
    const wallets = DATA.payments.ewallets || [];
    body.querySelector('#cartPaymentDetails').innerHTML = `
      <h3 style="margin-top:14px">${I18N[currentLang].select_ewallet}</h3>
      <div class="ewallet-pick">
        ${wallets.map(w => `
          <button class="ew-item" data-ew="${w.id}">
            <span class="ew-icon">${w.icon}</span>
            <span class="ew-name">${isAr ? w.name_ar : w.name_en}</span>
          </button>
        `).join('')}
      </div>
      <div id="cartEwSelected"></div>
    `;
    body.querySelectorAll('.ew-item').forEach(b => b.addEventListener('click', () => {
      body.querySelectorAll('.ew-item').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      const ew = wallets.find(w => w.id === b.dataset.ew);
      body.querySelector('#cartEwSelected').innerHTML = `
        <div class="transfer-box" style="margin-top:14px">
          <div style="font-size:13px;color:#8b6914;font-weight:700">${I18N[currentLang].deposit_to}</div>
          <div class="t-num">${DATA.payments.transfer_number}</div>
          <div style="margin-top:8px;font-size:13px;color:#666">${isAr ? ew.name_ar : ew.name_en}</div>
        </div>
        <div class="field full" style="margin-top:14px">
          <label>${I18N[currentLang].upload_receipt}</label>
          <label class="btn btn-ghost" style="cursor:pointer;width:100%;padding:14px">
            📸 ${isAr ? 'اختر صورة السند' : 'Choose receipt image'}
            <input type="file" accept="image/*" capture="environment" id="cartReceiptFile" style="display:none" />
          </label>
          <img id="cartReceiptPreview" style="width:100%;max-height:200px;object-fit:contain;margin-top:8px;display:none" />
        </div>
        <div class="field full"><label>${I18N[currentLang].your_name}</label><input id="custName" type="text" value="${CURRENT_CUSTOMER.name}" required /></div>
        <div class="field full"><label>${I18N[currentLang].your_phone}</label><input id="custPhone" type="text" dir="ltr" value="${CURRENT_CUSTOMER.phone}" required /></div>
        <div class="field full"><label>${I18N[currentLang].your_city}</label><input id="custCity" type="text" /></div>
        <div class="field full"><label>${I18N[currentLang].your_address}</label><textarea id="custAddr" rows="2"></textarea></div>
        <button class="btn btn-primary" id="sendCartReceiptBtn">📩 ${I18N[currentLang].send_receipt}</button>
      `;
      let receiptBase64 = '';
      const fileInput = body.querySelector('#cartReceiptFile');
      const preview = body.querySelector('#cartReceiptPreview');
      fileInput.addEventListener('change', e => {
        const f = e.target.files[0]; if (!f) return;
        const reader = new FileReader();
        reader.onload = ev => { receiptBase64 = ev.target.result; preview.src = receiptBase64; preview.style.display = 'block'; };
        reader.readAsDataURL(f);
      });
      body.querySelector('#sendCartReceiptBtn').addEventListener('click', () => {
        const custName = body.querySelector('#custName').value.trim();
        const custPhone = body.querySelector('#custPhone').value.trim();
        const city = body.querySelector('#custCity').value.trim();
        const addr = body.querySelector('#custAddr').value.trim();
        if (!receiptBase64) { toast(isAr ? 'أرفق صورة السند' : 'Attach receipt', 'error'); return; }
        if (!custName || !custPhone) { toast(isAr ? 'أكمل بياناتك' : 'Fill your info', 'error'); return; }
        const itemsList = CART.map(c => `• ${isAr ? c.name_ar : c.name_en} × ${c.qty} (${c.price || ''})`).join('\n');
        const msg = [
          '🛒 *طلب سلة (محفظة) - النجم موبايل*',
          '',
          '*المنتجات:*',
          itemsList,
          '',
          '*المحفظة:* ' + (isAr ? ew.name_ar : ew.name_en),
          '',
          '*بيانات الزبون:*',
          `• الاسم: ${custName}`,
          `• الجوال: ${custPhone}`,
          city ? `• المدينة: ${city}` : '',
          addr ? `• العنوان: ${addr}` : '',
          '',
          '📎 *سند الإيداع مرفق*',
          '',
          `*رقم الطلب:* ORD${Date.now()}`
        ].filter(Boolean).join('\n');
        sendWhatsAppToMany(DATA.payments.ewallet_numbers_receive, msg, receiptBase64);
        saveOrderToHistory({
          id: 'ORD' + Date.now(),
          date: new Date().toISOString(),
          type: 'cart_ewallet',
          customer: { name: custName, phone: custPhone, city, address: addr },
          items: CART.map(c => ({ id: c.id, kind: c.kind, name_ar: c.name_ar, name_en: c.name_en, qty: c.qty, price: c.price })),
          ewallet: ew.id,
          receipt: receiptBase64,
          status: 'pending'
        });
        document.getElementById('cartDepositModal').style.display = 'none';
        clearCart();
        closeDrawer();
        toast(isAr ? 'تم إرسال طلبك ✓' : 'Sent ✓', 'success');
      });
    }));
  }

  function saveOrderToHistory(order) {
    DATA.orders = DATA.orders || [];
    DATA.orders.push(order);
    localStorage.setItem(STORE_KEY, JSON.stringify(DATA));
    try { if (window.__alnajm_syncPush) window.__alnajm_syncPush(); } catch (e) {}
  }

  // Order Modal (legacy checkout) - keep but link to deposit flow
  const orderModal = document.getElementById('orderModal');
  const orderClose = document.getElementById('orderClose');
  if (orderClose) orderClose.addEventListener('click', () => orderModal.style.display = 'none');
  orderModal.addEventListener('click', e => { if (e.target === orderModal) orderModal.style.display = 'none'; });

  document.getElementById('orderForm').addEventListener('submit', e => {
    e.preventDefault();
    if (!CART.length) { toast(currentLang === 'ar' ? 'السلة فارغة' : 'Cart is empty', 'error'); return; }
    const fd = new FormData(e.target);
    const order = {
      id: 'ORD' + Date.now(),
      date: new Date().toISOString(),
      customer: { name: fd.get('name'), phone: fd.get('phone'), city: fd.get('city'), address: fd.get('address'), notes: fd.get('notes') },
      method: fd.get('method'),
      items: CART.map(c => ({ id: c.id, kind: c.kind, name_ar: c.name_ar, name_en: c.name_en, qty: c.qty, price: c.price })),
      status: 'new'
    };
    saveOrderToHistory(order);
    if (document.getElementById('oWhatsapp').checked) {
      const isAr = currentLang === 'ar';
      const lines = ['🛒 *طلب جديد*', '', `👤 ${order.customer.name}`, `📞 ${order.customer.phone}`];
      order.items.forEach(it => lines.push(`• ${isAr ? it.name_ar : it.name_en} × ${it.qty}`));
      sendWhatsAppToMany(DATA.payments.transfer_numbers_receive, lines.join('\n'));
    }
    orderModal.style.display = 'none';
    e.target.reset();
    clearCart();
    closeDrawer();
    toast(currentLang === 'ar' ? 'تم استلام طلبك! 🎉' : 'Order received! 🎉', 'success');
  });

  // Deposit Modal close
  document.getElementById('depositClose').addEventListener('click', () => document.getElementById('depositModal').style.display = 'none');
  document.getElementById('depositModal').addEventListener('click', e => { if (e.target.id === 'depositModal') e.target.style.display = 'none'; });
  document.getElementById('cartDepositModal').addEventListener('click', e => { if (e.target.id === 'cartDepositModal') e.target.style.display = 'none'; });

  function toast(msg, type) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.className = 'toast ' + (type || '');
    t.style.display = 'block';
    setTimeout(() => { t.style.display = 'none'; }, 3000);
  }

  // ====== Cloud sync ======
  async function tryCloudPull() {
    const binId = localStorage.getItem('alnajm_cloud_bin');
    if (!binId) return;
    try {
      const r = await fetch(`https://api.jsonbin.io/v3/b/${binId}/latest`, { headers: { 'X-Bin-Private': 'false' } });
      if (!r.ok) return;
      const j = await r.json();
      if (j && j.record) {
        const remote = mergeDefaults(j.record, window.DEFAULT_DATA);
        const remoteStr = JSON.stringify(remote);
        const localStr = localStorage.getItem(STORE_KEY);
        if (remoteStr !== localStr) {
          localStorage.setItem(STORE_KEY, remoteStr);
          Object.assign(DATA, remote);
          applyTheme(); applyLang(currentLang); updateSEO();
          toast(currentLang === 'ar' ? 'تم تحديث البيانات من السحابة ☁️' : 'Synced ☁️', 'success');
        }
      }
    } catch (e) {}
  }

  let pushTimer = null;
  function schedulePush() {
    const binId = localStorage.getItem('alnajm_cloud_bin');
    if (!binId) return;
    if (pushTimer) clearTimeout(pushTimer);
    pushTimer = setTimeout(() => pushToCloud(binId), 1500);
  }
  async function pushToCloud(binId) {
    try {
      await fetch(`https://api.jsonbin.io/v3/b/${binId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(DATA)
      });
    } catch (e) {}
  }
  window.__alnajm_syncPush = schedulePush;

  async function autoCreateBin() {
    if (localStorage.getItem('alnajm_cloud_bin')) return;
    try {
      const r = await fetch('https://api.jsonbin.io/v3/b', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Bin-Name': 'alnajm-mobile-data', 'X-Bin-Private': 'false' },
        body: JSON.stringify(DATA)
      });
      if (r.ok) {
        const j = await r.json();
        if (j && j.metadata && j.metadata.id) {
          localStorage.setItem('alnajm_cloud_bin', j.metadata.id);
        }
      }
    } catch (e) {}
  }

  function updateSEO() {
    const url = location.origin + location.pathname;
    const set = (id, v) => { const el = document.getElementById(id); if (el) el.setAttribute('content', v); };
    set('canonical', url);
    set('ogUrl', url);
    try {
      const ld = document.getElementById('ldJson');
      if (ld) {
        const obj = JSON.parse(ld.textContent);
        obj.url = url; obj['@id'] = url;
        obj.sameAs = (DATA.social && DATA.social.links) ? DATA.social.links.filter(l => l.url).map(l => l.url) : [];
        ld.textContent = JSON.stringify(obj, null, 2);
      }
    } catch (e) {}
  }

  // Initial
  applyTheme();
  applyLang(currentLang);
  updateSEO();
  renderCart();
  tryCloudPull();
  if (!localStorage.getItem('alnajm_cloud_bin')) setTimeout(autoCreateBin, 2000);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
})();
