const { ensureSpace, addParagraph, sections } = require("./sections");
const { doc, contentWidth, stream, destination } = require("./destination");

function addSection(title, paragraphs) {
  ensureSpace(48);
  doc.moveDown(0.35);
  doc.font("Helvetica-Bold").fontSize(14.5).fillColor("#173a5e").text(title, {
    width: contentWidth,
    lineGap: 2,
  });
  doc.moveDown(0.4);
  paragraphs.forEach(addParagraph);
}

function addFooter() {
  const pages = doc.bufferedPageRange();
  for (let index = pages.start; index < pages.start + pages.count; index += 1) {
    doc.switchToPage(index);
    const y = doc.page.height - 39;
    doc
      .moveTo(doc.page.margins.left, y - 9)
      .lineTo(doc.page.width - doc.page.margins.right, y - 9)
      .lineWidth(0.5)
      .strokeColor("#d8e0e9")
      .stroke();
    doc
      .font("Helvetica")
      .fontSize(8)
      .fillColor("#637187")
      .text("Gestionale Fiscale · Manuale utente", doc.page.margins.left, y, {
        width: contentWidth - 80,
        lineBreak: false,
      });
    doc.text(
      `Pagina ${index + 1} di ${pages.count}`,
      doc.page.width - doc.page.margins.right - 80,
      y,
      {
        width: 80,
        align: "right",
        lineBreak: false,
      },
    );
  }
}

doc
  .font("Helvetica-Bold")
  .fontSize(25)
  .fillColor("#173a5e")
  .text("Gestionale Fiscale", { width: contentWidth, align: "left" });

doc.moveDown(0.5);

doc
  .font("Helvetica")
  .fontSize(17)
  .fillColor("#334155")
  .text("Manuale utente", { width: contentWidth });

doc.moveDown(0.8);

doc
  .font("Helvetica")
  .fontSize(10.5)
  .fillColor("#637187")
  .text(
    "Guida alle sezioni, alle operazioni sui dati e all'assistente del gestionale.",
    {
      width: contentWidth,
      lineGap: 3,
    },
  );

doc.moveDown(0.3);

doc.text(`Edizione ${new Date().toLocaleDateString("it-IT")}`, {
  width: contentWidth,
});

doc.moveDown(1.4);

doc
  .font("Helvetica-Bold")
  .fontSize(13)
  .fillColor("#173a5e")
  .text("Indice", { width: contentWidth });

doc.moveDown(0.35);

doc.font("Helvetica").fontSize(10).fillColor("#283548");

sections.forEach((section) =>
  doc.text(section.title, { width: contentWidth, lineGap: 4 }),
);

doc.addPage();

sections.forEach((section) => addSection(section.title, section.paragraphs));

addFooter();

doc.end();

stream.on("finish", () => {
  console.log(`Manuale PDF aggiornato: ${destination}`);
});

stream.on("error", (error) => {
  console.error("Errore durante la generazione del manuale PDF:", error);
  process.exitCode = 1;
});

module.exports = { addSection, addFooter };
