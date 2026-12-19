const clientiRepository = require("../../repositories/clientiRepository");

module.exports = function registerClientiLettura(socket) {
  socket.on("get:clienti", (filtri = {}) => {
    try {
      const anno = filtri.anno || new Date().getFullYear();
      const data = clientiRepository.getClientiConDettagli(filtri, anno);
      socket.emit("res:clienti", { success: true, data, anno });
    } catch (e) {
      socket.emit("res:clienti", { success: false, error: e.message });
    }
  });

  socket.on("get:cliente", ({ id, anno }) => {
    try {
      const selectedYear = anno || new Date().getFullYear();
      const cliente = clientiRepository.getClienteConDettagli(id, selectedYear);
      socket.emit("res:cliente", {
        success: true,
        data: cliente,
        anno: selectedYear,
      });
    } catch (e) {
      socket.emit("res:cliente", { success: false, error: e.message });
    }
  });

  socket.on("get:cliente_storico", ({ id }) => {
    try {
      const storico = clientiRepository.getConfigStoricoCliente(id);
      socket.emit("res:cliente_storico", { success: true, data: storico });
    } catch (e) {
      socket.emit("res:cliente_storico", { success: false, error: e.message });
    }
  });

  socket.on("get:clienti_senza_adempimenti", ({ anno }) => {
    try {
      const data = clientiRepository.getClientiSenzaAdempimenti(anno);
      socket.emit("res:clienti_senza_adempimenti", { success: true, data });
    } catch (e) {
      socket.emit("res:clienti_senza_adempimenti", {
        success: false,
        error: e.message,
      });
    }
  });
};
