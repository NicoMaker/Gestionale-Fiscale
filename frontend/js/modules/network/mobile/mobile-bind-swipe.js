"use strict";

/* ─── SWIPE ────────────────────────────────────────────────── */
function mobile__bindSwipe() {
  let startX = 0,
    startY = 0,
    startTime = 0;
  let tracking = false;

  document.addEventListener(
    "touchstart",
    (e) => {
      if (!mobile_isMobile()) return;
      const touch = e.touches[0];
      startX = touch.clientX;
      startY = touch.clientY;
      startTime = Date.now();

      // Swipe-open: solo se inizia nel bordo sinistro
      if (!mobile__sidebarOpen && startX <= mobile_SWIPE_OPEN_ZONE) {
        tracking = true;
      }
      // Swipe-close: qualsiasi punto quando sidebar è aperta
      if (mobile__sidebarOpen) {
        tracking = true;
      }
    },
    { passive: true },
  );

  document.addEventListener(
    "touchend",
    (e) => {
      if (!mobile_isMobile() || !tracking) return;
      tracking = false;

      const touch = e.changedTouches[0];
      const dx = touch.clientX - startX;
      const dy = touch.clientY - startY;
      const dt = Date.now() - startTime;
      const velocity = Math.abs(dx) / dt;

      // Ignora swipe prevalentemente verticali
      if (Math.abs(dy) > Math.abs(dx) * 1.2) return;

      const isFast = velocity > mobile_SWIPE_VELOCITY;

      if (
        !mobile__sidebarOpen &&
        dx > 0 &&
        (dx > mobile_SWIPE_THRESHOLD || isFast)
      ) {
        mobile_openSidebar();
      } else if (
        mobile__sidebarOpen &&
        dx < 0 &&
        (Math.abs(dx) > mobile_SWIPE_THRESHOLD || isFast)
      ) {
        mobile_closeSidebar();
      }
    },
    { passive: true },
  );
}

/* ─── HELPERS ──────────────────────────────────────────────── */
function mobile_isMobile() {
  return window.innerWidth <= mobile_MOBILE_BP;
}

/* ─── OPEN / CLOSE / TOGGLE ────────────────────────────────── */
function mobile_openSidebar() {
  mobile__setSidebarOpen(true);
}

function mobile_closeSidebar() {
  mobile__setSidebarOpen(false);
}

function mobile_toggleSidebar() {
  mobile__setSidebarOpen(!mobile__sidebarOpen);
}

/**
 * _setSidebarOpen(open, instant)
 * @param {boolean} open    - true = apri, false = chiudi
 * @param {boolean} instant - se true salta le transizioni CSS
 */
function mobile__setSidebarOpen(open, instant) {
  mobile__sidebarOpen = open;

  if (instant) {
    mobile_sidebar.style.transition = "none";
    mobile_overlay.style.transition = "none";
  }

  if (open) {
    mobile_sidebar.classList.add("open");
    mobile_overlay.classList.add("visible");
    document.body.style.overflow = "hidden"; // blocca scroll body
  } else {
    mobile_sidebar.classList.remove("open");
    mobile_overlay.classList.remove("visible");
    document.body.style.overflow = ""; // ripristina scroll
  }

  if (mobile_hamburger) {
    mobile_hamburger.setAttribute("aria-expanded", open ? "true" : "false");
    mobile_hamburger.setAttribute(
      "aria-label",
      open ? "Chiudi menu" : "Apri menu",
    );
    mobile__updateHamburgerIcon(open);
  }

  if (instant) {
    // Forza reflow poi ripristina le transizioni
    // eslint-disable-next-line no-unused-expressions
    mobile_sidebar.offsetHeight;
    mobile_overlay.offsetHeight;
    mobile_sidebar.style.transition = "";
    mobile_overlay.style.transition = "";
  }
}
