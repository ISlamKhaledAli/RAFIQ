import { LOGO_DATA_URI, LOGO_LIGHT_DATA_URI } from './logoAsset.ts';

/**
 * Admin Dashboard HTML Layout & Modals
 * Zero Emojis - Pure Lucide SVGs - Tokenized Light & Rafiq Desktop Dark Surfaces
 */
export const adminTemplate = `
  <!-- ========================================================================= -->
  <!-- 0A. CALM PORTAL SPLASH (Shown briefly during initial authenticated fetch) -->
  <!-- ========================================================================= -->
  <div id="portal-splash" class="rfq-splash is-visible" role="status" aria-live="polite">
    <div class="rfq-splash-card">
      <div class="rfq-splash-logo">
        <img src="${LOGO_LIGHT_DATA_URI}" alt="شعار رفيق" class="rfq-logo-light w-full h-full object-contain select-none" />
        <img src="${LOGO_DATA_URI}" alt="شعار رفيق" class="rfq-logo-dark w-full h-full object-contain select-none" />
      </div>
      <div>
        <div class="text-base font-extrabold font-display" style="color: var(--text-ink);">بوابة رفيق السحابية</div>
        <div id="portalSplashStatus" class="text-xs mt-1" style="color: var(--text-muted);">جاري مزامنة سجل التراخيص والأجهزة...</div>
      </div>
      <div class="rfq-splash-bar" aria-hidden="true"></div>
    </div>
  </div>

  <!-- ========================================================================= -->
  <!-- 0B. LOGIN GATE (Architectural Rafiq Cloud Authentication)                 -->
  <!-- ========================================================================= -->
  <div id="login-screen" class="login-overlay" style="display: none;">
    <button type="button" onclick="toggleAdminTheme()" class="rfq-header-icon-btn fixed top-4 left-4 z-50" title="تبديل المظهر الفاتح / الداكن" aria-label="تبديل المظهر">
      <svg class="theme-icon-sun w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
      <svg class="theme-icon-moon w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
    </button>

    <div class="login-card">
      <div class="login-logo-box">
        <img src="${LOGO_LIGHT_DATA_URI}" alt="شعار رفيق" class="rfq-logo-light w-full h-full object-contain select-none" />
        <img src="${LOGO_DATA_URI}" alt="شعار رفيق" class="rfq-logo-dark w-full h-full object-contain select-none" />
      </div>
      <div>
        <h3 class="login-title">الإدارة المركزية للتراخيص</h3>
        <p class="login-subtitle">بوابة رفيق لنقاط البيع والمتاجر السحابية</p>
      </div>
      <div id="loginError" style="display:none;" class="login-error-box" role="alert"></div>
      <form class="login-form" onsubmit="event.preventDefault(); handleLogin(event);">
        <input type="text" name="username" value="rafiq-admin" autocomplete="username" class="sr-only" tabindex="-1" aria-hidden="true">
        <div>
          <label class="login-label" for="loginSecretInput">كلمة سر المشرف (Admin Secret)</label>
          <div class="login-input-wrap">
            <input type="password" id="loginSecretInput" onkeydown="if(event.key==='Enter'||event.keyCode===13){event.preventDefault();handleLogin(event);}" placeholder="أدخل مفتاح الإدارة السري..." class="login-input" dir="rtl" autocomplete="current-password">
            <button type="button" id="btnToggleLoginPw" onclick="toggleLoginPassword()" class="login-pw-toggle" title="إظهار / إخفاء كلمة السر" aria-label="إظهار أو إخفاء كلمة السر">
              <svg id="loginEyeIcon" class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
            </button>
          </div>
        </div>
        <button type="submit" id="btnLoginSubmit" onclick="handleLogin(event)" class="login-btn">
          <span>دخول للبوابة</span>
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"/></svg>
        </button>
      </form>
    </div>
  </div>

  <!-- ========================================================================= -->
  <!-- 1. TOP APP BAR                                                            -->
  <!-- ========================================================================= -->
  <header id="app-header">
    <!-- Brand Identity (RTL Start) -->
    <div class="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1 select-none">
      <div class="rfq-header-brand-chip">
        <img src="${LOGO_DATA_URI}" alt="شعار رفيق" class="w-full h-full object-contain select-none" />
      </div>
      <div class="flex flex-col text-right min-w-0">
        <div class="flex items-center gap-2 min-w-0">
          <span class="text-sm sm:text-base font-extrabold font-display tracking-tight text-white truncate leading-tight">بوابة رفيق السحابية</span>
          <span class="rfq-header-tag hidden sm:inline-flex">الإدارة المركزية</span>
        </div>
        <span class="hidden md:block text-[11.5px] font-medium whitespace-nowrap" style="color: var(--text-on-dark-muted);">إدارة التراخيص والمتاجر الإلكترونية والأسطول</span>
      </div>
    </div>

    <!-- Header Controls (RTL End) -->
    <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
      <!-- Dark / Light Mode Toggle -->
      <button type="button" id="btnThemeToggle" onclick="toggleAdminTheme()" class="rfq-header-icon-btn" title="تبديل الوضع الفاتح / الداكن" aria-label="تبديل المظهر">
        <svg class="theme-icon-sun w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
        <svg class="theme-icon-moon w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
      </button>

      <!-- Refresh Current View -->
      <button type="button" onclick="refreshCurrentView()" class="rfq-header-icon-btn" title="تحديث السجلات" aria-label="تحديث السجلات">
        <svg id="refresh-icon" class="w-4 h-4 transition-transform duration-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l6.67-6.67"/></svg>
      </button>

      <!-- Primary CTA -->
      <button type="button" onclick="openUnifiedLicenseModal('online')" class="rfq-header-cta">
        <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><path d="M12 5v14M5 12h14"/></svg>
        <span class="hidden sm:inline">إصدار ترخيص جديد</span>
        <span class="sm:hidden">إصدار</span>
      </button>

      <!-- Admin Profile Pill -->
      <div class="rfq-profile-pill hidden sm:inline-flex">
        <div class="rfq-profile-avatar">IK</div>
        <div class="hidden xl:block text-right">
          <div class="text-xs font-bold text-white leading-tight">ISlam Khaled Ali</div>
          <div class="text-[10.5px] font-semibold mt-0.5" style="color: #5fbfa2;">Root Admin</div>
        </div>
      </div>

      <!-- Logout -->
      <button type="button" onclick="logout()" class="rfq-header-icon-btn rfq-header-danger-btn" title="تسجيل الخروج" aria-label="تسجيل الخروج">
        <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
      </button>
    </div>
  </header>

  <!-- ========================================================================= -->
  <!-- 2. MAIN APP FRAME: STICKY SIDEBAR + FLUID WORKSPACE                       -->
  <!-- ========================================================================= -->
  <div id="app-layout-body">
    <div id="sidebar-backdrop" onclick="toggleSidebarMobile(false)" class="hidden"></div>

    <!-- Collapsible Desktop Sidebar -->
    <aside id="app-sidebar">
      <div class="p-3.5 flex flex-col justify-between flex-1 overflow-y-auto overflow-x-hidden">
        <div class="space-y-1.5">
          <!-- Sidebar Header -->
          <div class="sidebar-header-box px-3 py-2 flex items-center justify-between text-xs font-bold border-b border-white/10 mb-2">
            <span class="sidebar-label" style="color: var(--text-on-dark-muted);">القائمة الرئيسية</span>
            <button type="button" onclick="toggleSidebarDesktop()" id="btn-sidebar-toggle" class="p-1.5 rounded-lg hover:bg-white/10 transition flex items-center justify-center" style="color: #5fbfa2;" title="طي / توسيع القائمة الجانبية" aria-label="طي أو توسيع القائمة الجانبية">
              <svg id="sidebar-collapse-icon" class="w-4 h-4 transition-transform duration-200" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><polyline points="9 18 15 12 9 6"/></svg>
            </button>
          </div>

          <!-- Nav 1: Licenses -->
          <button type="button" onclick="switchMainTab('licenses')" id="tabBtnLicenses" title="التراخيص والمنشآت" class="sidebar-nav-btn is-active">
            <div class="flex items-center gap-3 min-w-0">
              <svg class="w-5 h-5 shrink-0" style="color: #5fbfa2;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>
              <span class="sidebar-label whitespace-nowrap">التراخيص والمنشآت</span>
            </div>
            <span id="badgeLicensesCount" class="sidebar-label sidebar-count-badge">0</span>
          </button>

          <!-- Nav 2: OTA Releases -->
          <button type="button" onclick="switchMainTab('releases')" id="tabBtnReleases" title="التحديثات الهوائية (OTA)" class="sidebar-nav-btn">
            <div class="flex items-center gap-3 min-w-0">
              <svg class="w-5 h-5 shrink-0" style="color: #7dd3fc;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              <span class="sidebar-label whitespace-nowrap">التحديثات الهوائية (OTA)</span>
            </div>
            <span id="badgeReleasesCount" class="sidebar-label sidebar-count-badge">0</span>
          </button>

          <!-- Nav 3: Audit Logs -->
          <button type="button" onclick="switchMainTab('logs')" id="tabBtnLogs" title="سجل التدقيق والأمان" class="sidebar-nav-btn">
            <div class="flex items-center gap-3 min-w-0">
              <svg class="w-5 h-5 shrink-0" style="color: #a7f3d0;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="M9 12h6"/><path d="M9 16h6"/></svg>
              <span class="sidebar-label whitespace-nowrap">سجل التدقيق والأمان</span>
            </div>
            <span id="badgeLogsCount" class="sidebar-label sidebar-count-badge">0</span>
          </button>

          <div class="my-2 border-t border-white/10"></div>

          <!-- Quick Tool: Offline Support & Rescue Portal -->
          <button type="button" onclick="openRescueModal(null)" id="tabBtnRescue" title="مركز الدعم والإنقاذ الأوفلاين" class="sidebar-nav-btn">
            <div class="flex items-center gap-3 min-w-0">
              <svg class="w-5 h-5 shrink-0" style="color: #fbbf24;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
              <span class="sidebar-label whitespace-nowrap">مركز الإنقاذ والدعم</span>
            </div>
          </button>
        </div>

        <!-- Sidebar Status Footer -->
        <div class="sidebar-footer-card mt-4 p-3 rounded-xl bg-white/5 border border-white/10 text-xs space-y-1.5">
          <div class="flex items-center justify-between">
            <span class="font-bold text-white/90">حالة الخادم السحابي</span>
            <span class="inline-flex items-center gap-1.5 font-mono text-[11px] font-bold" style="color: #5fbfa2;">
              <span class="w-2 h-2 rounded-full bg-[#34d399]"></span>
              متصل
            </span>
          </div>
          <p class="text-[11px] leading-relaxed" style="color: var(--text-on-dark-muted);">Cloudflare Workers · D1 + KV</p>
        </div>
      </div>
    </aside>

    <!-- Main Workspace Stage -->
    <main id="app-main-stage" class="p-4 sm:p-6 lg:p-8 space-y-5">
      <!-- Page Title Band -->
      <div class="rfq-page-head">
        <div>
          <h1 id="header-main-title" class="rfq-page-title">سجل التراخيص ومفاتيح الأسطول التجاري</h1>
          <p id="header-breadcrumb-title" class="rfq-page-subtitle">إدارة التراخيص السحابية والأوفلاين، ربط الأجهزة، والتحكم في المتاجر الإلكترونية</p>
        </div>
        <div id="headerFleetMeta" class="flex flex-wrap items-center gap-2"></div>
      </div>

      <!-- ===================================================================== -->
      <!-- VIEW 1: LICENSES & SUBSCRIBERS WORKSPACE                              -->
      <!-- ===================================================================== -->
      <div id="licensesView" class="space-y-5" style="display:flex; flex-direction:column;">

        <!-- 4 Clickable KPI Summary Cards -->
        <div class="grid grid-cols-2 xl:grid-cols-4 gap-3.5 sm:gap-4">
          <button type="button" id="kpiCardAll" onclick="setFilter('all', document.getElementById('filter-chip-all'))" class="rfq-kpi-card is-selected">
            <div class="rfq-kpi-top">
              <span>إجمالي التراخيص</span>
              <svg class="rfq-kpi-icon w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>
            </div>
            <div id="kpi-total" class="rfq-kpi-num">0</div>
            <div class="rfq-kpi-sub">كافة المتاجر المسجلة</div>
          </button>

          <button type="button" id="kpiCardActive" onclick="setFilter('active', document.getElementById('filter-chip-active'))" class="rfq-kpi-card rfq-kpi-active">
            <div class="rfq-kpi-top">
              <span>النشطة والمفعلة</span>
              <svg class="rfq-kpi-icon w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
            </div>
            <div id="kpi-active" class="rfq-kpi-num">0</div>
            <div id="kpi-active-sub" class="rfq-kpi-sub">تراخيص عاملة حالياً</div>
          </button>

          <button type="button" id="kpiCardPending" onclick="setFilter('pending', document.getElementById('filter-chip-pending'))" class="rfq-kpi-card rfq-kpi-pending">
            <div class="rfq-kpi-top">
              <span>في الانتظار</span>
              <svg class="rfq-kpi-icon w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
            </div>
            <div id="kpi-pending" class="rfq-kpi-num">0</div>
            <div class="rfq-kpi-sub">بانتظار التفعيل على جهاز</div>
          </button>

          <button type="button" id="kpiCardDisabled" onclick="setFilter('disabled', document.getElementById('filter-chip-disabled'))" class="rfq-kpi-card rfq-kpi-disabled">
            <div class="rfq-kpi-top">
              <span>معطلة أو منتهية</span>
              <svg class="rfq-kpi-icon w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
            </div>
            <div id="kpi-disabled" class="rfq-kpi-num">0</div>
            <div class="rfq-kpi-sub">تتطلب مراجعة أو تجديد</div>
          </button>
        </div>

        <!-- Search, Filter Chips & View Switcher Toolbar -->
        <div class="rfq-toolbar">
          <div class="rfq-search-wrap">
            <label for="searchInput" class="sr-only">بحث في التراخيص</label>
            <svg class="rfq-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" id="searchInput" oninput="handleSearch(this.value)" placeholder="بحث باسم المنشأة، الهاتف، رمز الترخيص أو HWID..." aria-label="بحث في التراخيص" class="w-full">
            <button type="button" id="btnClearLicensesSearch" onclick="clearLicensesSearch()" class="rfq-search-clear" title="مسح البحث" aria-label="مسح البحث">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>

          <div class="rfq-toolbar-controls">
            <div class="rfq-filter-group">
              <button type="button" onclick="setFilter('all', this)" id="filter-chip-all" class="filter-chip active">الكل</button>
              <button type="button" onclick="setFilter('active', this)" id="filter-chip-active" class="filter-chip">النشطة</button>
              <button type="button" onclick="setFilter('pending', this)" id="filter-chip-pending" class="filter-chip">الانتظار</button>
              <button type="button" onclick="setFilter('disabled', this)" id="filter-chip-disabled" class="filter-chip">معطلة</button>
              <button type="button" onclick="setFilter('store', this)" id="filter-chip-store" class="filter-chip">المتجر السحابي</button>
              <button type="button" onclick="setFilter('expiring', this)" id="filter-chip-expiring" class="filter-chip">ينتهي قريباً</button>
            </div>

            <div class="rfq-view-switcher">
              <button type="button" onclick="setViewMode('cards', true)" id="btn-view-cards" class="rfq-view-btn" title="عرض البطاقات">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/></svg>
                <span class="hidden sm:inline">بطاقات</span>
              </button>
              <button type="button" onclick="setViewMode('table', true)" id="btn-view-table" class="rfq-view-btn active" title="عرض الجدول">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
                <span class="hidden sm:inline">جدول</span>
              </button>
            </div>
          </div>
        </div>

        <!-- A. CARDS VIEW -->
        <div id="licenses-cards-wrapper" class="hidden space-y-3">
          <div id="licensesCardsContainer" class="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-4 sm:gap-5">
            <!-- Dynamically populated -->
          </div>
        </div>

        <!-- B. DESKTOP ENTERPRISE DATA TABLE -->
        <div id="licenses-table-wrapper" class="rfq-table-wrap">
          <div class="overflow-x-auto w-full">
            <table class="rfq-table min-w-[780px]">
              <thead>
                <tr>
                  <th class="text-center w-9">#</th>
                  <th>رمز الترخيص</th>
                  <th>المنشأة والخدمات</th>
                  <th>الهاتف</th>
                  <th>الخطة</th>
                  <th>الصلاحية والمتبقي</th>
                  <th class="text-center">الحالة</th>
                  <th>الجهاز (<span class="font-mono">HWID</span>)</th>
                  <th class="text-center w-24">الإجراءات</th>
                </tr>
              </thead>
              <tbody id="licensesTableBody">
                <!-- Dynamically populated -->
              </tbody>
            </table>
          </div>
        </div>

        <!-- UNIFIED PAGINATION BAR (Serves BOTH Cards View & Table View) -->
        <div id="licensesPaginationBar" class="rfq-pagination-bar">
          <div class="flex flex-wrap items-center gap-3">
            <div id="licensesPaginationText" class="font-semibold">جاري التحميل...</div>
            <div class="flex items-center gap-2">
              <span class="text-xs" style="color: var(--text-subtle);">عدد الصفوف:</span>
              <div class="custom-select-container custom-select-compact w-24" id="wrapper-licensesPageSizeSelect">
                <input type="hidden" id="licensesPageSizeSelect" value="12">
                <button type="button" class="custom-select-trigger" onclick="toggleCustomSelect('licensesPageSizeSelect', event)">
                  <span class="custom-select-label font-mono">12</span>
                  <svg class="custom-select-chevron w-3.5 h-3.5 transition-transform duration-200 shrink-0" style="color: var(--accent);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                </button>
                <div id="options-licensesPageSizeSelect" class="custom-select-options hidden">
                  <div class="custom-option selected" data-value="12" onclick="selectCustomOption('licensesPageSizeSelect', '12', '12', event)"><span>12</span><svg class="custom-option-check w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                  <div class="custom-option" data-value="25" onclick="selectCustomOption('licensesPageSizeSelect', '25', '25', event)"><span>25</span><svg class="custom-option-check w-3.5 h-3.5 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                  <div class="custom-option" data-value="50" onclick="selectCustomOption('licensesPageSizeSelect', '50', '50', event)"><span>50</span><svg class="custom-option-check w-3.5 h-3.5 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                  <div class="custom-option" data-value="100" onclick="selectCustomOption('licensesPageSizeSelect', '100', '100', event)"><span>100</span><svg class="custom-option-check w-3.5 h-3.5 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                </div>
              </div>
            </div>
          </div>
          <div id="licensesPaginationControls" class="flex items-center gap-1.5 flex-wrap"></div>
        </div>

      </div>

      <!-- ===================================================================== -->
      <!-- VIEW 2: AUDIT LOGS                                                    -->
      <!-- ===================================================================== -->
      <div id="logsView" class="hidden space-y-5" style="display:none; flex-direction:column;">
        <div class="rfq-toolbar">
          <div class="rfq-search-wrap">
            <label for="logsSearchInput" class="sr-only">بحث في سجل التدقيق</label>
            <svg class="rfq-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" id="logsSearchInput" oninput="handleLogsSearch(this.value)" placeholder="بحث برمز الترخيص، عنوان IP، أو نوع الحركة..." aria-label="بحث في سجل التدقيق" class="w-full">
            <button type="button" id="btnClearLogsSearch" onclick="clearLogsSearch()" class="rfq-search-clear" title="مسح البحث" aria-label="مسح البحث">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <div class="rfq-toolbar-controls">
            <div class="rfq-filter-group">
              <button type="button" onclick="setLogsStatusFilter('all', this)" id="logs-chip-all" class="filter-chip active">الكل</button>
              <button type="button" onclick="setLogsStatusFilter('success', this)" id="logs-chip-success" class="filter-chip">ناجحة</button>
              <button type="button" onclick="setLogsStatusFilter('failed', this)" id="logs-chip-failed" class="filter-chip">مرفوضة</button>
            </div>
            <button type="button" onclick="loadLogs()" class="rfq-btn-secondary">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l6.67-6.67"/></svg>
              <span>تحديث</span>
            </button>
          </div>
        </div>

        <div class="rfq-table-wrap">
          <div class="overflow-x-auto w-full">
            <table class="rfq-table min-w-[780px]">
              <thead>
                <tr>
                  <th class="text-center w-12 font-mono">#</th>
                  <th>تاريخ ووقت الحركة</th>
                  <th>العملية والتفاصيل</th>
                  <th>رمز الترخيص</th>
                  <th>عنوان IP</th>
                  <th>بصمة الجهاز (HWID)</th>
                  <th class="text-center">النتيجة</th>
                </tr>
              </thead>
              <tbody id="logsTableBody">
                <!-- Dynamically populated -->
              </tbody>
            </table>
          </div>
        </div>

        <div id="logsPaginationBar" class="rfq-pagination-bar">
          <div class="flex flex-wrap items-center gap-3">
            <div id="logsPaginationText" class="font-semibold">عرض 0 إلى 0 من أصل 0 حركة</div>
            <div class="flex items-center gap-2">
              <span class="text-xs" style="color: var(--text-subtle);">عدد الصفوف:</span>
              <div class="custom-select-container custom-select-compact w-24" id="wrapper-logsPageSizeSelect">
                <input type="hidden" id="logsPageSizeSelect" value="15">
                <button type="button" class="custom-select-trigger" onclick="toggleCustomSelect('logsPageSizeSelect', event)">
                  <span class="custom-select-label font-mono">15</span>
                  <svg class="custom-select-chevron w-3.5 h-3.5 transition-transform duration-200 shrink-0" style="color: var(--accent);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                </button>
                <div id="options-logsPageSizeSelect" class="custom-select-options hidden">
                  <div class="custom-option selected" data-value="15" onclick="selectCustomOption('logsPageSizeSelect', '15', '15', event)"><span>15</span><svg class="custom-option-check w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                  <div class="custom-option" data-value="30" onclick="selectCustomOption('logsPageSizeSelect', '30', '30', event)"><span>30</span><svg class="custom-option-check w-3.5 h-3.5 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                  <div class="custom-option" data-value="50" onclick="selectCustomOption('logsPageSizeSelect', '50', '50', event)"><span>50</span><svg class="custom-option-check w-3.5 h-3.5 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                </div>
              </div>
            </div>
          </div>
          <div id="logsPaginationControls" class="flex items-center gap-1.5 flex-wrap"></div>
        </div>
      </div>

      <!-- ===================================================================== -->
      <!-- VIEW 3: OTA RELEASES & FLEET MANAGEMENT                               -->
      <!-- ===================================================================== -->
      <div id="releasesView" class="hidden space-y-5" style="display:none; flex-direction:column;">
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5 sm:gap-4">
          <div class="rfq-kpi-card" style="cursor: default;">
            <div class="rfq-kpi-top">
              <span>إجمالي التحديثات</span>
              <svg class="w-4 h-4" style="color: var(--info-fg);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
            </div>
            <strong id="statTotalReleases" class="rfq-kpi-num">0</strong>
            <span class="rfq-kpi-sub">كافة الإصدارات المسجلة</span>
          </div>

          <div class="rfq-kpi-card rfq-kpi-active" style="cursor: default;">
            <div class="rfq-kpi-top">
              <span>منشورة ومتاحة للمحلات</span>
              <svg class="rfq-kpi-icon w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><polyline points="20 6 9 17 4 12"/></svg>
            </div>
            <strong id="statActiveReleases" class="rfq-kpi-num">0</strong>
            <span class="rfq-kpi-sub">متاحة للتنزيل التلقائي</span>
          </div>

          <div class="rfq-kpi-card rfq-kpi-disabled" style="cursor: default;">
            <div class="rfq-kpi-top">
              <span>موقوفة طارئاً (Kill Switch)</span>
              <svg class="rfq-kpi-icon w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
            </div>
            <strong id="statPausedReleases" class="rfq-kpi-num">0</strong>
            <span class="rfq-kpi-sub">محجوبة عن الأسطول</span>
          </div>
        </div>

        <div class="rfq-toolbar">
          <div class="rfq-search-wrap">
            <label for="releasesSearchInput" class="sr-only">بحث في التحديثات الهوائية</label>
            <svg class="rfq-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
            <input type="text" id="releasesSearchInput" oninput="filterReleasesTable()" placeholder="ابحث برقم الإصدار، العنوان، أو بصمة SHA-256..." aria-label="بحث في التحديثات الهوائية" class="w-full">
            <button type="button" id="btnClearReleasesSearch" onclick="clearReleasesSearch()" class="rfq-search-clear" title="مسح البحث" aria-label="مسح البحث">
              <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
          <button type="button" onclick="openPublishReleaseModal()" class="rfq-btn-primary w-full sm:w-auto">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><path d="M12 5v14M5 12h14"/></svg>
            <span>نشر تحديث هوائي جديد</span>
          </button>
        </div>

        <div class="rfq-table-wrap">
          <div class="overflow-x-auto w-full">
            <table class="rfq-table min-w-[840px]">
              <thead>
                <tr>
                  <th class="text-center w-10">#</th>
                  <th class="w-44">الإصدار والتاريخ</th>
                  <th>عنوان التحديث والملاحظات</th>
                  <th class="min-w-[210px]">الحزمة وبصمة <span class="font-mono">SHA-256</span></th>
                  <th class="text-center w-32">النوع</th>
                  <th class="text-center w-36">حالة التوزيع</th>
                  <th class="text-center w-44">التحكم</th>
                </tr>
              </thead>
              <tbody id="releasesTableBody">
                <!-- Dynamically populated -->
              </tbody>
            </table>
          </div>
        </div>
      </div>

    </main>
  </div>

  <!-- ========================================================================= -->
  <!-- MODALS CONTAINER                                                          -->
  <!-- ========================================================================= -->

  <!-- Modal 1: Unified Issue License Modal -->
  <div id="unifiedLicenseModal" style="display:none !important;" class="modal-backdrop hidden" role="dialog" aria-modal="true" aria-labelledby="unifiedModalHeaderTitle">
    <div class="modal-card p-5 sm:p-7 max-w-xl w-full space-y-4">
      <div class="flex items-center justify-between pb-3 border-b" style="border-color: var(--border-subtle);">
        <h3 class="text-base font-extrabold font-display flex items-center gap-2" style="color: var(--text-ink);">
          <svg class="w-5 h-5" style="color: var(--accent);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>
          <span id="unifiedModalHeaderTitle">إصدار ترخيص تجاري جديد</span>
        </h3>
        <button type="button" onclick="closeModal('unifiedLicenseModal')" class="rfq-icon-btn" aria-label="إغلاق">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div class="os-mode-switcher">
        <button type="button" id="btnToggleLicOnline" onclick="switchLicenseCreateMode('online')" class="os-mode-btn active-enable">
          <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>
          <span>ترخيص سحابي أونلاين</span>
        </button>
        <button type="button" id="btnToggleLicOffline" onclick="switchLicenseCreateMode('offline')" class="os-mode-btn">
          <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
          <span>ترخيص أوفلاين بالبصمة</span>
        </button>
      </div>
      <input type="hidden" id="newLicMode" value="online">

      <form novalidate onsubmit="handleCreateLicense(event)" class="space-y-3.5 text-right">
        <div id="newLicHwidWrapper" style="display:none;">
          <label for="newLicHwidInput" class="block text-xs font-bold mb-1.5" style="color: var(--text-ink-2);">بصمة جهاز العميل (HWID) *</label>
          <input type="text" id="newLicHwidInput" placeholder="78BFEBFB000806EA..." class="w-full font-mono text-xs text-left" dir="ltr">
          <span class="text-[11px] mt-1 block" style="color: var(--text-muted);">يُوقّع الكود بمفتاح RSA ليعمل أوفلاين على هذا الجهاز تحديداً.</span>
        </div>
        <div>
          <label for="shopName" class="block text-xs font-bold mb-1.5" style="color: var(--text-ink-2);">اسم المنشأة أو المحل التجاري *</label>
          <input type="text" id="shopName" required placeholder="مثال: هايبر ماركت البركة" class="w-full">
        </div>
        <div id="newLicPhoneWrapper">
          <label for="ownerPhone" class="block text-xs font-bold mb-1.5" style="color: var(--text-ink-2);">رقم هاتف المالك</label>
          <input type="text" id="ownerPhone" placeholder="01012345678" class="w-full font-mono text-left" dir="ltr">
        </div>
        <div>
          <label class="block text-xs font-bold mb-1.5" style="color: var(--text-ink-2);">نوع وخطة الصلاحية</label>
          <div class="custom-select-container" id="wrapper-durationSelect">
            <input type="hidden" id="durationSelect" value="lifetime">
            <button type="button" class="custom-select-trigger" onclick="toggleCustomSelect('durationSelect', event)">
              <span class="custom-select-label">دائم مدى الحياة (Lifetime License)</span>
              <svg class="custom-select-chevron w-4 h-4 transition-transform duration-200 shrink-0" style="color: var(--accent);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
            <div id="options-durationSelect" class="custom-select-options hidden">
              <div class="custom-option selected" data-value="lifetime" onclick="selectCustomOption('durationSelect', 'lifetime', 'دائم مدى الحياة (Lifetime License)', event)"><span>دائم مدى الحياة (Lifetime License)</span><svg class="custom-option-check w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
              <div class="custom-option" data-value="365" onclick="selectCustomOption('durationSelect', '365', 'اشتراك سنوي (365 يوم / سنة كاملة)', event)"><span>اشتراك سنوي (365 يوم / سنة كاملة)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
              <div class="custom-option" data-value="180" onclick="selectCustomOption('durationSelect', '180', 'اشتراك نصف سنوي (180 يوم / 6 أشهر)', event)"><span>اشتراك نصف سنوي (180 يوم / 6 أشهر)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
              <div class="custom-option" data-value="90" onclick="selectCustomOption('durationSelect', '90', 'اشتراك ربع سنوي (90 يوم / 3 أشهر)', event)"><span>اشتراك ربع سنوي (90 يوم / 3 أشهر)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
              <div class="custom-option" data-value="30" onclick="selectCustomOption('durationSelect', '30', 'اشتراك شهري (30 يوم)', event)"><span>اشتراك شهري (30 يوم)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
              <div class="custom-option" data-value="14" onclick="selectCustomOption('durationSelect', '14', 'فترة تجريبية (14 يوم)', event)"><span>فترة تجريبية (14 يوم)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
              <div class="custom-option" data-value="7" onclick="selectCustomOption('durationSelect', '7', 'فترة تجريبية سريعة (7 أيام)', event)"><span>فترة تجريبية سريعة (7 أيام)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
              <div class="custom-option" data-value="custom" onclick="selectCustomOption('durationSelect', 'custom', 'تحديد عدد أيام مخصص...', event)"><span>تحديد عدد أيام مخصص...</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
            </div>
          </div>
        </div>
        <div id="customDaysWrapper" style="display:none;">
          <label for="customDaysInput" class="block text-xs font-bold mb-1.5" style="color: var(--text-ink-2);">عدد الأيام المخصصة</label>
          <input type="number" id="customDaysInput" min="1" max="9999" placeholder="مثال: 60" class="w-full font-mono">
        </div>
        <div>
          <label for="notesInput" class="block text-xs font-bold mb-1.5" style="color: var(--text-ink-2);">ملاحظات داخلية (اختياري)</label>
          <textarea id="notesInput" rows="2" placeholder="أي ملاحظات خاصة بالعميل أو الموزع..." class="w-full"></textarea>
        </div>
        <div class="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-3 border-t" style="border-color: var(--border-subtle);">
          <button type="button" onclick="closeModal('unifiedLicenseModal')" class="rfq-btn-secondary w-full sm:w-auto">إلغاء</button>
          <button type="submit" id="btnSubmitNewLicense" class="rfq-btn-primary w-full sm:w-auto">
            <span id="btnSubmitNewLicenseText">إصدار وحفظ الترخيص</span>
          </button>
        </div>
      </form>

      <div id="newLicResultBox" style="display:none;" class="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-300 space-y-2 mt-3">
        <div class="flex items-center justify-between text-xs font-bold text-emerald-900">
          <span class="flex items-center gap-1.5">
            <svg class="w-4 h-4 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg>
            <span id="newLicResultTitle">تم إصدار الترخيص بنجاح</span>
          </span>
        </div>
        <div class="flex items-center gap-2">
          <label for="newLicResultCode" class="sr-only">كود الترخيص المُصدَر</label>
          <input type="text" id="newLicResultCode" readonly aria-label="كود الترخيص المُصدَر" class="w-full font-mono text-xs font-bold select-all text-left" style="background-color: var(--bg-code) !important; color: var(--text-code) !important;" dir="ltr" onclick="this.select()">
          <button type="button" onclick="copyFromInput('newLicResultCode', 'كود الترخيص')" class="rfq-btn-primary shrink-0">
            <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            <span>نسخ</span>
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Modal 2: Edit License Modal -->
  <div id="editModal" style="display:none !important;" class="modal-backdrop hidden" role="dialog" aria-modal="true">
    <div class="modal-card p-5 sm:p-7 max-w-xl w-full space-y-4">
      <div class="flex items-center justify-between pb-3 border-b" style="border-color: var(--border-subtle);">
        <h3 class="text-base font-extrabold font-display flex items-center gap-2" style="color: var(--text-ink);">
          <svg class="w-5 h-5" style="color: var(--info-fg);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
          <span>تعديل بيانات وصلاحية الترخيص</span>
        </h3>
        <button type="button" onclick="closeModal('editModal')" class="rfq-icon-btn" aria-label="إغلاق">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <form novalidate onsubmit="handleEditLicense(event)" class="space-y-3.5 text-right">
        <input type="hidden" id="editLicenseId">
        <div>
          <label for="editShopName" class="block text-xs font-bold mb-1.5" style="color: var(--text-ink-2);">اسم المنشأة</label>
          <input type="text" id="editShopName" required class="w-full">
        </div>
        <div>
          <label for="editOwnerPhone" class="block text-xs font-bold mb-1.5" style="color: var(--text-ink-2);">رقم الهاتف</label>
          <input type="text" id="editOwnerPhone" class="w-full font-mono text-left" dir="ltr">
        </div>
        <div>
          <label class="block text-xs font-bold mb-1.5" style="color: var(--text-ink-2);">إجراء الصلاحية والاشتراك</label>
          <div class="custom-select-container" id="wrapper-editExtendAction">
            <input type="hidden" id="editExtendAction" value="none">
            <button type="button" class="custom-select-trigger" onclick="toggleCustomSelect('editExtendAction', event)">
              <span class="custom-select-label">الإبقاء على الصلاحية الحالية بدون تغيير</span>
              <svg class="custom-select-chevron w-4 h-4 transition-transform duration-200 shrink-0" style="color: var(--accent);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
            <div id="options-editExtendAction" class="custom-select-options hidden">
              <div class="custom-option selected" data-value="none" onclick="selectCustomOption('editExtendAction', 'none', 'الإبقاء على الصلاحية الحالية بدون تغيير', event)"><span>الإبقاء على الصلاحية الحالية بدون تغيير</span><svg class="custom-option-check w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
              <div class="px-2 py-1 text-[10.5px] font-bold text-emerald-800 bg-emerald-50 rounded mt-1">تمديد وإضافة مدة (+)</div>
              <div class="custom-option" data-value="add_365" onclick="selectCustomOption('editExtendAction', 'add_365', 'تمديد الصلاحية (+365 يوم / سنة)', event)"><span>تمديد الصلاحية (+365 يوم / سنة)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
              <div class="custom-option" data-value="add_180" onclick="selectCustomOption('editExtendAction', 'add_180', 'تمديد الصلاحية (+180 يوم / 6 أشهر)', event)"><span>تمديد الصلاحية (+180 يوم / 6 أشهر)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
              <div class="custom-option" data-value="add_90" onclick="selectCustomOption('editExtendAction', 'add_90', 'تمديد الصلاحية (+90 يوم / 3 أشهر)', event)"><span>تمديد الصلاحية (+90 يوم / 3 أشهر)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
              <div class="custom-option" data-value="add_30" onclick="selectCustomOption('editExtendAction', 'add_30', 'تمديد الصلاحية (+30 يوم / شهر)', event)"><span>تمديد الصلاحية (+30 يوم / شهر)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
              <div class="custom-option" data-value="add_7" onclick="selectCustomOption('editExtendAction', 'add_7', 'تمديد تجريبي (+7 أيام)', event)"><span>تمديد تجريبي (+7 أيام)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
              <div class="custom-option" data-value="add_custom" onclick="selectCustomOption('editExtendAction', 'add_custom', 'إضافة عدد أيام مخصص (+X)...', event)"><span>إضافة عدد أيام مخصص (+X)...</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
              <div class="px-2 py-1 text-[10.5px] font-bold text-amber-800 bg-amber-50 rounded mt-1">إعادة تعيين الفترة وتصفير السابق</div>
              <div class="custom-option text-amber-900" data-value="set_exact" onclick="selectCustomOption('editExtendAction', 'set_exact', 'إعادة تعيين الفترة (تحديد عدد الأيام من اليوم)...', event)"><span>إعادة تعيين الفترة (تحديد عدد الأيام من اليوم)...</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
              <div class="custom-option text-rose-700" data-value="set_expire_now" onclick="selectCustomOption('editExtendAction', 'set_expire_now', 'إنهاء الصلاحية فوراً (جعل الترخيص منتهياً)', event)"><span>إنهاء الصلاحية فوراً (جعل الترخيص منتهياً)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
              <div class="px-2 py-1 text-[10.5px] font-bold text-slate-500 bg-slate-50 rounded mt-1">ترقية خاصة</div>
              <div class="custom-option" data-value="set_lifetime" onclick="selectCustomOption('editExtendAction', 'set_lifetime', 'ترقية إلى ترخيص دائم مدى الحياة (Lifetime)', event)"><span>ترقية إلى ترخيص دائم مدى الحياة (Lifetime)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
            </div>
          </div>
        </div>
        <div id="editCustomDaysWrapper" style="display:none;" class="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
          <label id="editCustomDaysLabel" for="editCustomDaysInput" class="block text-xs font-bold text-slate-700">عدد الأيام المخصصة</label>
          <input type="number" id="editCustomDaysInput" min="0" max="9999" placeholder="مثال: 90" class="w-full font-mono">
          <p id="editCustomDaysHint" class="text-[11px] text-slate-500 font-medium"></p>
        </div>
        <div>
          <label for="editNotes" class="block text-xs font-bold mb-1.5" style="color: var(--text-ink-2);">ملاحظات إضافية</label>
          <textarea id="editNotes" rows="2" class="w-full"></textarea>
        </div>
        <div class="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-3 border-t" style="border-color: var(--border-subtle);">
          <button type="button" onclick="closeModal('editModal'); deleteLicense(document.getElementById('editLicenseId').value, document.getElementById('editShopName').value);" class="rfq-btn-secondary w-full sm:w-auto" style="color: var(--danger-fg); border-color: var(--danger-border);">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/><line x1="10" y1="11" x2="10" y2="17"/><line x1="14" y1="11" x2="14" y2="17"/></svg>
            <span>حذف الترخيص</span>
          </button>
          <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
            <button type="button" onclick="closeModal('editModal')" class="rfq-btn-secondary w-full sm:w-auto">إلغاء</button>
            <button type="submit" class="rfq-btn-primary w-full sm:w-auto">حفظ التعديلات</button>
          </div>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal 3: Device HWID Modal -->
  <div id="deviceModal" style="display:none !important;" class="modal-backdrop hidden" role="dialog" aria-modal="true">
    <div class="modal-card p-5 sm:p-7 max-w-xl w-full space-y-4">
      <div class="flex items-center justify-between pb-3 border-b" style="border-color: var(--border-subtle);">
        <h3 class="text-base font-extrabold font-display flex items-center gap-2" style="color: var(--text-ink);">
          <svg class="w-5 h-5" style="color: var(--accent);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
          <span>تفاصيل وبصمة الجهاز المرتبط</span>
        </h3>
        <button type="button" onclick="closeModal('deviceModal')" class="rfq-icon-btn" aria-label="إغلاق">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div class="space-y-3 text-xs sm:text-sm">
        <div class="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
          <div>
            <span class="text-slate-500 block mb-0.5 text-xs font-semibold">اسم المنشأة:</span>
            <strong id="devModalShopName" class="text-sm font-bold text-slate-900"></strong>
          </div>
          <div>
            <span class="text-slate-500 block mb-0.5 text-xs font-semibold">رمز الترخيص:</span>
            <strong id="devModalLicKey" class="text-sm font-mono font-bold text-emerald-700 select-all"></strong>
          </div>
        </div>
        <div id="devModalFpBox" class="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
          <span class="text-slate-600 font-bold block mb-1.5 text-xs">بصمة الجهاز المربوطة (Machine HWID):</span>
          <div id="devModalFp" class="font-mono text-xs sm:text-sm break-all select-all font-bold p-3 rounded-lg border" style="background-color: var(--bg-surface); border-color: var(--border-line); color: var(--text-ink);" dir="ltr"></div>
        </div>
      </div>

      <div class="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-3 border-t" style="border-color: var(--border-subtle);">
        <button type="button" onclick="closeModal('deviceModal')" class="rfq-btn-secondary w-full sm:w-auto">إغلاق</button>
        <button type="button" id="devModalUnbindBtn" class="w-full sm:w-auto px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer active:scale-95">
          <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/></svg>
          <span>فك ربط الجهاز (نقل الترخيص)</span>
        </button>
      </div>
    </div>
  </div>

  <!-- Modal 4: Share / WhatsApp Modal -->
  <div id="shareModal" style="display:none !important;" class="modal-backdrop hidden" role="dialog" aria-modal="true">
    <div class="modal-card p-5 sm:p-7 max-w-xl w-full space-y-4">
      <div class="flex items-center justify-between pb-3 border-b" style="border-color: var(--border-subtle);">
        <h3 class="text-base font-extrabold font-display flex items-center gap-2" style="color: var(--text-ink);">
          <svg class="w-5 h-5" style="color: var(--accent);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
          <span>مشاركة بيانات الترخيص مع العميل</span>
        </h3>
        <button type="button" onclick="closeModal('shareModal')" class="rfq-icon-btn" aria-label="إغلاق">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div>
        <label for="shareTextarea" class="sr-only">رسالة المشاركة الجاهزة للعميل</label>
        <textarea id="shareTextarea" rows="9" readonly aria-label="رسالة المشاركة الجاهزة للعميل" class="w-full text-xs sm:text-sm p-3.5 select-all leading-relaxed" style="min-height: 190px;"></textarea>
      </div>

      <div class="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-3 border-t" style="border-color: var(--border-subtle);">
        <button type="button" onclick="closeModal('shareModal')" class="rfq-btn-secondary w-full sm:w-auto">إلغاء</button>
        <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full sm:w-auto">
          <button type="button" onclick="copyShareText()" class="rfq-btn-secondary w-full sm:w-auto">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
            <span>نسخ الرسالة</span>
          </button>
          <button type="button" onclick="openWhatsAppChat()" class="px-5 py-2.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white rounded-xl text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 cursor-pointer active:scale-95">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="currentColor"><path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/></svg>
            <span>إرسال واتساب</span>
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Modal 5: Publish Release Modal -->
  <div id="publishReleaseModal" style="display:none !important;" class="modal-backdrop hidden" role="dialog" aria-modal="true">
    <div class="modal-card modal-card-clipped max-w-xl sm:max-w-2xl w-full max-h-[90vh] sm:max-h-[85vh] flex flex-col text-right">
      <div class="flex items-center justify-between px-6 py-4 border-b shrink-0" style="border-color: var(--border-subtle);">
        <div class="flex items-center gap-2.5">
          <div class="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/></svg>
          </div>
          <h3 class="text-base font-extrabold font-display" style="color: var(--text-ink);">نشر تحديث هوائي جديد (OTA Release)</h3>
        </div>
        <button type="button" onclick="closeModal('publishReleaseModal')" class="rfq-icon-btn" aria-label="إغلاق">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <form id="publishReleaseForm" novalidate onsubmit="handlePublishRelease(event)" class="flex flex-col flex-1 min-h-0">
        <div class="p-5 sm:p-6 overflow-y-auto flex-1 space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label for="pubVersion" class="block text-xs font-bold mb-1.5" style="color: var(--text-ink-2);">رقم الإصدار (Version) *</label>
              <input type="text" id="pubVersion" required placeholder="1.2.0" class="w-full font-mono text-xs sm:text-sm text-left" dir="ltr">
            </div>
            <div>
              <label for="pubDate" class="block text-xs font-bold mb-1.5" style="color: var(--text-ink-2);">تاريخ الإصدار</label>
              <input type="date" id="pubDate" required class="w-full text-xs sm:text-sm font-mono">
            </div>
          </div>
          <div>
            <label for="pubTitle" class="block text-xs font-bold mb-1.5" style="color: var(--text-ink-2);">عنوان التحديث *</label>
            <input type="text" id="pubTitle" required placeholder="تحديث الأمان والأداء السحابي" class="w-full text-xs sm:text-sm">
          </div>
          <div>
            <label for="pubUrl" class="block text-xs font-bold mb-1.5" style="color: var(--text-ink-2);">رابط الحزمة (GitHub Release URL) *</label>
            <input type="url" id="pubUrl" required placeholder="https://github.com/.../RafiqPOS_Update_v1.2.0.zip" class="w-full font-mono text-xs sm:text-sm text-left" dir="ltr">
          </div>
          <div>
            <label for="pubSha" class="block text-xs font-bold mb-1.5" style="color: var(--text-ink-2);">بصمة SHA-256 للحزمة *</label>
            <input type="text" id="pubSha" required placeholder="64 حرفاً سداسي عشري" class="w-full font-mono text-xs sm:text-sm uppercase text-left" dir="ltr">
          </div>
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label for="pubSize" class="block text-xs font-bold mb-1.5" style="color: var(--text-ink-2);">حجم الحزمة (MB)</label>
              <input type="number" step="0.1" id="pubSize" placeholder="31.5" class="w-full text-xs sm:text-sm font-mono">
            </div>
            <div>
              <label class="block text-xs font-bold mb-1.5" style="color: var(--text-ink-2);">نوع التحديث</label>
              <div class="custom-select-container" id="wrapper-pubMandatory">
                <input type="hidden" id="pubMandatory" value="0">
                <button type="button" class="custom-select-trigger" onclick="toggleCustomSelect('pubMandatory', event)">
                  <span class="custom-select-label">اختياري (موصى به)</span>
                  <svg class="custom-select-chevron w-4 h-4 transition-transform duration-200 shrink-0" style="color: var(--accent);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                </button>
                <div id="options-pubMandatory" class="custom-select-options hidden">
                  <div class="custom-option selected" data-value="0" onclick="selectCustomOption('pubMandatory', '0', 'اختياري (موصى به)', event)"><span>اختياري (موصى به)</span><svg class="custom-option-check w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                  <div class="custom-option" data-value="1" onclick="selectCustomOption('pubMandatory', '1', 'إجباري وحرج', event)"><span>إجباري وحرج</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                </div>
              </div>
            </div>
          </div>
          <div>
            <label for="pubChangelog" class="block text-xs font-bold mb-1.5" style="color: var(--text-ink-2);">سجل التغييرات (Changelog)</label>
            <textarea id="pubChangelog" rows="3" placeholder="[جديد] ...\n[تحسينات] ...\n[إصلاحات] ..." class="w-full text-xs sm:text-sm"></textarea>
          </div>
        </div>

        <div class="flex items-center justify-end gap-2.5 px-6 py-3.5 border-t shrink-0 bg-slate-50" style="border-color: var(--border-subtle);">
          <button type="button" onclick="closeModal('publishReleaseModal')" class="rfq-btn-secondary">إلغاء</button>
          <button type="submit" class="rfq-btn-primary">نشر التحديث الآن</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal 6: Extend Updates Modal -->
  <div id="extendUpdatesModal" style="display:none !important;" class="modal-backdrop hidden" role="dialog" aria-modal="true">
    <div class="modal-card p-5 sm:p-7 max-w-md sm:max-w-lg w-full space-y-4">
      <div class="flex items-center justify-between pb-3 border-b" style="border-color: var(--border-subtle);">
        <h3 class="text-base font-extrabold font-display" style="color: var(--text-ink);">تمديد اشتراك التحديثات</h3>
        <button type="button" onclick="closeModal('extendUpdatesModal')" class="rfq-icon-btn" aria-label="إغلاق">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>
      <form novalidate onsubmit="handleExtendUpdates(event)" class="space-y-3.5 text-right">
        <input type="hidden" id="extUpdLicId">
        <div>
          <label class="block text-xs font-bold mb-1.5" style="color: var(--text-ink-2);">مدة التمديد</label>
          <div class="custom-select-container" id="wrapper-extUpdDuration">
            <input type="hidden" id="extUpdDuration" value="365">
            <button type="button" class="custom-select-trigger" onclick="toggleCustomSelect('extUpdDuration', event)">
              <span class="custom-select-label">سنة كاملة (365 يوم)</span>
              <svg class="custom-select-chevron w-4 h-4 transition-transform duration-200 shrink-0" style="color: var(--accent);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
            </button>
            <div id="options-extUpdDuration" class="custom-select-options hidden">
              <div class="custom-option selected" data-value="365" onclick="selectCustomOption('extUpdDuration', '365', 'سنة كاملة (365 يوم)', event)"><span>سنة كاملة (365 يوم)</span><svg class="custom-option-check w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
              <div class="custom-option" data-value="180" onclick="selectCustomOption('extUpdDuration', '180', '6 أشهر (180 يوم)', event)"><span>6 أشهر (180 يوم)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
              <div class="custom-option" data-value="30" onclick="selectCustomOption('extUpdDuration', '30', 'شهر واحد (30 يوم)', event)"><span>شهر واحد (30 يوم)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
              <div class="custom-option" data-value="lifetime" onclick="selectCustomOption('extUpdDuration', 'lifetime', 'تحديثات دائمة مدى الحياة', event)"><span>تحديثات دائمة مدى الحياة</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
            </div>
          </div>
        </div>
        <div class="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-3 border-t" style="border-color: var(--border-subtle);">
          <button type="button" onclick="closeModal('extendUpdatesModal')" class="rfq-btn-secondary w-full sm:w-auto">إلغاء</button>
          <button type="submit" class="rfq-btn-primary w-full sm:w-auto">تمديد الآن</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Modal 7: Confirm Modal -->
  <div id="confirmModal" style="display:none !important;" class="modal-backdrop hidden" role="dialog" aria-modal="true">
    <div class="modal-card p-6 sm:p-7 max-w-md w-full space-y-4 text-center">
      <div class="w-12 h-12 mx-auto rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center">
        <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
      </div>
      <div>
        <h4 id="confirmModalTitle" class="text-base sm:text-lg font-extrabold font-display" style="color: var(--text-ink);">تأكيد العملية</h4>
        <p id="confirmModalMessage" class="text-xs sm:text-sm font-medium mt-1.5 leading-relaxed" style="color: var(--text-muted);">هل أنت متأكد من تنفيذ هذا الإجراء؟</p>
      </div>
      <div class="flex flex-col-reverse sm:flex-row items-center justify-center gap-2.5 pt-3 border-t" style="border-color: var(--border-subtle);">
        <button type="button" onclick="closeModal('confirmModal')" class="rfq-btn-secondary w-full sm:w-auto">إلغاء</button>
        <button type="button" id="confirmModalActionBtn" class="w-full sm:w-auto px-6 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs sm:text-sm transition cursor-pointer active:scale-95 text-center">تأكيد ومتابعة</button>
      </div>
    </div>
  </div>

  <!-- Modal 8: Offline Rescue & Support Modal -->
  <div id="offlineRescueModal" style="display:none !important;" class="modal-backdrop hidden" role="dialog" aria-modal="true">
    <div class="modal-card modal-card-clipped max-w-2xl w-full max-h-[90vh] flex flex-col text-right">
      <div class="flex items-center justify-between px-5 sm:px-6 py-4 border-b shrink-0" style="border-color: var(--border-subtle);">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
          </div>
          <div>
            <h3 class="text-base font-extrabold font-display" style="color: var(--text-ink);">أدوات الإنقاذ والدعم الفني الأوفلاين</h3>
            <p class="text-xs" style="color: var(--text-muted);">جلسة المطور، استعادة رمز PIN، فك قفل الساعة، وتوليد مفاتيح RSA</p>
          </div>
        </div>
        <button type="button" onclick="closeModal('offlineRescueModal')" class="rfq-icon-btn" aria-label="إغلاق">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div class="p-4 sm:p-6 overflow-y-auto flex-1 space-y-4">
        <!-- Context Banner -->
        <div id="rescueLicenseBanner" class="p-4 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-200">
            <div class="flex items-center gap-3">
              <div class="w-11 h-11 rounded-xl bg-[#004d3f] text-white flex items-center justify-center shrink-0">
                <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>
              </div>
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-xs text-slate-500 font-semibold">المنشأة:</span>
                  <strong id="rescueShopNameDisplay" class="text-slate-900 font-bold text-base">-</strong>
                </div>
                <div class="flex items-center gap-2 mt-1">
                  <span class="text-xs text-slate-500 font-semibold">الترخيص:</span>
                  <span id="rescueLicenseKeyDisplay" class="font-mono font-bold text-xs text-slate-800 px-2 py-0.5 rounded-md border border-slate-200 select-all" style="background-color: var(--bg-surface);">RFQ-XXXX-XXXX</span>
                  <button type="button" onclick="copyFromElementText('rescueLicenseKeyDisplay', 'كود الترخيص')" class="rfq-icon-btn" title="نسخ كود الترخيص">
                    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                  </button>
                </div>
              </div>
            </div>
            <div id="rescueStatusPillWrapper" class="shrink-0"></div>
          </div>

          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-xs">
              <span class="font-bold text-slate-700 flex items-center gap-1.5">
                <svg class="w-4 h-4 text-emerald-700 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
                <span>بصمة الجهاز (Machine Fingerprint / HWID)</span>
              </span>
            </div>
            <div class="flex items-center gap-2 p-2 rounded-xl border border-slate-200" style="background-color: var(--bg-surface);">
              <div class="flex-1 overflow-hidden">
                <span id="rescueHwidDisplay" class="font-mono text-xs sm:text-sm font-bold text-slate-800 select-all block truncate text-left" dir="ltr">...</span>
              </div>
              <button type="button" onclick="copyRescueHwid(this)" class="rfq-btn-primary shrink-0" style="height: 34px; padding: 0 12px; font-size: 12px;">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                <span>نسخ البصمة</span>
              </button>
            </div>
          </div>
        </div>

        <div id="rescueUnboundAlert" style="display:none;" class="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-center gap-2">
          <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <span>هذا الترخيص غير مقترن بجهاز بعد. أدخل بصمة جهاز العميل يدوياً بالأسفل.</span>
        </div>

        <!-- 3 Primary Rescue Tool Cards -->
        <div class="grid grid-cols-3 gap-2 p-1.5 bg-slate-100 rounded-2xl border border-slate-200 text-xs font-bold">
          <button type="button" id="btnRescueTabRootSession" onclick="switchRescueSubTab('root-session')" class="p-2.5 sm:p-3 rounded-xl text-center transition flex flex-col items-center justify-center gap-1 bg-white text-purple-900 cursor-pointer border border-purple-200">
            <div class="w-8 h-8 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="22"/></svg>
            </div>
            <span class="font-bold text-xs sm:text-sm leading-tight">جلسة مطور</span>
            <span class="hidden sm:block text-[11px] opacity-75 font-normal">15 دقيقة</span>
          </button>

          <button type="button" id="btnRescueTabPinRecovery" onclick="switchRescueSubTab('pin-recovery')" class="p-2.5 sm:p-3 rounded-xl text-center transition flex flex-col items-center justify-center gap-1 text-slate-600 cursor-pointer border border-transparent">
            <div class="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </div>
            <span class="font-bold text-xs sm:text-sm leading-tight">استعادة PIN</span>
            <span class="hidden sm:block text-[11px] opacity-75 font-normal">تصفير الكاشير</span>
          </button>

          <button type="button" id="btnRescueTabClockReset" onclick="switchRescueSubTab('clock-reset')" class="p-2.5 sm:p-3 rounded-xl text-center transition flex flex-col items-center justify-center gap-1 text-slate-600 cursor-pointer border border-transparent">
            <div class="w-8 h-8 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 14 14"/></svg>
            </div>
            <span class="font-bold text-xs sm:text-sm leading-tight">فك قفل الساعة</span>
            <span class="hidden sm:block text-[11px] opacity-75 font-normal">مزامنة التوقيت</span>
          </button>
        </div>

        <!-- Tool 1: Root Session -->
        <div id="rescueSecRootSession" class="space-y-3.5">
          <div class="bg-purple-50 p-3 rounded-xl border border-purple-200 text-xs text-purple-900 font-medium">
            حل تحدي التشفير المؤقت (HMAC-SHA256) لفتح وضع المطور لمدة 15 دقيقة على شاشة الكاشير.
          </div>
          <div id="rootBoundFpBox" class="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs flex items-center gap-2 text-emerald-900 font-bold">
            <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg>
            <span>بصمة جهاز العميل محققة تلقائياً من الترخيص المسجل أعلاه.</span>
          </div>
          <form novalidate onsubmit="handleRootSessionChallenge(event)" class="space-y-3.5">
            <div id="rootUnboundFpBox" style="display:none;">
              <label for="rootManualFpInput" class="block text-xs font-bold text-slate-700 mb-1.5">بصمة الجهاز (HWID) *</label>
              <input type="text" id="rootManualFpInput" placeholder="أدخل بصمة الجهاز الظاهرة على شاشة العميل..." class="w-full font-mono text-sm text-left h-11" dir="ltr">
            </div>
            <div>
              <label for="rootChallengeInput" class="block text-xs font-bold text-slate-700 mb-1.5">كود التحدي الظاهر على شاشة العميل *</label>
              <input type="text" id="rootChallengeInput" required placeholder="مثال: 7WA8-G7J2-0B أو RFQ-DBG-1234" class="w-full font-mono text-sm text-left font-bold h-11 tracking-wider" dir="ltr">
            </div>
            <button type="submit" id="btnRootSubmit" class="w-full h-11 bg-purple-700 hover:bg-purple-800 text-white font-bold rounded-xl text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer">
              <span>توليد رمز الاستجابة المؤقت (15 دقيقة)</span>
            </button>
          </form>
          <div id="rootSessionResultBox" style="display:none;" class="p-4 bg-purple-50 rounded-2xl border border-purple-300 space-y-2.5">
            <div class="text-xs font-bold text-purple-900">تم توليد رمز جلسة المطور بنجاح</div>
            <div class="flex items-center gap-2">
              <label for="rootSessionResultToken" class="sr-only">رمز جلسة المطور الناتج</label>
              <input type="text" id="rootSessionResultToken" readonly aria-label="رمز جلسة المطور الناتج" class="w-full font-mono text-sm font-bold h-11 select-all text-left" style="background-color: var(--bg-code) !important; color: #d8b4fe !important;" dir="ltr" onclick="this.select()">
              <button type="button" onclick="copyFromInput('rootSessionResultToken', 'رمز جلسة المطور')" class="h-11 px-4 bg-purple-900 hover:bg-purple-950 text-white font-bold rounded-xl text-xs shrink-0 flex items-center gap-1.5 cursor-pointer">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                <span>نسخ</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Tool 2: PIN Recovery -->
        <div id="rescueSecPinRecovery" style="display:none;" class="space-y-3.5">
          <div class="bg-emerald-50 p-3 rounded-xl border border-emerald-200 text-xs text-emerald-900 font-medium">
            حل كود تحدي PIN الظاهر للكاشير لتصفير الرمز السري عند نسيان كلمة المرور.
          </div>
          <div id="pinBoundNotice" class="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs flex items-center gap-2 text-emerald-900 font-bold">
            <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg>
            <span>بصمة جهاز العميل مربوطة ومحققة بالسيرفر، اضغط أدناه لتوليد كود فك PIN فوراً.</span>
          </div>
          <form novalidate onsubmit="handleDirectPinRecovery(event)" class="space-y-3.5">
            <div id="pinUnboundInputBox" style="display:none;">
              <label for="directRecCodeInput" class="block text-xs font-bold text-slate-700 mb-1.5">كود تحدي PIN أو بصمة الجهاز *</label>
              <input type="text" id="directRecCodeInput" placeholder="أدخل بصمة الجهاز أو كود التحدي..." class="w-full font-mono text-sm text-left font-bold h-11" dir="ltr">
            </div>
            <button type="submit" id="btnPinRecoverySubmit" class="rfq-btn-primary w-full h-11">
              <span>توليد رمز استعادة PIN فوراً</span>
            </button>
          </form>
          <div id="pinRecoveryResultBox" style="display:none;" class="p-4 bg-emerald-50 rounded-2xl border border-emerald-300 space-y-2.5">
            <div class="text-xs font-bold text-emerald-900">تم توليد كود استعادة PIN بنجاح</div>
            <div class="flex items-center gap-2">
              <label for="pinRecoveryResultToken" class="sr-only">رمز استعادة PIN الناتج</label>
              <input type="text" id="pinRecoveryResultToken" readonly aria-label="رمز استعادة PIN الناتج" class="w-full font-mono text-sm font-bold h-11 select-all text-left" style="background-color: var(--bg-code) !important; color: #6ee7b7 !important;" dir="ltr" onclick="this.select()">
              <button type="button" onclick="copyFromInput('pinRecoveryResultToken', 'رمز استعادة PIN')" class="rfq-btn-primary shrink-0">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                <span>نسخ</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Tool 3: Clock Reset -->
        <div id="rescueSecClockReset" style="display:none;" class="space-y-3.5">
          <div class="bg-blue-50 p-3 rounded-xl border border-blue-200 text-xs text-blue-900 font-medium">
            فك قفل التلاعب بالتاريخ والتوقيت في بيئة العميل الأوفلاين وإعادة مزامنة ساعة النظام.
          </div>
          <div id="clockBoundNotice" class="p-3 bg-blue-50 rounded-xl border border-blue-200 text-xs flex items-center gap-2 text-blue-900 font-bold">
            <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><polyline points="20 6 9 17 4 12"/></svg>
            <span>بصمة جهاز العميل مربوطة ومحققة بالسيرفر، اضغط أدناه لتوليد كود فك الحظر فوراً.</span>
          </div>
          <form novalidate onsubmit="handleClockReset(event)" class="space-y-3.5">
            <div id="clockUnboundInputBox" style="display:none;">
              <label for="clockResetCodeInput" class="block text-xs font-bold text-slate-700 mb-1.5">كود ساعة العميل أو بصمة الجهاز *</label>
              <input type="text" id="clockResetCodeInput" placeholder="أدخل بصمة الجهاز أو كود ساعة العميل..." class="w-full font-mono text-sm text-left font-bold h-11" dir="ltr">
            </div>
            <button type="submit" id="btnClockResetSubmit" class="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs sm:text-sm transition flex items-center justify-center gap-2 cursor-pointer">
              <span>توليد كود فك حظر الساعة فوراً</span>
            </button>
          </form>
          <div id="clockResetResultBox" style="display:none;" class="p-4 bg-blue-50 rounded-2xl border border-blue-300 space-y-2.5">
            <div class="text-xs font-bold text-blue-900">تم توليد رمز فك حظر الساعة بنجاح</div>
            <div class="flex items-center gap-2">
              <label for="clockResetResultToken" class="sr-only">رمز مزامنة الساعة الناتج</label>
              <input type="text" id="clockResetResultToken" readonly aria-label="رمز مزامنة الساعة الناتج" class="w-full font-mono text-sm font-bold h-11 select-all text-left" style="background-color: var(--bg-code) !important; color: var(--text-code) !important;" dir="ltr" onclick="this.select()">
              <button type="button" onclick="copyFromInput('clockResetResultToken', 'رمز ضبط الساعة')" class="h-11 px-4 bg-blue-900 hover:bg-blue-950 text-white font-bold rounded-xl text-xs shrink-0 flex items-center gap-1.5 cursor-pointer">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>
                <span>نسخ</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Collapsible Offline RSA Generator -->
        <div class="pt-2 border-t" style="border-color: var(--border-subtle);">
          <button type="button" id="btnToggleOfflineCodeSec" onclick="toggleOfflineSupportCodeSection()" class="w-full py-2.5 px-3.5 rounded-xl bg-slate-50 text-slate-700 font-bold text-xs flex items-center justify-between transition cursor-pointer border border-slate-200">
            <span class="flex items-center gap-2">
              <svg class="w-4 h-4 text-emerald-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2" ry="2"/><line x1="8" y1="21" x2="16" y2="21"/><line x1="12" y1="17" x2="12" y2="21"/></svg>
              <span>توليد كود تفعيل أوفلاين بديل (RFQ-SUP) مشفر بالبصمة</span>
            </span>
            <svg id="offlineSecChevron" class="w-4 h-4 text-slate-400 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 12 15 18 9"/></svg>
          </button>

          <div id="rescueSecOfflineCode" style="display:none;" class="space-y-3 pt-3">
            <form novalidate onsubmit="handleGenerateSupportCode(event)" class="space-y-3">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label for="offlineDeviceFp" class="block text-xs font-bold text-slate-700 mb-1">بصمة جهاز العميل (HWID) *</label>
                  <input type="text" id="offlineDeviceFp" required placeholder="78BFEBFB000806EA..." class="w-full font-mono text-xs text-left" dir="ltr">
                </div>
                <div>
                  <label for="offlineShopName" class="block text-xs font-bold text-slate-700 mb-1">اسم المنشأة</label>
                  <input type="text" id="offlineShopName" placeholder="سوبرماركت البركة" class="w-full text-xs">
                </div>
              </div>
              <div>
                <label class="block text-xs font-bold text-slate-700 mb-1">نوع وخطة الصلاحية *</label>
                <div class="custom-select-container" id="wrapper-offlineDurationSelect">
                  <input type="hidden" id="offlineDurationSelect" value="lifetime">
                  <button type="button" class="custom-select-trigger" onclick="toggleCustomSelect('offlineDurationSelect', event)">
                    <span class="custom-select-label">دائم مدى الحياة (Lifetime)</span>
                    <svg class="custom-select-chevron w-4 h-4 transition-transform duration-200 shrink-0" style="color: var(--accent);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                  </button>
                  <div id="options-offlineDurationSelect" class="custom-select-options hidden">
                    <div class="custom-option selected" data-value="lifetime" onclick="selectCustomOption('offlineDurationSelect', 'lifetime', 'دائم مدى الحياة (Lifetime)', event)"><span>دائم مدى الحياة (Lifetime)</span><svg class="custom-option-check w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                    <div class="custom-option" data-value="365" onclick="selectCustomOption('offlineDurationSelect', '365', 'اشتراك سنوي (365 يوم / سنة)', event)"><span>اشتراك سنوي (365 يوم / سنة)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                    <div class="custom-option" data-value="180" onclick="selectCustomOption('offlineDurationSelect', '180', 'اشتراك نصف سنوي (180 يوم / 6 أشهر)', event)"><span>اشتراك نصف سنوي (180 يوم / 6 أشهر)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                    <div class="custom-option" data-value="90" onclick="selectCustomOption('offlineDurationSelect', '90', 'اشتراك ربع سنوي (90 يوم / 3 أشهر)', event)"><span>اشتراك ربع سنوي (90 يوم / 3 أشهر)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                    <div class="custom-option" data-value="30" onclick="selectCustomOption('offlineDurationSelect', '30', 'اشتراك شهري (30 يوم)', event)"><span>اشتراك شهري (30 يوم)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                    <div class="custom-option" data-value="14" onclick="selectCustomOption('offlineDurationSelect', '14', 'فترة تجريبية (14 يوم)', event)"><span>فترة تجريبية (14 يوم)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                    <div class="custom-option" data-value="custom" onclick="selectCustomOption('offlineDurationSelect', 'custom', 'مدة مخصصة (أيام محددة)...', event)"><span>مدة مخصصة (أيام محددة)...</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                  </div>
                </div>
              </div>
              <div id="offlineCustomDaysWrapper" style="display:none;">
                <label for="offlineCustomDaysInput" class="block text-xs font-bold text-slate-700 mb-1">عدد الأيام المخصصة</label>
                <input type="number" id="offlineCustomDaysInput" min="1" max="9999" placeholder="60" class="w-full text-xs font-mono">
              </div>
              <button type="submit" id="btnGenSupport" class="rfq-btn-primary w-full">توليد كود الدعم الأوفلاين المشفر</button>
            </form>

            <div id="offlineResultBox" style="display:none;" class="p-3.5 bg-emerald-50 rounded-2xl border border-emerald-300 space-y-2">
              <div class="flex items-center justify-between text-xs font-bold text-emerald-900">
                <span>تم توليد كود التفعيل بنجاح</span>
                <span id="offlineRegisteredKeyDisplay" class="font-mono text-[11px]"></span>
              </div>
              <div class="flex items-center gap-2">
                <label for="offlineResultCode" class="sr-only">كود التفعيل الأوفلاين الناتج</label>
                <input type="text" id="offlineResultCode" readonly aria-label="كود التفعيل الأوفلاين الناتج" class="w-full font-mono text-xs font-bold select-all text-left" style="background-color: var(--bg-code) !important; color: var(--text-code) !important;" dir="ltr" onclick="this.select()">
                <button type="button" onclick="copyOfflineResultCode()" class="rfq-btn-primary shrink-0">نسخ الكود</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="flex items-center justify-end px-5 py-3 border-t shrink-0 bg-slate-50" style="border-color: var(--border-subtle);">
        <button type="button" onclick="closeModal('offlineRescueModal')" class="rfq-btn-secondary">إغلاق</button>
      </div>
    </div>
  </div>

  <!-- Modal 9: Online Store Cloud Governance Modal -->
  <div id="onlineStoreModal" style="display:none !important;" class="modal-backdrop hidden" role="dialog" aria-modal="true">
    <div class="modal-card p-5 sm:p-7 max-w-xl w-full space-y-4 text-right">
      <div class="flex items-center justify-between pb-3.5 border-b" style="border-color: var(--border-subtle);">
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 rounded-xl bg-emerald-50 text-[#006d41] border border-emerald-200 flex items-center justify-center shrink-0">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>
          </div>
          <div>
            <h3 class="text-base font-extrabold font-display leading-tight" style="color: var(--text-ink);">إدارة المتجر الإلكتروني السحابي</h3>
            <p class="text-xs mt-0.5" style="color: var(--text-muted);">التحكم في التفعيل، الرابط المختصر، وصلاحية الاشتراك السحابي</p>
          </div>
        </div>
        <button type="button" onclick="closeModal('onlineStoreModal')" class="rfq-icon-btn" aria-label="إغلاق">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </button>
      </div>

      <div class="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
        <div class="space-y-1 min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-xs font-bold text-slate-500">المنشأة:</span>
            <strong id="osModalShopName" class="text-sm font-bold text-slate-900 truncate">-</strong>
          </div>
          <div class="flex items-center gap-2 flex-wrap">
            <span class="text-xs font-bold text-slate-500">الترخيص:</span>
            <span id="osModalLicenseKey" class="font-mono font-bold text-xs px-2 py-0.5 rounded-md border border-slate-200 select-all" style="background-color: var(--bg-surface); color: var(--accent);" dir="ltr">-</span>
          </div>
        </div>
        <div class="flex flex-col items-start sm:items-end gap-1 shrink-0">
          <span id="osCurrentStatusBadge" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-bold border"></span>
          <span id="osCurrentExpiryText" class="text-[11.5px] text-slate-500 font-semibold"></span>
        </div>
      </div>

      <form novalidate onsubmit="handleOnlineStoreSubmit(event)" class="space-y-4">
        <input type="hidden" id="osLicenseId">
        <input type="hidden" id="osEnabledValue" value="1">

        <div class="space-y-1.5">
          <label class="block text-xs font-bold" style="color: var(--text-ink-2);">حالة التشغيل السحابي للمتجر</label>
          <div class="os-mode-switcher">
            <button type="button" id="btnOsModeEnable" onclick="setOnlineStoreMode(true)" class="os-mode-btn active-enable">
              <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>
              <span>تفعيل وتشغيل المتجر</span>
            </button>
            <button type="button" id="btnOsModeDisable" onclick="setOnlineStoreMode(false)" class="os-mode-btn">
              <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="10"/><line x1="4.93" y1="4.93" x2="19.07" y2="19.07"/></svg>
              <span>إيقاف المتجر لحظياً</span>
            </button>
          </div>
        </div>

        <div id="osDisableWarningBox" style="display:none;" class="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-900 leading-relaxed flex items-start gap-2.5 font-medium">
          <svg class="w-4 h-4 text-rose-600 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
          <span>سيتم إيقاف المتجر الإلكتروني السحابي ومنع استقبال الطلبات والمزامنة لحظياً عبر السحابة، مع الاحتفاظ بالرابط المختصر لإمكانية إعادة التشغيل لاحقاً.</span>
        </div>

        <div id="osConfigFields" class="space-y-4">
          <div class="space-y-2">
            <div class="flex items-center justify-between gap-2">
              <label for="osSlugInput" class="text-xs font-bold flex items-center gap-1.5" style="color: var(--text-ink-2);">
                <span>الاسم المختصر لرابط المتجر (Store Slug)</span>
                <span class="pill pill-muted text-[10px]">اختياري</span>
              </label>
              <button type="button" onclick="suggestOnlineStoreSlug()" class="text-xs font-bold hover:underline flex items-center gap-1 cursor-pointer" style="color: var(--accent);">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg>
                <span>اقتراح تلقائي</span>
              </button>
            </div>

            <div id="osSlugWrap" class="os-slug-input-wrap" dir="ltr">
              <span class="os-slug-prefix" title="https://store.rafiqpos.workers.dev/">...workers.dev/</span>
              <input type="text" id="osSlugInput" maxlength="50" autocomplete="off" spellcheck="false" placeholder="al-nour-market" oninput="onOnlineStoreSlugInput()" dir="ltr">
            </div>

            <div id="osSlugFeedback" class="text-[11.5px] font-medium flex items-center gap-1.5 min-h-[18px]" style="color: var(--text-muted);">
              <span>حروف إنجليزية صغيرة وأرقام وشرطة (-) فقط من 3 إلى 50 حرفاً.</span>
            </div>

            <div id="osUrlPreviewBox" style="display:none;" class="os-url-preview">
              <div class="min-w-0 flex-1 text-left" dir="ltr">
                <div class="text-[10.5px] font-bold text-right mb-0.5" style="color: var(--accent);" dir="rtl">معاينة رابط المتجر المباشر:</div>
                <div id="osUrlPreviewText" class="font-mono text-xs font-bold truncate select-all" style="color: var(--text-ink);"></div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <a id="osUrlOpenLink" href="#" target="_blank" rel="noopener noreferrer" class="rfq-btn-secondary" style="height: 32px; padding: 0 10px; font-size: 11.5px;">فتح</a>
                <button type="button" onclick="copyOnlineStoreUrl()" class="rfq-btn-primary" style="height: 32px; padding: 0 10px; font-size: 11.5px;">نسخ الرابط</button>
              </div>
            </div>
          </div>

          <div class="space-y-2.5">
            <div>
              <div class="flex items-center justify-between gap-2 mb-1.5">
                <label class="block text-xs font-bold" style="color: var(--text-ink-2);">صلاحية اشتراك المتجر الإلكتروني</label>
                <span class="pill pill-active text-[10.5px]">مستقلة عن اشتراك الكاشير</span>
              </div>
              <div class="custom-select-container" id="wrapper-osDurationSelect">
                <input type="hidden" id="osDurationSelect" value="keep">
                <button type="button" class="custom-select-trigger" onclick="toggleCustomSelect('osDurationSelect', event)">
                  <span class="custom-select-label">الإبقاء على الصلاحية الحالية</span>
                  <svg class="custom-select-chevron w-4 h-4 transition-transform duration-200 shrink-0" style="color: var(--accent);" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="6 9 12 15 18 9"/></svg>
                </button>
                <div id="options-osDurationSelect" class="custom-select-options hidden">
                  <div class="custom-option selected" data-value="keep" onclick="selectCustomOption('osDurationSelect', 'keep', 'الإبقاء على الصلاحية الحالية', event)"><span>الإبقاء على الصلاحية الحالية</span><svg class="custom-option-check w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                  <div class="custom-option" data-value="unlimited" onclick="selectCustomOption('osDurationSelect', 'unlimited', 'مفتوح بدون تاريخ انتهاء', event)"><span>مفتوح بدون تاريخ انتهاء</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                  <div class="custom-option" data-value="add_30" onclick="selectCustomOption('osDurationSelect', 'add_30', 'إضافة شهر (+30 يوم)', event)"><span>إضافة شهر (+30 يوم)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                  <div class="custom-option" data-value="add_90" onclick="selectCustomOption('osDurationSelect', 'add_90', 'إضافة 3 أشهر (+90 يوم)', event)"><span>إضافة 3 أشهر (+90 يوم)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                  <div class="custom-option" data-value="add_180" onclick="selectCustomOption('osDurationSelect', 'add_180', 'إضافة 6 أشهر (+180 يوم)', event)"><span>إضافة 6 أشهر (+180 يوم)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                  <div class="custom-option" data-value="add_365" onclick="selectCustomOption('osDurationSelect', 'add_365', 'إضافة سنة كاملة (+365 يوم)', event)"><span>إضافة سنة كاملة (+365 يوم)</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                  <div class="custom-option" data-value="add_custom" onclick="selectCustomOption('osDurationSelect', 'add_custom', 'إضافة عدد أيام مخصص (+X يوم)...', event)"><span>إضافة عدد أيام مخصص (+X يوم)...</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                  <div class="custom-option text-amber-900" data-value="set_exact" onclick="selectCustomOption('osDurationSelect', 'set_exact', 'إعادة تعيين المدة من اليوم (عدد أيام محدد)...', event)"><span>إعادة تعيين المدة من اليوم (عدد أيام محدد)...</span><svg class="custom-option-check w-4 h-4 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="20 6 9 17 4 12"/></svg></div>
                </div>
              </div>
            </div>

            <div id="osCustomDaysWrapper" style="display:none;" class="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div class="flex items-center justify-between gap-2">
                <label id="osCustomDaysLabel" for="osCustomDaysInput" class="block text-xs font-bold text-slate-700">عدد الأيام المخصصة</label>
                <span class="text-[11px] font-semibold text-slate-500">من 1 إلى 3650 يوم</span>
              </div>
              <input type="number" id="osCustomDaysInput" min="1" max="3650" placeholder="مثلاً: 14 أو 45 أو 60" class="w-full font-mono text-sm font-bold" oninput="updateOnlineStoreCustomDaysPreview()">
              <p id="osCustomDaysHint" class="text-[11.5px] font-bold" style="color: var(--accent);"></p>
            </div>
          </div>
        </div>

        <div class="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 pt-3.5 border-t" style="border-color: var(--border-subtle);">
          <button type="button" onclick="closeModal('onlineStoreModal')" class="rfq-btn-secondary w-full sm:w-auto">إلغاء</button>
          <button type="submit" id="btnOsSubmit" class="rfq-btn-primary w-full sm:w-auto">
            <svg class="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3"><polyline points="20 6 9 17 4 12"/></svg>
            <span id="btnOsSubmitText">تفعيل المتجر وحفظ الإعدادات</span>
          </button>
        </div>
      </form>
    </div>
  </div>

  <!-- Toast Notification -->
  <div id="toast" style="display:none !important;"></div>

  <!-- Mobile Bottom Navigation Dock -->
  <nav id="mobile-bottom-nav" aria-label="التنقل السريع">
    <button type="button" onclick="switchMainTab('licenses')" id="bottomNavLicenses" class="mobile-bottom-tab active" title="التراخيص والمنشآت">
      <div class="mobile-bottom-tab-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1"><circle cx="7.5" cy="15.5" r="5.5"/><path d="m21 2-9.6 9.6"/><path d="m15.5 7.5 3 3L22 7l-3-3"/></svg>
      </div>
      <span class="mobile-bottom-tab-label">التراخيص</span>
    </button>
    <button type="button" onclick="switchMainTab('releases')" id="bottomNavReleases" class="mobile-bottom-tab" title="التحديثات الهوائية (OTA)">
      <div class="mobile-bottom-tab-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
      </div>
      <span class="mobile-bottom-tab-label">التحديثات</span>
    </button>
    <button type="button" onclick="switchMainTab('logs')" id="bottomNavLogs" class="mobile-bottom-tab" title="سجل التدقيق والأمان">
      <div class="mobile-bottom-tab-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>
      </div>
      <span class="mobile-bottom-tab-label">السجل</span>
    </button>
    <button type="button" onclick="openRescueModal(null)" id="bottomNavRescue" class="mobile-bottom-tab" title="مركز الدعم والإنقاذ الأوفلاين">
      <div class="mobile-bottom-tab-icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
      </div>
      <span class="mobile-bottom-tab-label">الإنقاذ</span>
    </button>
  </nav>
`;
