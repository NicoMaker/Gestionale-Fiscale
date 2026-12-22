function initSearchableMultiSelectParte1(ctx5) {
  ctx5.opts = ctx5.opts || {};
  const showSearch = ctx5.opts.showSearch !== false;
  ctx5.sel = document.getElementById(ctx5.selectId);
  if (!ctx5.sel || ctx5.sel.dataset.ssinit) return { v: undefined };
  ctx5.sel.dataset.ssinit = "1";
  ctx5.sel.multiple = true;
  ctx5.sel.style.display = "none";
  if (ctx5.opts.placeholder)
    ctx5.sel.dataset.placeholder = ctx5.opts.placeholder;

  ctx5.wrap = document.createElement("div");
  ctx5.wrap.className = "ss-wrap";
  ctx5.wrap.style.cssText = [
    "position:relative",
    "display:inline-block",
    `min-width:${ctx5.sel.style.minWidth || "160px"}`,
    `max-width:${ctx5.sel.style.maxWidth || "260px"}`,
    `width:${ctx5.sel.style.width || "auto"}`,
  ].join(";");
  ctx5.sel.parentNode.insertBefore(ctx5.wrap, ctx5.sel);
  ctx5.wrap.appendChild(ctx5.sel);

  ctx5.trigger = document.createElement("div");
  ctx5.trigger.className = "ss-trigger input topbar-select";
  ctx5.trigger.setAttribute("tabindex", "0");
  ctx5.trigger.setAttribute("role", "combobox");
  ctx5.trigger.setAttribute("aria-expanded", "false");
  ctx5.trigger.setAttribute("aria-haspopup", "listbox");
  ctx5.trigger.innerHTML = `<span class="ss-trigger-label"></span><span class="ss-arrow" style="font-size:10px;opacity:0.5;flex-shrink:0;transition:transform 0.15s">▼</span>`;
  ctx5.wrap.insertBefore(ctx5.trigger, ctx5.sel);

  ctx5.panel = document.createElement("div");
  ctx5.panel.className = "ss-panel";
  ctx5.panel.setAttribute("role", "listbox");
  ctx5.panel.setAttribute("aria-multiselectable", "true");
  ctx5.wrap.appendChild(ctx5.panel);

  ctx5.searchInput = null;
  if (showSearch) {
    ctx5.searchInput = document.createElement("input");
    ctx5.searchInput.placeholder = "🔍 Cerca...";
    ctx5.searchInput.setAttribute("type", "text");
    ctx5.searchInput.setAttribute("aria-label", "Cerca opzione");
    ctx5.panel.appendChild(ctx5.searchInput);
  }

  ctx5.actionsRow = document.createElement("div");
  ctx5.actionsRow.style.cssText =
    "display:flex;gap:6px;padding:6px 10px;border-bottom:1px solid var(--b1)";
  ctx5.actionsRow.innerHTML =
    '<button type="button" class="btn btn-xs ss-ms-btn" data-ms-all style="font-size:11px;flex:1">✅ Tutti</button>' +
    '<button type="button" class="btn btn-xs ss-ms-btn" data-ms-none style="font-size:11px;flex:1">✕ Nessuno</button>';
  ctx5.panel.appendChild(ctx5.actionsRow);
  ctx5.btnAll = ctx5.actionsRow.querySelector("[data-ms-all]");
  ctx5.btnNone = ctx5.actionsRow.querySelector("[data-ms-none]");

  ctx5.list = document.createElement("div");
  ctx5.list.style.maxHeight = "240px";
  ctx5.list.style.overflowY = "auto";
  ctx5.panel.appendChild(ctx5.list);
}

function initSearchableMultiSelectParte2(ctx5) {
  ctx5.actionsRow
    .querySelector("[data-ms-all]")
    .addEventListener("click", (e) => {
      e.stopPropagation();
      Array.from(ctx5.sel.options).forEach((o) => (o.selected = true));
      ctx5.updateLabel();
      ctx5.renderList(ctx5.searchInput ? ctx5.searchInput.value : "");
      ctx5.updateActionsState();
      ctx5.sel.dispatchEvent(new Event("change", { bubbles: true }));
    });
  ctx5.actionsRow
    .querySelector("[data-ms-none]")
    .addEventListener("click", (e) => {
      e.stopPropagation();
      Array.from(ctx5.sel.options).forEach((o) => (o.selected = false));
      ctx5.updateLabel();
      ctx5.renderList(ctx5.searchInput ? ctx5.searchInput.value : "");
      ctx5.updateActionsState();
      ctx5.sel.dispatchEvent(new Event("change", { bubbles: true }));
    });

  ctx5.trigger.addEventListener("click", (e) => {
    e.stopPropagation();
    ctx5.panel.style.display === "none" ? ctx5.openPanel() : ctx5.closePanel();
  });
}

function initSearchableMultiSelectParte3(ctx5) {
  ctx5.trigger.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      ctx5.panel.style.display === "none"
        ? ctx5.openPanel()
        : ctx5.closePanel();
    }
    if (e.key === "Escape") ctx5.closePanel();
  });
  if (ctx5.searchInput) {
    ctx5.searchInput.addEventListener("input", () =>
      ctx5.renderList(ctx5.searchInput.value),
    );
    ctx5.searchInput.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        ctx5.closePanel();
        ctx5.trigger.focus();
      }
    });
  }
  document.addEventListener("click", (e) => {
    if (!ctx5.wrap.contains(e.target)) ctx5.closePanel();
  });

  ctx5.sel._ssRefresh = function () {
    ctx5.updateLabel();
    ctx5.updateActionsState();
    if (ctx5.panel.dataset.open)
      ctx5.renderList(ctx5.searchInput ? ctx5.searchInput.value : "");
  };
  ctx5.updateLabel();
  ctx5.updateActionsState();
}

// ─── SELECT MULTIPLO RICERCABILE (checkbox, non si chiude al click) ───
// Usato ovunque si debba scegliere PIÙ DI UN adempimento da un elenco
// (es. filtro adempimenti nello scadenzario cliente).
// opts.showSearch = false → nasconde la barra "🔍 Cerca..." interna al
// pannello (usato es. per il selettore multiplo di clienti).
// opts.placeholder → testo mostrato nel trigger quando nulla è selezionato.
function initSearchableMultiSelect(selectId, opts) {
  const ctx5 = { opts: opts, selectId: selectId };
  initSearchableMultiSelectFunzioni1(ctx5);
  initSearchableMultiSelectFunzioni2(ctx5);
  const esito2 = initSearchableMultiSelectParte1(ctx5);
  if (esito2 && "v" in esito2) return esito2.v;
  initSearchableMultiSelectParte2(ctx5);
  initSearchableMultiSelectParte3(ctx5);
}

// Codice a livello di modulo
window.initSearchableSelect = initSearchableSelect;

window.initSearchableMultiSelect = initSearchableMultiSelect;
