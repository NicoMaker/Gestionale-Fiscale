const fs = require("fs");
const path = require("path");
const PDFDocument = require("pdfkit");

const destination = path.resolve(
  require("path").dirname(__dirname),
  "../../manuale-utente-gestionale.pdf",
);

const doc = new PDFDocument({
  size: "A4",
  margins: { top: 58, bottom: 62, left: 58, right: 58 },
  bufferPages: true,
  info: {
    Title: "Manuale utente — Gestionale Fiscale",
    Subject: "Guida alle funzioni del Gestionale Fiscale",
    Author: "Gestionale Fiscale",
    Language: "it-IT",
  },
});

const stream = fs.createWriteStream(destination);

doc.pipe(stream);

const contentWidth =
  doc.page.width - doc.page.margins.left - doc.page.margins.right;

module.exports = { destination, doc, stream, contentWidth };
