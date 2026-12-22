function onPaginaBiancaClientiSearch() {
  const searchInput = document.getElementById("pb-cliente-search-input");
  if (searchInput) {
    paginaBiancaClientiSearchTerm = searchInput.value;
    filterClientiSelect(paginaBiancaClientiSearchTerm);
  }
}

function onPaginaBiancaClienteSelectChange() {
  const select = document.getElementById("pb-filtro-cliente-select");
  if (select) {
    paginaBiancaFilter.id_cliente = Array.from(
      select.selectedOptions || [],
    ).map((o) => o.value);
    loadPaginaBiancaAppunti();
  }
}

function pbClienteSelectHtml() {
  const ids = paginaBiancaFilter.id_cliente || [];
  return `
    <label style="font-size: 12px; font-weight: 700; color: var(--text2); text-transform: uppercase;">Clienti</label>
    <div style="position: relative;">
      <select id="pb-filtro-cliente-select" class="select topbar-select" multiple style="margin-top: 0px; min-width: 260px; max-width: 360px;" onchange="onPaginaBiancaClienteSelectChange()" title="Filtra per uno o più clienti" data-placeholder="👥 Tutti i clienti">
        ${(state.clienti || [])
          .map(
            (c) =>
              `<option value="${c.id}" ${ids.includes(String(c.id)) ? "selected" : ""}>${escAttr(c.nome)} (${c.tipologia_codice || "-"})</option>`,
          )
          .join("")}
      </select>
    </div>
  `;
}

function initPbClienteMultiSelect() {
  if (typeof initSearchableMultiSelect === "function") {
    initSearchableMultiSelect("pb-filtro-cliente-select", {
      showSearch: true,
      placeholder: "👥 Tutti i clienti",
    });
  }
}

function renderClientiSelectWithSearch() {
  const wrapper = document.getElementById("pb-cliente-select-wrapper");
  if (!wrapper || !state.clienti) return;
  wrapper.innerHTML = pbClienteSelectHtml();
  initPbClienteMultiSelect();
}

// ═══════════════════════════════════════════════════════════════
// FUNZIONI PER LA RICERCA CLIENTI NEL DROPDOWN (MODALE)
// ═══════════════════════════════════════════════════════════════
function filterModalClientiSelect() {
  const searchInput = document.getElementById("pb-modal-cliente-search");
  const select = document.getElementById("pb-id-cliente");
  if (!searchInput || !select) return;

  const searchTerm = (searchInput.value || "").toLowerCase().trim();
  const options = select.querySelectorAll("option");
  let visibleCount = 0;

  options.forEach((opt) => {
    if (opt.value === "") {
      opt.style.display = "";
      return;
    }
    const text = (opt.textContent || "").toLowerCase();
    if (searchTerm === "" || text.includes(searchTerm)) {
      opt.style.display = "";
      visibleCount++;
    } else {
      opt.style.display = "none";
    }
  });

  if (visibleCount === 1 && searchTerm !== "" && select.value === "") {
    for (let i = 0; i < options.length; i++) {
      const opt = options[i];
      if (opt.value !== "" && opt.style.display !== "none") {
        select.value = opt.value;
        break;
      }
    }
  }

  // Riporta sempre lo scroll della lista in cima dopo il filtraggio
  select.scrollTop = 0;
}

function onModalClientiSearchInput() {
  filterModalClientiSelect();
}
