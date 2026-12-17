function renderCestinoTabellaParte3(ctx6) {
  const bulkBar = ctx6.qualcunoSelezionato
    ? `
    <div id="cestino-bulk-bar" style="
      display:flex;align-items:center;gap:10px;
      background:var(--bg);border:1.5px solid var(--accent,#2563eb);
      border-radius:8px;padding:8px 14px;margin-bottom:12px;
      box-shadow:0 1px 6px rgba(37,99,235,0.08);
    ">
      <span style="font-size:13px;font-weight:600;color:var(--accent,#2563eb)">
        ${cestinoSelezione.size} selezionat${cestinoSelezione.size === 1 ? "o" : "i"}
      </span>
      <span style="color:var(--text2);font-size:12px">
        (${ctx6.selezionatiRipristinabili.length} ripristinabil${ctx6.selezionatiRipristinabili.length === 1 ? "e" : "i"})
      </span>
      <div style="flex:1"></div>
      ${
        ctx6.selezionatiRipristinabili.length > 0
          ? `
        <button class="btn btn-sm btn-primary" onclick="ripristinaBulk()" style="font-size:12px">
          ↩️ Ripristina selezionati (${ctx6.selezionatiRipristinabili.length})
        </button>`
          : ""
      }
      <button class="btn btn-sm btn-danger" onclick="eliminaBulk()" style="font-size:12px">
        🗑️ Elimina selezionati (${cestinoSelezione.size})
      </button>
      <button class="btn btn-sm btn-secondary" onclick="deselezionaTutti()" style="font-size:12px">✕ Deseleziona</button>
    </div>`
    : "";

  ctx6.container.innerHTML = `
    <div style="margin-bottom:12px;display:flex;align-items:center;gap:12px;flex-wrap:wrap">
      <span style="font-size:13px;color:var(--text2)">${ctx6.filteredData.length} element${ctx6.filteredData.length === 1 ? "o" : "i"}${cestinoFiltro.tabelle.size > 0 ? " (filtrati)" : " nel cestino"}</span>
      <span style="font-size:12px;color:var(--text3)">· Gli elementi vengono eliminati automaticamente dopo 15 giorni</span>
      <div style="flex:1"></div>
      ${
        ctx6.tuttiRipristinabili.length > 0
          ? `
        <button class="btn btn-sm btn-primary" onclick="ripristinaTutto()" style="font-size:12px" title="Ripristina tutti gli elementi che è possibile ripristinare">
          ↩️ Ripristina tutto (${ctx6.tuttiRipristinabili.length})
        </button>`
          : ""
      }
    </div>
    ${bulkBar}
    <div class="table-wrap">
      <table class="table">
        <thead>
          <tr>
            <th style="width:32px;padding:8px 4px 8px 12px">
              <input type="checkbox" id="cestino-check-all"
                onchange="toggleSelezioneAll(this.checked)"
                ${ctx6.tuttiSelezionati ? "checked" : ""}
                style="width:15px;height:15px;cursor:pointer;accent-color:var(--accent,#2563eb)">
            </th>
            <th style="width:130px">Tipo</th>
            <th>Nome / Dettaglio</th>
            <th style="width:160px">Eliminato il</th>
            <th style="width:160px">Scade tra</th>
            <th style="width:220px">Azioni</th>
          </tr>
        </thead>
        <tbody>${ctx6.rows}</tbody>
      </table>
    </div>
    <style>
      .cestino-row-selected { background: color-mix(in srgb, var(--accent, #2563eb) 6%, transparent) !important; }
      [data-theme="dark"] .cestino-row-selected { 
        background: color-mix(in srgb, var(--accent, #4f8ef7) 12%, var(--s0, #161b22)) !important; 
      }
    </style>`;
}

function renderCestinoTabella(container, filteredData) {
  const ctx6 = { filteredData: filteredData, container: container };
  const esito3 = renderCestinoTabellaParte1(ctx6);
  if (esito3 && "v" in esito3) return esito3.v;
  renderCestinoTabellaParte2(ctx6);
  renderCestinoTabellaParte3(ctx6);
}

// ── Selezione ──────────────────────────────────────────────────

// ═══════════════════════════════════════════════════════════════
// CESTINO.JS — Pagina Cestino con ripristino, eliminazione, selezione bulk
// ═══════════════════════════════════════════════════════════════

let cestinoData = [];

let cestinoFiltro = { tabelle: new Set(), search: "" };

let cestinoSelezione = new Set();

let cestinoTicker = null; // ← ticker per aggiornamento automatico badge

const TABELLA_LABELS = {
  clienti: { label: "Cliente", icon: "👥" },
  adempimenti: { label: "Adempimento", icon: "📋" },
  adempimenti_cliente: { label: "Riga Scadenzario", icon: "📅" },
  appunti: { label: "Scadenza Studio", icon: "🗒️" },
  pagina_bianca: { label: "Nota", icon: "📝" },
};

const CESTINO_TIPI = [
  { value: "clienti", label: "Clienti", icon: "👥" },
  { value: "adempimenti", label: "Adempimenti", icon: "📋" },
  { value: "adempimenti_cliente", label: "Righe Scadenzario", icon: "📅" },
  { value: "appunti", label: "Scadenze Studio", icon: "🗒️" },
  { value: "pagina_bianca", label: "Note", icon: "📝" },
];

socket.on("res:cestino", ({ success, data, error }) => {
  if (state.page !== "cestino") return;
  const container = document.getElementById("cestino-content");
  if (!container) return;

  if (!success) {
    container.innerHTML = `<div class="empty"><div class="empty-icon">❌</div><p>Errore: ${error}</p></div>`;
    return;
  }

  cestinoData = data || [];
  const idSet = new Set(cestinoData.map((i) => i.id));
  for (const id of cestinoSelezione) {
    if (!idSet.has(id)) cestinoSelezione.delete(id);
  }
  renderCestinoTabella(container, getCestinoDataFiltrato());
});

// ── Quando il server elimina elementi scaduti a mezzanotte (cron),
// questo broadcast fa ricaricare i dati automaticamente su tutti i client
// che hanno il cestino aperto — senza che l'utente faccia refresh.
socket.on("broadcast:cestino_updated", () => {
  if (state.page === "cestino") {
    socket.emit("get:cestino", {
      search: cestinoFiltro.search || undefined,
    });
  }
});
