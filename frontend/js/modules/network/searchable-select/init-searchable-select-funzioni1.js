function initSearchableSelectFunzioni1(ctx4) {
  ctx4.getAllOptions = function getAllOptions() {
    return Array.from(ctx4.sel.options).map((o) => ({
      value: o.value,
      text: o.text,
    }));
  };

  ctx4.renderList = function renderList(q) {
    const opts = ctx4.getAllOptions();
    const filtered = q
      ? opts.filter((o) => o.text.toLowerCase().includes(q.toLowerCase()))
      : opts;
    ctx4.list.innerHTML = "";
    if (!filtered.length) {
      ctx4.list.innerHTML = `<div style="padding:14px;text-align:center;color:var(--t3);font-size:13px">Nessun risultato</div>`;
      return;
    }
    const frag = document.createDocumentFragment();
    filtered.forEach((o) => {
      const item = document.createElement("div");
      item.className =
        "ss-item" +
        (String(o.value) === String(ctx4.sel.value) ? " ss-selected" : "");
      item.dataset.value = o.value;
      item.setAttribute("role", "option");
      item.setAttribute(
        "aria-selected",
        String(o.value) === String(ctx4.sel.value),
      );
      item.textContent = o.text;
      item.addEventListener("click", () => {
        ctx4.sel.value = o.value;
        ctx4.sel.dispatchEvent(new Event("change", { bubbles: true }));
        ctx4.trigger.querySelector(".ss-trigger-label").textContent = o.text;
        ctx4.closePanel();
      });
      frag.appendChild(item);
    });
    ctx4.list.appendChild(frag);
  };

  ctx4.closePanel = function closePanel() {
    ctx4.panel.style.display = "none";
    delete ctx4.panel.dataset.open;
    ctx4.trigger.setAttribute("aria-expanded", "false");
    ctx4.trigger.querySelector(".ss-arrow").style.transform = "rotate(0deg)";
    ctx4.trigger.style.borderColor = "";
  };

  ctx4.openPanel = function openPanel() {
    document.querySelectorAll(".ss-panel[data-open]").forEach((p) => {
      if (p !== ctx4.panel) ctx4._closeOtherPanel(p);
    });
    ctx4.panel.style.display = "block";
    ctx4.panel.dataset.open = "1";
    ctx4.trigger.setAttribute("aria-expanded", "true");
    ctx4.trigger.querySelector(".ss-arrow").style.transform = "rotate(180deg)";
    ctx4.trigger.style.borderColor = "var(--accent)";
    ctx4.searchInput.value = "";
    ctx4.renderList("");
    requestAnimationFrame(() => {
      const wrapRect = ctx4.wrap.getBoundingClientRect();
      const panelH = ctx4.panel.offsetHeight;
      const spaceDown = window.innerHeight - wrapRect.bottom;
      if (spaceDown < panelH && wrapRect.top > panelH) {
        ctx4.panel.style.top = "auto";
        ctx4.panel.style.bottom = "calc(100% + 4px)";
      } else {
        ctx4.panel.style.top = "calc(100% + 4px)";
        ctx4.panel.style.bottom = "auto";
      }
      ctx4.searchInput.focus();
    });
  };

  ctx4._closeOtherPanel = function _closeOtherPanel(p) {
    p.style.display = "none";
    delete p.dataset.open;
    const ow = p.closest(".ss-wrap");
    if (ow) {
      const ot = ow.querySelector(".ss-trigger");
      if (ot) {
        ot.setAttribute("aria-expanded", "false");
        const arr = ot.querySelector(".ss-arrow");
        if (arr) arr.style.transform = "rotate(0deg)";
        ot.style.borderColor = "";
      }
    }
  };
}

function initSearchableSelectParte1(ctx4) {
  ctx4.sel = document.getElementById(ctx4.selectId);
  if (!ctx4.sel || ctx4.sel.dataset.ssinit) return { v: undefined };
  ctx4.sel.dataset.ssinit = "1";
  ctx4.sel.style.display = "none";

  ctx4.wrap = document.createElement("div");
  ctx4.wrap.className = "ss-wrap";
  ctx4.wrap.style.cssText = [
    "position:relative",
    "display:inline-block",
    `min-width:${ctx4.sel.style.minWidth || "160px"}`,
    `max-width:${ctx4.sel.style.maxWidth || "260px"}`,
    `width:${ctx4.sel.style.width || "auto"}`,
  ].join(";");
  ctx4.sel.parentNode.insertBefore(ctx4.wrap, ctx4.sel);
  ctx4.wrap.appendChild(ctx4.sel);

  ctx4.trigger = document.createElement("div");
  ctx4.trigger.className = "ss-trigger input topbar-select";
  ctx4.trigger.setAttribute("tabindex", "0");
  ctx4.trigger.setAttribute("role", "combobox");
  ctx4.trigger.setAttribute("aria-expanded", "false");
  ctx4.trigger.setAttribute("aria-haspopup", "listbox");
  ctx4.trigger.innerHTML = `<span class="ss-trigger-label">${ctx4.sel.options[ctx4.sel.selectedIndex]?.text || "-- Seleziona --"}</span><span class="ss-arrow" style="font-size:10px;opacity:0.5;flex-shrink:0;transition:transform 0.15s">▼</span>`;
  ctx4.wrap.insertBefore(ctx4.trigger, ctx4.sel);

  ctx4.panel = document.createElement("div");
  ctx4.panel.className = "ss-panel";
  ctx4.panel.setAttribute("role", "listbox");
  ctx4.wrap.appendChild(ctx4.panel);

  ctx4.searchInput = document.createElement("input");
  ctx4.searchInput.placeholder = "🔍 Cerca...";
  ctx4.searchInput.setAttribute("type", "text");
  ctx4.searchInput.setAttribute("aria-label", "Cerca opzione");
  ctx4.panel.appendChild(ctx4.searchInput);

  ctx4.list = document.createElement("div");
  ctx4.list.style.maxHeight = "280px";
  ctx4.list.style.overflowY = "auto";
  ctx4.panel.appendChild(ctx4.list);
}
