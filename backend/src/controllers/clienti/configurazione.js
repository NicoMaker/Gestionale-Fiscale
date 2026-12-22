const clientiRepository = require("../../repositories/clientiRepository");

module.exports = function registerClientiConfigurazione(io, socket) {
  socket.on("copia:config_cliente", ({ id_cliente, anno_da, anno_a }) => {
    try {
      const config = clientiRepository.copiaConfigClienteAnno(
        id_cliente,
        anno_da,
        anno_a,
      );
      io.emit("broadcast:clienti_updated");
      socket.emit("res:copia:config_cliente", { success: true, config });
      socket.emit("notify", {
        type: "success",
        msg: `Configurazione cliente copiata dall'anno ${anno_da} al ${anno_a}`,
      });
    } catch (e) {
      socket.emit("res:copia:config_cliente", {
        success: false,
        error: e.message,
      });
      socket.emit("notify", { type: "error", msg: e.message });
    }
  });

  socket.on("copia:config_tutti_clienti", ({ anno_da, anno_a }) => {
    try {
      const risultati = clientiRepository.copiaTuttiClientiAnno(
        anno_da,
        anno_a,
      );
      io.emit("broadcast:clienti_updated");
      socket.emit("res:copia:config_tutti_clienti", {
        success: true,
        risultati,
      });
    } catch (e) {
      socket.emit("res:copia:config_tutti_clienti", {
        success: false,
        error: e.message,
      });
    }
  });
};
