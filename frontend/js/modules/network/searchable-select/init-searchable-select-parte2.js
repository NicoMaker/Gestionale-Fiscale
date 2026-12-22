function initSearchableSelectParte2(ctx4) {
  ctx4.trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    ctx4.panel.style.display === "none" ? ctx4.openPanel() : ctx4.closePanel();
  });
  ctx4.trigger.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      ctx4.panel.style.display === "none"
        ? ctx4.openPanel()
        : ctx4.closePanel();
    }
  });
  ctx4.searchInput.addEventListener("input", () =>
    ctx4.renderList(ctx4.searchInput.value),
  );
  ctx4.searchInput.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      ctx4.closePanel();
      ctx4.trigger.focus();
    }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      const items = ctx4.list.querySelectorAll(".ss-item");
      const focused = ctx4.list.querySelector(".ss-item:focus");
      let idx = focused ? Array.from(items).indexOf(focused) : -1;
      idx =
        e.key === "ArrowDown"
          ? Math.min(idx + 1, items.length - 1)
          : Math.max(idx - 1, 0);
      if (items[idx]) items[idx].focus();
    }
  });
  document.addEventListener("click", (e) => {
    const filtroPanel = e.target.closest(
      '.tip-filtro-panel, #tip-filtro-panel, #dash-tip-filtro-panel, #glob-tip-filtro-panel, [id*="tip-filtro-container"]',
    );
    if (!ctx4.wrap.contains(e.target) && !filtroPanel) ctx4.closePanel();
  });
  ctx4.sel._ssRefresh = function () {
    const opt = ctx4.sel.options[ctx4.sel.selectedIndex];
    if (opt)
      ctx4.trigger.querySelector(".ss-trigger-label").textContent = opt.text;
    if (ctx4.panel.dataset.open) ctx4.renderList(ctx4.searchInput.value);
  };
}

// ═══════════════════════════════════════════════════════════════
// SEARCHABLE-SELECT.JS — Widget select ricercabile (singolo e multiplo)
// ═══════════════════════════════════════════════════════════════

// NAV.JS — Navigazione, routing e searchable select
// (versione responsive con supporto hamburger mobile)
// ═══════════════════════════════════════════════════════════════

// ─── SEARCHABLE SELECT ────────────────────────────────────────
function initSearchableSelect(selectId) {
  const ctx4 = { selectId: selectId };
  initSearchableSelectFunzioni1(ctx4);
  const esito1 = initSearchableSelectParte1(ctx4);
  if (esito1 && "v" in esito1) return esito1.v;
  initSearchableSelectParte2(ctx4);
}
