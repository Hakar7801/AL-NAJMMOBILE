// ===== Admin Panel - Full Control with Upload + Cloud Sync =====
(function () {
  const STORE_KEY = 'alnajm_data_v1';
  const CREDS_KEY = 'alnajm_creds_v1';
  const AUTH_KEY = 'alnajm_auth';
  const ROLE_KEY = 'alnajm_role';
  const I18N = window.I18N;

  let currentLang = localStorage.getItem('alnajm_lang') || 'ar';
  let DATA = loadData();
  let CREDS = loadCreds();
  let SUPER_CREDS = loadSuperCreds();
  let CURRENT_ROLE = sessionStorage.getItem(ROLE_KEY) || '';
  let currentTab = 'overview';
  let FILES_CACHE = {}; // file content cache for code editor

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
  function saveData() {
    localStorage.setItem(STORE_KEY, JSON.stringify(DATA));
    if (window.__alnajm_syncPush) window.__alnajm_syncPush();
  }
  function loadCreds() {
    try { return JSON.parse(localStorage.getItem(CREDS_KEY) || 'null') || { user: 'admin', pass: 'admin123' }; }
    catch (e) { return { user: 'admin', pass: 'admin123' }; }
  }
  function saveCreds() { localStorage.setItem(CREDS_KEY, JSON.stringify(CREDS)); }
  function loadSuperCreds() {
    try { return JSON.parse(localStorage.getItem('alnajm_super_creds_v1') || 'null') || { user: 'superadmin', pass: 'super123' }; }
    catch (e) { return { user: 'superadmin', pass: 'super123' }; }
  }
  function saveSuperCreds() { localStorage.setItem('alnajm_super_creds_v1', JSON.stringify(SUPER_CREDS)); }

  // ===== i18n =====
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
    document.getElementById('sideBrand').textContent = lang === 'ar' ? DATA.brand.name_ar : DATA.brand.name_en;
    updatePageTitle();
  }
  function updatePageTitle() {
    const dict = I18N[currentLang];
    const t = document.getElementById('pageTitle');
    const map = {
      overview: dict.t_overview, brand: dict.t_brand, theme: dict.t_theme, hero: dict.t_hero,
      phones: dict.t_phones, accessories: dict.t_acc, services: dict.t_services, about: dict.t_about_tab,
      contact: dict.t_contact, social: dict.t_social, sections: dict.t_sections, settings: dict.t_settings,
      orders: dict.t_orders, cloud: dict.t_cloud
    };
    if (t) t.textContent = map[currentTab] || dict.t_overview;
  }
  document.addEventListener('click', e => {
    if (e.target.classList.contains('lang-btn')) applyLang(e.target.dataset.lang);
  });

  // ===== Login =====
  const loginView = document.getElementById('loginView');
  const dashView = document.getElementById('dashView');
  const loginForm = document.getElementById('loginForm');
  const loginErr = document.getElementById('loginErr');
  function showDash() {
    loginView.style.display = 'none';
    dashView.style.display = '';
    document.body.classList.toggle('is-superadmin', CURRENT_ROLE === 'superadmin');
    document.getElementById('sideBrand').textContent = (currentLang === 'ar' ? DATA.brand.name_ar : DATA.brand.name_en) + (CURRENT_ROLE === 'superadmin' ? ' 👑' : '');
    renderAll();
  }
  function showLogin() { loginView.style.display = ''; dashView.style.display = 'none'; }
  if (sessionStorage.getItem(AUTH_KEY) === '1') showDash(); else showLogin();
  loginForm.addEventListener('submit', e => {
    e.preventDefault();
    const u = document.getElementById('loginUser').value.trim();
    const p = document.getElementById('loginPass').value;
    if (u === SUPER_CREDS.user && p === SUPER_CREDS.pass) {
      CURRENT_ROLE = 'superadmin';
      sessionStorage.setItem(AUTH_KEY, '1');
      sessionStorage.setItem(ROLE_KEY, 'superadmin');
      loginErr.textContent = '';
      showDash();
    } else if (u === CREDS.user && p === CREDS.pass) {
      CURRENT_ROLE = 'admin';
      sessionStorage.setItem(AUTH_KEY, '1');
      sessionStorage.setItem(ROLE_KEY, 'admin');
      loginErr.textContent = '';
      showDash();
    } else {
      loginErr.textContent = currentLang === 'ar' ? 'بيانات الدخول غير صحيحة' : 'Invalid credentials';
    }
  });
  document.getElementById('logoutBtn').addEventListener('click', () => {
    sessionStorage.removeItem(AUTH_KEY);
    sessionStorage.removeItem(ROLE_KEY);
    CURRENT_ROLE = '';
    showLogin();
  });

  // ===== Tabs =====
  document.querySelectorAll('.side-nav button').forEach(b => {
    b.addEventListener('click', () => {
      currentTab = b.dataset.tab;
      document.querySelectorAll('.side-nav button').forEach(x => x.classList.remove('active'));
      b.classList.add('active');
      document.querySelectorAll('.tab').forEach(t => t.style.display = t.dataset.tab === currentTab ? '' : 'none');
      updatePageTitle();
    });
  });

  // ===== Render =====
  function renderAll() {
    renderOverview();
    renderBrandForm();
    renderThemeForm();
    renderHeroForm();
    renderFeaturedGrid();
    renderPhonesTbl();
    renderAccTbl();
    renderSrvCards();
    renderAboutForm();
    loadContactForm();
    renderSocialTbl();
    renderPaymentsForm();
    renderEwalletTbl();
    renderCustomersTbl();
    renderSectionsForm();
    renderOrdersTbl();
    renderCloudStatus();
  }

  function renderOverview() {
    document.getElementById('ovPhones').textContent = DATA.phones.length;
    document.getElementById('ovAcc').textContent = DATA.accessories.length;
    document.getElementById('ovSrv').textContent = DATA.services.length;
    document.getElementById('ovPh').textContent = DATA.contact.phones.length;
    document.getElementById('ovSocial').textContent = (DATA.social.links || []).filter(l => l.url && l.url.trim()).length;
    document.getElementById('ovOrders').textContent = (DATA.orders || []).length;
  }

  // ===== BRAND =====
  function renderBrandForm() {
    document.getElementById('bNameAr').value = DATA.brand.name_ar || '';
    document.getElementById('bNameEn').value = DATA.brand.name_en || '';
    document.getElementById('bTagAr').value = DATA.brand.tagline_ar || '';
    document.getElementById('bTagEn').value = DATA.brand.tagline_en || '';
    document.getElementById('bSubAr').value = DATA.brand.sub_tagline_ar || '';
    document.getElementById('bSubEn').value = DATA.brand.sub_tagline_en || '';
    document.getElementById('bLogo').value = DATA.brand.logo_url || '';
    updateLogoPreview();
  }
  function updateLogoPreview() {
    const img = document.getElementById('logoPreview');
    if (img) {
      if (DATA.brand.logo_url) { img.src = DATA.brand.logo_url; img.classList.add('show'); }
      else { img.classList.remove('show'); }
    }
  }
  document.getElementById('brandForm').addEventListener('submit', e => {
    e.preventDefault();
    DATA.brand.name_ar = document.getElementById('bNameAr').value.trim();
    DATA.brand.name_en = document.getElementById('bNameEn').value.trim();
    DATA.brand.tagline_ar = document.getElementById('bTagAr').value.trim();
    DATA.brand.tagline_en = document.getElementById('bTagEn').value.trim();
    DATA.brand.sub_tagline_ar = document.getElementById('bSubAr').value.trim();
    DATA.brand.sub_tagline_en = document.getElementById('bSubEn').value.trim();
    DATA.brand.logo_url = document.getElementById('bLogo').value.trim();
    saveData(); renderOverview(); applyLang(currentLang);
    toast(currentLang === 'ar' ? 'تم حفظ العلامة التجارية ✓' : 'Brand saved ✓', 'success');
  });

  // Logo upload (mobile-friendly)
  const logoFile = document.getElementById('logoFile');
  if (logoFile) logoFile.addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    handleImageUpload(f, dataUrl => {
      document.getElementById('bLogo').value = dataUrl;
      const prev = document.getElementById('logoPreview');
      if (prev) { prev.src = dataUrl; prev.classList.add('show'); }
    });
  });
  const heroBgFile = document.getElementById('heroBgFile');
  if (heroBgFile) heroBgFile.addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    handleImageUpload(f, dataUrl => {
      document.getElementById('heroBg').value = dataUrl;
      const prev = document.getElementById('heroBgPreview');
      if (prev) { prev.src = dataUrl; prev.classList.add('show'); }
    });
  });
  const pageBgFile = document.getElementById('pageBgFile');
  if (pageBgFile) pageBgFile.addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    handleImageUpload(f, dataUrl => {
      document.getElementById('pageBg').value = dataUrl;
      const prev = document.getElementById('pageBgPreview');
      if (prev) { prev.src = dataUrl; prev.classList.add('show'); }
    });
  });

  // ===== THEME =====
  function renderThemeForm() {
    const c = DATA.brand.colors;
    document.getElementById('cPrimary').value = c.primary;
    document.getElementById('cPrimaryDark').value = c.primaryDark;
    document.getElementById('cPrimaryDarker').value = c.primaryDarker;
    document.getElementById('cGold').value = c.gold;
    document.getElementById('cGoldLight').value = c.goldLight || '#f0c14b';
    document.getElementById('cBg').value = c.bg;
    document.getElementById('cBgAlt').value = c.bgAlt;
    document.getElementById('cText').value = c.text;
    document.getElementById('heroBg').value = DATA.brand.hero_bg_url || '';
    document.getElementById('pageBg').value = DATA.brand.page_bg_url || '';
    document.getElementById('bgPattern').value = DATA.brand.page_bg_pattern || 'none';
    document.getElementById('cPageBg').value = DATA.brand.page_bg_color || '#ffffff';
    updateBgPreview('hero');
    updateBgPreview('page');
  }
  function updateBgPreview(kind) {
    const url = DATA.brand[kind === 'hero' ? 'hero_bg_url' : 'page_bg_url'];
    const img = document.getElementById(kind + 'BgPreview');
    if (!img) return;
    if (url) { img.src = url; img.classList.add('show'); } else { img.classList.remove('show'); }
  }
  document.getElementById('themeForm').addEventListener('submit', e => {
    e.preventDefault();
    DATA.brand.colors.primary = document.getElementById('cPrimary').value;
    DATA.brand.colors.primaryDark = document.getElementById('cPrimaryDark').value;
    DATA.brand.colors.primaryDarker = document.getElementById('cPrimaryDarker').value;
    DATA.brand.colors.gold = document.getElementById('cGold').value;
    DATA.brand.colors.goldLight = document.getElementById('cGoldLight').value;
    DATA.brand.colors.bg = document.getElementById('cBg').value;
    DATA.brand.colors.bgAlt = document.getElementById('cBgAlt').value;
    DATA.brand.colors.text = document.getElementById('cText').value;
    DATA.brand.hero_bg_url = document.getElementById('heroBg').value.trim();
    DATA.brand.page_bg_url = document.getElementById('pageBg').value.trim();
    DATA.brand.page_bg_pattern = document.getElementById('bgPattern').value;
    DATA.brand.page_bg_color = document.getElementById('cPageBg').value;
    saveData();
    toast(currentLang === 'ar' ? 'تم حفظ الثيم ✓' : 'Theme saved ✓', 'success');
  });
  document.getElementById('resetTheme').addEventListener('click', () => {
    if (confirm(currentLang === 'ar' ? 'استعادة الثيم للافتراضي؟' : 'Reset theme?')) {
      DATA.brand.colors = JSON.parse(JSON.stringify(window.DEFAULT_DATA.brand.colors));
      DATA.brand.hero_bg_url = '';
      DATA.brand.page_bg_url = '';
      DATA.brand.page_bg_pattern = 'none';
      DATA.brand.page_bg_color = '#ffffff';
      saveData(); renderThemeForm();
      toast(currentLang === 'ar' ? 'تمت الاستعادة' : 'Reset done', 'success');
    }
  });

  // ===== HERO =====
  function renderHeroForm() {
    document.getElementById('hBadgeAr').value = DATA.hero.badge_ar || '';
    document.getElementById('hBadgeEn').value = DATA.hero.badge_en || '';
    document.getElementById('hTitleAr').value = DATA.hero.title_ar || '';
    document.getElementById('hTitleEn').value = DATA.hero.title_en || '';
    document.getElementById('hDescAr').value = DATA.hero.desc_ar || '';
    document.getElementById('hDescEn').value = DATA.hero.desc_en || '';
    document.getElementById('hCta1Ar').value = DATA.hero.cta1_ar || '';
    document.getElementById('hCta1En').value = DATA.hero.cta1_en || '';
    document.getElementById('hCta2Ar').value = DATA.hero.cta2_ar || '';
    document.getElementById('hCta2En').value = DATA.hero.cta2_en || '';
    document.getElementById('hStat1v').value = DATA.hero.stat1_value || '';
    document.getElementById('hStat1lAr').value = DATA.hero.stat1_ar || '';
    document.getElementById('hStat1lEn').value = DATA.hero.stat1_en || '';
    document.getElementById('hStat2v').value = DATA.hero.stat2_value || '';
    document.getElementById('hStat2lAr').value = DATA.hero.stat2_ar || '';
    document.getElementById('hStat2lEn').value = DATA.hero.stat2_en || '';
    document.getElementById('hStat3v').value = DATA.hero.stat3_value || '';
    document.getElementById('hStat3lAr').value = DATA.hero.stat3_ar || '';
    document.getElementById('hStat3lEn').value = DATA.hero.stat3_en || '';
  }
  document.getElementById('heroForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = id => document.getElementById(id).value;
    DATA.hero.badge_ar = f('hBadgeAr'); DATA.hero.badge_en = f('hBadgeEn');
    DATA.hero.title_ar = f('hTitleAr'); DATA.hero.title_en = f('hTitleEn');
    DATA.hero.desc_ar = f('hDescAr'); DATA.hero.desc_en = f('hDescEn');
    DATA.hero.cta1_ar = f('hCta1Ar'); DATA.hero.cta1_en = f('hCta1En');
    DATA.hero.cta2_ar = f('hCta2Ar'); DATA.hero.cta2_en = f('hCta2En');
    DATA.hero.stat1_value = f('hStat1v'); DATA.hero.stat1_ar = f('hStat1lAr'); DATA.hero.stat1_en = f('hStat1lEn');
    DATA.hero.stat2_value = f('hStat2v'); DATA.hero.stat2_ar = f('hStat2lAr'); DATA.hero.stat2_en = f('hStat2lEn');
    DATA.hero.stat3_value = f('hStat3v'); DATA.hero.stat3_ar = f('hStat3lAr'); DATA.hero.stat3_en = f('hStat3lEn');
    saveData();
    toast(currentLang === 'ar' ? 'تم حفظ الصفحة الرئيسية ✓' : 'Hero saved ✓', 'success');
  });

  // ===== FEATURED (Special numbers) =====
  function renderFeaturedGrid() {
    const wrap = document.getElementById('featuredGrid');
    if (!wrap) return;
    const items = DATA.featured || [];
    if (!items.length) { wrap.innerHTML = '<p class="muted" style="grid-column:1/-1;background:#fff;padding:30px;border-radius:12px;text-align:center">لا توجد أرقام مميزة بعد. اضغط + إضافة رقم مميز.</p>'; return; }
    wrap.innerHTML = items.map((p, i) => `
      <div class="srv-card-edit">
        <h3>${p.image ? '<img src="' + p.image + '" style="width:100%;height:140px;object-fit:cover;border-radius:10px;margin-bottom:10px">' : '<div style="width:100%;height:140px;background:#f5f5f5;border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:48px;margin-bottom:10px">' + (p.icon || '⭐') + '</div>'}${escape(p.name_ar || '')}</h3>
        <p class="muted" style="font-size:12px;margin-bottom:8px">${escape(p.price || '')}</p>
        <button class="act-btn edit" data-edit-featured="${i}">${currentLang === 'ar' ? 'تعديل' : 'Edit'}</button>
        <button class="act-btn del" data-del-featured="${i}">${currentLang === 'ar' ? 'حذف' : 'Delete'}</button>
      </div>
    `).join('');
    wrap.querySelectorAll('[data-edit-featured]').forEach(b => b.addEventListener('click', () => openFeaturedModal(DATA.featured[+b.dataset.editFeatured])));
    wrap.querySelectorAll('[data-del-featured]').forEach(b => b.addEventListener('click', () => {
      if (confirm(currentLang === 'ar' ? 'حذف؟' : 'Delete?')) {
        DATA.featured.splice(+b.dataset.delFeatured, 1);
        saveData(); renderAll();
      }
    }));
  }
  document.getElementById('addFeaturedBtn').addEventListener('click', () => openFeaturedModal(null));

  // ===== PAYMENTS =====
  function renderPaymentsForm() {
    const p = DATA.payments || {};
    document.getElementById('pTransferNum').value = p.transfer_number || '';
    document.getElementById('pTransferReceive').value = (p.transfer_numbers_receive || []).join('\n');
    document.getElementById('pEwalletReceive').value = (p.ewallet_numbers_receive || []).join('\n');
  }
  document.getElementById('paymentsForm').addEventListener('submit', e => {
    e.preventDefault();
    DATA.payments = DATA.payments || {};
    DATA.payments.transfer_number = document.getElementById('pTransferNum').value.trim();
    DATA.payments.transfer_numbers_receive = document.getElementById('pTransferReceive').value.split('\n').map(s => s.trim()).filter(Boolean);
    DATA.payments.ewallet_numbers_receive = document.getElementById('pEwalletReceive').value.split('\n').map(s => s.trim()).filter(Boolean);
    saveData();
    toast(currentLang === 'ar' ? 'تم حفظ بيانات الدفع ✓' : 'Payment data saved ✓', 'success');
  });
  function renderEwalletTbl() {
    const tb = document.querySelector('#ewalletTbl tbody');
    if (!tb) return;
    const list = (DATA.payments && DATA.payments.ewallets) || [];
    tb.innerHTML = list.map((w, i) => `
      <tr>
        <td style="font-size:24px">${w.icon}</td>
        <td><code>${w.id}</code></td>
        <td>${escape(w.name_ar || '')}</td>
        <td>${escape(w.name_en || '')}</td>
        <td><button class="act-btn del" data-del-ew="${i}">${currentLang === 'ar' ? 'حذف' : 'Delete'}</button></td>
      </tr>
    `).join('');
    tb.querySelectorAll('[data-del-ew]').forEach(b => b.addEventListener('click', () => {
      if (confirm(currentLang === 'ar' ? 'حذف هذه المحفظة؟' : 'Delete?')) {
        DATA.payments.ewallets.splice(+b.dataset.delEw, 1);
        saveData(); renderAll();
      }
    }));
  }
  document.getElementById('addEwalletBtn').addEventListener('click', () => {
    const icon = document.getElementById('neIcon').value.trim() || '💳';
    const id = document.getElementById('neId').value.trim().toLowerCase();
    const ar = document.getElementById('neNameAr').value.trim();
    const en = document.getElementById('neNameEn').value.trim() || ar;
    if (!id || !ar) { alert(currentLang === 'ar' ? 'أدخل المعرف والاسم' : 'Enter id & name'); return; }
    DATA.payments = DATA.payments || {};
    DATA.payments.ewallets = DATA.payments.ewallets || [];
    if (DATA.payments.ewallets.find(w => w.id === id)) { alert('ID exists'); return; }
    DATA.payments.ewallets.push({ id, name_ar: ar, name_en: en, icon });
    saveData();
    ['neIcon','neId','neNameAr','neNameEn'].forEach(id => document.getElementById(id).value = '');
    renderAll();
  });

  // ===== CUSTOMERS =====
  function renderCustomersTbl() {
    const tb = document.querySelector('#customersTbl tbody');
    if (!tb) return;
    const list = DATA.customers || [];
    if (!list.length) { tb.innerHTML = '<tr><td colspan="4" class="muted" style="text-align:center;padding:30px">لا يوجد زبائن مسجلين</td></tr>'; return; }
    tb.innerHTML = list.map(c => `
      <tr>
        <td>${escape(c.name || '')}</td>
        <td dir="ltr">${escape(c.phone || '')}</td>
        <td>${new Date(c.created || Date.now()).toLocaleDateString(currentLang === 'ar' ? 'ar' : 'en-US')}</td>
        <td><button class="act-btn del" data-del-cust="${c.id}">${currentLang === 'ar' ? 'حذف' : 'Delete'}</button></td>
      </tr>
    `).join('');
    tb.querySelectorAll('[data-del-cust]').forEach(b => b.addEventListener('click', () => {
      if (confirm(currentLang === 'ar' ? 'حذف هذا الزبون؟' : 'Delete?')) {
        DATA.customers = (DATA.customers || []).filter(x => x.id !== b.dataset.delCust);
        saveData(); renderAll();
      }
    }));
  }

  // ===== PHONES / ACCESSORIES with IMAGE UPLOAD =====
  function renderPhonesTbl() {
    const tb = document.querySelector('#phonesTbl tbody');
    tb.innerHTML = DATA.phones.map(p => `
      <tr>
        <td>${p.brand}</td>
        <td>${p.image ? '<img src="' + p.image + '" style="width:32px;height:32px;border-radius:6px;object-fit:cover;vertical-align:middle;margin-left:6px">' : ''}${escape(p.name_ar)}</td>
        <td>${escape(p.name_en)}</td>
        <td>${escape(p.price || '-')}</td>
        <td>
          <button class="act-btn edit" data-edit-phone="${p.id}">${currentLang === 'ar' ? 'تعديل' : 'Edit'}</button>
          <button class="act-btn del" data-del-phone="${p.id}">${currentLang === 'ar' ? 'حذف' : 'Delete'}</button>
        </td>
      </tr>
    `).join('');
    tb.querySelectorAll('[data-edit-phone]').forEach(b => b.addEventListener('click', () => openPhoneModal(DATA.phones.find(x => x.id === b.dataset.editPhone))));
    tb.querySelectorAll('[data-del-phone]').forEach(b => b.addEventListener('click', () => {
      if (confirm(currentLang === 'ar' ? 'حذف هذا الهاتف؟' : 'Delete?')) {
        DATA.phones = DATA.phones.filter(x => x.id !== b.dataset.delPhone);
        saveData(); renderAll();
        toast(currentLang === 'ar' ? 'تم الحذف' : 'Deleted', 'success');
      }
    }));
  }
  document.getElementById('addPhoneBtn').addEventListener('click', () => openPhoneModal(null));

  function renderAccTbl() {
    const tb = document.querySelector('#accTbl tbody');
    tb.innerHTML = DATA.accessories.map(a => `
      <tr>
        <td>${a.image ? '<img src="' + a.image + '" style="width:32px;height:32px;border-radius:6px;object-fit:cover;vertical-align:middle;margin-left:6px">' : ''}${escape(a.name_ar)}</td>
        <td>${escape(a.name_en)}</td>
        <td>${escape(a.price || '-')}</td>
        <td>
          <button class="act-btn edit" data-edit-acc="${a.id}">${currentLang === 'ar' ? 'تعديل' : 'Edit'}</button>
          <button class="act-btn del" data-del-acc="${a.id}">${currentLang === 'ar' ? 'حذف' : 'Delete'}</button>
        </td>
      </tr>
    `).join('');
    tb.querySelectorAll('[data-edit-acc]').forEach(b => b.addEventListener('click', () => openAccModal(DATA.accessories.find(x => x.id === b.dataset.editAcc))));
    tb.querySelectorAll('[data-del-acc]').forEach(b => b.addEventListener('click', () => {
      if (confirm(currentLang === 'ar' ? 'حذف هذا الإكسسوار؟' : 'Delete?')) {
        DATA.accessories = DATA.accessories.filter(x => x.id !== b.dataset.delAcc);
        saveData(); renderAll();
        toast(currentLang === 'ar' ? 'تم الحذف' : 'Deleted', 'success');
      }
    }));
  }
  document.getElementById('addAccBtn').addEventListener('click', () => openAccModal(null));

  // ===== SERVICES =====
  function renderSrvCards() {
    const wrap = document.getElementById('srvCards');
    wrap.innerHTML = DATA.services.map((s, i) => `
      <div class="srv-card-edit">
        <h3>${s.icon || '🛠️'} ${escape(currentLang === 'ar' ? s.title_ar : s.title_en)}</h3>
        <p class="muted" style="font-size:12px;margin-bottom:8px">${s.items_ar.length} ${currentLang === 'ar' ? 'عناصر' : 'items'}</p>
        <button class="act-btn edit" data-edit-srv="${i}">${currentLang === 'ar' ? 'تعديل' : 'Edit'}</button>
        <button class="act-btn del" data-del-srv="${s.id}">${currentLang === 'ar' ? 'حذف' : 'Delete'}</button>
      </div>
    `).join('');
    wrap.querySelectorAll('[data-edit-srv]').forEach(b => b.addEventListener('click', () => openSrvModal(DATA.services[+b.dataset.editSrv])));
    wrap.querySelectorAll('[data-del-srv]').forEach(b => b.addEventListener('click', () => {
      if (confirm(currentLang === 'ar' ? 'حذف هذه الخدمة؟' : 'Delete?')) {
        DATA.services = DATA.services.filter(x => x.id !== b.dataset.delSrv);
        saveData(); renderAll();
      }
    }));
  }
  document.getElementById('addSrvBtn').addEventListener('click', () => openSrvModal(null));

  // ===== ABOUT =====
  function renderAboutForm() {
    const a = DATA.about;
    document.getElementById('abTitleAr').value = a.title_ar || '';
    document.getElementById('abTitleEn').value = a.title_en || '';
    document.getElementById('abP1Ar').value = a.p1_ar || '';
    document.getElementById('abP1En').value = a.p1_en || '';
    document.getElementById('abP2Ar').value = a.p2_ar || '';
    document.getElementById('abP2En').value = a.p2_en || '';
    document.getElementById('abWhyTitleAr').value = a.why_title_ar || '';
    document.getElementById('abWhyTitleEn').value = a.why_title_en || '';
    document.getElementById('abWhyDescAr').value = a.why_desc_ar || '';
    document.getElementById('abWhyDescEn').value = a.why_desc_en || '';
    document.getElementById('abWhyBtnAr').value = a.why_btn_ar || '';
    document.getElementById('abWhyBtnEn').value = a.why_btn_en || '';
    document.getElementById('abPoints').value = (a.points || []).map(p => `${p.text_ar} | ${p.text_en}`).join('\n');
  }
  document.getElementById('aboutForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = id => document.getElementById(id).value;
    const a = DATA.about;
    a.title_ar = f('abTitleAr'); a.title_en = f('abTitleEn');
    a.p1_ar = f('abP1Ar'); a.p1_en = f('abP1En');
    a.p2_ar = f('abP2Ar'); a.p2_en = f('abP2En');
    a.why_title_ar = f('abWhyTitleAr'); a.why_title_en = f('abWhyTitleEn');
    a.why_desc_ar = f('abWhyDescAr'); a.why_desc_en = f('abWhyDescEn');
    a.why_btn_ar = f('abWhyBtnAr'); a.why_btn_en = f('abWhyBtnEn');
    const pointsLines = f('abPoints').split('\n').map(s => s.trim()).filter(Boolean);
    a.points = pointsLines.map((line, i) => {
      const parts = line.split('|').map(s => s.trim());
      return { id: 'ap' + Date.now() + '_' + i, text_ar: parts[0] || '', text_en: parts[1] || parts[0] || '' };
    });
    saveData();
    toast(currentLang === 'ar' ? 'تم حفظ من نحن ✓' : 'About saved ✓', 'success');
  });

  // ===== CONTACT =====
  function loadContactForm() {
    const c = DATA.contact;
    document.getElementById('cAddrAr').value = c.address_ar || '';
    document.getElementById('cAddrEn').value = c.address_en || '';
    document.getElementById('cPhones').value = (c.phones || []).join('\n');
    document.getElementById('cWa').value = c.whatsapp || '';
    document.getElementById('cHrAr').value = c.hours_ar || '';
    document.getElementById('cHrEn').value = c.hours_en || '';
    document.getElementById('cMapEnabled').checked = c.map_enabled !== false;
    document.getElementById('cMapQuery').value = c.map_query || '';
    document.getElementById('cMapLat').value = c.map_lat != null ? c.map_lat : '';
    document.getElementById('cMapLng').value = c.map_lng != null ? c.map_lng : '';
    document.getElementById('cMapZoom').value = c.map_zoom || 16;
  }
  document.getElementById('contactForm').addEventListener('submit', e => {
    e.preventDefault();
    DATA.contact.address_ar = document.getElementById('cAddrAr').value.trim();
    DATA.contact.address_en = document.getElementById('cAddrEn').value.trim();
    DATA.contact.phones = document.getElementById('cPhones').value.split('\n').map(s => s.trim()).filter(Boolean);
    DATA.contact.whatsapp = document.getElementById('cWa').value.trim();
    DATA.contact.hours_ar = document.getElementById('cHrAr').value.trim();
    DATA.contact.hours_en = document.getElementById('cHrEn').value.trim();
    DATA.contact.map_enabled = document.getElementById('cMapEnabled').checked;
    DATA.contact.map_query = document.getElementById('cMapQuery').value.trim();
    const lat = parseFloat(document.getElementById('cMapLat').value);
    const lng = parseFloat(document.getElementById('cMapLng').value);
    const zoom = parseInt(document.getElementById('cMapZoom').value, 10);
    DATA.contact.map_lat = isNaN(lat) ? null : lat;
    DATA.contact.map_lng = isNaN(lng) ? null : lng;
    DATA.contact.map_zoom = isNaN(zoom) ? 16 : Math.min(19, Math.max(1, zoom));
    saveData(); renderOverview();
    toast(currentLang === 'ar' ? 'تم حفظ بيانات التواصل ✓' : 'Contact saved ✓', 'success');
  });

  // ===== SOCIAL =====
  function renderSocialTbl() {
    const tb = document.querySelector('#socialTbl tbody');
    tb.innerHTML = DATA.social.links.map(l => `
      <tr>
        <td style="font-size:24px">${l.icon}</td>
        <td><code>${l.type}</code></td>
        <td>${escape(l.label_ar || '')}</td>
        <td>${escape(l.label_en || '')}</td>
        <td style="max-width:200px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap"><a href="${l.url || '#'}" target="_blank" style="color:var(--red)">${escape(l.url || '—')}</a></td>
        <td>
          <button class="act-btn edit" data-edit-soc="${l.id}">${currentLang === 'ar' ? 'تعديل' : 'Edit'}</button>
          <button class="act-btn del" data-del-soc="${l.id}">${currentLang === 'ar' ? 'حذف' : 'Delete'}</button>
        </td>
      </tr>
    `).join('');
    tb.querySelectorAll('[data-edit-soc]').forEach(b => b.addEventListener('click', () => openSocialModal(DATA.social.links.find(x => x.id === b.dataset.editSoc))));
    tb.querySelectorAll('[data-del-soc]').forEach(b => b.addEventListener('click', () => {
      if (confirm(currentLang === 'ar' ? 'حذف هذه المنصة؟' : 'Delete?')) {
        DATA.social.links = DATA.social.links.filter(x => x.id !== b.dataset.delSoc);
        saveData(); renderAll();
      }
    }));
    document.getElementById('socialEnabled').checked = DATA.social.enabled !== false;
  }
  document.getElementById('socialEnabled').addEventListener('change', e => { DATA.social.enabled = e.target.checked; saveData(); });
  document.getElementById('addSocialBtn').addEventListener('click', () => {
    const icon = document.getElementById('nsIcon').value.trim() || '🔗';
    const type = document.getElementById('nsType').value.trim().toLowerCase() || 'custom';
    const la = document.getElementById('nsLabelAr').value.trim();
    const le = document.getElementById('nsLabelEn').value.trim() || la;
    if (!la) { alert(currentLang === 'ar' ? 'أدخل اسم المنصة' : 'Enter platform name'); return; }
    DATA.social.links.push({ id: 's' + Date.now(), type, label_ar: la, label_en: le, url: '', icon });
    saveData();
    document.getElementById('nsIcon').value = '';
    document.getElementById('nsType').value = '';
    document.getElementById('nsLabelAr').value = '';
    document.getElementById('nsLabelEn').value = '';
    renderSocialTbl();
  });

  // ===== SECTIONS =====
  function renderSectionsForm() {
    document.querySelectorAll('[data-sec]').forEach(cb => { cb.checked = DATA.sections[cb.dataset.sec] !== false; });
  }
  document.getElementById('sectionsForm').addEventListener('submit', e => {
    e.preventDefault();
    document.querySelectorAll('[data-sec]').forEach(cb => { DATA.sections[cb.dataset.sec] = cb.checked; });
    saveData();
    toast(currentLang === 'ar' ? 'تم حفظ إعدادات الأقسام ✓' : 'Sections saved ✓', 'success');
  });

  // ===== ORDERS =====
  function renderOrdersTbl() {
    const wrap = document.getElementById('ordersWrap');
    const orders = (DATA.orders || []).slice().reverse();
    if (!orders.length) {
      wrap.innerHTML = `<p class="muted" style="text-align:center;padding:40px;background:#fff;border-radius:12px">${currentLang === 'ar' ? 'لا توجد طلبات بعد' : 'No orders yet'}</p>`;
      return;
    }
    const statusOptions = currentLang === 'ar'
      ? [['new','🆕 جديد'],['processing','⚙️ قيد التجهيز'],['shipped','🚚 تم الشحن'],['delivered','✅ تم التسليم'],['cancelled','❌ ملغي']]
      : [['new','🆕 New'],['processing','⚙️ Processing'],['shipped','🚚 Shipped'],['delivered','✅ Delivered'],['cancelled','❌ Cancelled']];
    wrap.innerHTML = orders.map(o => {
      const itemsList = (o.items || []).map(i => `<li>${escape(i.name_ar || i.name_en)} × ${i.qty} ${i.price ? '— ' + escape(i.price) : ''}</li>`).join('');
      const statusOpts = statusOptions.map(([v, l]) => `<option value="${v}" ${o.status === v ? 'selected' : ''}>${l}</option>`).join('');
      return `
        <div class="order-card">
          <div class="order-head">
            <div>
              <strong>#${o.id}</strong>
              <span class="muted">${new Date(o.date).toLocaleString(currentLang === 'ar' ? 'ar' : 'en-US')}</span>
            </div>
            <select class="order-status" data-order-status="${o.id}">${statusOpts}</select>
          </div>
          <div class="order-body">
            <div class="order-customer">
              <div><strong>${escape(o.customer.name)}</strong></div>
              <div><a href="tel:${o.customer.phone}" dir="ltr">${escape(o.customer.phone)}</a></div>
              ${o.customer.city ? `<div>${escape(o.customer.city)}</div>` : ''}
              ${o.customer.address ? `<div>${escape(o.customer.address)}</div>` : ''}
              ${o.customer.notes ? `<div class="muted">💬 ${escape(o.customer.notes)}</div>` : ''}
            </div>
            <ul class="order-items">${itemsList}</ul>
            <div class="order-actions">
              <a class="act-btn edit" href="https://wa.me/${(o.customer.phone || '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent((currentLang === 'ar' ? 'مرحباً ' : 'Hi ') + (o.customer.name || ''))}" target="_blank">${currentLang === 'ar' ? 'تواصل واتساب' : 'WhatsApp'}</a>
              <button class="act-btn del" data-del-order="${o.id}">${currentLang === 'ar' ? 'حذف' : 'Delete'}</button>
            </div>
          </div>
        </div>
      `;
    }).join('');
    wrap.querySelectorAll('[data-order-status]').forEach(s => s.addEventListener('change', e => {
      const ord = DATA.orders.find(x => x.id === s.dataset.orderStatus);
      if (ord) { ord.status = e.target.value; saveData(); }
    }));
    wrap.querySelectorAll('[data-del-order]').forEach(b => b.addEventListener('click', () => {
      if (confirm(currentLang === 'ar' ? 'حذف هذا الطلب؟' : 'Delete this order?')) {
        DATA.orders = DATA.orders.filter(x => x.id !== b.dataset.delOrder);
        saveData(); renderOverview(); renderOrdersTbl();
      }
    }));
  }

  // ===== CLOUD SYNC =====
  function renderCloudStatus() {
    const binId = localStorage.getItem('alnajm_cloud_bin');
    const status = document.getElementById('cloudStatus');
    const binInput = document.getElementById('cloudBinId');
    if (binInput) binInput.value = binId || '';
    if (status) {
      if (binId) status.innerHTML = `<span style="color:#2e7d32">● ${currentLang === 'ar' ? 'متصل بالسحابة' : 'Cloud connected'}</span> <code>${binId}</code>`;
      else status.innerHTML = `<span style="color:#c62828">● ${currentLang === 'ar' ? 'غير متصل' : 'Not connected'}</span>`;
    }
  }
  document.getElementById('cloudConnectBtn').addEventListener('click', () => {
    const id = document.getElementById('cloudBinId').value.trim();
    if (!id) return toast(currentLang === 'ar' ? 'أدخل معرف الـ Bin' : 'Enter Bin ID', 'error');
    localStorage.setItem('alnajm_cloud_bin', id);
    renderCloudStatus();
    toast(currentLang === 'ar' ? 'تم الربط. اضغط رفع لتحديث السحابة' : 'Linked. Click Push to update cloud', 'success');
  });
  document.getElementById('cloudDisconnectBtn').addEventListener('click', () => {
    if (confirm(currentLang === 'ar' ? 'فك الربط؟' : 'Disconnect?')) {
      localStorage.removeItem('alnajm_cloud_bin');
      renderCloudStatus();
    }
  });
  document.getElementById('cloudPushBtn').addEventListener('click', async () => {
    const id = localStorage.getItem('alnajm_cloud_bin');
    if (!id) return toast(currentLang === 'ar' ? 'اربط بـ Bin أولاً' : 'Connect to a Bin first', 'error');
    try {
      const r = await fetch(`https://api.jsonbin.io/v3/b/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(DATA)
      });
      if (r.ok) toast(currentLang === 'ar' ? 'تم رفع البيانات للسحابة ✓' : 'Pushed to cloud ✓', 'success');
      else toast(currentLang === 'ar' ? 'فشل الرفع' : 'Push failed', 'error');
    } catch (e) {
      toast(currentLang === 'ar' ? 'تعذر الاتصال (JSONBin يحتاج Master Key لرفع البيانات، استخدم السحب بدلاً من ذلك أو وفّر المفتاح)' : 'Cannot push — JSONBin needs Master Key for write. Use the public Bin read approach or save your key.', 'error');
    }
  });
  document.getElementById('cloudPullBtn').addEventListener('click', async () => {
    const id = localStorage.getItem('alnajm_cloud_bin');
    if (!id) return toast(currentLang === 'ar' ? 'اربط بـ Bin أولاً' : 'Connect to a Bin first', 'error');
    try {
      const r = await fetch(`https://api.jsonbin.io/v3/b/${id}/latest`, { headers: { 'X-Bin-Private': 'false' } });
      if (!r.ok) return toast(currentLang === 'ar' ? 'فشل السحب' : 'Pull failed', 'error');
      const j = await r.json();
      if (j && j.record) {
        DATA = mergeDefaults(j.record, window.DEFAULT_DATA);
        saveData(); renderAll();
        toast(currentLang === 'ar' ? 'تم سحب البيانات من السحابة ✓' : 'Pulled from cloud ✓', 'success');
      }
    } catch (e) { toast(currentLang === 'ar' ? 'خطأ في الاتصال' : 'Connection error', 'error'); }
  });

  // ===== SETTINGS =====
  document.getElementById('settingsForm').addEventListener('submit', e => {
    e.preventDefault();
    const u = document.getElementById('sUser').value.trim();
    const p = document.getElementById('sPass').value.trim();
    if (u) CREDS.user = u;
    if (p) CREDS.pass = p;
    saveCreds();
    document.getElementById('sUser').value = '';
    document.getElementById('sPass').value = '';
    toast(currentLang === 'ar' ? 'تم تحديث بيانات الأدمن ✓' : 'Admin credentials updated ✓', 'success');
  });
  // Super admin creds form
  const superForm = document.getElementById('superSettingsForm');
  if (superForm) {
    superForm.addEventListener('submit', e => {
      e.preventDefault();
      if (CURRENT_ROLE !== 'superadmin') return toast(currentLang === 'ar' ? 'صلاحية السوبر أدمن مطلوبة' : 'Super Admin required', 'error');
      const u = document.getElementById('ssUser').value.trim();
      const p = document.getElementById('ssPass').value.trim();
      if (u) SUPER_CREDS.user = u;
      if (p) SUPER_CREDS.pass = p;
      saveSuperCreds();
      document.getElementById('ssUser').value = '';
      document.getElementById('ssPass').value = '';
      toast(currentLang === 'ar' ? 'تم تحديث بيانات السوبر أدمن ✓' : 'Super admin credentials updated ✓', 'success');
    });
  }
  document.getElementById('resetBtn').addEventListener('click', () => {
    if (confirm(currentLang === 'ar' ? 'استعادة كل البيانات إلى الافتراضي؟' : 'Reset all data?')) {
      localStorage.removeItem(STORE_KEY);
      DATA = loadData();
      renderAll();
      toast(currentLang === 'ar' ? 'تمت الاستعادة' : 'Reset done', 'success');
    }
  });
  document.getElementById('exportBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(DATA, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'alnajm-data.json'; a.click();
    URL.revokeObjectURL(url);
  });
  document.getElementById('importInput').addEventListener('change', e => {
    const file = e.target.files[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      try {
        const obj = JSON.parse(ev.target.result);
        if (confirm(currentLang === 'ar' ? 'استبدال البيانات الحالية بالمستوردة؟' : 'Replace data?')) {
          DATA = mergeDefaults(obj, window.DEFAULT_DATA);
          saveData(); renderAll();
          toast(currentLang === 'ar' ? 'تم الاستيراد ✓' : 'Imported ✓', 'success');
        }
      } catch (err) { alert('Invalid JSON'); }
    };
    reader.readAsText(file);
  });

  // ===== Image upload helper (file -> base64 with compression) =====
  function handleImageUpload(file, onDone) {
    if (!file) return;
    // Compress and convert to base64
    compressImage(file, 1200, 0.85, dataUrl => {
      onDone(dataUrl);
      toast(currentLang === 'ar' ? 'تم رفع الصورة ✓' : 'Image uploaded ✓', 'success');
    });
  }

  function compressImage(file, maxSize, quality, onDone) {
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        let w = img.width, h = img.height;
        if (w > maxSize || h > maxSize) {
          if (w > h) { h = h * (maxSize / w); w = maxSize; }
          else { w = w * (maxSize / h); h = maxSize; }
        }
        const canvas = document.createElement('canvas');
        canvas.width = w; canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const dataUrl = canvas.toDataURL('image/jpeg', quality);
        onDone(dataUrl);
      };
      img.onerror = () => {
        // Fallback: use original
        onDone(ev.target.result);
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  }

  // ===== MODAL =====
  const modal = document.getElementById('modal');
  const modalForm = document.getElementById('modalForm');
  const modalTitle = document.getElementById('modalTitle');
  document.getElementById('modalClose').addEventListener('click', () => modal.style.display = 'none');
  modal.addEventListener('click', e => { if (e.target === modal) modal.style.display = 'none'; });

  function openFeaturedModal(item) {
    const isEdit = !!item;
    modalTitle.textContent = currentLang === 'ar' ? (isEdit ? 'تعديل رقم مميز' : 'إضافة رقم مميز') : (isEdit ? 'Edit featured' : 'Add featured');
    modalForm.innerHTML = `
      <div class="field full">
        <label>صورة المنتج</label>
        <div class="upload-zone" id="upZone">
          <img id="upPreview" class="img-preview ${item && item.image ? 'show' : ''}" src="${item && item.image ? escAttr(item.image) : ''}" alt="" />
          <div class="upload-placeholder" id="upPlaceholder" style="${item && item.image ? 'display:none' : ''}">
            <div class="up-icon">⭐</div>
            <div class="up-title">${currentLang === 'ar' ? 'اسحب الصورة أو اضغط للاختيار' : 'Drop or tap to choose'}</div>
          </div>
        </div>
        <div class="upload-actions">
          <label class="btn btn-primary" style="cursor:pointer;flex:1">📸 ${currentLang === 'ar' ? 'التقط / اختر' : 'Take / Pick'}
            <input type="file" accept="image/*" capture="environment" id="upFile" style="display:none" />
          </label>
          <button type="button" class="btn btn-danger" id="upClear" style="${item && item.image ? '' : 'display:none'}">🗑️</button>
        </div>
        <input name="imageUrl" dir="ltr" placeholder="أو رابط صورة" value="${item ? escAttr(item.image || '') : ''}" style="margin-top:8px" />
      </div>
      <div class="field"><label>${currentLang === 'ar' ? 'الاسم (عربي)' : 'Name (AR)'}</label><input name="name_ar" value="${item ? escAttr(item.name_ar) : ''}" required /></div>
      <div class="field"><label>${currentLang === 'ar' ? 'الاسم (English)' : 'Name (EN)'}</label><input name="name_en" value="${item ? escAttr(item.name_en) : ''}" required /></div>
      <div class="field"><label>${currentLang === 'ar' ? 'الوصف (عربي)' : 'Description (AR)'}</label><textarea name="desc_ar" rows="2">${item ? escAttr(item.desc_ar) : ''}</textarea></div>
      <div class="field"><label>${currentLang === 'ar' ? 'الوصف (English)' : 'Description (EN)'}</label><textarea name="desc_en" rows="2">${item ? escAttr(item.desc_en) : ''}</textarea></div>
      <div class="field"><label>${currentLang === 'ar' ? 'السعر' : 'Price'}</label><input name="price" value="${item ? escAttr(item.price) : ''}" /></div>
      <div class="field"><label>${currentLang === 'ar' ? 'رمز إيموجي' : 'Emoji'}</label><input name="icon" value="${item ? escAttr(item.icon) : '⭐'}" /></div>
      <div class="field full"><button type="submit" class="btn btn-primary">${currentLang === 'ar' ? 'حفظ' : 'Save'}</button></div>
    `;
    modal.style.display = 'flex';
    bindUploadHandlers(modalForm);
    modalForm.onsubmit = e => {
      e.preventDefault();
      const obj = Object.fromEntries(new FormData(modalForm).entries());
      obj.image = obj.imageUrl || '';
      delete obj.imageUrl;
      if (isEdit) Object.assign(item, obj);
      else {
        obj.id = 'f' + Date.now();
        DATA.featured = DATA.featured || [];
        DATA.featured.push(obj);
      }
      saveData(); renderAll(); modal.style.display = 'none';
      toast(currentLang === 'ar' ? 'تم الحفظ ✓' : 'Saved ✓', 'success');
    };
  }

  function openPhoneModal(item) {
    const isEdit = !!item;
    modalTitle.textContent = currentLang === 'ar' ? (isEdit ? 'تعديل هاتف' : 'إضافة هاتف') : (isEdit ? 'Edit phone' : 'Add phone');
    modalForm.innerHTML = `
      <div class="field"><label>${currentLang === 'ar' ? 'الماركة' : 'Brand'}</label>
        <select name="brand">
          <option value="samsung" ${item && item.brand === 'samsung' ? 'selected' : ''}>Samsung</option>
          <option value="iphone" ${item && item.brand === 'iphone' ? 'selected' : ''}>iPhone</option>
          <option value="huawei" ${item && item.brand === 'huawei' ? 'selected' : ''}>Huawei</option>
          <option value="other" ${item && item.brand === 'other' ? 'selected' : ''}>${currentLang === 'ar' ? 'أخرى' : 'Other'}</option>
        </select>
      </div>
      <div class="field"><label>${currentLang === 'ar' ? 'الاسم (عربي)' : 'Name (AR)'}</label><input name="name_ar" value="${item ? escAttr(item.name_ar) : ''}" required /></div>
      <div class="field"><label>${currentLang === 'ar' ? 'الاسم (English)' : 'Name (EN)'}</label><input name="name_en" value="${item ? escAttr(item.name_en) : ''}" required /></div>
      <div class="field"><label>${currentLang === 'ar' ? 'الوصف (عربي)' : 'Description (AR)'}</label><textarea name="desc_ar" rows="2">${item ? escAttr(item.desc_ar) : ''}</textarea></div>
      <div class="field"><label>${currentLang === 'ar' ? 'الوصف (English)' : 'Description (EN)'}</label><textarea name="desc_en" rows="2">${item ? escAttr(item.desc_en) : ''}</textarea></div>
      <div class="field"><label>${currentLang === 'ar' ? 'السعر' : 'Price'}</label><input name="price" value="${item ? escAttr(item.price) : ''}" /></div>
      <div class="field"><label>${currentLang === 'ar' ? 'رمز إيموجي' : 'Emoji'}</label><input name="icon" value="${item ? escAttr(item.icon) : '📱'}" /></div>
      <div class="field full">
        <label>${currentLang === 'ar' ? 'صورة المنتج' : 'Product image'}</label>
        <div class="upload-zone" id="upZone">
          <img id="upPreview" class="img-preview ${item && item.image ? 'show' : ''}" src="${item && item.image ? escAttr(item.image) : ''}" alt="" />
          <div class="upload-placeholder" id="upPlaceholder" style="${item && item.image ? 'display:none' : ''}">
            <div class="up-icon">📷</div>
            <div class="up-title">${currentLang === 'ar' ? 'اسحب الصورة هنا أو اضغط للاختيار' : 'Drop image here or tap to choose'}</div>
            <div class="up-hint">${currentLang === 'ar' ? 'يدعم JPG, PNG, WEBP — يتم الضغط تلقائياً' : 'JPG, PNG, WEBP — auto-compressed'}</div>
          </div>
        </div>
        <div class="upload-actions">
          <label class="btn btn-primary" style="cursor:pointer;flex:1">
            📸 ${currentLang === 'ar' ? 'التقط صورة / اختر من المعرض' : 'Take photo / Pick from gallery'}
            <input type="file" accept="image/*" capture="environment" id="upFile" style="display:none" />
          </label>
          <label class="btn btn-ghost" style="cursor:pointer;flex:1">
            🖼️ ${currentLang === 'ar' ? 'اختر ملف' : 'Choose file'}
            <input type="file" accept="image/*" id="upFile2" style="display:none" />
          </label>
          <button type="button" class="btn btn-danger" id="upClear" style="${item && item.image ? '' : 'display:none'}">🗑️</button>
        </div>
        <input name="imageUrl" dir="ltr" placeholder="${currentLang === 'ar' ? 'أو الصق رابط صورة' : 'or paste image URL'}" value="${item ? escAttr(item.image || '') : ''}" style="margin-top:8px" />
      </div>
      <div class="field full"><button type="submit" class="btn btn-primary">${currentLang === 'ar' ? 'حفظ' : 'Save'}</button></div>
    `;
    modal.style.display = 'flex';
    bindUploadHandlers(modalForm);
    modalForm.onsubmit = e => {
      e.preventDefault();
      const obj = Object.fromEntries(new FormData(modalForm).entries());
      obj.image = obj.imageUrl || '';
      delete obj.imageUrl;
      if (isEdit) Object.assign(item, obj);
      else { obj.id = 'p' + Date.now(); DATA.phones.push(obj); }
      saveData(); renderAll(); modal.style.display = 'none';
      toast(currentLang === 'ar' ? 'تم الحفظ ✓' : 'Saved ✓', 'success');
    };
  }

  function bindUploadHandlers(form) {
    const upFile = form.querySelector('#upFile');
    const upFile2 = form.querySelector('#upFile2');
    const upPreview = form.querySelector('#upPreview');
    const upPlaceholder = form.querySelector('#upPlaceholder');
    const upClear = form.querySelector('#upClear');
    const upZone = form.querySelector('#upZone');
    const urlInput = form.querySelector('[name=imageUrl]');
    const onFile = e => {
      if (!e.target.files || !e.target.files[0]) return;
      handleImageUpload(e.target.files[0], dataUrl => {
        urlInput.value = dataUrl;
        upPreview.src = dataUrl;
        upPreview.classList.add('show');
        if (upPlaceholder) upPlaceholder.style.display = 'none';
        if (upClear) upClear.style.display = '';
      });
      e.target.value = '';
    };
    if (upFile) upFile.addEventListener('change', onFile);
    if (upFile2) upFile2.addEventListener('change', onFile);
    if (urlInput) urlInput.addEventListener('input', () => {
      if (urlInput.value) {
        upPreview.src = urlInput.value;
        upPreview.classList.add('show');
        if (upPlaceholder) upPlaceholder.style.display = 'none';
        if (upClear) upClear.style.display = '';
      } else {
        upPreview.classList.remove('show');
        if (upPlaceholder) upPlaceholder.style.display = '';
        if (upClear) upClear.style.display = 'none';
      }
    });
    if (upClear) upClear.addEventListener('click', () => {
      urlInput.value = '';
      upPreview.classList.remove('show');
      if (upPlaceholder) upPlaceholder.style.display = '';
      upClear.style.display = 'none';
    });
    // Click to upload
    if (upZone) upZone.addEventListener('click', e => {
      if (e.target.tagName === 'IMG') return;
      upFile.click();
    });
    // Drag & drop
    if (upZone) {
      ['dragenter', 'dragover'].forEach(ev => upZone.addEventListener(ev, e => { e.preventDefault(); upZone.classList.add('drag'); }));
      ['dragleave', 'drop'].forEach(ev => upZone.addEventListener(ev, e => { e.preventDefault(); upZone.classList.remove('drag'); }));
      upZone.addEventListener('drop', e => {
        e.preventDefault();
        const f = e.dataTransfer.files[0];
        if (f) handleImageUpload(f, dataUrl => {
          urlInput.value = dataUrl;
          upPreview.src = dataUrl;
          upPreview.classList.add('show');
          if (upPlaceholder) upPlaceholder.style.display = 'none';
          if (upClear) upClear.style.display = '';
        });
      });
    }
  }

  function openAccModal(item) {
    const isEdit = !!item;
    modalTitle.textContent = currentLang === 'ar' ? (isEdit ? 'تعديل إكسسوار' : 'إضافة إكسسوار') : (isEdit ? 'Edit accessory' : 'Add accessory');
    modalForm.innerHTML = `
      <div class="field"><label>${currentLang === 'ar' ? 'الاسم (عربي)' : 'Name (AR)'}</label><input name="name_ar" value="${item ? escAttr(item.name_ar) : ''}" required /></div>
      <div class="field"><label>${currentLang === 'ar' ? 'الاسم (English)' : 'Name (EN)'}</label><input name="name_en" value="${item ? escAttr(item.name_en) : ''}" required /></div>
      <div class="field"><label>${currentLang === 'ar' ? 'الوصف (عربي)' : 'Description (AR)'}</label><textarea name="desc_ar" rows="2">${item ? escAttr(item.desc_ar) : ''}</textarea></div>
      <div class="field"><label>${currentLang === 'ar' ? 'الوصف (English)' : 'Description (EN)'}</label><textarea name="desc_en" rows="2">${item ? escAttr(item.desc_en) : ''}</textarea></div>
      <div class="field"><label>${currentLang === 'ar' ? 'السعر' : 'Price'}</label><input name="price" value="${item ? escAttr(item.price) : ''}" /></div>
      <div class="field"><label>${currentLang === 'ar' ? 'رمز إيموجي' : 'Emoji'}</label><input name="icon" value="${item ? escAttr(item.icon) : '🎧'}" /></div>
      <div class="field full">
        <label>${currentLang === 'ar' ? 'صورة المنتج' : 'Product image'}</label>
        <div class="upload-zone" id="upZone">
          <img id="upPreview" class="img-preview ${item && item.image ? 'show' : ''}" src="${item && item.image ? escAttr(item.image) : ''}" alt="" />
          <div class="upload-placeholder" id="upPlaceholder" style="${item && item.image ? 'display:none' : ''}">
            <div class="up-icon">🎧</div>
            <div class="up-title">${currentLang === 'ar' ? 'اسحب الصورة هنا أو اضغط للاختيار' : 'Drop image here or tap to choose'}</div>
            <div class="up-hint">${currentLang === 'ar' ? 'يدعم JPG, PNG, WEBP — يتم الضغط تلقائياً' : 'JPG, PNG, WEBP — auto-compressed'}</div>
          </div>
        </div>
        <div class="upload-actions">
          <label class="btn btn-primary" style="cursor:pointer;flex:1">
            📸 ${currentLang === 'ar' ? 'التقط صورة / اختر من المعرض' : 'Take photo / Pick from gallery'}
            <input type="file" accept="image/*" capture="environment" id="upFile" style="display:none" />
          </label>
          <label class="btn btn-ghost" style="cursor:pointer;flex:1">
            🖼️ ${currentLang === 'ar' ? 'اختر ملف' : 'Choose file'}
            <input type="file" accept="image/*" id="upFile2" style="display:none" />
          </label>
          <button type="button" class="btn btn-danger" id="upClear" style="${item && item.image ? '' : 'display:none'}">🗑️</button>
        </div>
        <input name="imageUrl" dir="ltr" placeholder="${currentLang === 'ar' ? 'أو الصق رابط صورة' : 'or paste image URL'}" value="${item ? escAttr(item.image || '') : ''}" style="margin-top:8px" />
      </div>
      <div class="field full"><button type="submit" class="btn btn-primary">${currentLang === 'ar' ? 'حفظ' : 'Save'}</button></div>
    `;
    modal.style.display = 'flex';
    bindUploadHandlers(modalForm);
    modalForm.onsubmit = e => {
      e.preventDefault();
      const obj = Object.fromEntries(new FormData(modalForm).entries());
      obj.image = obj.imageUrl || '';
      delete obj.imageUrl;
      if (isEdit) Object.assign(item, obj);
      else { obj.id = 'a' + Date.now(); DATA.accessories.push(obj); }
      saveData(); renderAll(); modal.style.display = 'none';
      toast(currentLang === 'ar' ? 'تم الحفظ ✓' : 'Saved ✓', 'success');
    };
  }

  function openSrvModal(item) {
    const isEdit = !!item;
    modalTitle.textContent = currentLang === 'ar' ? (isEdit ? 'تعديل خدمة' : 'إضافة خدمة') : (isEdit ? 'Edit service' : 'Add service');
    modalForm.innerHTML = `
      <div class="field"><label>${currentLang === 'ar' ? 'الأيقونة' : 'Icon'}</label><input name="icon" value="${item ? escAttr(item.icon) : '🛠️'}" /></div>
      <div class="field"><label>${currentLang === 'ar' ? 'العنوان (عربي)' : 'Title (AR)'}</label><input name="title_ar" value="${item ? escAttr(item.title_ar) : ''}" required /></div>
      <div class="field"><label>${currentLang === 'ar' ? 'العنوان (English)' : 'Title (EN)'}</label><input name="title_en" value="${item ? escAttr(item.title_en) : ''}" required /></div>
      <div class="field full"><label>${currentLang === 'ar' ? 'العناصر (عربي - سطر لكل عنصر)' : 'Items (AR)'}</label><textarea name="items_ar" rows="5">${item ? escAttr((item.items_ar || []).join('\n')) : ''}</textarea></div>
      <div class="field full"><label>${currentLang === 'ar' ? 'العناصر (English)' : 'Items (EN)'}</label><textarea name="items_en" rows="5">${item ? escAttr((item.items_en || []).join('\n')) : ''}</textarea></div>
      <div class="field full"><button type="submit" class="btn btn-primary">${currentLang === 'ar' ? 'حفظ' : 'Save'}</button></div>
    `;
    modal.style.display = 'flex';
    modalForm.onsubmit = e => {
      e.preventDefault();
      const obj = Object.fromEntries(new FormData(modalForm).entries());
      obj.items_ar = obj.items_ar.split('\n').map(s => s.trim()).filter(Boolean);
      obj.items_en = obj.items_en.split('\n').map(s => s.trim()).filter(Boolean);
      if (isEdit) Object.assign(item, obj);
      else { obj.id = 's' + Date.now(); DATA.services.push(obj); }
      saveData(); renderAll(); modal.style.display = 'none';
      toast(currentLang === 'ar' ? 'تم الحفظ ✓' : 'Saved ✓', 'success');
    };
  }

  function openSocialModal(item) {
    modalTitle.textContent = currentLang === 'ar' ? 'تعديل منصة' : 'Edit platform';
    modalForm.innerHTML = `
      <div class="field"><label>${currentLang === 'ar' ? 'الأيقونة' : 'Icon'}</label><input name="icon" value="${escAttr(item.icon)}" /></div>
      <div class="field"><label>${currentLang === 'ar' ? 'النوع' : 'Type'}</label><input name="type" dir="ltr" value="${escAttr(item.type)}" /></div>
      <div class="field"><label>${currentLang === 'ar' ? 'الاسم (عربي)' : 'Label (AR)'}</label><input name="label_ar" value="${escAttr(item.label_ar || '')}" /></div>
      <div class="field"><label>${currentLang === 'ar' ? 'الاسم (English)' : 'Label (EN)'}</label><input name="label_en" dir="ltr" value="${escAttr(item.label_en || '')}" /></div>
      <div class="field full"><label>${currentLang === 'ar' ? 'الرابط' : 'URL'}</label><input name="url" dir="ltr" value="${escAttr(item.url || '')}" placeholder="https://..." /></div>
      <div class="field full"><button type="submit" class="btn btn-primary">${currentLang === 'ar' ? 'حفظ' : 'Save'}</button></div>
    `;
    modal.style.display = 'flex';
    modalForm.onsubmit = e => {
      e.preventDefault();
      const obj = Object.fromEntries(new FormData(modalForm).entries());
      Object.assign(item, obj);
      saveData(); renderAll(); modal.style.display = 'none';
    };
  }

  // ===== Code Editor (Super Admin) =====
  const codeEditor = document.getElementById('codeEditor');
  const codeFileName = document.getElementById('codeFileName');
  const codeInfo = document.getElementById('codeInfo');
  let currentFile = 'index.html';

  function fileExt(name) { return (name.split('.').pop() || '').toLowerCase(); }

  async function loadFileContent(path) {
    if (FILES_CACHE[path]) return FILES_CACHE[path];
    try {
      const r = await fetch('../' + path);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      const txt = await r.text();
      FILES_CACHE[path] = txt;
      return txt;
    } catch (e) {
      return '<!-- Failed to load: ' + path + '\n' + e.message + '\nUse the upload button to add content for this file. -->';
    }
  }

  async function openFile(path) {
    currentFile = path;
    document.querySelectorAll('.file-item').forEach(b => b.classList.toggle('active', b.dataset.file === path));
    codeFileName.textContent = path;
    codeInfo.textContent = currentLang === 'ar' ? 'جاري التحميل...' : 'Loading...';
    const content = await loadFileContent(path);
    codeEditor.value = content;
    const size = new Blob([content]).size;
    const lines = content.split('\n').length;
    codeInfo.textContent = `${lines} lines · ${(size/1024).toFixed(1)} KB · ${fileExt(path).toUpperCase()}`;
  }

  document.querySelectorAll('.file-item').forEach(b => {
    b.addEventListener('click', () => {
      if (CURRENT_ROLE !== 'superadmin') return;
      openFile(b.dataset.file);
    });
  });

  document.getElementById('codeReload').addEventListener('click', () => {
    delete FILES_CACHE[currentFile];
    openFile(currentFile);
    toast(currentLang === 'ar' ? 'تمت إعادة التحميل' : 'Reloaded', 'success');
  });
  document.getElementById('codeReset').addEventListener('click', () => {
    if (confirm(currentLang === 'ar' ? 'استعادة النسخة الأصلية؟' : 'Reset to original?')) {
      delete FILES_CACHE[currentFile];
      openFile(currentFile);
    }
  });
  document.getElementById('codeSave').addEventListener('click', () => {
    if (CURRENT_ROLE !== 'superadmin') return;
    const content = codeEditor.value;
    const ext = fileExt(currentFile);
    const mimeMap = { html: 'text/html', css: 'text/css', js: 'application/javascript', json: 'application/json', svg: 'image/svg+xml' };
    const mime = mimeMap[ext] || 'text/plain';
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = currentFile.split('/').pop();
    a.click();
    URL.revokeObjectURL(url);
    FILES_CACHE[currentFile] = content;
    toast(currentLang === 'ar' ? `تم تنزيل ${currentFile} ✓ ارفعه يدوياً للاستضافة` : `Downloaded ${currentFile} ✓ Upload to hosting`, 'success');
  });

  // Import/upload an edited file from device and apply to live page
  const codeImportInput = document.getElementById('codeImportInput');
  if (codeImportInput) codeImportInput.addEventListener('change', e => {
    const f = e.target.files[0]; if (!f) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const content = ev.target.result;
      FILES_CACHE[currentFile] = content;
      codeEditor.value = content;
      // If editing an HTML file, apply directly to the live page (works for index.html and admin/index.html)
      if (fileExt(currentFile) === 'html' && (currentFile === 'index.html' || currentFile === 'admin/index.html' || currentFile === 'verify.html')) {
        if (confirm(currentLang === 'ar' ? 'هل تريد تطبيق التعديل مباشرة على الصفحة الحالية؟ (سترى النتيجة فوراً)' : 'Apply changes live to the current page now?')) {
          // Replace document HTML
          try {
            document.open(); document.write(content); document.close();
            toast(currentLang === 'ar' ? 'تم التطبيق المباشر ✓ احفظ الملف وارفعه للاستضافة' : 'Applied live ✓ Save and upload to hosting', 'success');
          } catch (e) { toast(currentLang === 'ar' ? 'فشل التطبيق المباشر' : 'Live apply failed', 'error'); }
        }
      } else if (fileExt(currentFile) === 'css') {
        // Replace all CSS files
        const links = document.querySelectorAll('link[rel=stylesheet]');
        links.forEach(l => { if (l.href.includes('style.css') || l.href.includes('admin.css')) { l.href = URL.createObjectURL(new Blob([content], {type:'text/css'})); } });
        toast(currentLang === 'ar' ? 'تم تطبيق CSS ✓ احفظ وارفع' : 'CSS applied ✓', 'success');
      } else if (fileExt(currentFile) === 'js') {
        toast(currentLang === 'ar' ? '✓ تم تحميل الملف، أعد تحميل الصفحة لرؤية التغييرات' : '✓ File loaded, reload to see changes', 'success');
      }
      e.target.value = '';
    };
    reader.readAsText(f);
  });

  // Tab switch handler
  document.querySelectorAll('.side-nav button').forEach(b => {
    b.addEventListener('click', () => {
      if (b.dataset.tab === 'code' && CURRENT_ROLE !== 'superadmin') {
        return toast(currentLang === 'ar' ? 'صلاحية السوبر أدمن فقط' : 'Super Admin only', 'error');
      }
    });
  });

  // Auto-load first file when code tab opens
  const origTabHandler = document.querySelector('[data-tab="code"]');
  if (origTabHandler) {
    const obs = new MutationObserver(() => {
      if (origTabHandler.classList.contains('active') && !codeEditor.value) {
        openFile('index.html');
      }
    });
    obs.observe(origTabHandler, { attributes: true, attributeFilter: ['class'] });
  }

  function escape(s) { return String(s || '').replace(/[<>]/g, c => ({'<':'&lt;','>':'&gt;'}[c])); }
  function escAttr(s) { return String(s || '').replace(/"/g, '&quot;'); }
  function toast(msg, type) {
    const t = document.getElementById('toast');
    t.textContent = msg;
    t.className = 'toast ' + (type || '');
    t.style.display = 'block';
    setTimeout(() => { t.style.display = 'none'; }, 3000);
  }

  applyLang(currentLang);
})();
