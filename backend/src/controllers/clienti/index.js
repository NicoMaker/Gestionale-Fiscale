const registerLettura = require("./lettura");
const registerAnagrafica = require("./anagrafica");
const registerConfigurazione = require("./configurazione");

module.exports = function registerClientiController(io, socket) {
  registerLettura(socket);
  registerAnagrafica(io, socket);
  registerConfigurazione(io, socket);
};
