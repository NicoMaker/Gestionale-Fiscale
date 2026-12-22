function _renderApplicaTipFiltroPanel() {
  const panel = document.getElementById("applica-tip-filtro-panel");
  if (!panel) return;

  const clientiFiltrati = _getApplicaClientiFiltrati();
  const tipMap = {};
  clientiFiltrati.forEach(function (c) {
    const tc = c.tipologia_codice || "?";
    if (!tipMap[tc]) {
      const info =
        (typeof TIPOLOGIE_INFO !== "undefined" && TIPOLOGIE_INFO[tc]) || {};
      tipMap[tc] = {
        color: c.tipologia_colore || info.color || "#5b8df6",
        icon: info.icon || "📋",
        desc: info.desc || tc,
        count: 0,
      };
    }
    tipMap[tc].count++;
  });

  const tuttiActive = _applicaTipFiltro.size === 0;
  let html =
    '<div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:8px 10px;background:var(--surface2);border:1px solid var(--border);border-radius:8px;margin-bottom:8px">' +
    '<span style="font-size:11px;font-weight:700;color:var(--text3);text-transform:uppercase;letter-spacing:.06em;margin-right:2px">🏷️ Tipologia:</span>';

  html +=
    '<button onclick="event.stopPropagation();_applicaSetTipFiltro(null)" style="padding:3px 10px;border-radius:20px;font-size:12px;font-weight:700;cursor:pointer;border:1px solid ' +
    (tuttiActive ? "var(--accent)" : "var(--border)") +
    ";background:" +
    (tuttiActive ? "var(--accent)" : "var(--surface3)") +
    ";color:" +
    (tuttiActive ? "#fff" : "var(--text1)") +
    '">✦ Tutti (' +
    clientiFiltrati.length +
    ")</button>";

  Object.entries(tipMap).forEach(function (entry) {
    const tc = entry[0],
      info = entry[1];
    const isActive = _applicaTipFiltro.has(tc);
    html +=
      "<button onclick=\"event.stopPropagation();_applicaToggleTipFiltro('" +
      tc +
      '\')" style="padding:3px 10px;border-radius:20px;font-size:12px;font-weight:700;cursor:pointer;border:1px solid ' +
      (isActive ? info.color : "var(--border)") +
      ";background:" +
      (isActive ? info.color + "22" : "var(--surface3)") +
      ";color:" +
      (isActive ? info.color : "var(--text2)") +
      '">' +
      info.icon +
      " " +
      tc +
      ' <span style="font-weight:400;opacity:.7">(' +
      info.count +
      ")</span></button>";
  });
  html += "</div>";
  panel.innerHTML = html;
}

function _applicaSetTipFiltro(tc) {
  _applicaTipFiltro = tc ? new Set([tc]) : new Set();
  renderApplicaClientiList();
}

function _applicaToggleTipFiltro(tc) {
  if (_applicaTipFiltro.has(tc)) {
    _applicaTipFiltro.delete(tc);
  } else {
    _applicaTipFiltro.add(tc);
  }
  if (_applicaTipFiltro.size === 0) _applicaTipFiltro = new Set();
  renderApplicaClientiList();
}

function _applicaSelezionaTipologia(tc) {
  const clientiFiltrati = _getApplicaClientiFiltrati();
  const daGestire = tc
    ? clientiFiltrati.filter(function (c) {
        return c.tipologia_codice === tc;
      })
    : clientiFiltrati;
  // Controlla se tutti sono già selezionati → deseleziona, altrimenti seleziona
  const ids = daGestire.map(function (c) {
    return c.id;
  });
  const checkboxes = Array.from(
    document.querySelectorAll(".applica-cliente-checkbox"),
  ).filter(function (cb) {
    return ids.indexOf(parseInt(cb.value)) !== -1;
  });
  const tuttiChecked =
    checkboxes.length > 0 &&
    checkboxes.every(function (cb) {
      return cb.checked;
    });
  checkboxes.forEach(function (cb) {
    cb.checked = !tuttiChecked;
  });
  _aggiornaApplicaSelezionaTuttiCounter();
  // Aggiorna il testo del bottone del gruppo
  _aggiornaBottoniGruppo();
}

function _aggiornaBottoniGruppo() {
  // Aggiorna ogni bottone di gruppo in base allo stato attuale delle checkbox
  document.querySelectorAll("[data-gruppo-tc]").forEach(function (btn) {
    const tc = btn.dataset.gruppoTc;
    const checkboxes = Array.from(
      document.querySelectorAll(
        ".applica-cliente-checkbox[data-tc='" + tc + "']",
      ),
    );
    if (checkboxes.length === 0) return;
    const tuttiChecked = checkboxes.every(function (cb) {
      return cb.checked;
    });
    btn.textContent = tuttiChecked
      ? "− Deseleziona tutti"
      : "+ Seleziona tutti";
    btn.style.background = tuttiChecked
      ? btn.dataset.color + "44"
      : btn.dataset.color + "22";
  });
}

function _aggiornaApplicaSelezionaTuttiCounter() {
  const tot = document.querySelectorAll(".applica-cliente-checkbox").length;
  const checked = document.querySelectorAll(
    ".applica-cliente-checkbox:checked",
  ).length;
  const tuttiSelezionati = tot > 0 && checked === tot;
  const btn = document.getElementById("applica-clienti-btn-seleziona-tutti");
  if (btn) {
    if (tuttiSelezionati) {
      btn.textContent = "☑️ Deseleziona tutti i clienti";
      btn.style.background = "var(--surface3)";
    } else {
      btn.textContent = "✅ Seleziona tutti i clienti";
      btn.style.background = "";
    }
  }
}
