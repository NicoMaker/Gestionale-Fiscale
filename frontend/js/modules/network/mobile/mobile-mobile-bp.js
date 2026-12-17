"use strict";

// ═══════════════════════════════════════════════════════════════
// MOBILE.JS — Gestione menu hamburger e sidebar mobile
//
// Responsabilità:
//   • Crea il bottone hamburger e l'overlay nel DOM
//   • Apre / chiude la sidebar su mobile (≤ 768px)
//   • Chiude la sidebar cliccando fuori (overlay)
//   • Chiude la sidebar premendo Escape
//   • Chiude la sidebar dopo aver selezionato una voce nav
//   • Swipe-to-open / swipe-to-close (touch)
//   • Si disattiva automaticamente sopra i 768px
// ═══════════════════════════════════════════════════════════════

/* ─── COSTANTI ─────────────────────────────────────────────── */
const mobile_MOBILE_BP = 768; // breakpoint px (deve corrispondere al CSS)

const mobile_SWIPE_OPEN_ZONE = 24; // px dal bordo sinistro che attiva lo swipe-open

const mobile_SWIPE_THRESHOLD = 60; // px di swipe minimo per aprire/chiudere

const mobile_SWIPE_VELOCITY = 0.3; // px/ms minima per considerare lo swipe veloce

/* ─── STATO ────────────────────────────────────────────────── */
let mobile__sidebarOpen = false;

/* ─── ELEMENTI ─────────────────────────────────────────────── */
let mobile_sidebar, mobile_overlay, mobile_hamburger;

/* ─── INIT ─────────────────────────────────────────────────── */
function mobile_init() {
  mobile_sidebar = document.querySelector(".sidebar");
  if (!mobile_sidebar) return;

  mobile__createOverlay();
  mobile__createHamburger();
  mobile__bindNavItems();
  mobile__bindKeyboard();
  mobile__bindSwipe();
  mobile__bindResize();
}

/* ─── CREA OVERLAY ─────────────────────────────────────────── */
function mobile__createOverlay() {
  mobile_overlay = document.querySelector(".sidebar-overlay");
  if (!mobile_overlay) {
    mobile_overlay = document.createElement("div");
    mobile_overlay.className = "sidebar-overlay";
    document.body.appendChild(mobile_overlay);
  }
  mobile_overlay.addEventListener("click", mobile_closeSidebar);
}

/* ─── CREA HAMBURGER ───────────────────────────────────────── */
function mobile__createHamburger() {
  mobile_hamburger = document.querySelector(".hamburger");
  if (!mobile_hamburger) {
    mobile_hamburger = document.createElement("button");
    mobile_hamburger.className = "hamburger";
    mobile_hamburger.setAttribute("aria-label", "Apri menu");
    mobile_hamburger.setAttribute("aria-expanded", "false");
    mobile_hamburger.setAttribute("type", "button");

    // SVG a tre linee / X
    mobile_hamburger.innerHTML = `
        <svg viewBox="0 0 18 18" xmlns="http://www.w3.org/2000/svg">
          <line x1="2" y1="4"  x2="16" y2="4"  class="hb-top"/>
          <line x1="2" y1="9"  x2="16" y2="9"  class="hb-mid"/>
          <line x1="2" y1="14" x2="16" y2="14" class="hb-bot"/>
        </svg>`;

    // Inserisce il hamburger come primo figlio della topbar
    const topbar = document.querySelector(".topbar");
    if (topbar) topbar.insertBefore(mobile_hamburger, topbar.firstChild);
    else document.body.appendChild(mobile_hamburger);
  }

  mobile_hamburger.addEventListener("click", mobile_toggleSidebar);
}

/* ─── BIND VOCI NAV ────────────────────────────────────────── */
// Chiude la sidebar quando l'utente tocca una voce su mobile
function mobile__bindNavItems() {
  document.querySelectorAll(".nav-item").forEach((el) => {
    el.addEventListener("click", () => {
      if (mobile_isMobile()) mobile_closeSidebar();
    });
  });
}

/* ─── KEYBOARD ─────────────────────────────────────────────── */
function mobile__bindKeyboard() {
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && mobile__sidebarOpen && mobile_isMobile())
      mobile_closeSidebar();
  });
}

/* ─── RESIZE ───────────────────────────────────────────────── */
function mobile__bindResize() {
  let _resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(_resizeTimer);
    _resizeTimer = setTimeout(() => {
      if (!mobile_isMobile() && mobile__sidebarOpen) {
        // Torna a desktop: rimuovi stato mobile senza animazione
        mobile__setSidebarOpen(false, true);
      }
    }, 150);
  });
}
