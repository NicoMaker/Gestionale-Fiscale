function initSearchableMultiSelectFunzioni1(ctx5) {
  ctx5.updateActionsState = function updateActionsState() {
    const total = ctx5.sel.options.length;
    const selectedCount = ctx5.sel.selectedOptions.length;
    ctx5.btnAll.classList.toggle(
      "ss-ms-active",
      total > 0 && selectedCount === total,
    );
    ctx5.btnNone.classList.toggle("ss-ms-active", selectedCount === 0);
  };

  ctx5.getAllOptions = function getAllOptions() {
    return Array.from(ctx5.sel.options).map((o) => ({
      value: o.value,
      text: o.text,
    }));
  };

  ctx5.getSelectedValues = function getSelectedValues() {
    return Array.from(ctx5.sel.selectedOptions).map((o) => o.value);
  };

  ctx5.updateLabel = function updateLabel() {
    const selected = Array.from(ctx5.sel.selectedOptions);
    const label = ctx5.trigger.querySelector(".ss-trigger-label");
    if (selected.length === 0) {
      label.textContent = ctx5.sel.dataset.placeholder || "-- Tutti --";
    } else if (selected.length === 1) {
      label.textContent = selected[0].text;
    } else {
      label.textContent = selected.length + " selezionati";
    }
  };

  ctx5.renderList = function renderList(q) {
    const opts = ctx5.getAllOptions();
    const selectedVals = new Set(ctx5.getSelectedValues());
    const filtered = q
      ? opts.filter((o) => o.text.toLowerCase().includes(q.toLowerCase()))
      : opts;
    ctx5.list.innerHTML = "";
    if (!filtered.length) {
      ctx5.list.innerHTML = `<div style="padding:14px;text-align:center;color:var(--t3);font-size:13px">Nessun risultato</div>`;
      return;
    }
    const frag = document.createDocumentFragment();
    filtered.forEach((o) => {
      const item = document.createElement("div");
      item.className =
        "ss-item" + (selectedVals.has(o.value) ? " ss-selected" : "");
      item.style.cssText = "display:flex;align-items:center;gap:8px";
      item.dataset.value = o.value;
      item.setAttribute("role", "option");
      item.setAttribute("aria-selected", String(selectedVals.has(o.value)));
      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = selectedVals.has(o.value);
      cb.style.cssText = "pointer-events:none;margin:0;flex-shrink:0";
      const txt = document.createElement("span");
      txt.textContent = o.text;
      item.appendChild(cb);
      item.appendChild(txt);
      item.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const opt = Array.from(ctx5.sel.options).find(
          (x) => x.value === o.value,
        );
        if (!opt) return;
        opt.selected = !opt.selected;
        cb.checked = opt.selected;
        item.classList.toggle("ss-selected", opt.selected);
        item.setAttribute("aria-selected", String(opt.selected));
        ctx5.updateLabel();
        ctx5.updateActionsState();
        ctx5.sel.dispatchEvent(new Event("change", { bubbles: true }));
      });
      frag.appendChild(item);
    });
    ctx5.list.appendChild(frag);
    ctx5.updateActionsState();
  };

  ctx5.openPanel = function openPanel() {
    document.querySelectorAll(".ss-panel[data-open]").forEach((p) => {
      if (p !== ctx5.panel) ctx5._closeOtherPanel(p);
    });
    ctx5.panel.style.display = "block";
    ctx5.panel.dataset.open = "1";
    ctx5.trigger.setAttribute("aria-expanded", "true");
    ctx5.trigger.querySelector(".ss-arrow").style.transform = "rotate(180deg)";
    ctx5.trigger.style.borderColor = "var(--accent)";
    if (ctx5.searchInput) ctx5.searchInput.value = "";
    ctx5.renderList("");
    requestAnimationFrame(() => {
      const wrapRect = ctx5.wrap.getBoundingClientRect();
      const panelH = ctx5.panel.offsetHeight;
      const spaceDown = window.innerHeight - wrapRect.bottom;
      if (spaceDown < panelH && wrapRect.top > panelH) {
        ctx5.panel.style.top = "auto";
        ctx5.panel.style.bottom = "calc(100% + 4px)";
      } else {
        ctx5.panel.style.top = "calc(100% + 4px)";
        ctx5.panel.style.bottom = "auto";
      }
      if (ctx5.searchInput) ctx5.searchInput.focus();
    });
  };

  ctx5._closeOtherPanel = function _closeOtherPanel(p) {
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

function initSearchableMultiSelectFunzioni2(ctx5) {
  ctx5.closePanel = function closePanel() {
    ctx5.panel.style.display = "none";
    delete ctx5.panel.dataset.open;
    ctx5.trigger.setAttribute("aria-expanded", "false");
    ctx5.trigger.querySelector(".ss-arrow").style.transform = "rotate(0deg)";
    ctx5.trigger.style.borderColor = "";
  };
}
