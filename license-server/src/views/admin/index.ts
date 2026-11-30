import { adminStyles } from './styles.ts';
import { tailwindCompiledCss } from './tailwindCss.ts';
import { adminTemplate } from './template.ts';

/**
 * Assemble and serve the Admin HTML Dashboard
 */
export function serveAdminHtml(): Response {
  const html = `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=5.0, viewport-fit=cover">
  <meta name="color-scheme" content="light dark">
  <meta name="theme-color" id="metaThemeColor" content="#00372d">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <meta name="author" content="ISlam Khaled Ali">
  <meta name="copyright" content="Copyright © 2026 ISlam Khaled Ali. All rights reserved.">
  <title>بوابة رفيق السحابية — إدارة التراخيص والأسطول</title>
  <meta name="description" content="لوحة إدارة تراخيص رفيق POS — إدارة المتاجر السحابية، التحديثات الهوائية، وسجل التدقيق.">
  <link rel="icon" type="image/png" sizes="64x64" href="/admin/assets/logo.png">
  <link rel="apple-touch-icon" href="/admin/assets/logo.png">

  <!-- Google Fonts: Cairo (Display), IBM Plex Sans Arabic & Tajawal (Body), JetBrains Mono (Code/Keys) -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Tajawal:wght@400;500;700;800&family=JetBrains+Mono:wght@500;700&display=swap" rel="stylesheet">

  <!-- Zero-FOUC Theme, Auth & Sidebar Bootstrapper -->
  <script>
    (function() {
      try {
        var root = document.documentElement;
        var savedTheme = localStorage.getItem('rafiq_admin_theme');
        var prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        var useDark = savedTheme === 'dark' || (!savedTheme && prefersDark);
        if (useDark) {
          root.classList.add('dark');
          var meta = document.getElementById('metaThemeColor');
          if (meta) meta.setAttribute('content', '#0e1312');
        }
        var sec = sessionStorage.getItem('rafiq_admin_secret');
        if (sec) {
          root.classList.add('is-auth');
        }
        var isMobile = window.innerWidth < 768;
        var sbState = localStorage.getItem('rafiq_sidebar_collapsed');
        var isCollapsed = !isMobile && (sbState !== null ? (sbState === '1') : (window.innerWidth < 1100));
        if (isCollapsed) {
          root.classList.add('sb-collapsed');
        }
      } catch (_) {}
    })();
  </script>
  <script src="/admin/assets/tailwind.min.js" defer></script>
  <style>
${tailwindCompiledCss}
${adminStyles}
  </style>
</head>
<body class="antialiased">
${adminTemplate}
  <script src="/admin/assets/app.js?v=${Date.now()}"></script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0',
      'Pragma': 'no-cache',
      'Expires': '0',
      'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none';",
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    },
  });
}
