const repository = require("../../repositories/adempimentiRepository");

module.exports = function registerLettura(socket) {
  socket.on("get:adempimenti", () => {
    try {
      socket.emit("res:adempimenti", {
        success: true,
        data: repository.getAdempimenti(),
      });
    } catch (e) {
      socket.emit("res:adempimenti", { success: false, error: e.message });
    }
  });

  socket.on("get:adempimenti_cliente", ({ id_cliente, anno }) => {
    try {
      const data = repository.getAdempimentiCliente(id_cliente, anno);
      socket.emit("res:adempimenti_cliente", { success: true, data });
    } catch (e) {
      socket.emit("res:adempimenti_cliente", {
        success: false,
        error: e.message,
      });
    }
  });

  socket.on("check:adempimenti_cliente", ({ id_cliente, anno }) => {
    try {
      const data = repository.checkAdempimentiClienteEsistenti(
        id_cliente,
        anno,
      );
      socket.emit("res:check:adempimenti_cliente", { success: true, data });
    } catch (e) {
      socket.emit("res:check:adempimenti_cliente", {
        success: false,
        error: e.message,
      });
    }
  });
};
