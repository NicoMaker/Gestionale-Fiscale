// ═══════════════════════════════════════════════════════════════
// ADEMPIMENTI-LISTA.JS — Utility null-safe, lista adempimenti,
//                         modal definizione (nuovo/modifica)
// ═══════════════════════════════════════════════════════════════
// ═══════════════════════════════════════════════════════════════
// ADEMPIMENTI.JS — Gestione definizioni adempimenti e modal stato
// ═══════════════════════════════════════════════════════════════

// ─── UTILITY NULL-SAFE ────────────────────────────────────────
function setVal(id, val) {
  const el = document.getElementById(id);
  if (!el) {
    console.warn(`[adp] elemento non trovato: #${id}`);
    return;
  }
  if (el.type === "checkbox") el.checked = !!val;
  else el.value = val ?? "";
}

function setTxt(id, txt) {
  const el = document.getElementById(id);
  if (!el) {
    console.warn(`[adp] elemento non trovato: #${id}`);
    return;
  }
  el.textContent = txt ?? "";
}

function setDisplay(id, display) {
  const el = document.getElementById(id);
  if (!el) {
    console.warn(`[adp] elemento non trovato: #${id}`);
    return;
  }
  el.style.display = display;
}

function getVal(id) {
  const el = document.getElementById(id);
  if (!el) {
    console.warn(`[adp] elemento non trovato: #${id}`);
    return "";
  }
  return el.type === "checkbox" ? el.checked : (el.value ?? "");
}

// ─── HELPERS PER TIPO ─────────────────────────────────────────

// ─── LISTA ADEMPIMENTI ────────────────────────────────────────
const applyAdempimentiFiltriSearch = debounce(() => {
  const q =
    document
      .getElementById("global-search-adempimenti")
      ?.value?.toLowerCase() || "";
  const annoCorrente = state.anno || new Date().getFullYear();
  const filtered = state.adempimenti.filter((a) => {
    // Nascondi adempimenti validi solo per un anno diverso da quello corrente
    if (a.anno_validita != null && Number(a.anno_validita) !== annoCorrente)
      return false;
    if (
      q &&
      !a.codice.toLowerCase().includes(q) &&
      !a.nome.toLowerCase().includes(q)
    )
      return false;
    return true;
  });
  renderAdempimentiTabella(filtered);
}, 300);

function _adempimentiPerAnnoCorrente() {
  const annoCorrente = state.anno || new Date().getFullYear();
  return (state.adempimenti || []).filter(
    (a) => a.anno_validita == null || Number(a.anno_validita) === annoCorrente,
  );
}

function resetAdempimentiFiltri() {
  const s = document.getElementById("global-search-adempimenti");
  if (s) s.value = "";
  renderAdempimentiTabella(_adempimentiPerAnnoCorrente());
}

function renderAdempimentiPage() {
  renderAdempimentiTabella(_adempimentiPerAnnoCorrente());
}
