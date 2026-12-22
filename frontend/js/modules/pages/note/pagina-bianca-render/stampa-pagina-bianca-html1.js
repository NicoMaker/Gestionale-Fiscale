function stampaPaginaBiancaHtml1(ctx11) {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>Stampa - ${ctx11.titoloPagina}</title>
      <style>
        @page {
          margin: 12mm 12mm 16mm;
          @bottom-right {
            content: "Pagina " counter(page) " di " counter(pages);
            font-family: Arial, sans-serif;
            font-size: 9px;
            color: #555;
          }
        }
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }
        body {
          font-family: 'DM Sans', 'Segoe UI', system-ui, sans-serif;
          background: white;
          color: #1a1f2e;
          padding: 20px;
          line-height: 1.5;
        }
        .print-header {
          text-align: center;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 2px solid #e2e8f0;
        }
        .print-header h1 {
          font-size: 24px;
          color: #1967d2;
          margin-bottom: 8px;
        }
        .print-header p {
          color: #64748b;
          font-size: 14px;
        }
        .print-filters {
          background: #f8fafc;
          padding: 12px 16px;
          border-radius: 8px;
          margin-bottom: 24px;
          font-size: 13px;
          color: #475569;
          border: 1px solid #e2e8f0;
        }
        .print-filters span {
          font-weight: 600;
          color: #1e293b;
        }
        .print-date {
          text-align: right;
          font-size: 12px;
          color: #94a3b8;
          margin-bottom: 20px;
        }
        .appunto-card {
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          margin-bottom: 20px;
          page-break-inside: avoid;
          break-inside: avoid;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
        }
        .appunto-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 16px 20px;
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
        }
        .appunto-tipo {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 600;
        }
        .appunto-tipo.studio { color: #1967d2; }
        .appunto-tipo.cliente { color: #059669; }
        .appunto-titolo {
          font-size: 16px;
          font-weight: 700;
          color: #1e293b;
        }
        .appunto-meta {
          font-size: 12px;
          color: #64748b;
          margin-top: 4px;
        }
        .appunto-contenuto {
`;
}

function stampaPaginaBiancaHtml2(ctx11) {
  return `          padding: 20px;
          font-size: 14px;
          color: #334155;
          line-height: 1.6;
          white-space: pre-wrap;
          word-break: break-word;
        }
        .no-data {
          text-align: center;
          padding: 60px;
          color: #94a3b8;
        }
        @media print {
          body {
            padding: 0;
            margin: 0;
          }
          .appunto-card {
            break-inside: avoid;
            page-break-inside: avoid;
          }
          .no-print {
            display: none;
          }
        }
      </style>
    </head>
    <body>
      <div class="print-header">
        <h1>📝 ${ctx11.titoloPagina}</h1>
        <p>${ctx11.tipoFiltro}${ctx11.filtroInfo}${ctx11.searchTerm}</p>
      </div>
      <div class="print-date">
        Data stampa: ${new Date().toLocaleString("it-IT")}
      </div>
      ${ctx11.appuntiHTML || '<div class="no-data">Nessun appunto da stampare</div>'}
    </body>
    </html>
  `;
}
