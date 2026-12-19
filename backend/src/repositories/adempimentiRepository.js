const {
  getAdempimenti,
  getAdempimentiCliente,
  createAdempimento,
  updateAdempimento,
  deleteAdempimento,
  canDeleteAdempimento,
} = require("./adempimentiRepository/get-adempimenti");
const {
  inserisciAdempimentoSeAssente,
} = require("./adempimentiRepository/inserisci-adempimento-se-assente");
const {
  generaAdempimentoPerTutti,
  inserisciAdempimentoSeAssenteConDettagli,
} = require("./adempimentiRepository/inserisci-adempimento-se-assente-con-dettagli");
const {
  createAdempimentoPersonalizzato,
} = require("./adempimentiRepository/create-adempimento-personalizzato");
const {
  checkAdempimentiClienteEsistenti,
} = require("./adempimentiRepository/check-adempimenti-cliente-esistenti");
const {
  applicaAdempimentiAClienti,
  eliminaAdempimentiDaClienti,
  eliminaAdempimentiClienteBulk,
} = require("./adempimentiRepository/applica-adempimenti-aclienti");

module.exports = {
  getAdempimenti,
  getAdempimentiCliente,
  createAdempimento,
  updateAdempimento,
  deleteAdempimento,
  generaAdempimentoPerTutti,
  inserisciAdempimentoSeAssente,
  inserisciAdempimentoSeAssenteConDettagli,
  canDeleteAdempimento,
  createAdempimentoPersonalizzato,
  checkAdempimentiClienteEsistenti,
  applicaAdempimentiAClienti,
  eliminaAdempimentiDaClienti,
  eliminaAdempimentiClienteBulk,
};
