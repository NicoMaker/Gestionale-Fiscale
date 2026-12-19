const { ANNO } = require("./demo-data/anno");
const { ADEMPIMENTI } = require("./demo-data/adempimenti");
require("./demo-data/c-lientidati1");
require("./demo-data/c-lientidati2");
const { CLIENTI } = require("./demo-data/c-lientidati3");
const { ASSEGNAZIONI, STORICO } = require("./demo-data/assegnazioni");
const {
  OVERRIDE_STATO,
  TESTO_ADEMPIMENTO,
  APPUNTI,
} = require("./demo-data/override-stato");
const { NOTE, CESTINO } = require("./demo-data/note");

module.exports = {
  ANNO,
  ADEMPIMENTI,
  CLIENTI,
  ASSEGNAZIONI,
  STORICO,
  OVERRIDE_STATO,
  TESTO_ADEMPIMENTO,
  APPUNTI,
  NOTE,
  CESTINO,
};
