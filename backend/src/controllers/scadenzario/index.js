const registerLettura = require("./lettura");
const registerGenerazione = require("./generazione");
const registerModifiche = require("./modifiche");

module.exports = function registerScadenzarioController(io, socket) {
  registerLettura(socket);
  registerGenerazione(io, socket);
  registerModifiche(io, socket);
};
