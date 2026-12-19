const clientiRepository = require("../../repositories/clientiRepository");
const { queryOne } = require("../../config/database");

module.exports = function registerClientiAnagrafica(io, socket) {
  socket.on("create:cliente", (data) => {
    try {
      const id = clientiRepository.createCliente(data);
      io.emit("broadcast:clienti_updated");
      socket.emit("res:create:cliente", { success: true, id });
      socket.emit("notify", {
        type: "success",
        msg: "Cliente creato con successo",
      });
    } catch (e) {
      socket.emit("res:create:cliente", { success: false, error: e.message });
    }
  });

  socket.on("update:cliente", (data) => {
    try {
      clientiRepository.updateClienteAnagrafica(data);
      clientiRepository.updateClienteConfig(data);
      io.emit("broadcast:clienti_updated");
      socket.emit("res:update:cliente", { success: true });
      socket.emit("notify", { type: "success", msg: "Cliente aggiornato" });
    } catch (e) {
      socket.emit("res:update:cliente", { success: false, error: e.message });
    }
  });

  socket.on("delete:cliente", ({ id }) => {
    try {
      clientiRepository.deleteCliente(id);
      io.emit("broadcast:clienti_updated");
      socket.emit("res:delete:cliente", { success: true });
      socket.emit("notify", {
        type: "success",
        msg: "Cliente eliminato con successo",
      });
    } catch (e) {
      socket.emit("res:delete:cliente", { success: false, error: e.message });
      socket.emit("notify", { type: "error", msg: e.message });
    }
  });

  socket.on("check:clienti:bulk", ({ ids }) => {
    try {
      const results = ids.map((id) => {
        const check = clientiRepository.canDeleteCliente(id);
        const cliente = queryOne("SELECT nome FROM clienti WHERE id = ?", [id]);
        return {
          id,
          nome: cliente ? cliente.nome : "#" + id,
          canDelete: check.canDelete,
          adempimentiCount: check.adempimentiCount,
        };
      });
      socket.emit("res:check:clienti:bulk", { success: true, results });
    } catch (e) {
      socket.emit("res:check:clienti:bulk", {
        success: false,
        error: e.message,
      });
    }
  });

  socket.on("delete:clienti:bulk", ({ ids }) => {
    const ok = [];
    const failed = [];
    for (const id of ids) {
      try {
        clientiRepository.deleteCliente(id);
        ok.push(id);
      } catch (e) {
        failed.push({ id, error: e.message });
      }
    }
    if (ok.length > 0) io.emit("broadcast:clienti_updated");
    socket.emit("res:delete:clienti:bulk", { success: true, ok, failed });
    const msg = failed.length
      ? "Eliminati " + ok.length + ", falliti " + failed.length
      : ok.length +
        (ok.length === 1 ? " cliente eliminato" : " clienti eliminati") +
        " con successo";
    socket.emit("notify", { type: failed.length ? "warning" : "success", msg });
  });
};
