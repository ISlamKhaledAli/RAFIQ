/**
 * Admin Dashboard Client-side Interactivity, Theme Engine, Skeleton States & API Handlers
 * Zero Emojis - Pure Lucide SVGs - Full Light & Rafiq Desktop Dark Support
 */
export const adminScripts = `
    function escapeHtml(str) {
      if (str === null || str === undefined) return "";
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
    }

    // State Variables
    var activeMainTab = 'licenses';
    var currentViewMode = 'table';
    var userViewPreference = null;
    var allLicenses = [];
    var allLogs = [];
    var allReleases = [];
    var currentShareData = null;
    var currentRescueLicId = null;

    var licensesLoaded = false;
    var logsLoaded = false;
    var releasesLoaded = false;
    var licensesErrorMsg = '';
    var logsErrorMsg = '';
    var releasesErrorMsg = '';

    var splashStartTime = Date.now();
    var splashDismissed = false;

    // Licenses Filter & Pagination State
    var currentLicenseFilter = 'all';
    var licenseSearchQuery = '';
    var licensesCurrentPage = 1;
    var licensesPageSize = 12;
    var filteredLicensesCache = [];

    // Logs Filter & Pagination State
    var currentLogsStatusFilter = 'all';
    var logsSearchQuery = '';
    var logsCurrentPage = 1;
    var logsPageSize = 15;
    var filteredLogsCache = [];

    // ==========================================
    // THEME ENGINE (Light <-> Rafiq Desktop Dark)
    // ==========================================
    function syncThemeIcons() {
      var isDark = document.documentElement.classList.contains('dark');
      document.querySelectorAll('.theme-icon-sun').forEach(function(el) {
        if (isDark) el.classList.remove('hidden');
        else el.classList.add('hidden');
      });
      document.querySelectorAll('.theme-icon-moon').forEach(function(el) {
        if (isDark) el.classList.add('hidden');
        else el.classList.remove('hidden');
      });
      var meta = document.getElementById('metaThemeColor');
      if (meta) {
        meta.setAttribute('content', isDark ? '#0e1312' : '#00372d');
      }
    }

    function toggleAdminTheme() {
      var root = document.documentElement;
      var willDark = !root.classList.contains('dark');
      if (willDark) root.classList.add('dark');
      else root.classList.remove('dark');
      try {
        localStorage.setItem('rafiq_admin_theme', willDark ? 'dark' : 'light');
      } catch (_) {}
      syncThemeIcons();
    }

    // ==========================================
    // CALM BOOT SPLASH CONTROL
    // ==========================================
    function dismissPortalSplash() {
      if (splashDismissed) return;
      var splash = document.getElementById('portal-splash');
      if (!splash) {
        splashDismissed = true;
        return;
      }
      var elapsed = Date.now() - splashStartTime;
      var minHold = 750;
      var waitMs = Math.max(0, minHold - elapsed);
      splashDismissed = true;
      setTimeout(function() {
        splash.classList.add('is-exiting');
        setTimeout(function() {
          splash.classList.remove('is-visible', 'is-exiting');
          splash.style.display = 'none';
        }, 320);
      }, waitMs);
    }

    // ==========================================
    // AUTHENTICATION & SESSION HANDLING
    // ==========================================
    function getSecret() {
      return sessionStorage.getItem('rafiq_admin_secret') || '';
    }

    function setSecret(sec) {
      sessionStorage.setItem('rafiq_admin_secret', sec);
      localStorage.removeItem('rafiq_admin_secret');
    }

    function hideLoginScreen() {
      var screen = document.getElementById('login-screen');
      if (screen) {
        screen.classList.add('hidden');
        screen.style.setProperty('display', 'none', 'important');
      }
    }

    function showLoginScreen() {
      var splash = document.getElementById('portal-splash');
      if (splash) {
        splash.classList.remove('is-visible');
        splash.style.display = 'none';
      }
      var screen = document.getElementById('login-screen');
      if (screen) {
        screen.classList.remove('hidden');
        screen.style.setProperty('display', 'flex', 'important');
      }
    }

    function checkAuth() {
      var sec = getSecret();
      if (!sec) {
        document.documentElement.classList.remove('is-auth');
        showLoginScreen();
        return false;
      }
      document.documentElement.classList.add('is-auth');
      hideLoginScreen();
      return true;
    }

    function toggleLoginPassword() {
      var inp = document.getElementById('loginSecretInput');
      var icon = document.getElementById('loginEyeIcon');
      if (!inp) return;
      if (inp.type === 'password') {
        inp.type = 'text';
        if (icon) icon.innerHTML = '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/>';
      } else {
        inp.type = 'password';
        if (icon) icon.innerHTML = '<path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/>';
      }
    }

    async function handleLogin(e) {
      if (e) {
        try {
          if (typeof e.preventDefault === 'function') e.preventDefault();
          if (typeof e.stopPropagation === 'function') e.stopPropagation();
        } catch (_) {}
      }
      var input = document.getElementById('loginSecretInput');
      var btn = document.getElementById('btnLoginSubmit');
      var errBox = document.getElementById('loginError');
      var val = (input ? input.value : '').trim();
      if (!val) {
        if (input) input.focus();
        return false;
      }

      if (errBox) {
        errBox.style.display = 'none';
        errBox.textContent = '';
      }
      if (btn) {
        btn.disabled = true;
        btn.innerHTML = '<span>جاري التحقق من كلمة السر...</span>';
      }

      try {
        var res = await fetch('/api/admin/licenses', {
          headers: { 'X-Admin-Secret': val }
        });

        if (res.status === 401 || !res.ok) {
          if (errBox) {
            errBox.textContent = 'كلمة السر غير صحيحة. يرجى التأكد وإعادة المحاولة.';
            errBox.style.display = 'block';
          } else {
            showToast('كلمة سر الإدارة غير صحيحة', true);
          }
          if (input) {
            input.focus();
            input.select();
          }
          return false;
        }

        var data = await res.json();
        if (data && data.success) {
          setSecret(val);
          document.documentElement.classList.add('is-auth');
          hideLoginScreen();
          showToast('تم تسجيل الدخول بنجاح');

          allLicenses = data.data || data.licenses || [];
          licensesLoaded = true;
          licensesErrorMsg = '';
          splashDismissed = true;
          var splash = document.getElementById('portal-splash');
          if (splash) splash.style.display = 'none';

          var badge = document.getElementById('badgeLicensesCount');
          if (badge) badge.textContent = allLicenses.length;

          initDashboard();
          return false;
        } else {
          if (errBox) {
            errBox.textContent = (data && data.message) ? data.message : 'فشل تسجيل الدخول';
            errBox.style.display = 'block';
          }
          return false;
        }
      } catch (err) {
        if (errBox) {
          errBox.textContent = 'حدث خطأ في الاتصال بالسيرفر: ' + (err.message || 'خطأ غير معروف');
          errBox.style.display = 'block';
        }
        return false;
      } finally {
        if (btn) {
          btn.disabled = false;
          btn.innerHTML = '<span>دخول للبوابة</span><svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>';
        }
      }
    }

    function logout() {
      showConfirm(
        'تسجيل الخروج',
        'هل تريد قفل بوابة الإدارة وتسجيل الخروج الآن؟',
        function() {
          localStorage.removeItem('rafiq_admin_secret');
          sessionStorage.removeItem('rafiq_admin_secret');
          document.documentElement.classList.remove('is-auth');
          location.reload();
        }
      );
    }

    // ==========================================
    // NOTIFICATIONS, VALIDATION & MODALS
    // ==========================================
    function showToast(text, isError) {
      var t = document.getElementById('toast');
      if (!t) return;
      var iconSvg = isError
        ? '<svg class="w-4 h-4 text-rose-300 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>'
        : '<svg class="w-4 h-4 text-emerald-300 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>';
      t.innerHTML = iconSvg + '<span>' + escapeHtml(text) + '</span>';
      t.className = isError ? 'toast-error' : 'toast-success';
      t.style.setProperty('display', 'flex', 'important');
      if (window._toastTimeout) clearTimeout(window._toastTimeout);
      window._toastTimeout = setTimeout(function() {
        t.style.setProperty('display', 'none', 'important');
      }, 3400);
    }

    function markInputInvalid(inputEl, message) {
      if (!inputEl) return;
      inputEl.classList.add('field-invalid');
      try { inputEl.focus(); } catch (_) {}
      if (message) showToast(message, true);
      var clearInvalid = function() {
        inputEl.classList.remove('field-invalid');
        inputEl.removeEventListener('input', clearInvalid);
        inputEl.removeEventListener('change', clearInvalid);
      };
      inputEl.addEventListener('input', clearInvalid);
      inputEl.addEventListener('change', clearInvalid);
    }

    document.addEventListener('submit', function(e) {
      var form = e.target;
      if (!form || form.tagName !== 'FORM') return;
      var requiredInputs = form.querySelectorAll('input[required], textarea[required], select[required]');
      for (var i = 0; i < requiredInputs.length; i++) {
        var inp = requiredInputs[i];
        if (inp.offsetParent !== null && !inp.value.trim()) {
          e.preventDefault();
          e.stopPropagation();
          var fieldLabel = '';
          var labelEl = form.querySelector('label[for="' + inp.id + '"]') || (inp.closest('div') ? inp.closest('div').querySelector('label') : null);
          if (labelEl) fieldLabel = labelEl.textContent.replace(/[*:]/g, '').trim();
          var msg = fieldLabel ? ('يرجى ملء ' + fieldLabel + ' أولاً للمتابعة') : 'يرجى ملء هذا الحقل المطلوب أولاً';
          markInputInvalid(inp, msg);
          return false;
        }
      }
    }, true);

    function openModal(id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.scrollTop = 0;
      el.classList.remove('hidden');
      el.classList.add('active');
      el.style.setProperty('display', 'flex', 'important');
      document.body.style.overflow = 'hidden';
    }

    function closeModal(id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.classList.remove('active');
      el.classList.add('hidden');
      el.style.setProperty('display', 'none', 'important');
      if (!document.querySelector('.modal-backdrop.active')) {
        document.body.style.overflow = '';
      }
      closeAllCustomSelects();
    }

    function showConfirm(title, message, onConfirm) {
      var titleEl = document.getElementById('confirmModalTitle');
      var msgEl = document.getElementById('confirmModalMessage');
      var btn = document.getElementById('confirmModalActionBtn');
      if (titleEl) titleEl.textContent = title || 'تأكيد العملية';
      if (msgEl) msgEl.textContent = message || 'هل أنت متأكد من تنفيذ هذا الإجراء؟';
      if (btn) {
        btn.onclick = function() {
          closeModal('confirmModal');
          if (typeof onConfirm === 'function') {
            try { onConfirm(); } catch (err) { console.error('Confirm action error:', err); }
          }
        };
      }
      openModal('confirmModal');
    }

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') {
        var openDropdown = document.querySelector('.custom-select-container.open');
        if (openDropdown) {
          closeAllCustomSelects();
          return;
        }
        document.querySelectorAll('.modal-backdrop.active').forEach(function(m) {
          closeModal(m.id);
        });
      }
    });

    document.addEventListener('click', function(e) {
      if (e.target && e.target.classList && e.target.classList.contains('modal-backdrop')) {
        closeModal(e.target.id);
      }
    });

    // ==========================================
    // NAVIGATION & TAB SWITCHING
    // ==========================================
    function switchMainTab(tab) {
      if (tab === 'offline') {
        openRescueModal(null);
        return;
      }
      activeMainTab = tab;
      try {
        localStorage.setItem('rafiq_admin_active_tab', tab);
        if (window.location.hash !== '#' + tab) {
          window.location.hash = '#' + tab;
        }
      } catch (_) {}

      var tabs = [
        { id: 'licenses', el: document.getElementById('licensesView'), btn: document.getElementById('tabBtnLicenses'), bBtn: document.getElementById('bottomNavLicenses') },
        { id: 'logs', el: document.getElementById('logsView'), btn: document.getElementById('tabBtnLogs'), bBtn: document.getElementById('bottomNavLogs') },
        { id: 'releases', el: document.getElementById('releasesView'), btn: document.getElementById('tabBtnReleases'), bBtn: document.getElementById('bottomNavReleases') }
      ];

      tabs.forEach(function(t) {
        var isCurrent = t.id === tab;
        if (t.el) {
          if (isCurrent) {
            t.el.classList.remove('hidden');
            t.el.style.setProperty('display', 'flex', 'important');
          } else {
            t.el.classList.add('hidden');
            t.el.style.setProperty('display', 'none', 'important');
          }
        }
        if (t.btn) {
          if (isCurrent) t.btn.classList.add('is-active');
          else t.btn.classList.remove('is-active');
        }
        if (t.bBtn) {
          if (isCurrent) t.bBtn.classList.add('active');
          else t.bBtn.classList.remove('active');
        }
      });

      var titleEl = document.getElementById('header-main-title');
      var subEl = document.getElementById('header-breadcrumb-title');
      var fleetMeta = document.getElementById('headerFleetMeta');

      if (tab === 'licenses') {
        if (titleEl) titleEl.textContent = 'سجل التراخيص ومفاتيح الأسطول التجاري';
        if (subEl) subEl.textContent = 'إدارة التراخيص السحابية والأوفلاين، ربط الأجهزة، والتحكم في المتاجر الإلكترونية';
        if (fleetMeta) fleetMeta.style.display = 'flex';
        if (!licensesLoaded) loadLicenses();
        else {
          updateLicenseMetrics();
          applyLicenseFilters();
        }
      } else if (tab === 'logs') {
        if (titleEl) titleEl.textContent = 'سجل التدقيق والأمان السحابي';
        if (subEl) subEl.textContent = 'توثيق حركات التفعيل والتحقق وفك الربط وعناوين IP';
        if (fleetMeta) fleetMeta.style.display = 'none';
        loadLogs();
      } else if (tab === 'releases') {
        if (titleEl) titleEl.textContent = 'التحديثات الهوائية (OTA)';
        if (subEl) subEl.textContent = 'نشر وتوزيع حزم التحديث والتحكم بمفتاح الطوارئ';
        if (fleetMeta) fleetMeta.style.display = 'none';
        loadReleases();
      }

      toggleSidebarMobile(false);
    }

    async function refreshCurrentView() {
      var icon = document.getElementById('refresh-icon');
      if (icon) icon.classList.add('animate-spin');
      try {
        if (activeMainTab === 'licenses') await loadLicenses();
        else if (activeMainTab === 'logs') await loadLogs();
        else if (activeMainTab === 'releases') await loadReleases();
        showToast('تم تحديث السجلات بنجاح');
      } catch (_) {
        showToast('تعذر تحديث البيانات، يرجى المحاولة ثانية', true);
      } finally {
        if (icon) setTimeout(function() { icon.classList.remove('animate-spin'); }, 450);
      }
    }

    // ==========================================
    // SIDEBAR & RESPONSIVE VIEW MODE
    // ==========================================
    function setSidebarCollapsedState(collapsed) {
      var isMobile = window.innerWidth < 768;
      var sb = document.getElementById('app-sidebar');
      var icon = document.getElementById('sidebar-collapse-icon');
      if (isMobile) {
        document.documentElement.classList.remove('sb-collapsed');
        if (sb) sb.classList.remove('collapsed');
        return;
      }
      if (collapsed) {
        document.documentElement.classList.add('sb-collapsed');
        if (sb) sb.classList.add('collapsed');
        if (icon) icon.style.transform = 'rotate(180deg)';
      } else {
        document.documentElement.classList.remove('sb-collapsed');
        if (sb) sb.classList.remove('collapsed');
        if (icon) icon.style.transform = 'rotate(0deg)';
      }
    }

    function toggleSidebarDesktop() {
      var isCollapsed = !document.documentElement.classList.contains('sb-collapsed');
      setSidebarCollapsedState(isCollapsed);
      try { localStorage.setItem('rafiq_sidebar_collapsed', isCollapsed ? '1' : '0'); } catch (_) {}
    }

    function toggleSidebarMobile() {}

    function handleWindowResize() {
      var width = window.innerWidth;
      if (width < 768) {
        setSidebarCollapsedState(false);
      } else if (width < 1100) {
        var userPref = null;
        try { userPref = localStorage.getItem('rafiq_sidebar_collapsed'); } catch (_) {}
        if (userPref === null || userPref === '1') setSidebarCollapsedState(true);
      }
      if (!userViewPreference) {
        try { userViewPreference = localStorage.getItem('rafiq_admin_view_mode'); } catch (_) {}
      }
      if (!userViewPreference) {
        if (width < 1024 && currentViewMode !== 'cards') setViewMode('cards', false);
        else if (width >= 1024 && currentViewMode !== 'table') setViewMode('table', false);
      }
    }
    window.addEventListener('resize', handleWindowResize);

    function setViewMode(mode, isUserExplicit) {
      currentViewMode = mode;
      if (isUserExplicit) {
        userViewPreference = mode;
        try { localStorage.setItem('rafiq_admin_view_mode', mode); } catch (_) {}
      }
      var cardsWrap = document.getElementById('licenses-cards-wrapper');
      var tableWrap = document.getElementById('licenses-table-wrapper');
      var btnCards = document.getElementById('btn-view-cards');
      var btnTable = document.getElementById('btn-view-table');

      if (mode === 'cards') {
        if (cardsWrap) cardsWrap.classList.remove('hidden');
        if (tableWrap) tableWrap.classList.add('hidden');
        if (btnCards) btnCards.classList.add('active');
        if (btnTable) btnTable.classList.remove('active');
        renderLicensesCards();
      } else {
        if (cardsWrap) cardsWrap.classList.add('hidden');
        if (tableWrap) tableWrap.classList.remove('hidden');
        if (btnTable) btnTable.classList.add('active');
        if (btnCards) btnCards.classList.remove('active');
        renderLicensesTable();
      }
    }

    // ==========================================
    // SKELETON LOADERS (Table & Cards Shapes)
    // ==========================================
    function renderLicensesSkeleton() {
      var tbody = document.getElementById('licensesTableBody');
      if (tbody) {
        var rows = [];
        for (var i = 0; i < 6; i++) {
          rows.push(
            '<tr>' +
              '<td class="text-center"><div class="rfq-skeleton h-4 w-6 mx-auto"></div></td>' +
              '<td><div class="rfq-skeleton h-5 w-36"></div></td>' +
              '<td><div class="rfq-skeleton h-4 w-32 mb-1.5"></div><div class="rfq-skeleton h-3.5 w-24"></div></td>' +
              '<td><div class="rfq-skeleton h-4 w-24"></div></td>' +
              '<td><div class="rfq-skeleton h-5 w-14 rounded-full"></div></td>' +
              '<td><div class="rfq-skeleton h-4 w-28"></div></td>' +
              '<td class="text-center"><div class="rfq-skeleton h-5 w-16 mx-auto rounded-full"></div></td>' +
              '<td><div class="rfq-skeleton h-5 w-28"></div></td>' +
              '<td class="text-center"><div class="rfq-skeleton h-8 w-20 mx-auto"></div></td>' +
            '</tr>'
          );
        }
        tbody.innerHTML = rows.join('');
      }
      var container = document.getElementById('licensesCardsContainer');
      if (container) {
        var cards = [];
        for (var j = 0; j < 6; j++) {
          cards.push(
            '<div class="rfq-license-card">' +
              '<div class="flex items-start justify-between gap-3"><div class="space-y-2 flex-1"><div class="rfq-skeleton h-5 w-36"></div><div class="rfq-skeleton h-3.5 w-24"></div></div><div class="rfq-skeleton h-6 w-16 rounded-full"></div></div>' +
              '<div class="rfq-skeleton h-10 w-full"></div>' +
              '<div class="grid grid-cols-2 gap-3"><div class="rfq-skeleton h-12 w-full"></div><div class="rfq-skeleton h-12 w-full"></div></div>' +
              '<div class="rfq-skeleton h-9 w-full"></div>' +
            '</div>'
          );
        }
        container.innerHTML = cards.join('');
      }
    }

    function renderLogsSkeleton() {
      var tbody = document.getElementById('logsTableBody');
      if (!tbody) return;
      var rows = [];
      for (var i = 0; i < 6; i++) {
        rows.push(
          '<tr>' +
            '<td class="text-center"><div class="rfq-skeleton h-4 w-6 mx-auto"></div></td>' +
            '<td><div class="rfq-skeleton h-4 w-32"></div></td>' +
            '<td><div class="rfq-skeleton h-5 w-28"></div></td>' +
            '<td><div class="rfq-skeleton h-4 w-32"></div></td>' +
            '<td><div class="rfq-skeleton h-4 w-24"></div></td>' +
            '<td><div class="rfq-skeleton h-4 w-20"></div></td>' +
            '<td class="text-center"><div class="rfq-skeleton h-5 w-14 mx-auto rounded-full"></div></td>' +
          '</tr>'
        );
      }
      tbody.innerHTML = rows.join('');
    }

    function renderReleasesSkeleton() {
      var tbody = document.getElementById('releasesTableBody');
      if (!tbody) return;
      var rows = [];
      for (var i = 0; i < 4; i++) {
        rows.push(
          '<tr>' +
            '<td class="text-center"><div class="rfq-skeleton h-4 w-6 mx-auto"></div></td>' +
            '<td><div class="rfq-skeleton h-5 w-28"></div></td>' +
            '<td><div class="rfq-skeleton h-4 w-48 mb-1.5"></div><div class="rfq-skeleton h-3 w-36"></div></td>' +
            '<td><div class="rfq-skeleton h-5 w-40"></div></td>' +
            '<td class="text-center"><div class="rfq-skeleton h-5 w-20 mx-auto rounded-full"></div></td>' +
            '<td class="text-center"><div class="rfq-skeleton h-5 w-24 mx-auto rounded-full"></div></td>' +
            '<td class="text-center"><div class="rfq-skeleton h-8 w-28 mx-auto"></div></td>' +
          '</tr>'
        );
      }
      tbody.innerHTML = rows.join('');
    }

    // ==========================================
    // LICENSE PREDICATES & METRICS
    // ==========================================
    function isLicenseExpired(lic, nowRef) {
      var now = nowRef || new Date();
      return Boolean(lic.expires_at && new Date(lic.expires_at) < now);
    }

    function isLicenseDisabledOrExpired(lic, nowRef) {
      return lic.status === 'disabled' || lic.status === 'expired' || isLicenseExpired(lic, nowRef);
    }

    function isLicenseExpiringSoon(lic, nowRef) {
      if (!lic.expires_at || lic.status === 'disabled') return false;
      var now = nowRef || new Date();
      var diffDays = Math.ceil((new Date(lic.expires_at).getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      return diffDays > 0 && diffDays <= 14;
    }

    async function loadLicenses() {
      if (!checkAuth()) return;
      licensesErrorMsg = '';
      if (!licensesLoaded) renderLicensesSkeleton();

      try {
        var res = await fetch('/api/admin/licenses?_t=' + Date.now(), {
          headers: {
            'X-Admin-Secret': getSecret(),
            'Cache-Control': 'no-cache, no-store'
          }
        });

        if (res.status === 401) {
          localStorage.removeItem('rafiq_admin_secret');
          sessionStorage.removeItem('rafiq_admin_secret');
          checkAuth();
          return;
        }

        var data = await res.json();
        if (!data.success) {
          licensesErrorMsg = data.message || 'تعذر جلب التراخيص من الخادم';
          showToast(licensesErrorMsg, true);
          applyLicenseFilters();
          return;
        }

        allLicenses = data.data || data.licenses || [];
        licensesLoaded = true;
        var badge = document.getElementById('badgeLicensesCount');
        if (badge) badge.textContent = allLicenses.length;

        updateLicenseMetrics();
        applyLicenseFilters();
      } catch (err) {
        licensesErrorMsg = 'خطأ في الاتصال بالخادم: ' + (err.message || 'تعذر الوصول');
        showToast(licensesErrorMsg, true);
        applyLicenseFilters();
      } finally {
        dismissPortalSplash();
      }
    }

    function updateLicenseMetrics() {
      var kpiTotal = document.getElementById('kpi-total');
      var kpiActive = document.getElementById('kpi-active');
      var kpiPending = document.getElementById('kpi-pending');
      var kpiDisabled = document.getElementById('kpi-disabled');
      var fleetMeta = document.getElementById('headerFleetMeta');

      if (kpiTotal) kpiTotal.textContent = allLicenses.length;

      var now = new Date();
      var active = 0, pending = 0, disabled = 0, onlineStores = 0, expiringSoon = 0;

      allLicenses.forEach(function(l) {
        if (isLicenseDisabledOrExpired(l, now)) {
          disabled++;
        } else if (l.status === 'active') {
          active++;
        } else if (l.status === 'pending') {
          pending++;
        }
        if (l.online_store_enabled === 1) onlineStores++;
        if (isLicenseExpiringSoon(l, now)) expiringSoon++;
      });

      if (kpiActive) kpiActive.textContent = active;
      if (kpiPending) kpiPending.textContent = pending;
      if (kpiDisabled) kpiDisabled.textContent = disabled;

      var subActive = document.getElementById('kpi-active-sub');
      if (subActive) {
        if (allLicenses.length > 0) {
          var pct = Math.round((active / allLicenses.length) * 100);
          subActive.textContent = pct + '% من إجمالي التراخيص';
        } else {
          subActive.textContent = 'تراخيص عاملة حالياً';
        }
      }

      if (fleetMeta) {
        var pills = [];
        pills.push('<span class="pill pill-active"><span class="font-mono" dir="ltr">' + onlineStores + '</span> <span>متجر سحابي نشط</span></span>');
        if (expiringSoon > 0) {
          pills.push('<button type="button" onclick="setFilter(\\'expiring\\', document.getElementById(\\'filter-chip-expiring\\'))" class="pill pill-warning cursor-pointer"><span class="font-mono" dir="ltr">' + expiringSoon + '</span> <span>ينتهي قريباً</span></button>');
        }
        fleetMeta.innerHTML = pills.join('');
      }

      var chipAll = document.getElementById('filter-chip-all');
      var chipActive = document.getElementById('filter-chip-active');
      var chipPending = document.getElementById('filter-chip-pending');
      var chipDisabled = document.getElementById('filter-chip-disabled');
      var chipStore = document.getElementById('filter-chip-store');
      var chipExpiring = document.getElementById('filter-chip-expiring');

      if (chipAll) chipAll.textContent = 'الكل (' + allLicenses.length + ')';
      if (chipActive) chipActive.textContent = 'النشطة (' + active + ')';
      if (chipPending) chipPending.textContent = 'الانتظار (' + pending + ')';
      if (chipDisabled) chipDisabled.textContent = 'معطلة (' + disabled + ')';
      if (chipStore) chipStore.textContent = 'المتجر السحابي (' + onlineStores + ')';
      if (chipExpiring) chipExpiring.textContent = 'ينتهي قريباً (' + expiringSoon + ')';
    }

    function setFilter(filter, btn) {
      currentLicenseFilter = filter;
      document.querySelectorAll('#licensesView .filter-chip').forEach(function(c) {
        c.classList.remove('active');
      });
      if (btn) btn.classList.add('active');

      var kpiMap = { all: 'kpiCardAll', active: 'kpiCardActive', pending: 'kpiCardPending', disabled: 'kpiCardDisabled' };
      ['kpiCardAll', 'kpiCardActive', 'kpiCardPending', 'kpiCardDisabled'].forEach(function(id) {
        var card = document.getElementById(id);
        if (!card) return;
        if (kpiMap[filter] === id) card.classList.add('is-selected');
        else card.classList.remove('is-selected');
      });

      licensesCurrentPage = 1;
      applyLicenseFilters();
    }

    function handleSearch(val) {
      licenseSearchQuery = (val || '').trim().toLowerCase();
      var clearBtn = document.getElementById('btnClearLicensesSearch');
      if (clearBtn) {
        if (licenseSearchQuery) clearBtn.classList.add('visible');
        else clearBtn.classList.remove('visible');
      }
      licensesCurrentPage = 1;
      applyLicenseFilters();
    }

    function clearLicensesSearch() {
      var inp = document.getElementById('searchInput');
      if (inp) {
        inp.value = '';
        inp.focus();
      }
      handleSearch('');
    }

    function resetAllLicenseFilters() {
      var inp = document.getElementById('searchInput');
      if (inp) inp.value = '';
      licenseSearchQuery = '';
      var clearBtn = document.getElementById('btnClearLicensesSearch');
      if (clearBtn) clearBtn.classList.remove('visible');
      setFilter('all', document.getElementById('filter-chip-all'));
    }

    function applyLicenseFilters() {
      var now = new Date();
      filteredLicensesCache = allLicenses.filter(function(lic) {
        if (currentLicenseFilter === 'active' && (lic.status !== 'active' || isLicenseExpired(lic, now))) return false;
        if (currentLicenseFilter === 'pending' && lic.status !== 'pending') return false;
        if (currentLicenseFilter === 'disabled' && !isLicenseDisabledOrExpired(lic, now)) return false;
        if (currentLicenseFilter === 'store' && lic.online_store_enabled !== 1) return false;
        if (currentLicenseFilter === 'expiring' && !isLicenseExpiringSoon(lic, now)) return false;

        if (licenseSearchQuery) {
          var matchShop = (lic.shop_name || '').toLowerCase().indexOf(licenseSearchQuery) !== -1;
          var matchKey = (lic.license_key || '').toLowerCase().indexOf(licenseSearchQuery) !== -1;
          var matchPhone = (lic.owner_phone || '').toLowerCase().indexOf(licenseSearchQuery) !== -1;
          var matchHwid = (lic.machine_fingerprint || '').toLowerCase().indexOf(licenseSearchQuery) !== -1;
          var matchSlug = (lic.online_store_slug || '').toLowerCase().indexOf(licenseSearchQuery) !== -1;
          if (!matchShop && !matchKey && !matchPhone && !matchHwid && !matchSlug) return false;
        }
        return true;
      });

      renderLicensesTable();
      renderLicensesCards();
    }

    // ==========================================
    // CUSTOM SELECT ENGINE
    // ==========================================
    function closeAllCustomSelects() {
      document.querySelectorAll('.custom-select-options').forEach(function(m) {
        m.classList.add('hidden');
        m.style.removeProperty('top');
        m.style.removeProperty('bottom');
        m.style.removeProperty('max-height');
      });
      document.querySelectorAll('.custom-select-chevron').forEach(function(c) {
        c.classList.remove('rotate-180');
      });
      document.querySelectorAll('.custom-select-container').forEach(function(w) {
        w.classList.remove('open');
        w.classList.remove('drop-up');
      });
    }

    function setCustomSelectValue(id, value) {
      var input = document.getElementById(id);
      if (input) input.value = value;
      var wrapper = document.getElementById('wrapper-' + id);
      if (!wrapper) return;
      var trigger = wrapper.querySelector('.custom-select-trigger span');
      var options = wrapper.querySelectorAll('.custom-option');
      options.forEach(function(opt) {
        var check = opt.querySelector('.custom-option-check');
        if (opt.getAttribute('data-value') === String(value)) {
          opt.classList.add('selected');
          if (check) check.classList.remove('hidden');
          if (trigger) trigger.textContent = opt.querySelector('span') ? opt.querySelector('span').textContent.trim() : opt.textContent.trim();
        } else {
          opt.classList.remove('selected');
          if (check) check.classList.add('hidden');
        }
      });
    }

    function selectCustomOption(id, value, label, e) {
      if (e) {
        try {
          if (typeof e.stopPropagation === 'function') e.stopPropagation();
          if (typeof e.preventDefault === 'function') e.preventDefault();
        } catch (_) {}
      }
      var input = document.getElementById(id);
      if (input) {
        input.value = value;
        try {
          input.dispatchEvent(new Event('change', { bubbles: true }));
        } catch (_) {}
      }
      setCustomSelectValue(id, value);
      var wrapper = document.getElementById('wrapper-' + id);
      if (wrapper) {
        var trigger = wrapper.querySelector('.custom-select-trigger span');
        if (trigger && label) trigger.textContent = label;
      }
      closeAllCustomSelects();

      if (id === 'durationSelect') toggleCustomDays();
      if (id === 'offlineDurationSelect') toggleOfflineCustomDays();
      if (id === 'editExtendAction') toggleEditCustomDays();
      if (id === 'licensesPageSizeSelect') {
        licensesPageSize = parseInt(value, 10) || 12;
        licensesCurrentPage = 1;
        renderLicensesTable();
        renderLicensesCards();
      }
      if (id === 'logsPageSizeSelect') {
        logsPageSize = parseInt(value, 10) || 15;
        logsCurrentPage = 1;
        renderLogsTable();
      }
    }

    function toggleCustomSelect(id, e) {
      if (e) {
        try {
          if (typeof e.stopPropagation === 'function') e.stopPropagation();
          if (typeof e.preventDefault === 'function') e.preventDefault();
        } catch (_) {}
      }
      var menu = document.getElementById('options-' + id);
      var wrapper = document.getElementById('wrapper-' + id);
      if (!menu) return;
      var isClosed = menu.classList.contains('hidden');
      closeAllCustomSelects();

      if (isClosed) {
        menu.classList.remove('hidden');
        if (wrapper) {
          wrapper.classList.add('open');
          var chevron = wrapper.querySelector('.custom-select-chevron');
          if (chevron) chevron.classList.add('rotate-180');

          var rect = wrapper.getBoundingClientRect();
          var spaceBelow = window.innerHeight - rect.bottom;
          var spaceAbove = rect.top;

          if (spaceBelow < 260 && spaceAbove > spaceBelow) {
            wrapper.classList.add('drop-up');
            menu.style.setProperty('top', 'auto', 'important');
            menu.style.setProperty('bottom', 'calc(100% + 6px)', 'important');
            if (spaceAbove < 260) {
              menu.style.setProperty('max-height', Math.max(130, Math.floor(spaceAbove - 24)) + 'px', 'important');
            }
          } else {
            wrapper.classList.remove('drop-up');
            menu.style.setProperty('top', 'calc(100% + 6px)', 'important');
            menu.style.setProperty('bottom', 'auto', 'important');
            if (spaceBelow < 260) {
              menu.style.setProperty('max-height', Math.max(130, Math.floor(spaceBelow - 24)) + 'px', 'important');
            }
          }
          var selectedOpt = menu.querySelector('.custom-option.selected');
          if (selectedOpt) {
            try { selectedOpt.scrollIntoView({ block: 'nearest' }); } catch (_) {}
          }
        }
      }
    }

    document.addEventListener('click', function(e) {
      if (!e.target.closest('.custom-select-container')) {
        closeAllCustomSelects();
      }
    });

    // ==========================================
    // FLOATING ACTION DROPDOWN MENU
    // ==========================================
    var activeActionDropdown = null;

    function closeActionMenu() {
      if (activeActionDropdown) {
        if (activeActionDropdown.parentNode) {
          activeActionDropdown.parentNode.removeChild(activeActionDropdown);
        }
        activeActionDropdown = null;
      }
    }

    function toggleActionMenu(licId, btnElement, e) {
      if (e) {
        try {
          if (typeof e.stopPropagation === 'function') e.stopPropagation();
          if (typeof e.preventDefault === 'function') e.preventDefault();
        } catch (_) {}
      }

      if (activeActionDropdown && activeActionDropdown._btn === btnElement) {
        closeActionMenu();
        return;
      }
      closeActionMenu();

      var lic = allLicenses.find(function(l) { return l.id === licId; });
      if (!lic) return;

      var rect = btnElement.getBoundingClientRect();
      var menu = document.createElement('div');
      menu.className = 'floating-action-dropdown';
      menu._btn = btnElement;
      menu._openTime = Date.now();

      var isRevoke = lic.status !== 'disabled';
      var statusAction = isRevoke ? 'revoke' : 'activate';
      var statusTitle = isRevoke ? 'إيقاف وتعطيل الترخيص' : 'إعادة تفعيل الترخيص';
      var statusDesc = isRevoke ? 'منع البرنامج من العمل على الجهاز مؤقتاً' : 'إتاحة التشغيل والتحقق السحابي فوراً';
      var statusClass = isRevoke ? 'item-danger' : 'item-accent';
      var statusIcon = isRevoke
        ? '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>'
        : '<svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>';

      var isUpdBlocked = lic.can_receive_updates === 0;
      var updTitle = isUpdBlocked ? 'تفعيل استلام التحديثات' : 'إيقاف استلام التحديثات';
      var updDesc = isUpdBlocked ? 'السماح لهذا المحل بتلقي الإصدارات الجديدة' : 'حجب التحديثات عن هذا المحل مؤقتاً';
      var updIcon = isUpdBlocked
        ? '<svg class="w-4 h-4 shrink-0" style="color: var(--paid-fg);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>'
        : '<svg class="w-4 h-4 shrink-0" style="color: var(--warn-fg);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';

      var isStoreOn = lic.online_store_enabled === 1;
      var storeTitle = isStoreOn ? 'إدارة المتجر الإلكتروني السحابي' : 'تفعيل المتجر الإلكتروني السحابي';
      var storeDesc = isStoreOn
        ? ('مفعّل' + (lic.online_store_slug ? ' (' + escapeHtml(lic.online_store_slug) + ')' : '') + ' — تعديل الرابط والصلاحية أو الإيقاف')
        : 'تشغيل المتجر السحابي وتخصيص الرابط والصلاحية';

      menu.innerHTML = [
        '<div class="space-y-0.5 text-right">',
        '  <button type="button" data-id="' + escapeHtml(lic.id) + '" class="menu-item item-accent" onclick="closeActionMenu(); openShareModal(this.dataset.id);">',
        '    <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
        '    <div class="flex-1 text-right"><div class="leading-tight">مشاركة واتساب والبيانات</div><div class="menu-item-sub">إرسال كود التفعيل ورسالة الترحيب</div></div>',
        '  </button>',
        '  <button type="button" data-id="' + escapeHtml(lic.id) + '" class="menu-item" onclick="closeActionMenu(); openEditModal(this.dataset.id);">',
        '    <svg class="w-4 h-4 shrink-0" style="color: var(--info-fg);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>',
        '    <div class="flex-1 text-right"><div class="leading-tight">تعديل وتمديد الصلاحية</div><div class="menu-item-sub">تعديل اسم المنشأة أو تجديد الاشتراك</div></div>',
        '  </button>',
        '  <div class="menu-divider-line"></div>',
        '  <div class="menu-section-label">الدعم الفني والمتجر والتحديثات</div>',
        '  <button type="button" data-id="' + escapeHtml(lic.id) + '" class="menu-item item-accent" onclick="closeActionMenu(); openOnlineStoreModal(this.dataset.id);">',
        '    <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
        '    <div class="flex-1 text-right"><div class="leading-tight">' + storeTitle + '</div><div class="menu-item-sub">' + storeDesc + '</div></div>',
        '  </button>',
        '  <button type="button" data-id="' + escapeHtml(lic.id) + '" data-name="' + escapeHtml(lic.shop_name) + '" class="menu-item" onclick="closeActionMenu(); toggleLicenseUpdates(this.dataset.id, this.dataset.name);">',
        '    ' + updIcon,
        '    <div class="flex-1 text-right"><div class="leading-tight">' + updTitle + '</div><div class="menu-item-sub">' + updDesc + '</div></div>',
        '  </button>',
        '  <button type="button" data-id="' + escapeHtml(lic.id) + '" data-name="' + escapeHtml(lic.shop_name) + '" class="menu-item" onclick="closeActionMenu(); resetDevice(this.dataset.id, this.dataset.name);">',
        '    <svg class="w-4 h-4 shrink-0" style="color: var(--warn-fg);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg>',
        '    <div class="flex-1 text-right"><div class="leading-tight">فك ربط بصمة الجهاز</div><div class="menu-item-sub">تصفير البصمة لنقل الترخيص لكمبيوتر آخر</div></div>',
        '  </button>',
        '  <button type="button" data-id="' + escapeHtml(lic.id) + '" class="menu-item" onclick="closeActionMenu(); openRescueModal(this.dataset.id);">',
        '    <svg class="w-4 h-4 shrink-0" style="color: var(--paid-fg);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>',
        '    <div class="flex-1 text-right"><div class="leading-tight">أدوات الإنقاذ والدعم الفني</div><div class="menu-item-sub">كود أوفلاين، فك قفل الساعة، وجلسة المطور</div></div>',
        '  </button>',
        '  <div class="menu-divider-line"></div>',
        '  <div class="menu-section-label">المنطقة الحرجة</div>',
        '  <button type="button" data-id="' + escapeHtml(lic.id) + '" data-name="' + escapeHtml(lic.shop_name) + '" data-action="' + statusAction + '" class="menu-item ' + statusClass + '" onclick="closeActionMenu(); toggleStatus(this.dataset.id, this.dataset.name, this.dataset.action);">',
        '    ' + statusIcon,
        '    <div class="flex-1 text-right"><div class="leading-tight">' + statusTitle + '</div><div class="menu-item-sub">' + statusDesc + '</div></div>',
        '  </button>',
        '  <button type="button" data-id="' + escapeHtml(lic.id) + '" data-name="' + escapeHtml(lic.shop_name) + '" class="menu-item item-danger" onclick="closeActionMenu(); deleteLicense(this.dataset.id, this.dataset.name);">',
        '    <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>',
        '    <div class="flex-1 text-right"><div class="leading-tight">حذف الترخيص نهائياً</div><div class="menu-item-sub">مسح السجل من قاعدة البيانات السحابية</div></div>',
        '  </button>',
        '</div>'
      ].join('');

      document.body.appendChild(menu);

      var menuWidth = 276;
      var menuHeight = menu.offsetHeight || 420;
      var top = rect.bottom + 6;
      var left = rect.right - menuWidth;

      if (top + menuHeight > window.innerHeight && rect.top > menuHeight) {
        top = Math.max(8, rect.top - menuHeight - 6);
      } else if (top + menuHeight > window.innerHeight) {
        top = Math.max(8, window.innerHeight - menuHeight - 8);
      }
      if (left < 10) left = 10;
      if (left + menuWidth > window.innerWidth - 10) left = window.innerWidth - menuWidth - 10;

      menu.style.top = top + 'px';
      menu.style.left = left + 'px';
      activeActionDropdown = menu;
    }

    document.addEventListener('click', function(e) {
      if (activeActionDropdown && !activeActionDropdown.contains(e.target) && !e.target.closest('.action-menu-btn')) {
        closeActionMenu();
      }
    });

    window.addEventListener('scroll', function(e) {
      if (activeActionDropdown) {
        if (Date.now() - (activeActionDropdown._openTime || 0) < 250) return;
        if (!e.target || !activeActionDropdown.contains(e.target)) closeActionMenu();
      }
    }, true);

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape') closeActionMenu();
    });

    // ==========================================
    // RENDER LICENSES: TABLE & CARDS
    // ==========================================
    function buildLicenseRowState(lic, now) {
      var isExp = isLicenseExpired(lic, now);
      var expHtml = '<span class="font-bold whitespace-nowrap" style="color: var(--paid-fg);">دائم مدى الحياة</span>';
      var cardExpHtml = 'دائم مدى الحياة';
      var cardExpColor = 'var(--paid-fg)';

      if (lic.expires_at) {
        var expDate = new Date(lic.expires_at);
        var diffDays = Math.ceil((expDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        var dateStr = expDate.toISOString().split('T')[0];
        var isoChip = '<span class="font-mono inline-block" dir="ltr">' + dateStr + '</span>';
        var daysChip = '<span class="font-mono inline-block" dir="ltr">' + diffDays + '</span>';
        if (diffDays <= 0) {
          expHtml = '<span class="font-bold whitespace-nowrap" style="color: var(--danger-fg);">' + isoChip + ' <span>(منتهي)</span></span>';
          cardExpHtml = '<span>منتهي الصلاحية</span> <span class="opacity-85">(' + isoChip + ')</span>';
          cardExpColor = 'var(--danger-fg)';
        } else if (diffDays <= 14) {
          expHtml = '<div class="leading-tight">' + isoChip + '<div class="text-[11px] font-bold" style="color: var(--warn-fg);">متبقي ' + daysChip + ' يوم</div></div>';
          cardExpHtml = '<span>متبقي ' + daysChip + ' يوم</span> <span class="opacity-85">(' + isoChip + ')</span>';
          cardExpColor = 'var(--warn-fg)';
        } else {
          expHtml = '<div class="leading-tight">' + isoChip + '<div class="text-[11px] font-bold" style="color: var(--paid-fg);">متبقي ' + daysChip + ' يوم</div></div>';
          cardExpHtml = '<span>متبقي ' + daysChip + ' يوم</span> <span class="opacity-85">(' + isoChip + ')</span>';
          cardExpColor = 'var(--paid-fg)';
        }
      }

      var statusHtml = '<span class="pill pill-pending">في الانتظار</span>';
      if (lic.status === 'disabled') statusHtml = '<span class="pill pill-disabled">معطل</span>';
      else if (lic.status === 'expired' || isExp) statusHtml = '<span class="pill pill-disabled">منتهي</span>';
      else if (lic.status === 'active') statusHtml = '<span class="pill pill-active">نشط ومفعل</span>';

      var typeClasses = { lifetime: 'pill-lifetime', annual: 'pill-annual', monthly: 'pill-monthly', trial: 'pill-trial' };
      var typeLabels = { lifetime: 'دائم', annual: 'سنوي', monthly: 'شهري', trial: 'تجريبي' };
      var planPill = '<span class="pill ' + (typeClasses[lic.license_type] || 'pill-trial') + '">' + (typeLabels[lic.license_type] || lic.license_type) + '</span>';

      var storeBadge = lic.online_store_enabled === 1
        ? '<button type="button" data-id="' + escapeHtml(lic.id) + '" onclick="openOnlineStoreModal(this.dataset.id)" class="rfq-store-chip" title="إدارة المتجر الإلكتروني السحابي"><svg class="w-3 h-3 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg><span>متجر' + (lic.online_store_slug ? ': <span class="font-mono" dir="ltr">' + escapeHtml(lic.online_store_slug) + '</span>' : ' سحابي') + '</span></button>'
        : '';

      var updBadge = lic.can_receive_updates === 0
        ? '<span class="pill pill-warning text-[10.5px] py-0.5 px-2">التحديثات محجوبة</span>'
        : '<span class="pill pill-active text-[10.5px] py-0.5 px-2">مستحق للتحديث</span>';

      return {
        isExp: isExp,
        expHtml: expHtml,
        cardExpHtml: cardExpHtml,
        cardExpColor: cardExpColor,
        statusHtml: statusHtml,
        planPill: planPill,
        badgesRow: '<div class="mt-1.5 flex flex-wrap items-center gap-1.5">' + updBadge + storeBadge + '</div>'
      };
    }

    function renderLicensesTable() {
      var tbody = document.getElementById('licensesTableBody');
      if (!tbody) return;
      tbody.innerHTML = '';

      if (licensesErrorMsg && allLicenses.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9"><div class="rfq-empty-state"><p class="font-bold text-sm" style="color: var(--danger-fg);">' + escapeHtml(licensesErrorMsg) + '</p><button type="button" onclick="loadLicenses()" class="rfq-btn-secondary">إعادة المحاولة</button></div></td></tr>';
        return;
      }

      var totalItems = filteredLicensesCache.length;
      var totalPages = Math.ceil(totalItems / licensesPageSize) || 1;
      if (licensesCurrentPage > totalPages) licensesCurrentPage = totalPages;
      if (licensesCurrentPage < 1) licensesCurrentPage = 1;

      var startIndex = (licensesCurrentPage - 1) * licensesPageSize;
      var endIndex = Math.min(startIndex + licensesPageSize, totalItems);
      var pageSlice = filteredLicensesCache.slice(startIndex, endIndex);

      var pagText = document.getElementById('licensesPaginationText');
      if (pagText) {
        pagText.textContent = totalItems === 0
          ? '0 سجل مطابق'
          : 'عرض ' + (startIndex + 1) + ' إلى ' + endIndex + ' من أصل ' + totalItems + ' ترخيص';
      }

      renderPaginationControls('licensesPaginationControls', licensesCurrentPage, totalPages, function(page) {
        licensesCurrentPage = page;
        renderLicensesTable();
        renderLicensesCards();
      });

      if (pageSlice.length === 0) {
        var emptyMsg = allLicenses.length === 0
          ? '<div class="rfq-empty-state"><p class="font-bold text-sm" style="color: var(--text-ink);">لا توجد تراخيص مسجلة حتى الآن</p><p class="text-xs">ابدأ بإصدار أول ترخيص تجاري لمنشأتك عبر الزر أدناه</p><button type="button" onclick="openUnifiedLicenseModal(\\'online\\')" class="rfq-btn-primary mt-1">إصدار أول ترخيص</button></div>'
          : '<div class="rfq-empty-state"><p class="font-bold text-sm" style="color: var(--text-ink);">لا توجد نتائج مطابقة للتصفية الحالية</p><button type="button" onclick="resetAllLicenseFilters()" class="rfq-btn-secondary mt-1">مسح البحث والفلاتر</button></div>';
        tbody.innerHTML = '<tr><td colspan="9">' + emptyMsg + '</td></tr>';
        return;
      }

      var now = new Date();
      pageSlice.forEach(function(lic, idx) {
        var tr = document.createElement('tr');
        var rowNumber = startIndex + idx + 1;
        var s = buildLicenseRowState(lic, now);

        var hwidHtml = lic.machine_fingerprint
          ? '<button type="button" class="rfq-hwid-chip" data-id="' + escapeHtml(lic.id) + '" onclick="openDeviceModal(this.dataset.id)" title="عرض تفاصيل الجهاز" dir="ltr">...' + escapeHtml(lic.machine_fingerprint.slice(-10)) + '</button>'
          : '<span class="text-xs font-semibold whitespace-nowrap" style="color: var(--text-subtle);">بانتظار التفعيل</span>';

        tr.innerHTML = [
          '<td class="text-center font-mono text-xs font-bold" style="color: var(--text-subtle);">' + rowNumber + '</td>',
          '<td>',
          '  <div class="flex items-center gap-1.5 font-bold text-xs sm:text-sm" style="color: var(--text-ink);">',
          '    <span class="select-all rfq-key-code" dir="ltr">' + escapeHtml(lic.license_key) + '</span>',
          '    <button type="button" data-key="' + escapeHtml(lic.license_key) + '" onclick="copyKey(this.dataset.key, this)" class="rfq-icon-btn shrink-0" title="نسخ الكود" aria-label="نسخ رمز الترخيص">',
          '      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
          '    </button>',
          '  </div>',
          '</td>',
          '<td>',
          '  <div class="font-bold text-sm" style="color: var(--text-ink);">' + escapeHtml(lic.shop_name) + '</div>',
          '  ' + s.badgesRow,
          '</td>',
          '<td class="font-mono font-semibold text-xs" dir="ltr">' + (lic.owner_phone ? escapeHtml(lic.owner_phone) : '<span style="color: var(--text-subtle);">-</span>') + '</td>',
          '<td>' + s.planPill + '</td>',
          '<td class="text-xs font-semibold">' + s.expHtml + '</td>',
          '<td class="text-center">' + s.statusHtml + '</td>',
          '<td>' + hwidHtml + '</td>',
          '<td class="text-center">',
          '  <button type="button" data-id="' + escapeHtml(lic.id) + '" onclick="toggleActionMenu(this.dataset.id, this, event)" class="action-menu-btn rfq-btn-secondary mx-auto" style="height: 32px; padding: 0 10px; font-size: 12px;">',
          '    <span>الإجراءات</span>',
          '    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m6 9 6 6 6-6"/></svg>',
          '  </button>',
          '</td>'
        ].join('');

        tbody.appendChild(tr);
      });
    }

    function renderLicensesCards() {
      var container = document.getElementById('licensesCardsContainer');
      if (!container) return;
      container.innerHTML = '';

      if (licensesErrorMsg && allLicenses.length === 0) {
        container.innerHTML = '<div class="col-span-full rfq-surface-card rfq-empty-state"><p class="font-bold text-sm" style="color: var(--danger-fg);">' + escapeHtml(licensesErrorMsg) + '</p><button type="button" onclick="loadLicenses()" class="rfq-btn-secondary">إعادة المحاولة</button></div>';
        return;
      }

      var totalItems = filteredLicensesCache.length;
      var totalPages = Math.ceil(totalItems / licensesPageSize) || 1;
      if (licensesCurrentPage > totalPages) licensesCurrentPage = totalPages;
      if (licensesCurrentPage < 1) licensesCurrentPage = 1;

      var startIndex = (licensesCurrentPage - 1) * licensesPageSize;
      var endIndex = Math.min(startIndex + licensesPageSize, totalItems);
      var pageSlice = filteredLicensesCache.slice(startIndex, endIndex);

      if (pageSlice.length === 0) {
        var emptyMsg = allLicenses.length === 0
          ? '<div class="col-span-full rfq-surface-card rfq-empty-state"><p class="font-bold text-sm" style="color: var(--text-ink);">لا توجد تراخيص مسجلة حتى الآن</p><button type="button" onclick="openUnifiedLicenseModal(\\'online\\')" class="rfq-btn-primary mt-1">إصدار أول ترخيص</button></div>'
          : '<div class="col-span-full rfq-surface-card rfq-empty-state"><p class="font-bold text-sm" style="color: var(--text-ink);">لا توجد نتائج مطابقة للتصفية الحالية</p><button type="button" onclick="resetAllLicenseFilters()" class="rfq-btn-secondary mt-1">مسح البحث والفلاتر</button></div>';
        container.innerHTML = emptyMsg;
        return;
      }

      var now = new Date();
      pageSlice.forEach(function(lic) {
        var card = document.createElement('div');
        card.className = 'rfq-license-card';
        var s = buildLicenseRowState(lic, now);

        var cardHwidHtml = lic.machine_fingerprint
          ? '<strong class="font-mono text-xs font-bold block truncate" dir="ltr" style="color: var(--text-ink);">...' + escapeHtml(lic.machine_fingerprint.slice(-12)) + '</strong>'
          : '<strong class="text-xs font-semibold block truncate" style="color: var(--text-subtle);">بانتظار التفعيل</strong>';

        card.innerHTML = [
          '<div class="flex items-start justify-between pb-3 border-b gap-3" style="border-color: var(--border-subtle);">',
          '  <div class="min-w-0">',
          '    <h4 class="font-extrabold font-display text-base leading-snug truncate" style="color: var(--text-ink);">' + escapeHtml(lic.shop_name) + '</h4>',
          '    <div class="text-xs font-medium mt-0.5 truncate" style="color: var(--text-muted);">' + (lic.notes ? escapeHtml(lic.notes) : 'منشأة تجارية') + '</div>',
          '    ' + s.badgesRow,
          '  </div>',
          '  <div class="flex items-center gap-1.5 shrink-0">',
          '    ' + s.planPill,
          '    ' + s.statusHtml,
          '  </div>',
          '</div>',
          '<div class="space-y-2.5">',
          '  <div class="rfq-subwell flex items-center justify-between gap-2">',
          '    <span class="text-xs font-bold shrink-0" style="color: var(--text-muted);">رمز الترخيص</span>',
          '    <div class="flex items-center gap-1.5 font-bold text-xs sm:text-sm min-w-0" style="color: var(--text-ink);">',
          '      <span class="select-all rfq-key-code" dir="ltr">' + escapeHtml(lic.license_key) + '</span>',
          '      <button type="button" data-key="' + escapeHtml(lic.license_key) + '" onclick="copyKey(this.dataset.key, this)" class="rfq-icon-btn shrink-0" title="نسخ الكود" aria-label="نسخ الكود">',
          '        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>',
          '      </button>',
          '    </div>',
          '  </div>',
          '  <div class="grid grid-cols-2 gap-2.5">',
          '    <div class="rfq-subwell">',
          '      <span class="block text-[11px] font-bold mb-0.5" style="color: var(--text-muted);">الهاتف</span>',
          '      <strong class="font-mono text-xs font-bold block truncate" dir="ltr" style="color: var(--text-ink);">' + (lic.owner_phone ? escapeHtml(lic.owner_phone) : '-') + '</strong>',
          '    </div>',
          '    <div class="rfq-subwell">',
          '      <span class="block text-[11px] font-bold mb-0.5" style="color: var(--text-muted);">بصمة الجهاز</span>',
          '      ' + cardHwidHtml,
          '    </div>',
          '  </div>',
          '  <div class="rfq-subwell flex items-center justify-between gap-2 text-xs">',
          '    <span class="font-bold shrink-0" style="color: var(--text-muted);">الصلاحية</span>',
          '    <span class="font-bold" style="color: ' + s.cardExpColor + ';">' + s.cardExpHtml + '</span>',
          '  </div>',
          '</div>',
          '<div class="flex items-center justify-between pt-3 border-t gap-2" style="border-color: var(--border-subtle);">',
          '  <button type="button" data-id="' + escapeHtml(lic.id) + '" onclick="openShareModal(this.dataset.id)" class="rfq-btn-secondary flex-1" style="color: var(--paid-fg); border-color: var(--paid-border); background-color: var(--paid-bg);">',
          '    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>',
          '    <span>مشاركة</span>',
          '  </button>',
          '  <button type="button" data-id="' + escapeHtml(lic.id) + '" onclick="openOnlineStoreModal(this.dataset.id)" class="rfq-btn-secondary" title="إدارة المتجر السحابي">',
          '    <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>',
          '    <span>المتجر</span>',
          '  </button>',
          '  <button type="button" data-id="' + escapeHtml(lic.id) + '" onclick="toggleActionMenu(this.dataset.id, this, event)" class="action-menu-btn rfq-btn-secondary">',
          '    <span>المزيد</span>',
          '    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m6 9 6 6 6-6"/></svg>',
          '  </button>',
          '</div>'
        ].join('');

        container.appendChild(card);
      });
    }

    function renderPaginationControls(containerId, currentPage, totalPages, onPageClick) {
      var container = document.getElementById(containerId);
      if (!container) return;
      container.innerHTML = '';
      if (totalPages <= 1) return;

      var prevBtn = document.createElement('button');
      prevBtn.type = 'button';
      prevBtn.className = 'rfq-page-btn';
      prevBtn.textContent = 'السابق';
      prevBtn.disabled = currentPage <= 1;
      prevBtn.onclick = function() { onPageClick(currentPage - 1); };
      container.appendChild(prevBtn);

      var maxButtons = 5;
      var startPage = Math.max(1, currentPage - 2);
      var endPage = Math.min(totalPages, startPage + maxButtons - 1);
      if (endPage - startPage < maxButtons - 1) startPage = Math.max(1, endPage - maxButtons + 1);

      for (var i = startPage; i <= endPage; i++) {
        (function(pageIdx) {
          var pBtn = document.createElement('button');
          pBtn.type = 'button';
          pBtn.className = pageIdx === currentPage ? 'rfq-page-btn active' : 'rfq-page-btn';
          pBtn.textContent = pageIdx;
          pBtn.onclick = function() { onPageClick(pageIdx); };
          container.appendChild(pBtn);
        })(i);
      }

      var nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'rfq-page-btn';
      nextBtn.textContent = 'التالي';
      nextBtn.disabled = currentPage >= totalPages;
      nextBtn.onclick = function() { onPageClick(currentPage + 1); };
      container.appendChild(nextBtn);
    }

    // ==========================================
    // CREATE, EDIT, DEVICE, REVOKE & DELETE
    // ==========================================
    function switchLicenseCreateMode(mode) {
      var isOffline = mode === 'offline';
      var modeInput = document.getElementById('newLicMode');
      if (modeInput) modeInput.value = isOffline ? 'offline' : 'online';

      var btnOnline = document.getElementById('btnToggleLicOnline');
      var btnOffline = document.getElementById('btnToggleLicOffline');
      var hwidWrapper = document.getElementById('newLicHwidWrapper');
      var hwidInput = document.getElementById('newLicHwidInput');
      var phoneWrapper = document.getElementById('newLicPhoneWrapper');
      var submitText = document.getElementById('btnSubmitNewLicenseText');
      var headerTitle = document.getElementById('unifiedModalHeaderTitle');

      if (btnOnline && btnOffline) {
        btnOnline.className = isOffline ? 'os-mode-btn' : 'os-mode-btn active-enable';
        btnOffline.className = isOffline ? 'os-mode-btn active-enable' : 'os-mode-btn';
      }

      if (isOffline) {
        if (hwidWrapper) hwidWrapper.style.display = 'block';
        if (hwidInput) hwidInput.required = true;
        if (phoneWrapper) phoneWrapper.style.display = 'none';
        if (submitText) submitText.textContent = 'توليد كود التفعيل الأوفلاين المشفر';
        if (headerTitle) headerTitle.textContent = 'توليد ترخيص أوفلاين بالبصمة (RSA)';
      } else {
        if (hwidWrapper) hwidWrapper.style.display = 'none';
        if (hwidInput) hwidInput.required = false;
        if (phoneWrapper) phoneWrapper.style.display = 'block';
        if (submitText) submitText.textContent = 'إصدار وحفظ الترخيص السحابي';
        if (headerTitle) headerTitle.textContent = 'إصدار ترخيص تجاري جديد';
      }
    }

    function openUnifiedLicenseModal(type) {
      ['shopName', 'ownerPhone', 'newLicHwidInput', 'notesInput', 'customDaysInput'].forEach(function(id) {
        var el = document.getElementById(id);
        if (el) el.value = '';
      });
      var resBox = document.getElementById('newLicResultBox');
      if (resBox) resBox.style.display = 'none';
      var customWrapper = document.getElementById('customDaysWrapper');
      if (customWrapper) customWrapper.style.display = 'none';

      setCustomSelectValue('durationSelect', 'lifetime');
      closeAllCustomSelects();
      switchLicenseCreateMode(type === 'offline' ? 'offline' : 'online');
      openModal('unifiedLicenseModal');
      setTimeout(function() {
        var shopEl = document.getElementById('shopName');
        if (shopEl) try { shopEl.focus(); } catch (_) {}
      }, 60);
    }

    function toggleCustomDays() {
      var val = document.getElementById('durationSelect').value;
      var w = document.getElementById('customDaysWrapper');
      if (w) w.style.display = val === 'custom' ? 'block' : 'none';
    }

    async function handleCreateLicense(e) {
      e.preventDefault();
      var mode = (document.getElementById('newLicMode') ? document.getElementById('newLicMode').value : 'online') || 'online';
      var shopEl = document.getElementById('shopName');
      var shop = (shopEl ? shopEl.value : '').trim();
      var dur = document.getElementById('durationSelect').value;
      var notes = document.getElementById('notesInput').value.trim();
      var btn = document.getElementById('btnSubmitNewLicense');
      var btnText = document.getElementById('btnSubmitNewLicenseText');

      if (!shop) {
        markInputInvalid(shopEl, 'يرجى إدخال اسم المنشأة أو المحل التجاري');
        return;
      }

      var days = 0;
      var licType = 'lifetime';
      if (dur === 'custom') {
        days = parseInt(document.getElementById('customDaysInput').value, 10) || 0;
        licType = 'custom';
      } else if (dur !== 'lifetime') {
        days = parseInt(dur, 10) || 0;
        licType = dur === '365' ? 'annual' : (dur === '30' ? 'monthly' : 'trial');
      }

      if (btn) btn.disabled = true;

      if (mode === 'offline') {
        var hwidEl = document.getElementById('newLicHwidInput');
        var hwid = (hwidEl ? hwidEl.value : '').trim();
        if (!hwid) {
          markInputInvalid(hwidEl, 'يرجى إدخال بصمة جهاز العميل (HWID)');
          if (btn) btn.disabled = false;
          return;
        }
        if (btnText) btnText.textContent = 'جاري التوليد والتشفير...';
        try {
          var res = await fetch('/api/admin/generate-support-code', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-Admin-Secret': getSecret() },
            body: JSON.stringify({ device_fingerprint: hwid, shop_name: shop, license_type: licType, days: days || 9999 })
          });
          var data = await res.json();
          if (!res.ok || !data.success) {
            showToast(data.message || 'فشل توليد كود التفعيل الأوفلاين', true);
            return;
          }
          var resCode = document.getElementById('newLicResultCode');
          var resTitle = document.getElementById('newLicResultTitle');
          var resBox = document.getElementById('newLicResultBox');
          if (resCode) resCode.value = data.support_code || data.code;
          if (resTitle) resTitle.textContent = 'تم توليد كود التفعيل الأوفلاين المشفر بنجاح';
          if (resBox) resBox.style.display = 'block';
          showToast('تم توليد كود التفعيل الأوفلاين بنجاح');
          loadLicenses();
        } catch (_) {
          showToast('حدث خطأ أثناء الاتصال بالسيرفر', true);
        } finally {
          if (btn) btn.disabled = false;
          if (btnText) btnText.textContent = 'توليد كود التفعيل الأوفلاين المشفر';
        }
      } else {
        var phone = document.getElementById('ownerPhone').value.trim();
        if (btnText) btnText.textContent = 'جاري الإصدار...';
        try {
          var resOn = await fetch('/api/admin/licenses', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-Admin-Secret': getSecret() },
            body: JSON.stringify({ shop_name: shop, owner_phone: phone, days_valid: days, notes: notes })
          });
          var dataOn = await resOn.json();
          if (!resOn.ok || !dataOn.success) {
            showToast(dataOn.message || 'فشل إصدار الترخيص', true);
            return;
          }
          var resCodeOn = document.getElementById('newLicResultCode');
          var resTitleOn = document.getElementById('newLicResultTitle');
          var resBoxOn = document.getElementById('newLicResultBox');
          if (resCodeOn && dataOn.license) resCodeOn.value = dataOn.license.license_key;
          if (resTitleOn) resTitleOn.textContent = 'تم إصدار وحفظ الترخيص السحابي بنجاح';
          if (resBoxOn) resBoxOn.style.display = 'block';
          showToast('تم إصدار رمز الترخيص السحابي بنجاح');
          loadLicenses();
        } catch (_) {
          showToast('حدث خطأ أثناء الاتصال بالسيرفر', true);
        } finally {
          if (btn) btn.disabled = false;
          if (btnText) btnText.textContent = 'إصدار وحفظ الترخيص السحابي';
        }
      }
    }

    function openEditModal(id) {
      var lic = allLicenses.find(function(l) { return l.id === id; });
      if (!lic) return;
      document.getElementById('editLicenseId').value = lic.id;
      document.getElementById('editShopName').value = lic.shop_name || '';
      document.getElementById('editOwnerPhone').value = lic.owner_phone || '';
      document.getElementById('editNotes').value = lic.notes || '';
      setCustomSelectValue('editExtendAction', 'none');
      toggleEditCustomDays();
      openModal('editModal');
    }

    function toggleEditCustomDays() {
      var val = document.getElementById('editExtendAction').value;
      var w = document.getElementById('editCustomDaysWrapper');
      var lbl = document.getElementById('editCustomDaysLabel');
      var hint = document.getElementById('editCustomDaysHint');
      var inp = document.getElementById('editCustomDaysInput');

      if (val === 'set_exact') {
        if (w) w.style.display = 'block';
        if (lbl) lbl.textContent = 'إعادة تعيين الفترة (عدد الأيام الجديدة ابتداءً من اليوم):';
        if (inp) { inp.min = '0'; inp.placeholder = 'مثال: 30 أو 90 أو 365 (0 = منتهي)'; }
        if (hint) hint.textContent = 'سيتم إلغاء أي رصيد وقت سابق وتطبيق هذا الرقم مباشرة ابتداءً من اليوم.';
      } else if (val === 'custom' || val === 'add_custom') {
        if (w) w.style.display = 'block';
        if (lbl) lbl.textContent = 'عدد الأيام المراد إضافتها على الرصيد الحالي (+):';
        if (inp) { inp.min = '1'; inp.placeholder = 'مثال: 30'; }
        if (hint) hint.textContent = 'ستتم إضافة هذه الأيام فوق فترة الترخيص الحالية للمتجر.';
      } else {
        if (w) w.style.display = 'none';
        if (inp) inp.value = '';
        if (hint) hint.textContent = '';
      }
    }

    async function handleEditLicense(e) {
      e.preventDefault();
      var id = document.getElementById('editLicenseId').value;
      var shopEl = document.getElementById('editShopName');
      var shop = (shopEl ? shopEl.value : '').trim();
      var phone = document.getElementById('editOwnerPhone').value.trim();
      var action = document.getElementById('editExtendAction').value;
      var notes = document.getElementById('editNotes').value.trim();

      if (!shop) {
        markInputInvalid(shopEl, 'يرجى إدخال اسم المنشأة');
        return;
      }

      var payload = { shop_name: shop, owner_phone: phone, notes: notes };
      if (action === 'set_lifetime') payload.set_lifetime = true;
      else if (action === 'set_expire_now') payload.set_days = 0;
      else if (action === 'set_exact') {
        var exactDays = parseInt(document.getElementById('editCustomDaysInput').value, 10);
        if (isNaN(exactDays) || exactDays < 0) {
          showToast('يرجى إدخال عدد أيام صحيح (0 فأكثر)', true);
          return;
        }
        payload.set_days = exactDays;
      } else if (action && action.indexOf('add_') === 0 && action !== 'add_custom') {
        payload.days_to_add = parseInt(action.replace('add_', ''), 10) || 0;
      } else if (action === 'custom' || action === 'add_custom') {
        var daysToAdd = parseInt(document.getElementById('editCustomDaysInput').value, 10) || 0;
        if (daysToAdd <= 0) {
          showToast('يرجى إدخال عدد أيام تمديد صحيح (1 فأكثر)', true);
          return;
        }
        payload.days_to_add = daysToAdd;
      }

      try {
        var res = await fetch('/api/admin/licenses/' + id + '/update', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Admin-Secret': getSecret() },
          body: JSON.stringify(payload)
        });
        var data = await res.json();
        if (!res.ok || !data.success) {
          showToast(data.message || 'فشل حفظ التعديلات', true);
          return;
        }
        closeModal('editModal');
        showToast('تم تحديث بيانات وصلاحية الترخيص بنجاح');
        loadLicenses();
      } catch (_) {
        showToast('حدث خطأ أثناء الاتصال بالسيرفر', true);
      }
    }

    function openDeviceModal(id) {
      var lic = allLicenses.find(function(l) { return l.id === id; });
      if (!lic) return;
      document.getElementById('devModalShopName').textContent = lic.shop_name;
      document.getElementById('devModalLicKey').textContent = lic.license_key;
      document.getElementById('devModalFp').textContent = lic.machine_fingerprint || 'لم يتم ربط أي جهاز بعد';
      document.getElementById('devModalUnbindBtn').onclick = function() {
        closeModal('deviceModal');
        resetDevice(lic.id, lic.shop_name);
      };
      openModal('deviceModal');
    }

    function resetDevice(id, name) {
      showConfirm(
        'فك ربط الجهاز',
        'هل تريد بالتأكيد فك ربط جهاز (' + name + ')؟ سيمكن تفعيل الترخيص على جهاز كمبيوتر جديد.',
        async function() {
          try {
            var res = await fetch('/api/admin/licenses/' + id + '/reset-device', {
              method: 'POST',
              headers: { 'X-Admin-Secret': getSecret() }
            });
            var data = await res.json();
            if (data.success) {
              showToast('تم فك ربط الجهاز بنجاح');
              loadLicenses();
            } else showToast(data.message || 'فشل فك ربط الجهاز', true);
          } catch (_) {
            showToast('حدث خطأ أثناء الاتصال بالسيرفر', true);
          }
        }
      );
    }

    function toggleStatus(id, name, action) {
      var isRevoke = action === 'revoke';
      showConfirm(
        isRevoke ? 'إيقاف الترخيص' : 'إعادة تفعيل الترخيص',
        'هل تريد ' + (isRevoke ? 'إيقاف وتعطيل' : 'إعادة تفعيل') + ' ترخيص (' + name + ')؟',
        async function() {
          try {
            var res = await fetch('/api/admin/licenses/' + id + '/' + action, {
              method: 'POST',
              headers: { 'X-Admin-Secret': getSecret() }
            });
            var data = await res.json();
            if (data.success) {
              showToast('تم ' + (isRevoke ? 'إيقاف' : 'تفعيل') + ' الترخيص بنجاح');
              loadLicenses();
            } else showToast(data.message || 'فشلت العملية', true);
          } catch (_) {
            showToast('حدث خطأ أثناء الاتصال بالسيرفر', true);
          }
        }
      );
    }

    async function toggleLicenseUpdates(id) {
      try {
        var res = await fetch('/api/admin/licenses/' + id + '/toggle-updates', {
          method: 'POST',
          headers: { 'X-Admin-Secret': getSecret() }
        });
        var data = await res.json();
        if (data.success) {
          showToast(data.message || 'تم تحديث حالة استلام التحديثات بنجاح');
          loadLicenses();
        } else showToast(data.message || 'فشل تعديل حالة التحديثات', true);
      } catch (_) {
        showToast('حدث خطأ أثناء الاتصال بالسيرفر', true);
      }
    }

    // ==========================================
    // ONLINE STORE CLOUD GOVERNANCE MODAL
    // ==========================================
    var ONLINE_STORE_BASE_URL = 'https://store.rafiqpos.workers.dev/';
    var currentOnlineStoreLic = null;

    function isValidOnlineStoreSlug(slug) {
      return /^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/.test(slug);
    }

    function openOnlineStoreModal(id) {
      var lic = allLicenses.find(function(l) { return l.id === id; });
      if (!lic) return;
      currentOnlineStoreLic = lic;

      var idEl = document.getElementById('osLicenseId');
      var shopEl = document.getElementById('osModalShopName');
      var keyEl = document.getElementById('osModalLicenseKey');
      var badgeEl = document.getElementById('osCurrentStatusBadge');
      var expEl = document.getElementById('osCurrentExpiryText');
      var slugInput = document.getElementById('osSlugInput');

      if (idEl) idEl.value = lic.id;
      if (shopEl) shopEl.textContent = lic.shop_name || '-';
      if (keyEl) keyEl.textContent = lic.license_key || '-';

      var isCurrentlyOn = lic.online_store_enabled === 1;
      if (badgeEl) {
        badgeEl.className = isCurrentlyOn ? 'pill pill-active' : 'pill pill-muted';
        badgeEl.textContent = isCurrentlyOn ? 'مفعّل سحابياً' : 'غير مفعّل';
      }

      if (expEl) {
        if (lic.online_store_expires_at) {
          expEl.textContent = 'صلاحية المتجر حتى: ' + String(lic.online_store_expires_at).split('T')[0];
        } else if (isCurrentlyOn) {
          expEl.textContent = 'صلاحية مفتوحة (بدون تاريخ انتهاء)';
        } else {
          expEl.textContent = 'جاهز للتفعيل الفوري';
        }
      }

      if (slugInput) slugInput.value = lic.online_store_slug || '';
      setCustomSelectValue('osDurationSelect', 'keep');
      var customDaysInput = document.getElementById('osCustomDaysInput');
      if (customDaysInput) customDaysInput.value = '';
      onOnlineStoreDurationChange();

      setOnlineStoreMode(true);
      onOnlineStoreSlugInput();
      openModal('onlineStoreModal');

      if (!isCurrentlyOn && slugInput) {
        setTimeout(function() { try { slugInput.focus(); } catch (_) {} }, 80);
      }
    }

    function onOnlineStoreDurationChange() {
      var durEl = document.getElementById('osDurationSelect');
      var wrap = document.getElementById('osCustomDaysWrapper');
      var labelEl = document.getElementById('osCustomDaysLabel');
      var inputEl = document.getElementById('osCustomDaysInput');
      var durVal = durEl ? durEl.value : 'keep';

      if (!wrap) return;
      if (durVal === 'add_custom' || durVal === 'set_exact') {
        wrap.style.display = 'block';
        if (labelEl) {
          labelEl.textContent = durVal === 'set_exact'
            ? 'عدد الأيام من تاريخ اليوم (يعيد ضبط الصلاحية):'
            : 'عدد الأيام الإضافية المخصصة (+X يوم):';
        }
        updateOnlineStoreCustomDaysPreview();
        if (inputEl) setTimeout(function() { try { inputEl.focus(); } catch (_) {} }, 50);
      } else {
        wrap.style.display = 'none';
      }
    }

    function updateOnlineStoreCustomDaysPreview() {
      var durEl = document.getElementById('osDurationSelect');
      var inputEl = document.getElementById('osCustomDaysInput');
      var hintEl = document.getElementById('osCustomDaysHint');
      if (!hintEl) return;

      var days = inputEl ? parseInt(inputEl.value, 10) : 0;
      if (!days || days < 1 || days > 3650) {
        hintEl.style.color = 'var(--text-muted)';
        hintEl.textContent = 'أدخل عدد الأيام المطلوب لحساب تاريخ الانتهاء المتوقع.';
        return;
      }

      var durVal = durEl ? durEl.value : 'add_custom';
      var base = new Date();
      if (durVal === 'add_custom' && currentOnlineStoreLic && currentOnlineStoreLic.online_store_expires_at) {
        var cur = new Date(currentOnlineStoreLic.online_store_expires_at);
        if (!isNaN(cur.getTime()) && cur > base) base = cur;
      }
      base.setDate(base.getDate() + days);
      hintEl.style.color = 'var(--accent)';
      hintEl.textContent = 'تاريخ الانتهاء الجديد المتوقع: ' + base.toISOString().split('T')[0];
    }

    (function bindOnlineStoreDurationListener() {
      var durEl = document.getElementById('osDurationSelect');
      if (durEl) durEl.addEventListener('change', onOnlineStoreDurationChange);
    })();

    function setOnlineStoreMode(enableStore) {
      var valEl = document.getElementById('osEnabledValue');
      var btnEnable = document.getElementById('btnOsModeEnable');
      var btnDisable = document.getElementById('btnOsModeDisable');
      var warnBox = document.getElementById('osDisableWarningBox');
      var cfgBox = document.getElementById('osConfigFields');
      var submitBtn = document.getElementById('btnOsSubmit');
      var submitText = document.getElementById('btnOsSubmitText');

      if (valEl) valEl.value = enableStore ? '1' : '0';
      if (btnEnable && btnDisable) {
        btnEnable.className = enableStore ? 'os-mode-btn active-enable' : 'os-mode-btn';
        btnDisable.className = enableStore ? 'os-mode-btn' : 'os-mode-btn active-disable';
      }
      if (warnBox) warnBox.style.display = enableStore ? 'none' : 'flex';
      if (cfgBox) cfgBox.style.display = enableStore ? 'block' : 'none';

      var wasAlreadyOn = currentOnlineStoreLic && currentOnlineStoreLic.online_store_enabled === 1;
      if (submitBtn && submitText) {
        if (enableStore) {
          submitBtn.className = 'rfq-btn-primary w-full sm:w-auto';
          submitText.textContent = wasAlreadyOn ? 'حفظ إعدادات المتجر السحابي' : 'تفعيل المتجر وحفظ الإعدادات';
        } else {
          submitBtn.className = 'w-full sm:w-auto px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs sm:text-sm transition cursor-pointer active:scale-95 flex items-center justify-center gap-2';
          submitText.textContent = 'تأكيد إيقاف المتجر لحظياً';
        }
      }
    }

    function onOnlineStoreSlugInput() {
      var input = document.getElementById('osSlugInput');
      var wrap = document.getElementById('osSlugWrap');
      var feedback = document.getElementById('osSlugFeedback');
      var previewBox = document.getElementById('osUrlPreviewBox');
      var previewText = document.getElementById('osUrlPreviewText');
      var openLink = document.getElementById('osUrlOpenLink');
      if (!input || !wrap || !feedback) return;

      var raw = input.value.trim().toLowerCase();
      wrap.classList.remove('is-invalid');

      if (!raw) {
        feedback.style.color = 'var(--text-muted)';
        feedback.innerHTML = '<span>حروف إنجليزية صغيرة وأرقام وشرطة (-) فقط من 3 إلى 50 حرفاً (أو اتركه فارغاً).</span>';
        if (previewBox) previewBox.style.display = 'none';
        return;
      }

      if (isValidOnlineStoreSlug(raw)) {
        var fullUrl = ONLINE_STORE_BASE_URL + raw;
        feedback.style.color = 'var(--accent)';
        feedback.innerHTML = '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg><span>الاسم المختصر صالح وجاهز للمزامنة السحابية.</span>';
        if (previewBox && previewText) {
          previewText.textContent = fullUrl;
          previewBox.style.display = 'flex';
        }
        if (openLink) openLink.href = fullUrl;
      } else {
        wrap.classList.add('is-invalid');
        feedback.style.color = 'var(--danger-fg)';
        feedback.innerHTML = '<svg class="w-3.5 h-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg><span>يجب أن يبدأ وينتهي بحرف إنجليزي صغير أو رقم (3 إلى 50 حرفاً، وشرطة - فقط).</span>';
        if (previewBox) previewBox.style.display = 'none';
      }
    }

    function suggestOnlineStoreSlug() {
      var input = document.getElementById('osSlugInput');
      if (!input || !currentOnlineStoreLic) return;
      var arMap = {
        'ا': 'a', 'أ': 'a', 'إ': 'e', 'آ': 'a', 'ب': 'b', 'ت': 't', 'ث': 'th',
        'ج': 'g', 'ح': 'h', 'خ': 'kh', 'د': 'd', 'ذ': 'z', 'ر': 'r', 'ز': 'z',
        'س': 's', 'ش': 'sh', 'ص': 's', 'ض': 'd', 'ط': 't', 'ظ': 'z', 'ع': 'a',
        'غ': 'gh', 'ف': 'f', 'ق': 'q', 'ك': 'k', 'ل': 'l', 'م': 'm', 'ن': 'n',
        'ه': 'h', 'ة': 'a', 'و': 'w', 'ي': 'y', 'ى': 'a', 'ئ': 'e', 'ؤ': 'o'
      };
      var source = (currentOnlineStoreLic.shop_name || 'rafiq-store').toLowerCase();
      var mapped = '';
      for (var i = 0; i < source.length; i++) {
        var ch = source.charAt(i);
        mapped += arMap[ch] !== undefined ? arMap[ch] : ch;
      }
      var cleaned = mapped.replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 44);
      if (cleaned.length < 3) cleaned = (cleaned ? cleaned + '-' : '') + 'store';
      input.value = cleaned.replace(/-+$/g, '');
      onOnlineStoreSlugInput();
      try { input.focus(); } catch (_) {}
    }

    function copyOnlineStoreUrl() {
      var previewText = document.getElementById('osUrlPreviewText');
      if (!previewText || !previewText.textContent.trim()) return;
      var url = previewText.textContent.trim();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(function() {
          showToast('تم نسخ رابط المتجر الإلكتروني بنجاح');
        }).catch(function() {
          showToast('تعذر النسخ التلقائي، يمكنك تحديد الرابط ونسخه يدوياً', true);
        });
      }
    }

    async function handleOnlineStoreSubmit(e) {
      e.preventDefault();
      var idEl = document.getElementById('osLicenseId');
      var enabledEl = document.getElementById('osEnabledValue');
      var slugInput = document.getElementById('osSlugInput');
      var slugWrap = document.getElementById('osSlugWrap');
      var durationEl = document.getElementById('osDurationSelect');
      var customDaysInput = document.getElementById('osCustomDaysInput');
      var submitBtn = document.getElementById('btnOsSubmit');
      var submitText = document.getElementById('btnOsSubmitText');

      var id = idEl ? idEl.value : '';
      if (!id) return;

      var enableStore = enabledEl ? enabledEl.value === '1' : true;
      var payload = { enabled: enableStore };

      if (enableStore) {
        var cleanedSlug = slugInput ? slugInput.value.trim().toLowerCase() : '';
        if (cleanedSlug && !isValidOnlineStoreSlug(cleanedSlug)) {
          if (slugWrap) slugWrap.classList.add('is-invalid');
          if (slugInput) markInputInvalid(slugInput, 'الاسم المختصر غير صالح — حروف إنجليزية صغيرة وأرقام وشرطة (-) فقط');
          return;
        }
        payload.slug = cleanedSlug;

        var durVal = durationEl ? durationEl.value : 'keep';
        if (durVal === 'unlimited') {
          payload.expires_at = null;
        } else if (durVal === 'add_custom' || durVal === 'set_exact') {
          var customDays = customDaysInput ? parseInt(customDaysInput.value, 10) : 0;
          if (!customDays || customDays < 1 || customDays > 3650) {
            markInputInvalid(customDaysInput, 'يرجى إدخال عدد أيام صحيح بين 1 و 3650 يوم');
            return;
          }
          if (durVal === 'add_custom') payload.days = customDays;
          else {
            var exactDate = new Date();
            exactDate.setDate(exactDate.getDate() + customDays);
            payload.expires_at = exactDate.toISOString();
          }
        } else if (durVal && durVal.indexOf('add_') === 0) {
          var addDays = parseInt(durVal.replace('add_', ''), 10);
          if (addDays > 0) payload.days = addDays;
        }
      }

      var prevText = submitText ? submitText.textContent : '';
      if (submitBtn) submitBtn.disabled = true;
      if (submitText) submitText.textContent = 'جاري الحفظ والمزامنة...';

      try {
        var res = await fetch('/api/admin/licenses/' + id + '/online-store', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Admin-Secret': getSecret() },
          body: JSON.stringify(payload)
        });
        var data = await res.json();
        if (data.success) {
          closeModal('onlineStoreModal');
          var syncNote = (data.kv_synced || data.webhook_synced) ? ' (تمت المزامنة السحابية)' : '';
          showToast((data.message || 'تم تحديث إعدادات المتجر الإلكتروني بنجاح') + syncNote);
          loadLicenses();
        } else {
          showToast(data.message || 'فشل تحديث حالة المتجر الإلكتروني', true);
        }
      } catch (_) {
        showToast('حدث خطأ أثناء الاتصال بالسيرفر', true);
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        if (submitText) submitText.textContent = prevText;
      }
    }

    function deleteLicense(id, name) {
      showConfirm(
        'حذف الترخيص',
        'تحذير حرج: هل تريد بالتأكيد حذف ترخيص (' + name + ') نهائياً من قاعدة البيانات السحابية؟ لا يمكن التراجع عن هذا الإجراء.',
        async function() {
          try {
            var res = await fetch('/api/admin/licenses/' + id + '/delete', {
              method: 'POST',
              headers: { 'X-Admin-Secret': getSecret() }
            });
            var data = await res.json();
            if (data.success) {
              showToast('تم حذف الترخيص بنجاح');
              loadLicenses();
            } else showToast(data.message || 'فشل حذف الترخيص', true);
          } catch (_) {
            showToast('حدث خطأ أثناء الاتصال بالسيرفر', true);
          }
        }
      );
    }

    // ==========================================
    // SHARE & CLIPBOARD HELPERS
    // ==========================================
    function openShareModal(id) {
      var lic = allLicenses.find(function(l) { return l.id === id; });
      if (!lic) return;
      currentShareData = lic;
      var planLabels = { lifetime: 'دائم مدى الحياة', annual: 'اشتراك سنوي', monthly: 'اشتراك شهري', trial: 'فترة تجريبية' };
      var NL = String.fromCharCode(10);
      var lines = [
        'مرحباً ' + lic.shop_name + '،',
        'شكراً لاختياركم نظام رفيق POS لإدارة المتاجر ونقاط البيع.',
        '',
        'تفاصيل الترخيص الخاص بكم:',
        '- اسم المنشأة: ' + lic.shop_name,
        '- رمز الترخيص (Key): ' + lic.license_key,
        '- نوع الخطة: ' + (planLabels[lic.license_type] || lic.license_type)
      ];
      if (lic.online_store_enabled === 1 && lic.online_store_slug) {
        lines.push('- رابط المتجر الإلكتروني: ' + ONLINE_STORE_BASE_URL + lic.online_store_slug);
      }
      lines.push('');
      lines.push('للتفعيل: افتح برنامج رفيق POS على جهاز الكاشير، وأدخل رمز الترخيص عند المطالبة.');
      lines.push('فريق الدعم الفني: 01012345678');

      document.getElementById('shareTextarea').value = lines.join(NL);
      openModal('shareModal');
    }

    function copyShareText() {
      var val = document.getElementById('shareTextarea').value;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(val).then(function() {
          showToast('تم نسخ رسالة الترخيص للحافظة');
        });
      }
    }

    function openWhatsAppChat() {
      if (!currentShareData) return;
      var text = document.getElementById('shareTextarea').value;
      var phone = (currentShareData.owner_phone || '').replace(/[^0-9]/g, '');
      var fullPhone = phone;
      if (phone.indexOf('01') === 0) fullPhone = '20' + phone.slice(1);
      var url = 'https://wa.me/' + fullPhone + '?text=' + encodeURIComponent(text);
      window.open(url, '_blank');
    }

    function copyKey(key, btn) {
      if (!key) return;
      navigator.clipboard.writeText(key).then(function() {
        showToast('تم نسخ الكود: ' + key);
        if (btn) {
          var orig = btn.innerHTML;
          btn.innerHTML = '<svg class="w-3.5 h-3.5" style="color: var(--paid-fg);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>';
          setTimeout(function() { btn.innerHTML = orig; }, 1400);
        }
      });
    }

    function copyFromInput(inputId, label) {
      var input = document.getElementById(inputId);
      if (!input || !input.value) return;
      navigator.clipboard.writeText(input.value).then(function() {
        showToast('تم نسخ ' + (label || 'الرمز') + ' للحافظة بنجاح');
      });
    }

    function copyFromElementText(elId, label) {
      var el = document.getElementById(elId);
      if (!el || !el.textContent) return;
      navigator.clipboard.writeText(el.textContent.trim()).then(function() {
        showToast('تم نسخ ' + (label || 'النص') + ' بنجاح');
      });
    }

    // ==========================================
    // AUDIT LOGS
    // ==========================================
    function formatLogActionBadge(action) {
      var map = {
        activate: { label: 'تفعيل جهاز', cls: 'pill-annual' },
        verify: { label: 'تحقق سحابي', cls: 'pill-active' },
        revoke: { label: 'تعطيل ترخيص', cls: 'pill-disabled' },
        reactivate: { label: 'إعادة تفعيل', cls: 'pill-active' },
        transfer: { label: 'فك ربط / نقل', cls: 'pill-warning' }
      };
      var entry = map[action] || { label: action || '-', cls: 'pill-muted' };
      return '<span class="pill ' + entry.cls + '">' + escapeHtml(entry.label) + '</span>';
    }

    async function loadLogs() {
      if (!checkAuth()) return;
      logsErrorMsg = '';
      if (!logsLoaded) renderLogsSkeleton();
      try {
        var res = await fetch('/api/admin/logs?_t=' + Date.now(), {
          headers: { 'X-Admin-Secret': getSecret(), 'Cache-Control': 'no-cache, no-store' }
        });
        var data = await res.json();
        if (data.success) {
          allLogs = data.data || data.logs || [];
          logsLoaded = true;
          var b = document.getElementById('badgeLogsCount');
          if (b) b.textContent = allLogs.length;
          applyLogsFilter();
        } else {
          logsErrorMsg = data.message || 'فشل جلب سجلات التدقيق';
          applyLogsFilter();
        }
      } catch (_) {
        logsErrorMsg = 'تعذر الاتصال بالسيرفر لجلب السجلات';
        showToast(logsErrorMsg, true);
        applyLogsFilter();
      }
    }

    function setLogsStatusFilter(status, btn) {
      currentLogsStatusFilter = status;
      document.querySelectorAll('#logsView .filter-chip').forEach(function(c) {
        c.classList.remove('active');
      });
      if (btn) btn.classList.add('active');
      logsCurrentPage = 1;
      applyLogsFilter();
    }

    function handleLogsSearch(val) {
      logsSearchQuery = (val || '').trim().toLowerCase();
      var clearBtn = document.getElementById('btnClearLogsSearch');
      if (clearBtn) {
        if (logsSearchQuery) clearBtn.classList.add('visible');
        else clearBtn.classList.remove('visible');
      }
      logsCurrentPage = 1;
      applyLogsFilter();
    }

    function clearLogsSearch() {
      var inp = document.getElementById('logsSearchInput');
      if (inp) { inp.value = ''; inp.focus(); }
      handleLogsSearch('');
    }

    function applyLogsFilter() {
      filteredLogsCache = allLogs.filter(function(log) {
        if (currentLogsStatusFilter === 'success' && log.status !== 'success') return false;
        if (currentLogsStatusFilter === 'failed' && log.status !== 'failed') return false;
        if (logsSearchQuery) {
          var matchKey = (log.license_key || '').toLowerCase().indexOf(logsSearchQuery) !== -1;
          var matchIp = (log.ip_address || '').toLowerCase().indexOf(logsSearchQuery) !== -1;
          var matchAct = (log.action || '').toLowerCase().indexOf(logsSearchQuery) !== -1;
          var matchReason = (log.failure_reason || '').toLowerCase().indexOf(logsSearchQuery) !== -1;
          if (!matchKey && !matchIp && !matchAct && !matchReason) return false;
        }
        return true;
      });
      renderLogsTable();
    }

    function renderLogsTable() {
      var tbody = document.getElementById('logsTableBody');
      if (!tbody) return;
      tbody.innerHTML = '';

      if (logsErrorMsg && allLogs.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7"><div class="rfq-empty-state"><p class="font-bold text-sm" style="color: var(--danger-fg);">' + escapeHtml(logsErrorMsg) + '</p><button type="button" onclick="loadLogs()" class="rfq-btn-secondary">إعادة المحاولة</button></div></td></tr>';
        return;
      }

      var totalItems = filteredLogsCache.length;
      var totalPages = Math.ceil(totalItems / logsPageSize) || 1;
      if (logsCurrentPage > totalPages) logsCurrentPage = totalPages;
      if (logsCurrentPage < 1) logsCurrentPage = 1;

      var startIndex = (logsCurrentPage - 1) * logsPageSize;
      var endIndex = Math.min(startIndex + logsPageSize, totalItems);
      var pageSlice = filteredLogsCache.slice(startIndex, endIndex);

      var pagText = document.getElementById('logsPaginationText');
      if (pagText) {
        pagText.textContent = totalItems === 0 ? 'لا توجد حركات' : 'عرض ' + (startIndex + 1) + ' إلى ' + endIndex + ' من أصل ' + totalItems + ' حركة';
      }

      renderPaginationControls('logsPaginationControls', logsCurrentPage, totalPages, function(page) {
        logsCurrentPage = page;
        renderLogsTable();
      });

      if (pageSlice.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7"><div class="rfq-empty-state"><p class="font-bold text-sm" style="color: var(--text-ink);">لا توجد سجلات تدقيق مطابقة</p></div></td></tr>';
        return;
      }

      pageSlice.forEach(function(log, idx) {
        var tr = document.createElement('tr');
        var isSuccess = log.status === 'success';
        var reasonHtml = log.failure_reason
          ? '<div class="text-[11px] mt-1" style="color: var(--text-muted);">' + escapeHtml(log.failure_reason) + '</div>'
          : '';

        tr.innerHTML = [
          '<td class="text-center font-mono text-xs font-bold" style="color: var(--text-subtle);">' + (startIndex + idx + 1) + '</td>',
          '<td class="font-mono text-xs" dir="ltr">' + escapeHtml(log.created_at) + '</td>',
          '<td>' + formatLogActionBadge(log.action) + reasonHtml + '</td>',
          '<td class="font-mono font-bold text-xs" style="color: var(--text-ink);">' + (log.license_key ? escapeHtml(log.license_key) : '-') + '</td>',
          '<td class="font-mono text-xs" dir="ltr">' + (log.ip_address ? escapeHtml(log.ip_address) : '-') + '</td>',
          '<td class="font-mono text-xs" dir="ltr">' + (log.machine_fingerprint ? '...' + escapeHtml(log.machine_fingerprint.slice(-10)) : '-') + '</td>',
          '<td class="text-center"><span class="pill ' + (isSuccess ? 'pill-active' : 'pill-disabled') + '">' + (isSuccess ? 'ناجحة' : 'مرفوضة') + '</span></td>'
        ].join('');

        tbody.appendChild(tr);
      });
    }

    // ==========================================
    // OFFLINE RESCUE & TECH SUPPORT MODAL
    // ==========================================
    function copyRescueHwid(btnElement) {
      var textToCopy = '';
      if (currentRescueLicId) {
        var lic = allLicenses.find(function(l) { return l.id === currentRescueLicId; });
        if (lic && lic.machine_fingerprint) textToCopy = lic.machine_fingerprint.trim();
      }
      if (!textToCopy) {
        var hwidEl = document.getElementById('rescueHwidDisplay');
        if (hwidEl && hwidEl.textContent) textToCopy = hwidEl.textContent.trim();
      }
      if (!textToCopy || textToCopy === '...' || textToCopy.indexOf('بانتظار') !== -1) {
        showToast('لا توجد بصمة جهاز مسجلة لنسخها', true);
        return;
      }
      navigator.clipboard.writeText(textToCopy).then(function() {
        showToast('تم نسخ بصمة الجهاز (HWID) بنجاح');
        if (btnElement) {
          var orig = btnElement.innerHTML;
          btnElement.innerHTML = '<span>تم النسخ</span>';
          setTimeout(function() { btnElement.innerHTML = orig; }, 1400);
        }
      });
    }

    function openRescueModal(licId, defaultTab) {
      currentRescueLicId = licId || null;

      ['offlineResultBox', 'rootSessionResultBox', 'pinRecoveryResultBox', 'clockResetResultBox'].forEach(function(bId) {
        var el = document.getElementById(bId);
        if (el) el.style.setProperty('display', 'none', 'important');
      });
      ['offlineResultCode', 'rootSessionResultToken', 'pinRecoveryResultToken', 'clockResetResultToken'].forEach(function(tId) {
        var el = document.getElementById(tId);
        if (el) el.value = '';
      });
      var chInput = document.getElementById('rootChallengeInput');
      if (chInput) chInput.value = '';

      var banner = document.getElementById('rescueLicenseBanner');
      var shopDisplay = document.getElementById('rescueShopNameDisplay');
      var licKeyDisplay = document.getElementById('rescueLicenseKeyDisplay');
      var hwidDisplay = document.getElementById('rescueHwidDisplay');
      var unboundAlert = document.getElementById('rescueUnboundAlert');
      var statusWrapper = document.getElementById('rescueStatusPillWrapper');

      var lic = licId ? allLicenses.find(function(l) { return l.id === licId; }) : null;

      if (lic) {
        if (banner) banner.style.setProperty('display', 'block', 'important');
        if (shopDisplay) shopDisplay.textContent = lic.shop_name || 'بدون اسم';
        if (licKeyDisplay) licKeyDisplay.textContent = lic.license_key || '-';

        var hwid = (lic.machine_fingerprint || '').trim();
        if (hwid) {
          if (hwidDisplay) { hwidDisplay.textContent = hwid; hwidDisplay.title = hwid; }
          if (statusWrapper) statusWrapper.innerHTML = '<span class="pill pill-active">جهاز مربوط ومحقق</span>';
          if (unboundAlert) unboundAlert.style.setProperty('display', 'none', 'important');

          document.getElementById('rootBoundFpBox').style.setProperty('display', 'flex', 'important');
          document.getElementById('rootUnboundFpBox').style.setProperty('display', 'none', 'important');
          document.getElementById('pinBoundNotice').style.setProperty('display', 'flex', 'important');
          document.getElementById('pinUnboundInputBox').style.setProperty('display', 'none', 'important');
          document.getElementById('clockBoundNotice').style.setProperty('display', 'flex', 'important');
          document.getElementById('clockUnboundInputBox').style.setProperty('display', 'none', 'important');

          document.getElementById('offlineDeviceFp').value = hwid;
          document.getElementById('offlineShopName').value = lic.shop_name || '';
        } else {
          if (hwidDisplay) hwidDisplay.textContent = 'بانتظار التفعيل (لم يتم ربط جهاز حتى الآن)';
          if (statusWrapper) statusWrapper.innerHTML = '<span class="pill pill-warning">بانتظار التفعيل</span>';
          if (unboundAlert) unboundAlert.style.setProperty('display', 'flex', 'important');

          document.getElementById('rootBoundFpBox').style.setProperty('display', 'none', 'important');
          document.getElementById('rootUnboundFpBox').style.setProperty('display', 'block', 'important');
          document.getElementById('pinBoundNotice').style.setProperty('display', 'none', 'important');
          document.getElementById('pinUnboundInputBox').style.setProperty('display', 'block', 'important');
          document.getElementById('clockBoundNotice').style.setProperty('display', 'none', 'important');
          document.getElementById('clockUnboundInputBox').style.setProperty('display', 'block', 'important');

          document.getElementById('offlineDeviceFp').value = '';
          document.getElementById('offlineShopName').value = lic.shop_name || '';
        }
      } else {
        if (banner) banner.style.setProperty('display', 'none', 'important');
        if (unboundAlert) unboundAlert.style.setProperty('display', 'none', 'important');

        document.getElementById('rootBoundFpBox').style.setProperty('display', 'none', 'important');
        document.getElementById('rootUnboundFpBox').style.setProperty('display', 'block', 'important');
        document.getElementById('pinBoundNotice').style.setProperty('display', 'none', 'important');
        document.getElementById('pinUnboundInputBox').style.setProperty('display', 'block', 'important');
        document.getElementById('clockBoundNotice').style.setProperty('display', 'none', 'important');
        document.getElementById('clockUnboundInputBox').style.setProperty('display', 'block', 'important');

        ['offlineDeviceFp', 'offlineShopName', 'rootManualFpInput', 'directRecCodeInput', 'clockResetCodeInput', 'rootChallengeInput'].forEach(function(iId) {
          var el = document.getElementById(iId);
          if (el) el.value = '';
        });
      }

      setCustomSelectValue('offlineDurationSelect', 'lifetime');
      toggleOfflineCustomDays();
      switchRescueSubTab(defaultTab || 'root-session');
      openModal('offlineRescueModal');
    }

    function switchRescueSubTab(tabId) {
      var tabs = [
        { id: 'root-session', btn: 'btnRescueTabRootSession', sec: 'rescueSecRootSession', activeBorder: 'border-purple-200', activeText: 'text-purple-900' },
        { id: 'pin-recovery', btn: 'btnRescueTabPinRecovery', sec: 'rescueSecPinRecovery', activeBorder: 'border-emerald-200', activeText: 'text-emerald-900' },
        { id: 'clock-reset', btn: 'btnRescueTabClockReset', sec: 'rescueSecClockReset', activeBorder: 'border-blue-200', activeText: 'text-blue-900' }
      ];

      tabs.forEach(function(t) {
        var btn = document.getElementById(t.btn);
        var sec = document.getElementById(t.sec);
        if (t.id === tabId) {
          if (sec) sec.style.setProperty('display', 'block', 'important');
          if (btn) {
            btn.classList.add('bg-white', t.activeBorder, t.activeText);
            btn.classList.remove('border-transparent', 'text-slate-600');
          }
        } else {
          if (sec) sec.style.setProperty('display', 'none', 'important');
          if (btn) {
            btn.classList.remove('bg-white', t.activeBorder, t.activeText);
            btn.classList.add('text-slate-600', 'border-transparent');
          }
        }
      });
    }

    function toggleOfflineSupportCodeSection() {
      var sec = document.getElementById('rescueSecOfflineCode');
      var chev = document.getElementById('offlineSecChevron');
      if (!sec) return;
      var isHidden = sec.style.display === 'none' || sec.classList.contains('hidden');
      if (isHidden) {
        sec.style.setProperty('display', 'block', 'important');
        sec.classList.remove('hidden');
        if (chev) chev.style.transform = 'rotate(180deg)';
      } else {
        sec.style.setProperty('display', 'none', 'important');
        sec.classList.add('hidden');
        if (chev) chev.style.transform = 'rotate(0deg)';
      }
    }

    function toggleOfflineCustomDays() {
      var val = document.getElementById('offlineDurationSelect').value;
      var w = document.getElementById('offlineCustomDaysWrapper');
      if (w) w.style.display = val === 'custom' ? 'block' : 'none';
    }

    async function handleGenerateSupportCode(e) {
      e.preventDefault();
      var fpEl = document.getElementById('offlineDeviceFp');
      var fp = (fpEl ? fpEl.value : '').trim();
      var shop = document.getElementById('offlineShopName').value.trim();
      var durVal = document.getElementById('offlineDurationSelect').value;
      var btn = document.getElementById('btnGenSupport');

      if (!fp) {
        markInputInvalid(fpEl, 'يرجى إدخال بصمة جهاز العميل (HWID)');
        return;
      }

      var licType = 'lifetime';
      var days = 9999;
      if (durVal === 'custom') {
        days = parseInt(document.getElementById('offlineCustomDaysInput').value, 10) || 30;
        licType = 'custom';
      } else if (durVal !== 'lifetime') {
        days = parseInt(durVal, 10) || 30;
        licType = durVal === '365' ? 'annual' : (durVal === '30' ? 'monthly' : 'trial');
      }

      btn.disabled = true;
      btn.textContent = 'جاري التوليد والتشفير...';
      try {
        var res = await fetch('/api/admin/generate-support-code', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Admin-Secret': getSecret() },
          body: JSON.stringify({ device_fingerprint: fp, shop_name: shop, license_type: licType, days: days })
        });
        var data = await res.json();
        if (!res.ok || !data.success) {
          showToast(data.message || 'فشل توليد كود الدعم', true);
          return;
        }
        document.getElementById('offlineResultCode').value = data.support_code;
        if (data.license_key) {
          var keyDisp = document.getElementById('offlineRegisteredKeyDisplay');
          if (keyDisp) keyDisp.textContent = data.license_key;
        }
        document.getElementById('offlineResultBox').style.setProperty('display', 'block', 'important');
        showToast('تم توليد كود الدعم الفني الأوفلاين بنجاح');
        loadLicenses();
      } catch (_) {
        showToast('حدث خطأ أثناء الاتصال بالسيرفر', true);
      } finally {
        btn.disabled = false;
        btn.textContent = 'توليد كود الدعم الأوفلاين المشفر';
      }
    }

    function copyOfflineResultCode() {
      copyFromInput('offlineResultCode', 'كود الدعم الفني');
    }

    async function handleRootSessionChallenge(e) {
      e.preventDefault();
      var codeEl = document.getElementById('rootChallengeInput');
      var code = (codeEl ? codeEl.value : '').trim();
      var lic = currentRescueLicId ? allLicenses.find(function(l) { return l.id === currentRescueLicId; }) : null;
      var isBound = lic && lic.machine_fingerprint;
      var manualInput = document.getElementById('rootManualFpInput');
      var fp = isBound ? lic.machine_fingerprint : (manualInput ? manualInput.value.trim() : '');

      if (!code) { markInputInvalid(codeEl, 'يرجى إدخال كود التحدي الظاهر على شاشة العميل'); return; }
      if (!isBound && !fp) { markInputInvalid(manualInput, 'يرجى إدخال بصمة الجهاز (HWID)'); return; }

      var btn = document.getElementById('btnRootSubmit');
      if (btn) btn.disabled = true;
      try {
        var payload = { challenge_code: code };
        if (currentRescueLicId) payload.license_id = currentRescueLicId;
        if (fp) payload.manual_fingerprint = fp;
        var res = await fetch('/api/admin/root-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Admin-Secret': getSecret() },
          body: JSON.stringify(payload)
        });
        var data = await res.json();
        if (data.success && (data.root_token || data.token || data.session_token)) {
          document.getElementById('rootSessionResultToken').value = data.root_token || data.token || data.session_token;
          document.getElementById('rootSessionResultBox').style.setProperty('display', 'block', 'important');
          showToast('تم توليد رمز جلسة المطور بنجاح');
        } else showToast(data.message || 'فشل حساب رمز الاستجابة', true);
      } catch (_) {
        showToast('حدث خطأ أثناء الاتصال بالسيرفر', true);
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    async function handleDirectPinRecovery(e) {
      if (e && e.preventDefault) e.preventDefault();
      var lic = currentRescueLicId ? allLicenses.find(function(l) { return l.id === currentRescueLicId; }) : null;
      var isBound = lic && lic.machine_fingerprint;
      var btn = document.getElementById('btnPinRecoverySubmit');
      if (btn) btn.disabled = true;
      try {
        var res, data;
        if (isBound) {
          res = await fetch('/api/admin/licenses/' + currentRescueLicId + '/recovery-code', {
            method: 'POST', headers: { 'X-Admin-Secret': getSecret() }
          });
          data = await res.json();
        } else {
          var input = document.getElementById('directRecCodeInput');
          var code = (input ? input.value : '').trim();
          if (!code) { markInputInvalid(input, 'يرجى إدخال بصمة الجهاز أو كود التحدي'); if (btn) btn.disabled = false; return; }
          res = await fetch('/api/admin/pin-recovery', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-Admin-Secret': getSecret() },
            body: JSON.stringify({ device_fingerprint: code, challenge: code })
          });
          data = await res.json();
        }
        if (data.success && (data.recovery_code || data.recovery_token || data.token)) {
          document.getElementById('pinRecoveryResultToken').value = data.recovery_code || data.recovery_token || data.token;
          document.getElementById('pinRecoveryResultBox').style.setProperty('display', 'block', 'important');
          showToast('تم توليد كود استعادة PIN بنجاح');
        } else showToast(data.message || 'فشل توليد رمز PIN', true);
      } catch (_) {
        showToast('حدث خطأ أثناء الاتصال بالسيرفر', true);
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    async function handleClockReset(e) {
      if (e && e.preventDefault) e.preventDefault();
      var lic = currentRescueLicId ? allLicenses.find(function(l) { return l.id === currentRescueLicId; }) : null;
      var isBound = lic && lic.machine_fingerprint;
      var btn = document.getElementById('btnClockResetSubmit');
      if (btn) btn.disabled = true;
      try {
        var res, data;
        if (isBound) {
          res = await fetch('/api/admin/licenses/' + currentRescueLicId + '/clock-reset', {
            method: 'POST', headers: { 'X-Admin-Secret': getSecret() }
          });
          data = await res.json();
        } else {
          var input = document.getElementById('clockResetCodeInput');
          var code = (input ? input.value : '').trim();
          if (!code) { markInputInvalid(input, 'يرجى إدخال بصمة الجهاز أو كود ساعة العميل'); if (btn) btn.disabled = false; return; }
          res = await fetch('/api/admin/clock-reset', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'X-Admin-Secret': getSecret() },
            body: JSON.stringify({ clock_code: code, device_fingerprint: code })
          });
          data = await res.json();
        }
        if (data.success && (data.reset_token || data.clock_reset_code || data.reset_code || data.token)) {
          document.getElementById('clockResetResultToken').value = data.reset_token || data.clock_reset_code || data.reset_code || data.token;
          document.getElementById('clockResetResultBox').style.setProperty('display', 'block', 'important');
          showToast('تم توليد كود فك حظر الساعة بنجاح');
        } else showToast(data.message || 'فشل توليد رمز ضبط الساعة', true);
      } catch (_) {
        showToast('حدث خطأ أثناء الاتصال بالسيرفر', true);
      } finally {
        if (btn) btn.disabled = false;
      }
    }

    // ==========================================
    // OTA RELEASES & FLEET MANAGEMENT
    // ==========================================
    function openPublishReleaseModal() {
      ['pubVersion', 'pubTitle', 'pubUrl', 'pubSha', 'pubSize', 'pubChangelog'].forEach(function(id) {
        var el = document.getElementById(id);
        if (el) el.value = '';
      });
      var dEl = document.getElementById('pubDate');
      if (dEl) dEl.value = new Date().toISOString().slice(0, 10);
      setCustomSelectValue('pubMandatory', '0');
      openModal('publishReleaseModal');
    }

    async function loadReleases() {
      if (!checkAuth()) return;
      releasesErrorMsg = '';
      if (!releasesLoaded) renderReleasesSkeleton();
      try {
        var res = await fetch('/api/admin/releases?_t=' + Date.now(), {
          headers: { 'X-Admin-Secret': getSecret(), 'Cache-Control': 'no-cache, no-store' }
        });
        var data = await res.json();
        if (data.success) {
          allReleases = data.releases || data.data || [];
          releasesLoaded = true;
          var b = document.getElementById('badgeReleasesCount');
          if (b) b.textContent = allReleases.length;
          renderReleasesTable();
        } else {
          releasesErrorMsg = data.message || 'فشل جلب قائمة التحديثات';
          renderReleasesTable();
        }
      } catch (_) {
        releasesErrorMsg = 'تعذر الاتصال بالسيرفر لجلب الإصدارات';
        showToast(releasesErrorMsg, true);
        renderReleasesTable();
      }
    }

    function filterReleasesTable() {
      var qEl = document.getElementById('releasesSearchInput');
      var clearBtn = document.getElementById('btnClearReleasesSearch');
      var hasVal = qEl && qEl.value.trim().length > 0;
      if (clearBtn) {
        if (hasVal) clearBtn.classList.add('visible');
        else clearBtn.classList.remove('visible');
      }
      renderReleasesTable();
    }

    function clearReleasesSearch() {
      var qEl = document.getElementById('releasesSearchInput');
      if (qEl) { qEl.value = ''; qEl.focus(); }
      filterReleasesTable();
    }

    function renderReleasesTable() {
      var tbody = document.getElementById('releasesTableBody');
      if (!tbody) return;
      tbody.innerHTML = '';

      var totalCount = allReleases.length;
      var activeCount = allReleases.filter(function(r) { return r.is_published === 1 || r.is_active === 1; }).length;
      var pausedCount = totalCount - activeCount;

      var stTot = document.getElementById('statTotalReleases');
      var stAct = document.getElementById('statActiveReleases');
      var stPau = document.getElementById('statPausedReleases');
      if (stTot) stTot.textContent = totalCount;
      if (stAct) stAct.textContent = activeCount;
      if (stPau) stPau.textContent = pausedCount;

      if (releasesErrorMsg && allReleases.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7"><div class="rfq-empty-state"><p class="font-bold text-sm" style="color: var(--danger-fg);">' + escapeHtml(releasesErrorMsg) + '</p><button type="button" onclick="loadReleases()" class="rfq-btn-secondary">إعادة المحاولة</button></div></td></tr>';
        return;
      }

      var qEl = document.getElementById('releasesSearchInput');
      var query = qEl ? qEl.value.trim().toLowerCase() : '';

      var displayList = allReleases.filter(function(rel) {
        if (!query) return true;
        return (rel.version || '').toLowerCase().indexOf(query) !== -1 ||
               (rel.title || '').toLowerCase().indexOf(query) !== -1 ||
               (rel.changelog || '').toLowerCase().indexOf(query) !== -1 ||
               (rel.sha256 || '').toLowerCase().indexOf(query) !== -1;
      });

      if (displayList.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7"><div class="rfq-empty-state"><p class="font-bold text-sm" style="color: var(--text-ink);">' +
          (query ? 'لا توجد إصدارات تطابق كلمة البحث' : 'لا توجد تحديثات منشورة حتى الآن') + '</p></div></td></tr>';
        return;
      }

      displayList.forEach(function(rel, idx) {
        var tr = document.createElement('tr');
        var isPublished = (rel.is_published === 1 || rel.is_active === 1);
        var sizeMb = rel.file_size_bytes ? (rel.file_size_bytes / (1024 * 1024)).toFixed(1) + ' MB' : '31.5 MB';
        var dateFormatted = rel.release_date || (rel.created_at ? rel.created_at.split('T')[0] : '-');
        var shortSha = rel.sha256 ? (escapeHtml(rel.sha256.slice(0, 8)) + '...' + escapeHtml(rel.sha256.slice(-8))) : '-';

        tr.innerHTML = [
          '<td class="text-center font-mono text-xs font-bold" style="color: var(--text-subtle);">' + (idx + 1) + '</td>',
          '<td>',
          '  <div class="flex items-center gap-2">',
          '    <span class="pill pill-active font-mono">v' + escapeHtml(rel.version) + '</span>',
          '    <span class="text-xs font-mono" style="color: var(--text-muted);">' + escapeHtml(dateFormatted) + '</span>',
          '  </div>',
          '</td>',
          '<td>',
          '  <div class="font-bold text-sm" style="color: var(--text-ink);">' + escapeHtml(rel.title) + '</div>',
          '  <div class="text-xs mt-0.5 max-w-xs truncate" style="color: var(--text-muted);" title="' + escapeHtml(rel.changelog || '') + '">' + (rel.changelog ? escapeHtml(rel.changelog) : 'تحسينات عامة واستقرار للنظام') + '</div>',
          '</td>',
          '<td>',
          '  <div class="flex items-center gap-2 text-xs">',
          '    <span class="font-bold font-mono" dir="ltr" style="color: var(--text-ink-2);">' + sizeMb + '</span>',
          '    ' + (rel.download_url ? '<a href="' + escapeHtml(rel.download_url) + '" target="_blank" rel="noopener noreferrer" class="font-bold hover:underline" style="color: var(--info-fg);">تنزيل</a>' : ''),
          '  </div>',
          '  <div class="rfq-hwid-chip mt-1 text-[11px]" title="' + escapeHtml(rel.sha256 || '') + '">',
          '    <span class="font-mono" dir="ltr">' + shortSha + '</span>',
          '    ' + (rel.sha256 ? '<button type="button" data-hash="' + escapeHtml(rel.sha256) + '" onclick="copyKey(this.dataset.hash, this)" class="rfq-icon-btn" style="padding: 2px;" title="نسخ البصمة" aria-label="نسخ البصمة"><svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg></button>' : ''),
          '  </div>',
          '</td>',
          '<td class="text-center">' + (rel.is_mandatory ? '<span class="pill pill-disabled">إجباري وحرج</span>' : '<span class="pill pill-warning">اختياري</span>') + '</td>',
          '<td class="text-center">' + (isPublished ? '<span class="pill pill-active">منشور ومتاح</span>' : '<span class="pill pill-disabled">موقوف طارئاً</span>') + '</td>',
          '<td class="text-center">',
          '  <div class="flex items-center justify-center gap-1.5">',
          '    <button type="button" data-id="' + escapeHtml(rel.id) + '" data-active="' + (isPublished ? '1' : '0') + '" onclick="toggleReleaseStatus(this.dataset.id, this.dataset.active == 1)" class="rfq-btn-secondary" style="height: 32px; padding: 0 11px; font-size: 11.5px; color: ' + (isPublished ? 'var(--danger-fg)' : 'var(--paid-fg)') + '; border-color: ' + (isPublished ? 'var(--danger-border)' : 'var(--paid-border)') + ';">' + (isPublished ? 'إيقاف طارئ' : 'تفعيل النشر') + '</button>',
          '    <button type="button" data-id="' + escapeHtml(rel.id) + '" data-ver="' + escapeHtml(rel.version) + '" onclick="deleteRelease(this.dataset.id, this.dataset.ver)" class="rfq-icon-btn" style="color: var(--danger-fg);" title="حذف سجل الإصدار" aria-label="حذف سجل الإصدار">',
          '      <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
          '    </button>',
          '  </div>',
          '</td>'
        ].join('');

        tbody.appendChild(tr);
      });
    }

    function deleteRelease(id, ver) {
      showConfirm(
        'حذف سجل الإصدار',
        'هل تريد بالتأكيد حذف سجل الإصدار (v' + ver + ') نهائياً من السيرفر؟ لن يؤثر هذا على أجهزة المحلات التي قامت بالتحميل مسبقاً.',
        async function() {
          try {
            var res = await fetch('/api/admin/releases/' + id + '/delete', {
              method: 'POST', headers: { 'X-Admin-Secret': getSecret() }
            });
            var data = await res.json();
            if (data.success) {
              showToast(data.message || 'تم حذف الإصدار بنجاح');
              loadReleases();
            } else showToast(data.message || 'فشل حذف الإصدار', true);
          } catch (_) {
            showToast('حدث خطأ أثناء الاتصال بالسيرفر', true);
          }
        }
      );
    }

    async function handlePublishRelease(e) {
      e.preventDefault();
      var vEl = document.getElementById('pubVersion');
      var tEl = document.getElementById('pubTitle');
      var uEl = document.getElementById('pubUrl');
      var sEl = document.getElementById('pubSha');

      var ver = (vEl ? vEl.value : '').trim();
      var title = (tEl ? tEl.value : '').trim();
      var url = (uEl ? uEl.value : '').trim();
      var sha = (sEl ? sEl.value : '').trim();

      if (!ver) { markInputInvalid(vEl, 'يرجى إدخال رقم الإصدار (مثل 1.2.0)'); return; }
      if (!title) { markInputInvalid(tEl, 'يرجى إدخال عنوان التحديث الهوائي'); return; }
      if (!url) { markInputInvalid(uEl, 'يرجى إدخال رابط تحميل الحزمة (URL)'); return; }
      if (!sha) { markInputInvalid(sEl, 'يرجى إدخال بصمة SHA-256 للحزمة'); return; }

      var payload = {
        version: ver,
        release_date: document.getElementById('pubDate').value || new Date().toISOString().slice(0, 10),
        title: title,
        download_url: url,
        package_url: url,
        sha256: sha,
        file_size_bytes: Math.round((parseFloat(document.getElementById('pubSize').value) || 31.5) * 1024 * 1024),
        size_bytes: Math.round((parseFloat(document.getElementById('pubSize').value) || 31.5) * 1024 * 1024),
        is_mandatory: parseInt(document.getElementById('pubMandatory').value, 10) || 0,
        changelog: (document.getElementById('pubChangelog').value || '').trim()
      };

      try {
        var res = await fetch('/api/admin/releases', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Admin-Secret': getSecret() },
          body: JSON.stringify(payload)
        });
        var data = await res.json();
        if (data.success) {
          closeModal('publishReleaseModal');
          showToast('تم نشر التحديث الهوائي بنجاح');
          loadReleases();
        } else showToast(data.message || 'فشل نشر التحديث', true);
      } catch (_) {
        showToast('حدث خطأ أثناء الاتصال بالسيرفر', true);
      }
    }

    async function toggleReleaseStatus(id) {
      try {
        var res = await fetch('/api/admin/releases/' + id + '/toggle', {
          method: 'POST', headers: { 'X-Admin-Secret': getSecret() }
        });
        var data = await res.json();
        if (data.success) {
          showToast('تم تعديل حالة نشر التحديث بنجاح');
          loadReleases();
        } else showToast(data.message || 'فشل تبديل الحالة', true);
      } catch (_) {
        showToast('حدث خطأ أثناء الاتصال بالسيرفر', true);
      }
    }

    async function handleExtendUpdates(e) {
      e.preventDefault();
      var id = document.getElementById('extUpdLicId').value;
      var dur = document.getElementById('extUpdDuration').value;
      try {
        var res = await fetch('/api/admin/licenses/' + id + '/extend-updates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-Admin-Secret': getSecret() },
          body: JSON.stringify({ duration: dur })
        });
        var data = await res.json();
        if (data.success) {
          closeModal('extendUpdatesModal');
          showToast('تم تمديد اشتراك التحديثات بنجاح');
          loadLicenses();
        } else showToast(data.message || 'فشل تمديد الاشتراك', true);
      } catch (_) {
        showToast('حدث خطأ أثناء الاتصال', true);
      }
    }

    // ==========================================
    // INITIALIZATION
    // ==========================================
    function initDashboard() {
      syncThemeIcons();
      var isMobile = window.innerWidth < 768;
      var sbState = null;
      try { sbState = localStorage.getItem('rafiq_sidebar_collapsed'); } catch (_) {}
      var isSbCollapsed = !isMobile && (sbState !== null ? (sbState === '1') : (window.innerWidth < 1100));
      setSidebarCollapsedState(isSbCollapsed);

      var savedMode = null;
      try { savedMode = localStorage.getItem('rafiq_admin_view_mode'); } catch (_) {}
      if (savedMode === 'cards' || savedMode === 'table') {
        userViewPreference = savedMode;
        setViewMode(savedMode, false);
      } else if (window.innerWidth < 1024) {
        setViewMode('cards', false);
      } else {
        setViewMode('table', false);
      }

      var targetTab = 'licenses';
      try {
        var hash = window.location.hash ? window.location.hash.replace('#', '') : '';
        if (hash === 'licenses' || hash === 'releases' || hash === 'logs') targetTab = hash;
        else {
          var savedTab = localStorage.getItem('rafiq_admin_active_tab');
          if (savedTab === 'licenses' || savedTab === 'releases' || savedTab === 'logs') targetTab = savedTab;
        }
      } catch (_) {}

      switchMainTab(targetTab);
    }

    window.addEventListener('hashchange', function() {
      try {
        var hash = window.location.hash ? window.location.hash.replace('#', '') : '';
        if ((hash === 'licenses' || hash === 'releases' || hash === 'logs') && hash !== activeMainTab) {
          switchMainTab(hash);
        }
      } catch (_) {}
    });

    function bootDashboard() {
      syncThemeIcons();
      if (checkAuth()) {
        initDashboard();
      } else {
        var input = document.getElementById('loginSecretInput');
        if (input) setTimeout(function() { input.focus(); }, 120);
      }
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', bootDashboard);
    } else {
      bootDashboard();
    }
`;
