function _generaFinestraStampaParte2(ctx14) {
  ctx14.htmlParts.push(
    "*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;padding:0;margin:0;color:#1a2233}",
  );
  ctx14.htmlParts.push(
    ".header{text-align:center;margin-bottom:14px;border-bottom:2px solid #1F3B57;padding-bottom:10px}",
  );
  ctx14.htmlParts.push(".header h1{font-size:20px;margin:0;color:#1F3B57}");
  ctx14.htmlParts.push(
    ".header p{font-size:12px;color:#667085;margin:4px 0 0}",
  );
  ctx14.htmlParts.push(
    ".header .date{font-size:10.5px;color:#98a2b3;margin:2px 0 0}",
  );
  ctx14.htmlParts.push(
    "table.xlv{border-collapse:collapse;width:100%;table-layout:fixed;font-size:10.5px}",
  );
  ctx14.htmlParts.push("table.xlv thead{display:table-header-group}");
  ctx14.htmlParts.push("table.xlv tr{page-break-inside:avoid}");
  ctx14.htmlParts.push(
    "table.xlv th{background:#1F3B57;color:#fff;font-size:9.5px;font-weight:700;padding:6px 4px;border:1px solid #ccd3da;text-align:center;letter-spacing:.02em}",
  );
  ctx14.htmlParts.push(
    "table.xlv th.corner{text-align:left;width:150px;font-size:10.5px}",
  );
  ctx14.htmlParts.push(
    "table.xlv td{border:1px solid #d8dee5;padding:4px 3px;text-align:center;vertical-align:middle;font-weight:700}",
  );
  ctx14.htmlParts.push(
    "table.xlv td.nome-cell{text-align:left;font-weight:700;background:#f4f6f8;padding:5px 6px}",
  );
  ctx14.htmlParts.push(
    "table.xlv td.nome-cell .cf{display:block;font-weight:400;font-size:9px;color:#667085}",
  );
  ctx14.htmlParts.push(
    "table.xlv tbody tr:nth-child(even) td.nome-cell{background:#eceef1}",
  );
  ctx14.htmlParts.push(".bg-done{background:#dcf5e6;color:#1e8e5a}");
  ctx14.htmlParts.push(".bg-partial{background:#fcf1d8;color:#b8860b}");
  ctx14.htmlParts.push(".bg-todo{background:#fbe0de;color:#c0392b}");
  ctx14.htmlParts.push(".bg-na{background:#ecedef;color:#6b7280}");
  ctx14.htmlParts.push("table.xlv td.cell-multi{background:#fbfbfc}");
  ctx14.htmlParts.push(
    ".pchip-wrap{display:flex;flex-wrap:wrap;gap:1.5px;justify-content:center}",
  );
  ctx14.htmlParts.push(
    ".pchip{display:inline-block;padding:1px 3px;border-radius:2px;font-size:7px;font-weight:700;line-height:1.5;min-width:14px}",
  );
  ctx14.htmlParts.push(".pchip.bg-done{background:#dcf5e6;color:#1e8e5a}");
  ctx14.htmlParts.push(".pchip.bg-partial{background:#fcf1d8;color:#b8860b}");
  ctx14.htmlParts.push(".pchip.bg-todo{background:#fbe0de;color:#c0392b}");
  ctx14.htmlParts.push(".pchip.bg-na{background:#ecedef;color:#98a2b3}");
  ctx14.htmlParts.push(
    ".legend{display:flex;flex-wrap:wrap;gap:14px;margin-top:12px;font-size:10px;color:#475467}",
  );
  ctx14.htmlParts.push(
    ".legend span.sw{display:inline-block;width:10px;height:10px;border-radius:2px;margin-right:4px;vertical-align:middle}",
  );
  ctx14.htmlParts.push(
    ".adp-legend{margin-top:14px;font-size:9.5px;color:#475467;columns:3;column-gap:24px}",
  );
  ctx14.htmlParts.push(
    ".adp-legend div{break-inside:avoid;padding:2px 0;border-bottom:1px dotted #e3e6ea}",
  );
  ctx14.htmlParts.push(
    ".no-data{padding:30px;text-align:center;color:#98a2b3;font-size:13px}",
  );
  ctx14.htmlParts.push(
    ".footer{text-align:center;margin-top:14px;padding-top:8px;border-top:1px solid #e3e6ea;font-size:9.5px;color:#98a2b3}",
  );
  ctx14.htmlParts.push("</style></head><body>");

  ctx14.htmlParts.push(
    '<div class="header"><h1>📊 Sintesi Adempimenti ' + state.anno + "</h1>",
  );
  ctx14.htmlParts.push(
    "<p>Matrice Clienti × Adempimenti — vista foglio di calcolo, con i filtri attuali</p>",
  );
  ctx14.htmlParts.push(
    '<div class="date">Stampato il ' +
      new Date().toLocaleDateString("it-IT") +
      " alle " +
      new Date().toLocaleTimeString("it-IT") +
      "</div></div>",
  );
}
