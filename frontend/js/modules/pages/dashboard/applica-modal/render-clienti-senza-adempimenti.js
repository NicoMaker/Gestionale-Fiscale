function renderClientiSenzaAdempimenti(clienti) {
  const container = document.getElementById("clienti-senza-adp-list");
  if (!container) return;

  if (!clienti || clienti.length === 0) {
    container.innerHTML =
      '<div style="text-align:center;padding:20px;color:var(--green);background:color-mix(in srgb, var(--green) 3%, transparent);border-radius:8px">' +
      "✅ Tutti i clienti hanno almeno un adempimento per l'anno " +
      state.anno +
      "!" +
      "</div>";
    return;
  }

  let html =
    '<div style="display:flex;flex-direction:column;gap:12px">' +
    '<div style="font-size:13px;color:var(--orange);padding:8px 12px;background:color-mix(in srgb, var(--orange) 3%, transparent);border-radius:6px">' +
    "⚠️ " +
    '<strong style="font-family:var(--mono)">' +
    clienti.length +
    "</strong>" +
    " clienti senza alcun adempimento</div>" +
    '<div style="display:flex;flex-direction:column;gap:8px">';

  for (let i = 0; i < clienti.length; i++) {
    const c = clienti[i];
    const tipColor = c.tipologia_colore || "#5b8df6";
    const avatar = getAvatar(c.nome);
    html +=
      '<div class="cliente-senza-adp-row" style="display:flex;align-items:center;justify-content:space-between;background:var(--s2);border:1px solid var(--b1);border-radius:10px;padding:12px 16px;gap:12px">' +
      '<div style="display:flex;align-items:center;gap:12px;flex:1">' +
      '<div class="cliente-avatar-sm" style="width:40px;height:40px;border-radius:10px;background:' +
      tipColor +
      "22;border:2px solid " +
      tipColor +
      ';display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px">' +
      avatar +
      "</div>" +
      '<div><div style="font-weight:700;font-size:15px">' +
      escAttr(c.nome) +
      "</div>" +
      '<div style="font-size:12px;color:var(--t2)">' +
      (c.tipologia_codice || "-") +
      " · " +
      (c.email || "nessuna email") +
      "</div></div>" +
      "</div>" +
      '<button class="btn btn-primary btn-sm" onclick="goToClienteScadenzarioDiretto(' +
      c.id +
      ')" style="white-space:nowrap">📅 Vai al Cliente</button>' +
      "</div>";
  }
  html += "</div></div>";
  container.innerHTML = html;
}

function goToClienteScadenzarioDiretto(clienteId) {
  let cliente = null;
  if (state.clienti) {
    for (let i = 0; i < state.clienti.length; i++) {
      if (state.clienti[i].id === clienteId) {
        cliente = state.clienti[i];
        break;
      }
    }
  }
  if (cliente) {
    state.selectedCliente = cliente;
    document.querySelectorAll(".nav-item").forEach(function (x) {
      x.classList.remove("active");
    });
    const nav = document.querySelector('[data-page="scadenzario"]');
    if (nav) nav.classList.add("active");
    renderPage("scadenzario");
  } else {
    state._gotoClienteId = clienteId;
    state._pending = "scadenzario";
    socket.emit("get:clienti", { anno: state.anno });
    document.querySelectorAll(".nav-item").forEach(function (x) {
      x.classList.remove("active");
    });
    const nav2 = document.querySelector('[data-page="scadenzario"]');
    if (nav2) nav2.classList.add("active");
    renderPage("scadenzario");
  }
}

// ─── APPLICA ADEMPIMENTI ──────────────────────────────────────

// ─── MODALITÀ: inserisci o elimina ───────────────────────────
let _applicaModalita = null; // null = nessuna scelta, obbligatorio cliccare
