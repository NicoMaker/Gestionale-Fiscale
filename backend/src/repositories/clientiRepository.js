const {
  getConfigCorrente,
} = require("./clientiRepository/get-config-cliente-per-anno");
require("./clientiRepository/get-clienti-con-dettagli-ramo-corpo");
require("./clientiRepository/get-clienti-con-dettagli-parte2");
const {
  getClientiConDettagli,
  getClienteConDettagli,
  getConfigStoricoCliente,
} = require("./clientiRepository/get-clienti-con-dettagli-parte3");
const {
  checkNomeExists,
  getClienteInattivoByNome,
} = require("./clientiRepository/save-config-cliente");
const { createCliente } = require("./clientiRepository/create-cliente");
const {
  updateClienteAnagrafica,
  updateClienteConfig,
  deleteCliente,
  canDeleteCliente,
} = require("./clientiRepository/update-cliente-config");
const {
  copiaConfigClienteAnno,
} = require("./clientiRepository/copia-config-cliente-anno");
const {
  copiaTuttiClientiAnno,
} = require("./clientiRepository/copia-tutti-clienti-anno");
const {
  getClientiSenzaAdempimenti,
} = require("./clientiRepository/get-clienti-senza-adempimenti");

module.exports = {
  getClientiConDettagli,
  getClienteConDettagli,
  getConfigCorrente,
  getConfigStoricoCliente,
  createCliente,
  updateClienteAnagrafica,
  updateClienteConfig,
  deleteCliente,
  canDeleteCliente,
  copiaConfigClienteAnno,
  copiaTuttiClientiAnno,
  checkNomeExists,
  getClienteInattivoByNome,
  getClientiSenzaAdempimenti, // ⭐ AGGIUNGI QUESTA
};
