const { CF_MESI, CF_PARI } = require("./db-path");

const CF_DISPARI = {
  0: 1,
  1: 0,
  2: 5,
  3: 7,
  4: 9,
  5: 13,
  6: 15,
  7: 17,
  8: 19,
  9: 21,
  A: 1,
  B: 0,
  C: 5,
  D: 7,
  E: 9,
  F: 13,
  G: 15,
  H: 17,
  I: 19,
  J: 21,
  K: 2,
  L: 4,
  M: 18,
  N: 20,
  O: 11,
  P: 3,
  Q: 6,
  R: 8,
  S: 12,
  T: 14,
  U: 16,
  V: 10,
  W: 22,
  X: 25,
  Y: 24,
  Z: 23,
};

const CF_RESTO = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const consonanti = (s) =>
  s
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .split("")
    .filter((c) => !"AEIOU".includes(c));

const vocali = (s) =>
  s
    .toUpperCase()
    .replace(/[^A-Z]/g, "")
    .split("")
    .filter((c) => "AEIOU".includes(c));

function cfCognome(c) {
  return (consonanti(c).join("") + vocali(c).join("") + "XXX").substring(0, 3);
}

function cfNome(n) {
  const c = consonanti(n);
  if (c.length >= 4) return c[0] + c[2] + c[3];
  return (c.join("") + vocali(n).join("") + "XXX").substring(0, 3);
}

function calcolaCodiceFiscale(nomeCompleto, n) {
  const parole = nomeCompleto
    .replace(/[^A-Za-z ]/g, "")
    .trim()
    .split(/\s+/);
  const cognome = parole[0] || "XXX";
  const nome = parole[1] || parole[0] || "XXX";
  let cf =
    cfCognome(cognome) +
    cfNome(nome) +
    String(n.a).slice(-2) +
    CF_MESI[n.m - 1];
  cf += String(n.sesso === "F" ? n.g + 40 : n.g).padStart(2, "0") + n.comune;
  let somma = 0;
  for (let i = 0; i < 15; i++)
    somma += i % 2 === 0 ? CF_DISPARI[cf[i]] : CF_PARI[cf[i]];
  return cf + CF_RESTO[somma % 26];
}

// ───────────────────────────────────────────────────────────────────────────
//  UTILITY: date e stati per periodo
// ───────────────────────────────────────────────────────────────────────────
const pad = (n) => String(n).padStart(2, "0");

function dataScadMese(anno, mese) {
  const m = mese === 12 ? 1 : mese + 1;
  const a = mese === 12 ? anno + 1 : anno;
  return `${a}-${pad(m)}-16`;
}

module.exports = {
  CF_DISPARI,
  CF_RESTO,
  consonanti,
  vocali,
  cfCognome,
  cfNome,
  calcolaCodiceFiscale,
  pad,
  dataScadMese,
};
