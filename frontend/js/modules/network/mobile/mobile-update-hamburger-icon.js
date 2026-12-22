"use strict";

/* ─── ICONA HAMBURGER (3 linee ↔ X) ───────────────────────── */
function mobile__updateHamburgerIcon(open) {
  if (!mobile_hamburger) return;
  const svg = mobile_hamburger.querySelector("svg");
  if (!svg) return;

  if (open) {
    // Trasforma in × usando transform CSS inline
    svg.querySelector(".hb-top").setAttribute("x1", "3");
    svg.querySelector(".hb-top").setAttribute("y1", "3");
    svg.querySelector(".hb-top").setAttribute("x2", "15");
    svg.querySelector(".hb-top").setAttribute("y2", "15");

    svg.querySelector(".hb-mid").style.opacity = "0";

    svg.querySelector(".hb-bot").setAttribute("x1", "15");
    svg.querySelector(".hb-bot").setAttribute("y1", "3");
    svg.querySelector(".hb-bot").setAttribute("x2", "3");
    svg.querySelector(".hb-bot").setAttribute("y2", "15");
  } else {
    svg.querySelector(".hb-top").setAttribute("x1", "2");
    svg.querySelector(".hb-top").setAttribute("y1", "4");
    svg.querySelector(".hb-top").setAttribute("x2", "16");
    svg.querySelector(".hb-top").setAttribute("y2", "4");

    svg.querySelector(".hb-mid").style.opacity = "1";

    svg.querySelector(".hb-bot").setAttribute("x1", "2");
    svg.querySelector(".hb-bot").setAttribute("y1", "14");
    svg.querySelector(".hb-bot").setAttribute("x2", "16");
    svg.querySelector(".hb-bot").setAttribute("y2", "14");
  }
}

/* ─── ESPOSIZIONE PUBBLICA ─────────────────────────────────── */
window.mobileSidebar = {
  open: mobile_openSidebar,
  close: mobile_closeSidebar,
  toggle: mobile_toggleSidebar,
  isOpen: () => mobile__sidebarOpen,
};

/* ─── AUTO-INIT ────────────────────────────────────────────── */
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", mobile_init);
} else {
  mobile_init();
}
