const registerLettura = require("./lettura");
const registerModifiche = require("./modifiche");
const registerBulk = require("./bulk");

module.exports = function registerAdempimentiController(io, socket) {
  registerLettura(socket);
  registerModifiche(io, socket);
  registerBulk(io, socket);
};
