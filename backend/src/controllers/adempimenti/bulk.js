const repository = require("../../repositories/adempimentiRepository");
const { queryOne } = require("../../config/database");

module.exports = function registerBulk(io, socket) {
  socket.on("check:adempimenti:bulk", ({ ids }) => {
    try {
      const results = ids.map((id) => {
        const check = repository.canDeleteAdempimento(id);
        const item = queryOne("SELECT nome FROM adempimenti WHERE id = ?", [
          id,
        ]);
        return {
          id,
          nome: item ? item.nome : "#" + id,
          canDelete: check.canDelete,
          clientiCount: check.clientiCount,
        };
      });
      socket.emit("res:check:adempimenti:bulk", { success: true, results });
    } catch (e) {
      socket.emit("res:check:adempimenti:bulk", {
        success: false,
        error: e.message,
      });
    }
  });

  socket.on("delete:adempimenti:bulk", ({ ids }) => {
    const ok = [];
    const failed = [];
    for (const id of ids) {
      try {
        repository.deleteAdempimento(id);
        ok.push(id);
      } catch (e) {
        failed.push({ id, error: e.message });
      }
    }
    if (ok.length > 0) io.emit("broadcast:adempimenti_updated");
    socket.emit("res:delete:adempimenti:bulk", { success: true, ok, failed });
    const msg = failed.length
      ? "Eliminati " + ok.length + ", falliti " + failed.length
      : ok.length +
        (ok.length === 1
          ? " adempimento eliminato"
          : " adempimenti eliminati") +
        " con successo";
    socket.emit("notify", { type: failed.length ? "warning" : "success", msg });
  });
};
