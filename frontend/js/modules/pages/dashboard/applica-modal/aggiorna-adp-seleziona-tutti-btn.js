function _aggiornaAdpSelezionaTuttiBtn() {
  const tot = document.querySelectorAll(".applica-adp-checkbox").length;
  const checked = document.querySelectorAll(
    ".applica-adp-checkbox:checked",
  ).length;
  const tuttiSelezionati = tot > 0 && checked === tot;
  const btn = document.getElementById("applica-adp-btn-seleziona-tutti");
  if (btn) {
    if (tuttiSelezionati) {
      btn.textContent = "☑️ Deseleziona tutti gli adempimenti";
      btn.style.background = "var(--surface3)";
    } else {
      btn.textContent = "✅ Seleziona tutti gli adempimenti";
      btn.style.background = "";
    }
  }
}
