const repository = require("../../repositories/scadenzarioRepository");

module.exports = function registerLettura(socket) {
  socket.on("get:scadenzario", ({ id_cliente, anno, filtri = {} }) => {
    try {
      const data = repository.getScadenzarioConDettagliCliente(
        id_cliente,
        anno,
        filtri,
      );
      socket.emit("res:scadenzario", { success: true, data });
    } catch (e) {
      socket.emit("res:scadenzario", { success: false, error: e.message });
    }
  });

  socket.on("get:scadenzario_globale", ({ anno, filtri = {} }) => {
    try {
      const data = repository.getScadenzarioGlobale(anno, filtri);
      socket.emit("res:scadenzario_globale", { success: true, data });
    } catch (e) {
      socket.emit("res:scadenzario_globale", {
        success: false,
        error: e.message,
      });
    }
  });
};
