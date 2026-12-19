const {
  getAppunti,
  getAppunto,
  createAppunto,
  updateAppunto,
  deleteAppunto,
  toggleAppuntoCompletato,
} = require("./appuntiRepository/get-appunti");
const {
  copiaAppuntiDaAnno,
} = require("./appuntiRepository/copia-appunti-da-anno");

module.exports = {
  getAppunti,
  getAppunto,
  createAppunto,
  updateAppunto,
  deleteAppunto,
  toggleAppuntoCompletato,
  copiaAppuntiDaAnno,
};
