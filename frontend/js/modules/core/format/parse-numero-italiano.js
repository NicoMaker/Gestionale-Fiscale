// ═══════════════════════════════════════════════════════════════
// FORMAT.JS — Formattazione numeri in formato italiano e input decimali
// ═══════════════════════════════════════════════════════════════

// ═══════════════════════════════════════════════════════════════
// GESTIONE INPUT NUMERICI - FUNZIONE UNIFICATA (CORRETTA)
// ═══════════════════════════════════════════════════════════════

/**
 * Converte numero dal formato italiano al formato numerico
 * @param {string} valore
 * @returns {number}
 */
function parseNumeroItaliano(valore) {
  if (!valore) return 0;
  let pulito = valore.replace("€", "").trim();
  if (!pulito || pulito === "-") return 0;

  // Gestisce formato italiano (virgola decimale)
  if (pulito.includes(",")) {
    // Rimuovi i punti delle migliaia e sostituisci virgola con punto
    pulito = pulito.replace(/\./g, "").replace(",", ".");
  }

  const num = parseFloat(pulito);
  return isNaN(num) ? 0 : num;
}

/**
 * Converte numero al formato italiano con simbolo € (per visualizzazione)
 * @param {number|string} num
 * @returns {string} Es: "-1.234,56€"
 */
function formattaNumeroItaliano(num) {
  if (num === null || num === undefined || num === "") return "";
  if (num === 0) return "0,00€";

  const n = typeof num === "string" ? parseNumeroItaliano(num) : num;
  if (isNaN(n)) return "";

  const negativo = n < 0;
  const assoluto = Math.abs(n);
  const parts = assoluto.toFixed(2).split(".");
  const interoFormattato = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return (negativo ? "-" : "") + interoFormattato + "," + parts[1] + "€";
}

/**
 * Formatta un numero per la visualizzazione nelle tabelle (senza €)
 * @param {number|string} num
 * @returns {string}
 */
function formattaNumeroVisualizzazione(num) {
  if (num === null || num === undefined || num === "") return "";
  if (num === 0) return "0,00";

  const n = typeof num === "string" ? parseNumeroItaliano(num) : num;
  if (isNaN(n)) return "";

  const negativo = n < 0;
  const assoluto = Math.abs(n);
  const parts = assoluto.toFixed(2).split(".");
  const interoFormattato = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  return (negativo ? "-" : "") + interoFormattato + "," + parts[1];
}
