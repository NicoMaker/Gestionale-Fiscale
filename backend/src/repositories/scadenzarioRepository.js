const {
  getScadenzarioConDettagliCliente,
} = require("./scadenzarioRepository/anno-from-row");
const {
  getScadenzarioGlobale,
  generaScadenzarioInterno,
} = require("./scadenzarioRepository/get-scadenzario-globale");
const {
  generaTuttiClientiAnno,
} = require("./scadenzarioRepository/genera-tutti-clienti-anno");
const {
  rigeneraTuttiClientiAnno,
  copiaScadenzarioCliente,
  copiaTuttiClienti,
} = require("./scadenzarioRepository/rigenera-tutti-clienti-anno");
const {
  updateAdempimentoStato,
  deleteAdempimentoCliente,
  addAdempimentoCliente,
} = require("./scadenzarioRepository/update-adempimento-stato");

module.exports = {
  getScadenzarioConDettagliCliente,
  getScadenzarioGlobale,
  generaScadenzarioInterno,
  generaTuttiClientiAnno,
  rigeneraTuttiClientiAnno,
  copiaScadenzarioCliente,
  copiaTuttiClienti,
  updateAdempimentoStato,
  deleteAdempimentoCliente,
  addAdempimentoCliente,
};
