/**
 * Admin Dashboard Design Tokens & CSS Styles
 * Hallmark · scope: app · built: Rafiq Cloud Portal · theme: Rafiq Light & Desktop Dark · v2.0.0
 */
export const adminStyles = `
/* Hallmark · scope: app · built: Rafiq Cloud Portal · theme: Rafiq Light & Desktop Dark · v2.0.0 */
:root {
  --font-display: 'Cairo', 'IBM Plex Sans Arabic', 'Tajawal', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-body: 'IBM Plex Sans Arabic', 'Tajawal', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-mono: 'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace;

  /* Surfaces (Light - Forest-Tinted Warm Canvas) */
  --bg-canvas: #f3f5f2;
  --bg-surface: #ffffff;
  --bg-surface-2: #f1f5f4;
  --bg-surface-3: #ebf0ee;
  --bg-header: #00372d;
  --bg-sidebar: #00372d;
  --bg-sidebar-hover: rgba(255, 255, 255, 0.09);
  --bg-sidebar-active: #006d41;
  --bg-code: #0f172a;
  --bg-overlay: rgba(10, 20, 18, 0.68);
  --bg-login-backdrop: #0b241e;

  /* Hairlines & Borders */
  --border-line: #dce1dc;
  --border-subtle: #eaeeea;
  --border-hover: #b5c0b7;
  --border-header: rgba(255, 255, 255, 0.1);

  /* Typography Ink */
  --text-ink: #0f172a;
  --text-ink-2: #334155;
  --text-muted: #52605d;
  --text-subtle: #6b7a76;
  --text-on-brand: #ffffff;
  --text-on-dark-muted: rgba(209, 250, 229, 0.78);
  --text-code: #7dd3fc;

  /* Brand & Primary Accent */
  --brand: #004d3f;
  --brand-dark: #00372d;
  --brand-soft: #e6f2ed;
  --accent: #006d41;
  --accent-hover: #005734;
  --accent-soft: #eaf5ee;
  --accent-border: #c4e3d0;
  --focus-ring: #006d41;

  /* Semantic Status Tokens */
  --paid-fg: #006d41;
  --paid-bg: #eaf5ee;
  --paid-border: #bce0ca;

  --info-fg: #1d4ed8;
  --info-bg: #eff6ff;
  --info-border: #bfdbfe;

  --warn-fg: #9a5b08;
  --warn-bg: #fef7ec;
  --warn-border: #f5deb4;

  --danger-fg: #b23a2e;
  --danger-bg: #fdf3f2;
  --danger-border: #f6cbc6;

  --root-fg: #6d28d9;
  --root-bg: #f5f3ff;
  --root-border: #ddd6fe;

  --muted-pill-fg: #475569;
  --muted-pill-bg: #f1f5f4;
  --muted-pill-border: #dce1dc;

  /* Elevation & Motion */
  --shadow-sm: 0 1px 2px rgba(0, 38, 31, 0.05);
  --shadow-md: 0 6px 18px rgba(0, 38, 31, 0.08);
  --shadow-lg: 0 20px 44px -10px rgba(0, 28, 22, 0.24), 0 4px 12px rgba(0, 0, 0, 0.08);
  --radius-sm: 8px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-xl: 18px;
  --ease-out: cubic-bezier(0.22, 1, 0.36, 1);
  --dur-micro: 140ms;
  --dur-short: 220ms;
  --dur-long: 340ms;

  --scrollbar-track: #e6f2ed;
  --scrollbar-thumb: #006d41;
  --scrollbar-thumb-hover: #004d3f;
}

/* ========================================================================= */
/* RAFIQ DESKTOP DARK MODE TOKENS (Official Rafiq Dark Identity)             */
/* ========================================================================= */
html.dark {
  --bg-canvas: #0e1312;
  --bg-surface: #151b1a;
  --bg-surface-2: #1c2423;
  --bg-surface-3: #243230;
  --bg-header: #111817;
  --bg-sidebar: #111817;
  --bg-sidebar-hover: rgba(95, 191, 162, 0.1);
  --bg-sidebar-active: #12302a;
  --bg-code: #0a0f0e;
  --bg-overlay: rgba(5, 9, 8, 0.8);
  --bg-login-backdrop: #0a0f0e;

  --border-line: #2a3532;
  --border-subtle: #1f2826;
  --border-hover: #3e4945;
  --border-header: #222d2a;

  --text-ink: #e6ecea;
  --text-ink-2: #cbd6d3;
  --text-muted: #93a19d;
  --text-subtle: #6e7f7b;
  --text-on-brand: #ffffff;
  --text-on-dark-muted: #93a19d;
  --text-code: #7dd3fc;

  --brand: #12302a;
  --brand-dark: #0a1f1b;
  --brand-soft: #12302a;
  --accent: #5fbfa2;
  --accent-hover: #34d399;
  --accent-soft: #12302a;
  --accent-border: #1e4a38;
  --focus-ring: #5fbfa2;

  --paid-fg: #5fbfa2;
  --paid-bg: #12302a;
  --paid-border: #1e4a38;

  --info-fg: #93c5fd;
  --info-bg: #162436;
  --info-border: #243b59;

  --warn-fg: #fbbf24;
  --warn-bg: #2c210e;
  --warn-border: #4b3816;

  --danger-fg: #f87171;
  --danger-bg: #321917;
  --danger-border: #552824;

  --root-fg: #c4b5fd;
  --root-bg: #231a3a;
  --root-border: #3d2c66;

  --muted-pill-fg: #93a19d;
  --muted-pill-bg: #1c2423;
  --muted-pill-border: #2a3532;

  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.25);
  --shadow-md: 0 8px 20px rgba(0, 0, 0, 0.35);
  --shadow-lg: 0 24px 48px -10px rgba(0, 0, 0, 0.65), 0 0 0 1px #2a3532;

  --scrollbar-track: #151b1a;
  --scrollbar-thumb: #2d594c;
  --scrollbar-thumb-hover: #5fbfa2;
}

/* ========================================================================= */
/* BASE & TYPOGRAPHY                                                         */
/* ========================================================================= */
*, *::before, *::after {
  box-sizing: border-box;
}

html {
  direction: rtl;
  text-align: right;
  scroll-behavior: smooth;
  overflow-x: clip;
  background-color: var(--bg-canvas);
  color: var(--text-ink);
  font-family: var(--font-body);
}

body {
  margin: 0;
  padding: 0;
  min-height: 100dvh;
  width: 100%;
  direction: rtl;
  text-align: right;
  overflow-x: clip;
  display: flex;
  flex-direction: column;
  background-color: var(--bg-canvas);
  color: var(--text-ink);
  font-family: var(--font-body);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.55;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  text-rendering: optimizeLegibility;
}

/* Hide main shell completely while unauthenticated so login gate sits cleanly without background overflow */
html:not(.is-auth) #app-header,
html:not(.is-auth) #app-layout-body,
html:not(.is-auth) #mobile-bottom-nav {
  display: none !important;
}

h1, h2, h3, h4, .font-display {
  font-family: var(--font-display);
}

.font-mono, code, pre, .tabular-nums {
  font-variant-numeric: tabular-nums;
}

.font-mono {
  font-family: var(--font-mono) !important;
}

button, a, input, textarea, select, [tabindex] {
  font-family: inherit;
}

button:focus-visible,
a:focus-visible,
input:focus-visible,
textarea:focus-visible,
[tabindex]:focus-visible {
  outline: 2px solid var(--focus-ring) !important;
  outline-offset: 2px !important;
}

/* ========================================================================= */
/* SCROLLBARS (Light + Dark Aware, Zero Buttons)                             */
/* ========================================================================= */
* {
  scrollbar-width: thin;
  scrollbar-color: var(--scrollbar-thumb) var(--scrollbar-track);
}
::-webkit-scrollbar {
  width: 7px;
  height: 7px;
}
::-webkit-scrollbar-button,
::-webkit-scrollbar-corner {
  display: none;
  width: 0;
  height: 0;
  background: transparent;
}
::-webkit-scrollbar-track {
  background: var(--scrollbar-track);
  border-radius: 9999px;
}
::-webkit-scrollbar-thumb {
  background: var(--scrollbar-thumb);
  border-radius: 9999px;
}
::-webkit-scrollbar-thumb:hover {
  background: var(--scrollbar-thumb-hover);
}

#app-sidebar {
  scrollbar-color: #34d399 rgba(0, 0, 0, 0.25);
}
#app-sidebar::-webkit-scrollbar-track {
  background: rgba(0, 0, 0, 0.22);
}
#app-sidebar::-webkit-scrollbar-thumb {
  background: rgba(95, 191, 162, 0.55);
}
#app-sidebar::-webkit-scrollbar-thumb:hover {
  background: #5fbfa2;
}

/* ========================================================================= */
/* CALM BRANDED PORTAL SPLASH (Initial Boot on Authenticated Load)           */
/* ========================================================================= */
.rfq-splash {
  position: fixed;
  inset: 0;
  z-index: 95000;
  display: none;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background-color: var(--bg-canvas);
  opacity: 1;
  transition: opacity 320ms var(--ease-out);
  pointer-events: all;
}
html.is-auth .rfq-splash.is-visible {
  display: flex;
}
.rfq-splash.is-exiting {
  opacity: 0;
  pointer-events: none;
}
.rfq-splash-card {
  width: 100%;
  max-width: 360px;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-line);
  border-radius: 22px;
  padding: 28px 24px;
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 14px;
  transform: translateY(0);
  transition: transform 320ms var(--ease-out), opacity 320ms var(--ease-out);
}
.rfq-splash.is-exiting .rfq-splash-card {
  transform: translateY(-8px) scale(0.985);
}
.rfq-splash-logo {
  width: 60px;
  height: 60px;
  border-radius: 16px;
  background-color: var(--brand-soft);
  border: 1px solid var(--accent-border);
  padding: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.rfq-logo-light {
  display: block;
}
.rfq-logo-dark {
  display: none;
}
html.dark .rfq-logo-light {
  display: none;
}
html.dark .rfq-logo-dark {
  display: block;
}
.rfq-splash-bar {
  width: 100%;
  height: 4px;
  border-radius: 9999px;
  background-color: var(--bg-surface-3);
  overflow: hidden;
  position: relative;
}
.rfq-splash-bar::after {
  content: "";
  position: absolute;
  inset: 0;
  width: 45%;
  border-radius: 9999px;
  background-color: var(--accent);
  animation: rfqSplashSlide 1.25s var(--ease-out) infinite;
}
@keyframes rfqSplashSlide {
  0% { transform: translateX(140%); }
  100% { transform: translateX(-160%); }
}

/* ========================================================================= */
/* APPLICATION SHELL: TOPBAR + STICKY SIDEBAR + WORKSPACE                    */
/* ========================================================================= */
#app-header {
  height: 68px;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  width: 100%;
  z-index: 50;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  background-color: var(--bg-header);
  color: var(--text-on-brand);
  border-bottom: 1px solid var(--border-header);
  box-shadow: var(--shadow-sm);
}

.rfq-header-brand-chip {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  padding: 5px;
  background-color: rgba(255, 255, 255, 0.1);
  border: 1px solid rgba(255, 255, 255, 0.16);
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.rfq-header-tag {
  display: inline-flex;
  align-items: center;
  padding: 2px 8px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  background-color: rgba(95, 191, 162, 0.16);
  border: 1px solid rgba(95, 191, 162, 0.3);
  color: #a7f3d0;
  white-space: nowrap;
}

.rfq-header-icon-btn {
  width: 40px;
  height: 40px;
  border-radius: 11px;
  background-color: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: #e6ecea;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color var(--dur-micro) var(--ease-out), border-color var(--dur-micro) var(--ease-out), transform var(--dur-micro) var(--ease-out);
}
.rfq-header-icon-btn:hover {
  background-color: rgba(255, 255, 255, 0.16);
  border-color: rgba(255, 255, 255, 0.25);
}
.rfq-header-icon-btn:active {
  transform: scale(0.96);
}

.rfq-header-danger-btn {
  background-color: rgba(244, 63, 94, 0.14);
  border-color: rgba(251, 113, 133, 0.3);
  color: #fecdd3;
}
.rfq-header-danger-btn:hover {
  background-color: rgba(244, 63, 94, 0.25);
  border-color: rgba(251, 113, 133, 0.48);
}

.rfq-header-cta {
  height: 40px;
  padding: 0 16px;
  border-radius: 11px;
  background-color: #006d41;
  border: 1px solid rgba(110, 231, 183, 0.35);
  color: #ffffff;
  font-size: 13px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  flex-shrink: 0;
  white-space: nowrap;
  transition: background-color var(--dur-micro) var(--ease-out), transform var(--dur-micro) var(--ease-out);
}
.rfq-header-cta:hover {
  background-color: #00804d;
}
.rfq-header-cta:active {
  transform: scale(0.97);
}
html.dark .rfq-header-cta {
  background-color: #165e48;
  border-color: rgba(95, 191, 162, 0.45);
}
html.dark .rfq-header-cta:hover {
  background-color: #1c765b;
}

.rfq-profile-pill {
  height: 40px;
  padding: 0 12px;
  border-radius: 11px;
  background-color: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.14);
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex-shrink: 0;
}
.rfq-profile-avatar {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background-color: #006d41;
  border: 1px solid rgba(167, 243, 208, 0.35);
  color: #ffffff;
  font-size: 11px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

@media (max-width: 640px) {
  #app-header {
    height: 60px;
    padding: 0 12px;
    gap: 8px;
  }
  .rfq-header-brand-chip {
    width: 34px;
    height: 34px;
    border-radius: 10px;
    padding: 4px;
  }
  .rfq-header-icon-btn {
    width: 34px;
    height: 34px;
    border-radius: 9px;
  }
  .rfq-header-cta {
    height: 34px;
    padding: 0 10px;
    font-size: 12px;
    border-radius: 9px;
    gap: 5px;
  }
}

#app-layout-body {
  display: block;
  flex: 1 1 auto;
  width: 100%;
  margin-top: 68px;
  min-height: calc(100dvh - 68px);
  background-color: var(--bg-canvas);
  position: relative;
}

@media (max-width: 640px) {
  #app-layout-body {
    margin-top: 60px;
    min-height: calc(100dvh - 60px);
  }
}

#app-main-stage {
  display: block;
  width: 100%;
  min-width: 0;
  background-color: var(--bg-canvas);
  text-align: right;
}

/* Desktop Sidebar (>= 768px) */
@media (min-width: 768px) {
  #app-sidebar {
    position: fixed;
    top: 68px;
    right: 0;
    bottom: 0;
    height: calc(100dvh - 68px);
    width: 268px;
    background-color: var(--bg-sidebar);
    border-left: 1px solid var(--border-header);
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    overflow-x: hidden;
    z-index: 40;
  }
  #app-main-stage {
    width: calc(100% - 268px);
    margin-right: 268px;
    margin-left: 0;
  }

  html.sb-collapsed #app-sidebar,
  #app-sidebar.collapsed {
    width: 72px;
  }
  html.sb-collapsed #app-main-stage {
    width: calc(100% - 72px);
    margin-right: 72px;
  }
  html.sb-collapsed #app-sidebar .sidebar-label,
  html.sb-collapsed #app-sidebar .sidebar-badge,
  html.sb-collapsed #app-sidebar .sidebar-footer-card {
    display: none;
  }
  html.sb-collapsed #app-sidebar #sidebar-collapse-icon {
    transform: rotate(180deg);
  }
  html.sb-collapsed #app-sidebar .sidebar-header-box {
    justify-content: center;
    padding: 12px 0;
  }
  html.sb-collapsed #app-sidebar .sidebar-nav-btn {
    width: 46px;
    height: 46px;
    margin: 4px auto;
    padding: 0;
    justify-content: center;
    border-radius: 12px;
  }
  html.sb-collapsed #app-sidebar .sidebar-nav-btn > div {
    justify-content: center;
    gap: 0;
  }
  #mobile-bottom-nav {
    display: none !important;
  }
}

/* Mobile Dock (< 768px) */
@media (max-width: 767px) {
  #app-sidebar,
  #sidebar-backdrop {
    display: none !important;
  }
  html.sb-collapsed #app-main-stage,
  #app-main-stage {
    width: 100%;
    margin-right: 0;
    margin-left: 0;
    padding-bottom: calc(88px + env(safe-area-inset-bottom, 0px)) !important;
  }
  #mobile-bottom-nav {
    display: flex;
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    width: 100%;
    height: calc(64px + env(safe-area-inset-bottom, 0px));
    padding: 0 8px env(safe-area-inset-bottom, 0px);
    background-color: var(--bg-sidebar);
    border-top: 1px solid var(--border-header);
    box-shadow: 0 -6px 24px rgba(0, 0, 0, 0.25);
    z-index: 50;
    align-items: center;
    justify-content: space-around;
  }
  .mobile-bottom-tab {
    flex: 1 1 0%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 3px;
    background: transparent;
    border: none;
    color: var(--text-on-dark-muted);
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
    transition: color var(--dur-micro) var(--ease-out), transform var(--dur-micro) var(--ease-out);
  }
  .mobile-bottom-tab:active {
    transform: scale(0.94);
  }
  .mobile-bottom-tab-icon {
    width: 48px;
    height: 28px;
    border-radius: 14px;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background-color var(--dur-short) var(--ease-out), color var(--dur-short) var(--ease-out);
  }
  .mobile-bottom-tab-icon svg {
    width: 19px;
    height: 19px;
  }
  .mobile-bottom-tab-label {
    font-size: 11px;
    font-weight: 600;
    line-height: 1.1;
  }
  .mobile-bottom-tab.active .mobile-bottom-tab-icon {
    background-color: var(--bg-sidebar-active);
    color: #5fbfa2;
    border: 1px solid rgba(95, 191, 162, 0.32);
  }
  .mobile-bottom-tab.active .mobile-bottom-tab-label {
    color: #ffffff;
    font-weight: 700;
  }
}

.sidebar-nav-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 11px 14px;
  border-radius: 12px;
  font-size: 13.5px;
  font-weight: 600;
  color: rgba(230, 236, 234, 0.78);
  background-color: transparent;
  border: 1px solid transparent;
  cursor: pointer;
  transition: background-color var(--dur-micro) var(--ease-out), color var(--dur-micro) var(--ease-out), border-color var(--dur-micro) var(--ease-out), transform var(--dur-micro) var(--ease-out);
}
.sidebar-nav-btn:hover {
  background-color: var(--bg-sidebar-hover);
  color: #ffffff;
}
.sidebar-nav-btn:active {
  transform: scale(0.985);
}
.sidebar-nav-btn.is-active {
  background-color: var(--bg-sidebar-active);
  color: #ffffff;
  font-weight: 700;
  border-color: rgba(95, 191, 162, 0.35);
}
.sidebar-count-badge {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 11.5px;
  font-weight: 700;
  padding: 2px 8px;
  border-radius: 9999px;
  background-color: rgba(255, 255, 255, 0.12);
  color: #d1fae5;
}
.sidebar-nav-btn.is-active .sidebar-count-badge {
  background-color: rgba(0, 0, 0, 0.25);
  color: #a7f3d0;
}

/* ========================================================================= */
/* WORKSPACE SURFACES, CARDS, KPI STRIP & TOOLBAR                            */
/* ========================================================================= */
.rfq-page-head {
  width: 100%;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border-line);
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: end;
  gap: 12px;
  text-align: right;
}
@media (min-width: 768px) {
  .rfq-page-head {
    grid-template-columns: minmax(0, 1fr) auto;
  }
}
.rfq-page-head > div:first-child {
  min-width: 0;
  width: 100%;
  text-align: right;
}
#headerFleetMeta {
  justify-self: start;
}
@media (min-width: 768px) {
  #headerFleetMeta {
    justify-self: end;
  }
}
.rfq-page-title {
  font-size: 20px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--text-ink);
  line-height: 1.25;
}
@media (min-width: 640px) {
  .rfq-page-title {
    font-size: 24px;
  }
}
.rfq-page-subtitle {
  font-size: 13px;
  color: var(--text-muted);
  margin-top: 3px;
}

.rfq-surface-card {
  background-color: var(--bg-surface);
  border: 1px solid var(--border-line);
  border-radius: var(--radius-xl);
  box-shadow: var(--shadow-sm);
}

/* Clickable KPI Strip (App Scope: clean tabular numerals + inline glyph) */
.rfq-kpi-card {
  background-color: var(--bg-surface);
  border: 1px solid var(--border-line);
  border-radius: var(--radius-lg);
  padding: 16px 18px;
  text-align: right;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: border-color var(--dur-micro) var(--ease-out), background-color var(--dur-micro) var(--ease-out), transform var(--dur-micro) var(--ease-out), box-shadow var(--dur-micro) var(--ease-out);
}
.rfq-kpi-card:hover {
  border-color: var(--border-hover);
  transform: translateY(-1px);
  box-shadow: var(--shadow-sm);
}
.rfq-kpi-card.is-selected {
  border-color: var(--accent);
  box-shadow: 0 0 0 1px var(--accent);
}
.rfq-kpi-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--text-muted);
}
.rfq-kpi-num {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  font-size: 28px;
  font-weight: 700;
  line-height: 1.1;
  color: var(--text-ink);
}
@media (min-width: 640px) {
  .rfq-kpi-num {
    font-size: 32px;
  }
}
.rfq-kpi-sub {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-muted);
}
.rfq-kpi-active .rfq-kpi-num,
.rfq-kpi-active .rfq-kpi-icon { color: var(--paid-fg); }
.rfq-kpi-pending .rfq-kpi-num,
.rfq-kpi-pending .rfq-kpi-icon { color: var(--info-fg); }
.rfq-kpi-disabled .rfq-kpi-num,
.rfq-kpi-disabled .rfq-kpi-icon { color: var(--danger-fg); }

/* Toolbar, Search & Filter Chips */
.rfq-toolbar {
  width: 100%;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-line);
  border-radius: var(--radius-xl);
  padding: 12px 14px;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 10px;
  text-align: right;
}
.rfq-toolbar-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
}
@media (min-width: 1240px) {
  .rfq-toolbar {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
  }
  .rfq-toolbar-controls {
    width: auto;
    flex-wrap: nowrap;
    justify-content: flex-end;
    flex-shrink: 0;
  }
}

.rfq-search-wrap {
  position: relative;
  flex: 0 0 auto;
  width: 100%;
  min-width: 0;
  display: flex;
  align-items: center;
}
@media (min-width: 1240px) {
  .rfq-search-wrap {
    flex: 1 1 240px;
    width: auto;
  }
}
.rfq-search-icon {
  position: absolute;
  right: 13px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-subtle);
  pointer-events: none;
  width: 17px;
  height: 17px;
}
.rfq-search-clear {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  width: 26px;
  height: 26px;
  border-radius: 8px;
  border: none;
  background-color: var(--bg-surface-3);
  color: var(--text-muted);
  display: none;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color var(--dur-micro) var(--ease-out), color var(--dur-micro) var(--ease-out);
}
.rfq-search-clear:hover {
  background-color: var(--border-line);
  color: var(--text-ink);
}
.rfq-search-clear.visible {
  display: inline-flex;
}

.rfq-filter-group {
  display: flex;
  align-items: center;
  gap: 6px;
  overflow-x: auto;
  max-width: 100%;
  padding-bottom: 6px;
}
.filter-chip {
  height: 34px;
  padding: 0 11px;
  border-radius: 10px;
  border: 1px solid var(--border-line);
  background-color: var(--bg-surface-2);
  color: var(--text-muted);
  font-size: 12px;
  font-weight: 700;
  white-space: nowrap;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color var(--dur-micro) var(--ease-out), color var(--dur-micro) var(--ease-out), border-color var(--dur-micro) var(--ease-out);
}
.filter-chip:hover {
  background-color: var(--bg-surface-3);
  color: var(--text-ink);
  border-color: var(--border-hover);
}
.filter-chip.active {
  background-color: var(--brand);
  border-color: var(--accent-border);
  color: #ffffff;
}
html.dark .filter-chip.active {
  background-color: #164e3e;
  border-color: var(--accent);
  color: #e6ecea;
}

.rfq-view-switcher {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 4px;
  border-radius: 11px;
  background-color: var(--bg-surface-2);
  border: 1px solid var(--border-line);
  flex-shrink: 0;
}
.rfq-view-btn {
  height: 30px;
  padding: 0 11px;
  border-radius: 8px;
  border: none;
  background: transparent;
  color: var(--text-muted);
  font-size: 12px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  transition: background-color var(--dur-micro) var(--ease-out), color var(--dur-micro) var(--ease-out);
}
.rfq-view-btn:hover {
  color: var(--text-ink);
}
.rfq-view-btn.active {
  background-color: var(--bg-surface);
  color: var(--text-ink);
  box-shadow: var(--shadow-sm);
}

/* ========================================================================= */
/* INPUTS, TEXTAREAS & VALIDATION                                            */
/* ========================================================================= */
input[type="text"],
input[type="password"],
input[type="number"],
input[type="url"],
input[type="date"],
textarea {
  border: 1px solid var(--border-line) !important;
  outline: 2px solid transparent;
  outline-offset: -3px;
  border-radius: 11px !important;
  padding: 9px 13px !important;
  font-size: 14px !important;
  font-weight: 600 !important;
  color: var(--text-ink) !important;
  background-color: var(--bg-surface) !important;
  transition: border-color var(--dur-micro) var(--ease-out), background-color var(--dur-micro) var(--ease-out);
}

.rfq-search-wrap input[type="text"] {
  height: 40px !important;
  padding-right: 38px !important;
  padding-left: 38px !important;
  background-color: var(--bg-surface-2) !important;
}
.rfq-search-wrap input[type="text"]:focus {
  background-color: var(--bg-surface) !important;
}

input::placeholder,
textarea::placeholder {
  color: var(--text-subtle) !important;
  font-family: var(--font-body) !important;
  font-weight: 500;
  letter-spacing: normal;
  direction: rtl;
  text-align: right;
}

input.font-mono:placeholder-shown,
textarea.font-mono:placeholder-shown {
  font-family: var(--font-body) !important;
  direction: rtl !important;
  text-align: right !important;
}

input[type="text"]:focus,
input[type="password"]:focus,
input[type="number"]:focus,
input[type="url"]:focus,
input[type="date"]:focus,
textarea:focus {
  border-color: var(--accent) !important;
  outline: 2px solid var(--focus-ring) !important;
  outline-offset: -3px !important;
  box-shadow: none !important;
}

html.dark input[type="date"]::-webkit-calendar-picker-indicator {
  filter: invert(0.85);
}

textarea {
  resize: vertical !important;
  min-height: 74px;
}

.field-invalid,
input.field-invalid,
textarea.field-invalid {
  border-color: var(--danger-fg) !important;
  background-color: var(--danger-bg) !important;
  animation: fieldShake 0.28s var(--ease-out) both !important;
}
@keyframes fieldShake {
  0%, 100% { transform: translateX(0); }
  20%, 60% { transform: translateX(-4px); }
  40%, 80% { transform: translateX(4px); }
}

/* ========================================================================= */
/* DATA TABLE & CARDS VIEW                                                   */
/* ========================================================================= */
.rfq-table-wrap {
  background-color: var(--bg-surface);
  border: 1px solid var(--border-line);
  border-radius: var(--radius-xl);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.rfq-table {
  width: 100%;
  border-collapse: collapse;
  text-align: right;
  font-size: 13.5px;
}
.rfq-table thead {
  background-color: var(--bg-surface-2);
  border-bottom: 1px solid var(--border-line);
}
.rfq-table th {
  padding: 11px 8px;
  font-size: 12px;
  font-weight: 700;
  color: var(--text-muted);
  white-space: nowrap;
}
.rfq-table td {
  padding: 11px 8px;
  border-bottom: 1px solid var(--border-subtle);
  vertical-align: middle;
  color: var(--text-ink-2);
}
.rfq-table .rfq-key-code {
  font-size: 12.5px;
}
.rfq-table tbody tr {
  transition: background-color var(--dur-micro) var(--ease-out);
}
.rfq-table tbody tr:hover {
  background-color: var(--bg-surface-2);
}
.rfq-table tbody tr:last-child td {
  border-bottom: none;
}

/* Cards View */
.rfq-license-card {
  background-color: var(--bg-surface);
  border: 1px solid var(--border-line);
  border-radius: var(--radius-xl);
  padding: 18px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  box-shadow: var(--shadow-sm);
  transition: border-color var(--dur-micro) var(--ease-out), box-shadow var(--dur-micro) var(--ease-out);
}
.rfq-license-card:hover {
  border-color: var(--border-hover);
  box-shadow: var(--shadow-md);
}
.rfq-subwell {
  background-color: var(--bg-surface-2);
  border-radius: var(--radius-md);
  padding: 10px 12px;
}

/* Badges & Status Pills */
.pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 10px;
  border-radius: 9999px;
  font-size: 11.5px;
  font-weight: 700;
  line-height: 1.3;
  white-space: nowrap;
  border: 1px solid transparent;
}
.pill-active {
  background-color: var(--paid-bg);
  color: var(--paid-fg);
  border-color: var(--paid-border);
}
.pill-pending {
  background-color: var(--info-bg);
  color: var(--info-fg);
  border-color: var(--info-border);
}
.pill-disabled {
  background-color: var(--danger-bg);
  color: var(--danger-fg);
  border-color: var(--danger-border);
}
.pill-warning {
  background-color: var(--warn-bg);
  color: var(--warn-fg);
  border-color: var(--warn-border);
}
.pill-muted {
  background-color: var(--muted-pill-bg);
  color: var(--muted-pill-fg);
  border-color: var(--muted-pill-border);
}
.pill-lifetime {
  background-color: var(--paid-bg);
  color: var(--paid-fg);
  border-color: var(--paid-border);
}
.pill-annual {
  background-color: var(--info-bg);
  color: var(--info-fg);
  border-color: var(--info-border);
}
.pill-monthly {
  background-color: var(--root-bg);
  color: var(--root-fg);
  border-color: var(--root-border);
}
.pill-trial {
  background-color: var(--warn-bg);
  color: var(--warn-fg);
  border-color: var(--warn-border);
}

.rfq-key-code {
  font-family: var(--font-mono);
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
  letter-spacing: 0.01em;
}

.rfq-store-chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border-radius: 7px;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
  background-color: var(--accent-soft);
  color: var(--accent);
  border: 1px solid var(--accent-border);
  cursor: pointer;
  transition: background-color var(--dur-micro) var(--ease-out), border-color var(--dur-micro) var(--ease-out);
}
.rfq-store-chip:hover {
  border-color: var(--accent);
}

.rfq-hwid-chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 9px;
  border-radius: 8px;
  font-family: var(--font-mono);
  font-size: 12px;
  font-weight: 700;
  background-color: var(--bg-surface-2);
  color: var(--text-ink-2);
  border: 1px solid var(--border-line);
  cursor: pointer;
  transition: border-color var(--dur-micro) var(--ease-out), color var(--dur-micro) var(--ease-out);
}
.rfq-hwid-chip:hover {
  border-color: var(--accent);
  color: var(--accent);
}

.rfq-icon-btn {
  padding: 5px 6px;
  border-radius: 8px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--text-muted);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color var(--dur-micro) var(--ease-out), color var(--dur-micro) var(--ease-out);
}
.rfq-icon-btn:hover {
  background-color: var(--bg-surface-3);
  color: var(--text-ink);
}

.rfq-btn-secondary {
  height: 36px;
  padding: 0 13px;
  border-radius: 10px;
  border: 1px solid var(--border-line);
  background-color: var(--bg-surface);
  color: var(--text-ink-2);
  font-size: 12.5px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
  transition: background-color var(--dur-micro) var(--ease-out), border-color var(--dur-micro) var(--ease-out), transform var(--dur-micro) var(--ease-out);
}
.rfq-btn-secondary:hover {
  background-color: var(--bg-surface-2);
  border-color: var(--border-hover);
  color: var(--text-ink);
}
.rfq-btn-secondary:active {
  transform: scale(0.98);
}

.rfq-btn-primary {
  height: 40px;
  padding: 0 18px;
  border-radius: 11px;
  border: none;
  background-color: var(--accent);
  color: #ffffff;
  font-size: 13.5px;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  cursor: pointer;
  transition: background-color var(--dur-micro) var(--ease-out), transform var(--dur-micro) var(--ease-out), opacity var(--dur-micro) var(--ease-out);
}
.rfq-btn-primary:hover {
  background-color: var(--accent-hover);
}
.rfq-btn-primary:active {
  transform: scale(0.98);
}
.rfq-btn-primary:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
html.dark .rfq-btn-primary {
  background-color: #1a6b52;
}
html.dark .rfq-btn-primary:hover {
  background-color: #218365;
}

/* ========================================================================= */
/* SKELETON LOADERS & EMPTY / ERROR STATES                                   */
/* ========================================================================= */
.rfq-skeleton {
  position: relative;
  overflow: hidden;
  border-radius: 8px;
  background-color: var(--bg-surface-3);
}
.rfq-skeleton::after {
  content: "";
  position: absolute;
  inset: 0;
  transform: translateX(100%);
  background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.28) 50%, transparent 100%);
  animation: rfqShimmer 1.3s var(--ease-out) infinite;
}
html.dark .rfq-skeleton::after {
  background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.06) 50%, transparent 100%);
}
@keyframes rfqShimmer {
  100% { transform: translateX(-100%); }
}

.rfq-empty-state {
  padding: 44px 20px;
  text-align: center;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  color: var(--text-muted);
}

/* ========================================================================= */
/* PAGINATION BAR (Unified for Cards & Table Views)                          */
/* ========================================================================= */
.rfq-pagination-bar {
  width: 100%;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-line);
  border-radius: var(--radius-xl);
  padding: 12px 16px;
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  align-items: center;
  gap: 12px;
  font-size: 12.5px;
  color: var(--text-muted);
  text-align: right;
}
@media (min-width: 640px) {
  .rfq-pagination-bar {
    grid-template-columns: minmax(0, 1fr) auto;
  }
}
#licensesPaginationControls,
#logsPaginationControls {
  justify-self: end;
}
.rfq-page-btn {
  min-width: 34px;
  height: 34px;
  padding: 0 10px;
  border-radius: 9px;
  border: 1px solid var(--border-line);
  background-color: var(--bg-surface);
  color: var(--text-ink-2);
  font-size: 12.5px;
  font-weight: 700;
  font-family: var(--font-mono);
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  transition: background-color var(--dur-micro) var(--ease-out), border-color var(--dur-micro) var(--ease-out), color var(--dur-micro) var(--ease-out);
}
.rfq-page-btn:hover:not(:disabled):not(.active) {
  background-color: var(--bg-surface-2);
  border-color: var(--border-hover);
}
.rfq-page-btn.active {
  background-color: var(--brand);
  border-color: var(--accent-border);
  color: #ffffff;
}
html.dark .rfq-page-btn.active {
  background-color: #164e3e;
  border-color: var(--accent);
}
.rfq-page-btn:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

/* ========================================================================= */
/* FLOATING ACTION DROPDOWN MENU (Dark + Light Ready)                        */
/* ========================================================================= */
.floating-action-dropdown {
  position: fixed;
  z-index: 99999;
  width: 276px;
  max-height: calc(100vh - 20px);
  overflow-y: auto;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-line);
  border-radius: 14px;
  box-shadow: var(--shadow-lg);
  padding: 6px;
  animation: menuPop 0.16s var(--ease-out);
  pointer-events: auto;
}
@keyframes menuPop {
  0% { opacity: 0; transform: scale(0.96) translateY(-4px); }
  100% { opacity: 1; transform: scale(1) translateY(0); }
}
.menu-item {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: 9px;
  background: transparent;
  border: none;
  text-align: right;
  cursor: pointer;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-ink);
  transition: background-color var(--dur-micro) var(--ease-out), color var(--dur-micro) var(--ease-out);
}
.menu-item:hover {
  background-color: var(--bg-surface-2);
}
.menu-item-sub {
  font-size: 11px;
  color: var(--text-muted);
  font-weight: 500;
  margin-top: 2px;
}
.menu-item.item-danger {
  color: var(--danger-fg);
}
.menu-item.item-danger:hover {
  background-color: var(--danger-bg);
}
.menu-item.item-accent {
  color: var(--accent);
}
.menu-item.item-accent:hover {
  background-color: var(--accent-soft);
}
.menu-section-label {
  font-size: 11px;
  font-weight: 700;
  color: var(--text-subtle);
  padding: 6px 10px 3px;
  text-align: right;
}
.menu-divider-line {
  height: 1px;
  background-color: var(--border-subtle);
  margin: 5px 6px;
}

/* ========================================================================= */
/* CUSTOM SELECT ENGINE (Light & Dark Tokens, Zero Native Select)            */
/* ========================================================================= */
.custom-select-container {
  position: relative;
  width: 100%;
}
.custom-select-trigger {
  width: 100%;
  min-height: 44px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 14px;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-line);
  border-radius: 11px;
  font-size: 13.5px;
  font-weight: 700;
  color: var(--text-ink);
  cursor: pointer;
  text-align: right;
  transition: border-color var(--dur-micro) var(--ease-out), background-color var(--dur-micro) var(--ease-out);
}
.custom-select-trigger:hover {
  border-color: var(--border-hover);
  background-color: var(--bg-surface-2);
}
.custom-select-container.open .custom-select-trigger {
  border-color: var(--accent);
  outline: 2px solid var(--focus-ring);
  outline-offset: -3px;
}
.custom-select-options {
  position: absolute;
  top: calc(100% + 6px);
  bottom: auto;
  left: 0;
  right: 0;
  max-height: 260px;
  overflow-y: auto;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-line);
  border-radius: 13px;
  box-shadow: var(--shadow-lg);
  z-index: 99999;
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.custom-select-container.drop-up .custom-select-options {
  top: auto;
  bottom: calc(100% + 6px);
}
.custom-select-options.hidden {
  display: none !important;
}
.custom-option {
  padding: 9px 12px;
  border-radius: 9px;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-ink-2);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  min-height: 38px;
  flex-shrink: 0;
  transition: background-color var(--dur-micro) var(--ease-out), color var(--dur-micro) var(--ease-out);
}
.custom-option:hover {
  background-color: var(--bg-surface-2);
  color: var(--accent);
}
.custom-option.selected {
  background-color: var(--accent-soft);
  color: var(--accent);
  font-weight: 700;
}

.custom-select-compact .custom-select-trigger {
  min-height: 34px;
  padding: 4px 10px;
  font-size: 12px;
  border-radius: 9px;
  gap: 6px;
}

/* ========================================================================= */
/* MODALS & LOGIN GATE                                                       */
/* ========================================================================= */
.modal-backdrop {
  position: fixed;
  inset: 0;
  background-color: var(--bg-overlay);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  z-index: 9999;
  display: none;
  padding: clamp(14px, 3.5vh, 32px) clamp(12px, 3vw, 24px);
  overflow-y: auto;
  overflow-x: hidden;
  opacity: 0;
  transition: opacity var(--dur-short) var(--ease-out);
}
.modal-backdrop.active {
  display: flex;
  flex-direction: column;
  align-items: center;
  min-height: 100%;
  opacity: 1;
}
.modal-card {
  position: relative;
  margin: auto;
  background-color: var(--bg-surface);
  color: var(--text-ink);
  border-radius: 20px;
  border: 1px solid var(--border-line);
  box-shadow: var(--shadow-lg);
  width: 100%;
  flex-shrink: 0;
  animation: zoomInModal 0.2s var(--ease-out);
}
.modal-card.modal-card-clipped {
  overflow: hidden;
}
@keyframes zoomInModal {
  0% { opacity: 0; transform: scale(0.97) translateY(6px); }
  100% { opacity: 1; transform: scale(1) translateY(0); }
}

/* Login Overlay */
#login-screen.login-overlay {
  display: none;
  position: fixed;
  inset: 0;
  z-index: 99999;
  align-items: center;
  justify-content: center;
  padding: 24px 16px;
  overflow-y: auto;
  background-color: var(--bg-login-backdrop);
  background-image: radial-gradient(rgba(95, 191, 162, 0.08) 1px, transparent 1px);
  background-size: 24px 24px;
}
.login-card {
  background-color: var(--bg-surface);
  color: var(--text-ink);
  border: 1px solid var(--border-line);
  border-radius: 22px;
  padding: 36px 30px 30px;
  width: 100%;
  max-width: 420px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  box-shadow: var(--shadow-lg);
  position: relative;
  text-align: center;
}
.login-logo-box {
  width: 64px;
  height: 64px;
  border-radius: 18px;
  background-color: var(--brand-soft);
  border: 1px solid var(--accent-border);
  padding: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
}
.login-title {
  font-size: 20px;
  font-weight: 800;
  color: var(--text-ink);
  margin-bottom: 4px;
}
.login-subtitle {
  font-size: 13px;
  color: var(--text-muted);
}
.login-error-box {
  padding: 10px 14px;
  border-radius: 11px;
  background-color: var(--danger-bg);
  border: 1px solid var(--danger-border);
  color: var(--danger-fg);
  font-size: 12.5px;
  font-weight: 700;
  text-align: center;
}
.login-form {
  display: flex;
  flex-direction: column;
  gap: 16px;
  text-align: right;
}
.login-label {
  display: block;
  font-size: 12.5px;
  font-weight: 700;
  color: var(--text-ink-2);
  margin-bottom: 7px;
}
.login-input-wrap {
  position: relative;
  display: flex;
  align-items: center;
}
.login-input,
#loginSecretInput {
  width: 100%;
  height: 46px !important;
  padding: 0 14px 0 48px !important;
  direction: rtl !important;
  text-align: right !important;
  font-family: var(--font-body) !important;
}
#loginSecretInput:not(:placeholder-shown) {
  direction: ltr !important;
  text-align: left !important;
  font-family: var(--font-mono) !important;
  letter-spacing: 0.04em;
}
#loginSecretInput::placeholder {
  font-family: var(--font-body) !important;
  direction: rtl !important;
  text-align: right !important;
  letter-spacing: normal !important;
}
.login-pw-toggle {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  background: transparent;
  border: none;
  padding: 6px;
  cursor: pointer;
  color: var(--text-muted);
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
}
.login-pw-toggle:hover {
  color: var(--accent);
}
.login-btn {
  width: 100%;
  height: 46px;
  border-radius: 12px;
  background-color: #006d41;
  color: #ffffff;
  font-size: 14.5px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  border: none;
  cursor: pointer;
  transition: background-color var(--dur-micro) var(--ease-out), transform var(--dur-micro) var(--ease-out);
}
.login-btn:hover {
  background-color: #005734;
}
.login-btn:active {
  transform: scale(0.985);
}
.login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
html.dark .login-btn {
  background-color: #16654e;
}
html.dark .login-btn:hover {
  background-color: #1c7b5f;
}

/* ========================================================================= */
/* TOAST NOTIFICATION                                                        */
/* ========================================================================= */
#toast {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 1000000;
  display: none;
  align-items: center;
  gap: 10px;
  padding: 11px 18px;
  border-radius: 14px;
  font-size: 13px;
  font-weight: 700;
  max-width: min(460px, calc(100vw - 24px));
  box-shadow: var(--shadow-lg);
  animation: toastDrop 0.2s var(--ease-out);
}
#toast.toast-success {
  background-color: #092c24;
  color: #d1fae5;
  border: 1px solid rgba(95, 191, 162, 0.45);
}
#toast.toast-error {
  background-color: #3a1618;
  color: #fecdd3;
  border: 1px solid rgba(248, 113, 113, 0.45);
}
@keyframes toastDrop {
  0% { opacity: 0; transform: translate(-50%, -10px); }
  100% { opacity: 1; transform: translate(-50%, 0); }
}

/* ========================================================================= */
/* ONLINE STORE MODAL SWITCHER & URL PREVIEW                                 */
/* ========================================================================= */
.os-mode-switcher {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 6px;
  padding: 5px;
  background-color: var(--bg-surface-2);
  border: 1px solid var(--border-line);
  border-radius: 13px;
}
.os-mode-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 40px;
  padding: 0 12px;
  border-radius: 9px;
  border: 1px solid transparent;
  font-size: 13px;
  font-weight: 700;
  color: var(--text-muted);
  background: transparent;
  cursor: pointer;
  transition: background-color var(--dur-micro) var(--ease-out), color var(--dur-micro) var(--ease-out), border-color var(--dur-micro) var(--ease-out);
}
.os-mode-btn:hover {
  color: var(--text-ink);
  background-color: var(--bg-surface-3);
}
.os-mode-btn.active-enable {
  background-color: var(--brand);
  color: #ffffff;
  border-color: var(--accent-border);
}
.os-mode-btn.active-disable {
  background-color: var(--danger-bg);
  color: var(--danger-fg);
  border-color: var(--danger-border);
}
.os-url-preview {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  background-color: var(--accent-soft);
  border: 1px solid var(--accent-border);
  border-radius: 12px;
}
.os-slug-input-wrap {
  display: flex;
  align-items: center;
  background-color: var(--bg-surface);
  border: 1px solid var(--border-line);
  border-radius: 11px;
  overflow: hidden;
  transition: border-color var(--dur-micro) var(--ease-out);
}
.os-slug-input-wrap:focus-within {
  border-color: var(--accent);
}
.os-slug-input-wrap.is-invalid {
  border-color: var(--danger-fg);
  background-color: var(--danger-bg);
}
.os-slug-prefix {
  padding: 0 12px;
  height: 44px;
  display: flex;
  align-items: center;
  background-color: var(--bg-surface-2);
  border-right: 1px solid var(--border-line);
  color: var(--text-muted);
  font-family: var(--font-mono);
  font-size: 11.5px;
  font-weight: 700;
  white-space: nowrap;
  flex-shrink: 0;
  user-select: none;
}
.os-slug-input-wrap input {
  border: none !important;
  outline: none !important;
  box-shadow: none !important;
  background: transparent !important;
  height: 44px !important;
  padding: 0 12px !important;
  width: 100%;
  font-family: var(--font-mono) !important;
  font-size: 13.5px !important;
  font-weight: 700 !important;
  color: var(--text-ink) !important;
}

/* ========================================================================= */
/* DARK MODE HARMONY BRIDGE FOR SHARED MODAL & VIEW UTILITIES                */
/* ========================================================================= */
html.dark .modal-card .bg-white,
html.dark .rfq-surface-card .bg-white {
  background-color: var(--bg-surface) !important;
}
html.dark .modal-card .bg-slate-50,
html.dark .modal-card .bg-slate-50\\/60,
html.dark .modal-card .bg-slate-50\\/80,
html.dark .modal-card .bg-slate-100 {
  background-color: var(--bg-surface-2) !important;
}
html.dark .modal-card .border-slate-100,
html.dark .modal-card .border-slate-200,
html.dark .modal-card .border-slate-200\\/80,
html.dark .modal-card .border-slate-200\\/90,
html.dark .modal-card .border-slate-300 {
  border-color: var(--border-line) !important;
}
html.dark .modal-card .text-slate-900,
html.dark .modal-card .text-slate-800 {
  color: var(--text-ink) !important;
}
html.dark .modal-card .text-slate-700,
html.dark .modal-card .text-slate-600 {
  color: var(--text-ink-2) !important;
}
html.dark .modal-card .text-slate-500,
html.dark .modal-card .text-slate-400 {
  color: var(--text-muted) !important;
}
html.dark .modal-card .bg-emerald-50,
html.dark .modal-card .bg-emerald-50\\/70 {
  background-color: var(--paid-bg) !important;
}
html.dark .modal-card .text-emerald-950,
html.dark .modal-card .text-emerald-900,
html.dark .modal-card .text-emerald-800,
html.dark .modal-card .text-emerald-700,
html.dark .modal-card .text-\\[\\#00372d\\],
html.dark .modal-card .text-\\[\\#006d41\\] {
  color: var(--paid-fg) !important;
}
html.dark .modal-card .border-emerald-200,
html.dark .modal-card .border-emerald-200\\/80,
html.dark .modal-card .border-emerald-200\\/90,
html.dark .modal-card .border-emerald-300 {
  border-color: var(--paid-border) !important;
}
html.dark .modal-card .bg-purple-50 {
  background-color: var(--root-bg) !important;
}
html.dark .modal-card .text-purple-900,
html.dark .modal-card .text-purple-700 {
  color: var(--root-fg) !important;
}
html.dark .modal-card .border-purple-200,
html.dark .modal-card .border-purple-200\\/80,
html.dark .modal-card .border-purple-300 {
  border-color: var(--root-border) !important;
}
html.dark .modal-card .bg-blue-50,
html.dark .modal-card .bg-blue-50\\/70 {
  background-color: var(--info-bg) !important;
}
html.dark .modal-card .text-blue-950,
html.dark .modal-card .text-blue-900,
html.dark .modal-card .text-blue-700 {
  color: var(--info-fg) !important;
}
html.dark .modal-card .border-blue-200,
html.dark .modal-card .border-blue-200\\/80,
html.dark .modal-card .border-blue-200\\/90,
html.dark .modal-card .border-blue-300 {
  border-color: var(--info-border) !important;
}
html.dark .modal-card .bg-amber-50,
html.dark .modal-card .bg-amber-50\\/80 {
  background-color: var(--warn-bg) !important;
}
html.dark .modal-card .text-amber-900,
html.dark .modal-card .text-amber-800 {
  color: var(--warn-fg) !important;
}
html.dark .modal-card .border-amber-200 {
  border-color: var(--warn-border) !important;
}
html.dark .modal-card .bg-rose-50 {
  background-color: var(--danger-bg) !important;
}
html.dark .modal-card .text-rose-900,
html.dark .modal-card .text-rose-700,
html.dark .modal-card .text-rose-600 {
  color: var(--danger-fg) !important;
}
html.dark .modal-card .border-rose-200 {
  border-color: var(--danger-border) !important;
}

/* ========================================================================= */
/* REDUCED MOTION FALLBACK (Mandatory Floor #7)                              */
/* ========================================================================= */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
  .rfq-skeleton::after,
  .rfq-splash-bar::after {
    animation: none !important;
    display: none !important;
  }
}
`;
