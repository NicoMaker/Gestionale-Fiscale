const { pad } = require("./cf-dispari");
const { OGGI } = require("./db-path");

function dataScadTrim(anno, t) {
  const f = { 1: 5, 2: 8, 3: 11, 4: 2 };
  return `${t === 4 ? anno + 1 : anno}-${pad(f[t])}-28`;
}

function dataScadSem(anno, s) {
  return s === 1 ? `${anno}-06-16` : `${anno}-12-16`;
}

const ANN_DUE = {
  REDDITI: "06-30",
  IRAP: "06-30",
  DICH_IVA: "04-30",
  CU: "03-16",
  BILANCIO: "05-31",
  CPB: "06-30",
};

function dataScadAnn(anno, cod) {
  return `${anno}-${ANN_DUE[cod] || "11-30"}`;
}

function statoPerData(scadenzaStr) {
  const d = new Date(scadenzaStr);
  if (d < OGGI) return Math.random() < 0.85 ? "completato" : "in_corso";
  return (d - OGGI) / 86400000 <= 35 ? "in_corso" : "da_fare";
}

function dataCompletamento(scadenzaStr) {
  const d = new Date(scadenzaStr);
  d.setDate(d.getDate() - (2 + Math.floor(Math.random() * 8)));
  return d.toISOString().split("T")[0];
}

function importiPer(tipo, stato) {
  if (stato !== "completato" && stato !== "in_corso") return {};
  if (tipo === "contabilita")
    return {
      importo_iva: Math.round((300 + Math.random() * 3500) * 100) / 100,
      importo_contabilita: [80, 100, 120, 150, 200][
        Math.floor(Math.random() * 5)
      ],
      cont_completata: stato === "completato" ? 1 : 0,
      iva_completata: stato === "completato" ? 1 : 0,
    };
  if (tipo === "rate") {
    const s = Math.round((800 + Math.random() * 6000) * 100) / 100;
    return {
      importo_saldo: s,
      importo_acconto1: Math.round(s * 0.4 * 100) / 100,
      importo_acconto2: Math.round(s * 0.6 * 100) / 100,
    };
  }
  if (tipo === "scadenza")
    return { importo: Math.round((100 + Math.random() * 2000) * 100) / 100 };
  return {};
}

module.exports = {
  dataScadTrim,
  dataScadSem,
  ANN_DUE,
  dataScadAnn,
  statoPerData,
  dataCompletamento,
  importiPer,
};
