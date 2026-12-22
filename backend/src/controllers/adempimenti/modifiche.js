const repository = require("../../repositories/adempimentiRepository");

module.exports = function registerModifiche(io, socket) {
  socket.on("create:adempimento", (data) => {
    try {
      const id = repository.createAdempimento(data);
      const anno = data.anno_validita
        ? parseInt(data.anno_validita)
        : new Date().getFullYear();
      const generati = repository.generaAdempimentoPerTutti(id, anno);
      io.emit("broadcast:adempimenti_updated");
      io.emit("broadcast:scadenzario_updated", { anno });
      socket.emit("res:create:adempimento", { success: true, id, generati });
    } catch (e) {
      socket.emit("res:create:adempimento", {
        success: false,
        error: e.message,
      });
    }
  });

  socket.on("update:adempimento", (data) => {
    try {
      repository.updateAdempimento(data);
      io.emit("broadcast:adempimenti_updated");
      socket.emit("res:update:adempimento", { success: true });
    } catch (e) {
      socket.emit("res:update:adempimento", {
        success: false,
        error: e.message,
      });
    }
  });

  socket.on("delete:adempimento", ({ id }) => {
    try {
      repository.deleteAdempimento(id);
      io.emit("broadcast:adempimenti_updated");
      socket.emit("res:delete:adempimento", { success: true });
      socket.emit("notify", {
        type: "success",
        msg: "Adempimento eliminato con successo",
      });
    } catch (e) {
      socket.emit("res:delete:adempimento", {
        success: false,
        error: e.message,
      });
      socket.emit("notify", { type: "error", msg: e.message });
    }
  });

  socket.on("create:adempimento_personalizzato", (data) => {
    try {
      const risultato = repository.createAdempimentoPersonalizzato(data);
      io.emit("broadcast:adempimenti_updated");
      if (risultato.generati_per_clienti > 0) {
        const anno = data.anno || new Date().getFullYear();
        io.emit("broadcast:scadenzario_updated", { anno });
        io.emit("broadcast:globale_updated", { anno });
        io.emit("broadcast:stats_updated", { anno });
      }
      socket.emit("res:create:adempimento_personalizzato", {
        success: true,
        ...risultato,
      });
    } catch (e) {
      socket.emit("res:create:adempimento_personalizzato", {
        success: false,
        error: e.message,
      });
    }
  });
};
