function setCbxModalStato(nuovoStato) {
  setVal("adp-stato", nuovoStato);
  _aggiornaPulsantiCheckbox(nuovoStato);
}

// ─── COLORI CONTABILITÀ PURA ──────────────────────────────────
function _aggiornaColoriContabilita(r) {
  const ivaCheck = document.getElementById("adp-iva-flag");
  const ivaDone = ivaCheck
    ? ivaCheck.checked
    : parseInt(r?.iva_completata) === 1;
  const contCheck = document.getElementById("adp-cont-completata");
  const contDone = contCheck
    ? contCheck.checked
    : parseInt(r?.cont_completata) === 1;
  let colorIva = "",
    colorCont = "";
  if (ivaDone && contDone) colorIva = colorCont = "var(--green)";
  else if (ivaDone || contDone) colorIva = colorCont = "var(--blue)";
  const ivaLabel = document.getElementById("label-imp-iva");
  const ivaFlagLabel = document.getElementById("label-iva-flag");
  const contLabel = document.getElementById("label-cont-completata");
  const contSpan = document.getElementById("label-imp-cont");
  if (ivaLabel) ivaLabel.style.color = colorIva;
  if (ivaFlagLabel) ivaFlagLabel.style.color = colorIva;
  if (contLabel) contLabel.style.color = colorCont;
  if (contSpan) contSpan.style.color = colorCont;
}

function onContabilitaImportoChange() {
  _aggiornaColoriContabilita(null);
  coloraInputImporto(document.getElementById("adp-imp-iva"));
}

function parseItalianoFloat(str) {
  if (str === null || str === undefined || str === "") return null;
  const n = parseFloat(String(str).replace(/\./g, "").replace(",", "."));
  return isNaN(n) ? null : n;
}

function formattaInputConSeparatori(input) {
  if (!input) return;
  const raw = input.value;
  if (!raw) return;
  const posCursore = input.selectionStart;
  const lunghezzaOriginale = raw.length;
  const negativo = raw.startsWith("-");
  let pulito = raw.replace(/\./g, "").replace(/[^0-9,-]/g, "");
  if (pulito.startsWith("-")) pulito = pulito.substring(1);
  const parti = pulito.split(",");
  let intero = parti[0];
  let decimale =
    parti.length > 1 ? parti.slice(1).join("").substring(0, 2) : null;
  intero = intero.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  let formattato = negativo ? "-" + intero : intero;
  if (decimale !== null) formattato += "," + decimale;
  if (raw !== formattato) {
    input.value = formattato;
    const delta = formattato.length - lunghezzaOriginale;
    const nuovaPos = Math.max(0, posCursore + delta);
    try {
      input.setSelectionRange(nuovaPos, nuovaPos);
    } catch (e) {}
  }
}

function bloccaPuntoInput(e) {
  if (e.key === ".") {
    e.preventDefault();
    const input = e.target;
    const start = input.selectionStart;
    const end = input.selectionEnd;
    const val = input.value;
    if (!val.includes(",")) {
      input.value = val.substring(0, start) + "," + val.substring(end);
      input.setSelectionRange(start + 1, start + 1);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    }
  }
  if (e.key === "-") {
    const input = e.target;
    if (input.selectionStart !== 0 || input.value.includes("-"))
      e.preventDefault();
  }
}

function validaInputNumerico(input) {
  formattaInputConSeparatori(input);
  coloraInputImporto(input);
}

function convertiVirgolaInPunto(input) {
  const raw = input.value.trim();
  if (!raw || raw === "-") {
    input.value = "";
    coloraInputImporto(input);
    return;
  }
  const negativo = raw.startsWith("-");
  let pulito = raw.replace(/\./g, "").replace(/[^0-9,-]/g, "");
  if (pulito.startsWith("-")) pulito = pulito.substring(1);
  const parti = pulito.split(",");
  let intero = parti[0] || "0";
  let decimale =
    parti.length > 1 ? parti[1].substring(0, 2).padEnd(2, "0") : "00";
  intero = intero.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  input.value = (negativo ? "-" : "") + intero + "," + decimale;
  coloraInputImporto(input);
}

function _aggiornaColoriRateContabilita(r) {
  const rateContCheck = document.getElementById("adp-rate-cont-completata");
  const contDone = rateContCheck
    ? rateContCheck.checked
    : parseInt(r?.cont_completata) === 1;
  const saldoVal = document.getElementById("adp-imp-saldo")?.value;
  const acc1Val = document.getElementById("adp-imp-acc1")?.value;
  const acc2Val = document.getElementById("adp-imp-acc2")?.value;
  const hasAnyRate =
    (saldoVal && saldoVal !== "") ||
    (acc1Val && acc1Val !== "") ||
    (acc2Val && acc2Val !== "");
  let color = "none";
  if (hasAnyRate && contDone) color = "both";
  else if (hasAnyRate || contDone) color = "one";
  const labelCont = document.getElementById("label-rate-cont");
  if (labelCont)
    labelCont.style.color =
      color === "both" ? "var(--green)" : color === "one" ? "var(--blue)" : "";
}

function onRateContabilitaChange() {
  _aggiornaColoriRateContabilita(null);
  ["adp-imp-saldo", "adp-imp-acc1", "adp-imp-acc2"].forEach((id) =>
    coloraInputImporto(document.getElementById(id)),
  );
}
