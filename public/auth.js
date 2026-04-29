// ============================================================
// auth.js — Shared navbar auth state handler
// Included in every page. Checks session, renders Login or
// user name + Logout in the #navAuth slot.
// ============================================================
(function () {
  'use strict';

  // Pages that do NOT require authentication
  const PUBLIC_PAGES = ['login.html'];
  const currentPage  = window.location.pathname.split('/').pop() || 'index.html';
  const isPublicPage = PUBLIC_PAGES.some(p => currentPage === p);

  async function checkAuth() {
    try {
      const res  = await fetch('/api/auth/status');
      const data = await res.json();

      if (!data.loggedIn && !isPublicPage) {
        window.location.replace('login.html');
        return;
      }

      renderNav(data);
    } catch (_) {
      if (!isPublicPage) {
        window.location.replace('login.html');
      }
    }
  }

  function renderNav(data) {
    const slot = document.getElementById('navAuth');
    if (!slot) return;

    if (data.loggedIn) {
      const name = escHtml(data.user.name || data.user.email);
      slot.innerHTML = `
        <div class="nav-user">
          <span class="nav-username">👤 ${name}</span>
          <button class="btn-nav-logout" onclick="shopLogout()">Logout</button>
        </div>`;
    } else {
      slot.innerHTML = `<a href="login.html" class="btn-nav-login">Login</a>`;
    }
  }

  window.shopLogout = async function () {
    try {
      await fetch('/api/logout', { method: 'POST' });
    } finally {
      window.location.href = 'login.html';
    }
  };

  function escHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
    );
  }

  // Run on DOM ready
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', checkAuth);
  } else {
    checkAuth();
  }
})();
