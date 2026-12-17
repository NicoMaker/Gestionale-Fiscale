// ═══════════════════════════════════════════════════════════════
// APPUNTI.JS — Gestione Scadenze Studio
// ═══════════════════════════════════════════════════════════════

let appuntiFilter = {
  search: "",
  completato: "",
  priorita: "tutte",
  id_cliente: [], // array di id cliente (multi‑select)
};

// ─── ICONE STATO (SVG) ────────────────────────────────────────
function appuntoStatoIcon(done, size) {
  size = size || 24;
  return done
    ? `<span class="st-tile st-done" style="--s:${size}px" title="Completato"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>`
    : `<span class="st-tile st-todo" style="--s:${size}px" title="Da fare"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5" stroke-dasharray="2.6 3.2"/><path d="M12 7.5V12l3 2"/></svg></span>`;
}

function setAppuntoStato(v) {
  v = v ? 1 : 0;
  const hid = document.getElementById("appunto-completato");
  if (hid) hid.value = v;
  const seg = document.getElementById("appunto-stato-seg");
  if (!seg) return;
  seg.innerHTML = [0, 1]
    .map(
      (x) =>
        `<button type="button" class="st-opt ${x === v ? "on on-" + x : ""}" onclick="setAppuntoStato(${x})">${appuntoStatoIcon(x === 1, 20)}<span>${x ? "Completato" : "Da fare"}</span></button>`,
    )
    .join("");
}

window.setAppuntoStato = setAppuntoStato;

window.appuntoStatoIcon = appuntoStatoIcon;

function renderAppuntiPage() {
  console.log("📝 renderAppuntiPage chiamata");
  const content = document.getElementById("content");
  if (!content) {
    console.error("❌ Elemento #content non trovato");
    return;
  }

  content.innerHTML = `<div class="empty"><div class="empty-icon">📝</div><p>Caricamento scadenze studio...</p></div>`;

  if (state.clienti && state.clienti.length > 0) {
    console.log("✅ Clienti già caricati:", state.clienti.length);
    renderAppuntiTopbar();
    socket.emit("get:appunti", appuntiFilter);
  } else {
    console.log("⏳ Caricamento clienti...");
    socket.emit("get:clienti", { anno: state.anno });
    socket.once("res:clienti", (data) => {
      if (data.success) {
        state.clienti = data.data;
        console.log("✅ Clienti caricati:", state.clienti.length);
        renderAppuntiTopbar();
        socket.emit("get:appunti", appuntiFilter);
      } else {
        console.error("❌ Errore caricamento clienti:", data.error);
        content.innerHTML = `<div class="empty"><div class="empty-icon">❌</div><p>Errore caricamento clienti</p></div>`;
      }
    });
  }
}

function renderAppuntiTopbar() {
  const topbarActions = document.getElementById("topbar-actions");
  if (!topbarActions) return;

  topbarActions.innerHTML = `
    <div class="search-wrap" style="width:200px">
      <span class="search-icon">🔍</span>
      <input class="input" id="appunti-search" placeholder="Cerca scadenza o contenuto..." oninput="filterAppunti()" style="font-size:13px">
    </div>
    <select class="select" id="appunti-filtro-completato" onchange="filterAppunti()" style="width:130px">
      <option value="">📋 Tutti</option>
      <option value="0">☐ Da fare</option>
      <option value="1">✅ Completati</option>
    </select>
    <select class="select" id="appunti-filtro-priorita" onchange="filterAppunti()" style="width:130px">
      <option value="tutte">🏷️ Tutte priorità</option>
      <option value="alta">🔴 Alta</option>
      <option value="media">🟡 Media</option>
      <option value="bassa">🟢 Bassa</option>
    </select>
    <select class="select topbar-select" id="appunti-filtro-cliente" multiple onchange="filterAppunti()" title="Filtra per uno o più clienti" style="min-width:200px;max-width:260px" data-placeholder="👥 Tutti i clienti">
      ${state.clienti.map((c) => `<option value="${c.id}" ${(appuntiFilter.id_cliente || []).includes(String(c.id)) ? "selected" : ""}>${escAttr(c.nome)}</option>`).join("")}
    </select>
    <button class="btn btn-primary" onclick="openNuovoAppunto()">+ Scadenza</button>
    <button class="btn btn-print btn-sm" onclick="window.print()">🖨️</button>

    <br />
    <br />
  `;

  if (typeof initSearchableMultiSelect === "function") {
    initSearchableMultiSelect("appunti-filtro-cliente", {
      showSearch: true,
      placeholder: "👥 Tutti i clienti",
    });
  }
}
