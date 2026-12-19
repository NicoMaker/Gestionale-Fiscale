const path = require("path");
const D = require("../demo-data"); // ← tutti i dati inventati stanno qui

const DB_PATH = path.join(
  require("path").dirname(__dirname),
  "../../db",
  "gestionale.db",
);

const ANNO = D.ANNO;

const ANNO_PREC = ANNO - 1;

// Data di riferimento per decidere cosa è "già fatto" e cosa è "da fare".
const OGGI = new Date(`${ANNO}-07-27`);

// ───────────────────────────────────────────────────────────────────────────
//  UTILITY: Codice Fiscale e Partita IVA formalmente validi
// ───────────────────────────────────────────────────────────────────────────
function calcolaPartitaIva() {
  const d = [];
  for (let i = 0; i < 10; i++) d.push(Math.floor(Math.random() * 10));
  let somma = 0;
  for (let i = 0; i < 10; i++) {
    if (i % 2 === 0) somma += d[i];
    else {
      let x = d[i] * 2;
      if (x > 9) x -= 9;
      somma += x;
    }
  }
  return d.join("") + ((10 - (somma % 10)) % 10);
}

const CF_MESI = ["A", "B", "C", "D", "E", "H", "L", "M", "P", "R", "S", "T"];

const CF_PARI = {
  0: 0,
  1: 1,
  2: 2,
  3: 3,
  4: 4,
  5: 5,
  6: 6,
  7: 7,
  8: 8,
  9: 9,
  A: 0,
  B: 1,
  C: 2,
  D: 3,
  E: 4,
  F: 5,
  G: 6,
  H: 7,
  I: 8,
  J: 9,
  K: 10,
  L: 11,
  M: 12,
  N: 13,
  O: 14,
  P: 15,
  Q: 16,
  R: 17,
  S: 18,
  T: 19,
  U: 20,
  V: 21,
  W: 22,
  X: 23,
  Y: 24,
  Z: 25,
};

module.exports = {
  DB_PATH,
  ANNO,
  ANNO_PREC,
  OGGI,
  calcolaPartitaIva,
  CF_MESI,
  CF_PARI,
};
