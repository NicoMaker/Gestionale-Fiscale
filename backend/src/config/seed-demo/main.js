const { mainFunzioni1 } = require("./main-funzioni1");
const { mainParte1 } = require("./main-parte1");
const { mainParte2 } = require("./main-parte2");
const { mainParte3, mainParte4 } = require("./main-parte3");

// ═══════════════════════════════════════════════════════════════════════════
//  GENERAZIONE
// ═══════════════════════════════════════════════════════════════════════════
async function main() {
  const ctx18 = {};
  mainFunzioni1(ctx18);
  await mainParte1(ctx18);
  mainParte2(ctx18);
  mainParte3(ctx18);
  mainParte4(ctx18);
}

main().catch((e) => {
  console.error("\n❌ Errore durante la generazione del seed:", e);
  process.exit(1);
});

module.exports = { main };
