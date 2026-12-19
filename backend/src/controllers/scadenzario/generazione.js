const repository = require("../../repositories/scadenzarioRepository");

module.exports = function registerGenerazione(io, socket) {
  socket.on("genera:scadenzario", ({ id_cliente, anno }) => {
    try {
      const inseriti = repository.generaScadenzarioInterno(id_cliente, anno);
      io.emit("broadcast:scadenzario_updated", { id_cliente, anno });
      io.emit("broadcast:stats_updated", { anno });
      socket.emit("res:genera:scadenzario", { success: true, inseriti });
    } catch (e) {
      socket.emit("res:genera:scadenzario", {
        success: false,
        error: e.message,
      });
    }
  });

  socket.on("genera:tutti", ({ anno, adempimenti }) => {
    try {
      const risultato = repository.generaTuttiClientiAnno(anno, adempimenti);
      io.emit("broadcast:scadenzario_updated", { anno });
      io.emit("broadcast:globale_updated", { anno });
      io.emit("broadcast:stats_updated", { anno });
      socket.emit("res:genera:tutti", { success: true, ...risultato });
    } catch (e) {
      socket.emit("res:genera:tutti", { success: false, error: e.message });
    }
  });

  socket.on("rigenera:tutti", ({ anno, adempimenti }) => {
    try {
      const inseriti = repository.rigeneraTuttiClientiAnno(anno, adempimenti);
      io.emit("broadcast:scadenzario_updated", { anno });
      io.emit("broadcast:globale_updated", { anno });
      io.emit("broadcast:stats_updated", { anno });
      socket.emit("res:rigenera:tutti", { success: true, inseriti });
    } catch (e) {
      socket.emit("res:rigenera:tutti", { success: false, error: e.message });
    }
  });
};
