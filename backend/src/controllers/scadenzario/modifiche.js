const repository = require("../../repositories/scadenzarioRepository");

module.exports = function registerModifiche(io, socket) {
  socket.on("copia:scadenzario", ({ id_cliente, anno_da, anno_a }) => {
    try {
      const copiati = repository.copiaScadenzarioCliente(
        id_cliente,
        anno_da,
        anno_a,
      );
      io.emit("broadcast:scadenzario_updated", { id_cliente, anno: anno_a });
      socket.emit("res:copia:scadenzario", { success: true, copiati });
    } catch (e) {
      socket.emit("res:copia:scadenzario", {
        success: false,
        error: e.message,
      });
    }
  });

  socket.on("copia:tutti", ({ anno_da, anno_a }) => {
    try {
      const copiati = repository.copiaTuttiClienti(anno_da, anno_a);
      io.emit("broadcast:scadenzario_updated", { anno: anno_a });
      io.emit("broadcast:globale_updated", { anno: anno_a });
      socket.emit("res:copia:tutti", { success: true, copiati });
    } catch (e) {
      socket.emit("res:copia:tutti", { success: false, error: e.message });
    }
  });

  socket.on("update:adempimento_stato", (data) => {
    try {
      const result = repository.updateAdempimentoStato(data);
      io.emit("broadcast:scadenzario_updated", {
        id_cliente: result.id_cliente,
        anno: result.anno,
      });
      io.emit("broadcast:globale_updated", { anno: result.anno });
      io.emit("broadcast:stats_updated", { anno: result.anno });
      socket.emit("res:update:adempimento_stato", { success: true });
    } catch (e) {
      socket.emit("res:update:adempimento_stato", {
        success: false,
        error: e.message,
      });
    }
  });

  socket.on("delete:adempimento_cliente", ({ id }) => {
    try {
      const result = repository.deleteAdempimentoCliente(id);
      io.emit("broadcast:scadenzario_updated", {
        id_cliente: result.id_cliente,
        anno: result.anno,
      });
      io.emit("broadcast:globale_updated", { anno: result.anno });
      socket.emit("res:delete:adempimento_cliente", { success: true });
    } catch (e) {
      socket.emit("res:delete:adempimento_cliente", {
        success: false,
        error: e.message,
      });
    }
  });

  socket.on("add:adempimento_cliente", (data) => {
    try {
      repository.addAdempimentoCliente(data);
      io.emit("broadcast:scadenzario_updated", {
        id_cliente: data.id_cliente,
        anno: data.anno,
      });
      socket.emit("res:add:adempimento_cliente", { success: true });
    } catch (e) {
      socket.emit("res:add:adempimento_cliente", {
        success: false,
        error: e.message,
      });
    }
  });
};
