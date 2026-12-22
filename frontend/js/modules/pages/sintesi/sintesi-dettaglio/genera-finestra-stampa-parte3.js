function _generaFinestraStampaParte3(ctx14) {
  if (ctx14.clientiDaStampare.length === 0 || ctx14.columns.length === 0) {
    ctx14.htmlParts.push(
      '<div class="no-data">Nessun adempimento da stampare con i filtri correnti.</div>',
    );
  } else {
    ctx14.htmlParts.push('<table class="xlv"><thead><tr>');
    ctx14.htmlParts.push('<th class="corner">Cliente</th>');
    ctx14.columns.forEach(function (adp) {
      ctx14.htmlParts.push("<th>" + escAttr(adp.codice || adp.nome) + "</th>");
    });
    ctx14.htmlParts.push("</tr></thead><tbody>");

    ctx14.clientiDaStampare.forEach(function (item) {
      const cliente = item.cliente;
      ctx14.htmlParts.push("<tr>");
      ctx14.htmlParts.push(
        '<td class="nome-cell">' +
          escAttr(cliente.nome) +
          (cliente.codice_fiscale || cliente.partita_iva
            ? '<span class="cf">' +
              (cliente.codice_fiscale || cliente.partita_iva) +
              "</span>"
            : "") +
          "</td>",
      );
      const byAdpId = {};
      item.adempimenti.forEach(function (ai) {
        byAdpId[ai.adp.id] = ai;
      });
      ctx14.columns.forEach(function (adp) {
        const ai = byAdpId[adp.id];
        if (!ai) {
          ctx14.htmlParts.push('<td class="bg-na">—</td>');
          return;
        }
        const st = ai.stato;
        if (ai.periodi.length > 1) {
          const sortedPer = ai.periodi.slice().sort(function (a, b) {
            if (a.mese != null && b.mese != null) return a.mese - b.mese;
            if (a.trimestre != null && b.trimestre != null)
              return a.trimestre - b.trimestre;
            if (a.semestre != null && b.semestre != null)
              return a.semestre - b.semestre;
            return 0;
          });
          const chips = sortedPer
            .map(function (p) {
              const pKind =
                p.stato === "completato"
                  ? "done"
                  : p.stato === "in_corso"
                    ? "partial"
                    : p.stato === "n_a"
                      ? "na"
                      : "todo";
              const pShort =
                typeof getPeriodoShort === "function"
                  ? getPeriodoShort(p)
                  : "-";
              return (
                '<span class="pchip bg-' + pKind + '">' + pShort + "</span>"
              );
            })
            .join("");
          ctx14.htmlParts.push(
            '<td class="cell-multi" title="' +
              escAttr(adp.nome) +
              " — " +
              escAttr(st.label) +
              '"><div class="pchip-wrap">' +
              chips +
              "</div></td>",
          );
        } else {
          const icon =
            st.kind === "done"
              ? "✔"
              : st.kind === "partial"
                ? "◐"
                : st.kind === "todo"
                  ? "☐"
                  : "—";
          ctx14.htmlParts.push(
            '<td class="bg-' +
              st.kind +
              '" title="' +
              escAttr(adp.nome) +
              " — " +
              escAttr(st.label) +
              '">' +
              icon +
              "</td>",
          );
        }
      });
      ctx14.htmlParts.push("</tr>");
    });

    ctx14.htmlParts.push("</tbody></table>");

    ctx14.htmlParts.push(
      '<div class="legend">' +
        '<span><span class="sw" style="background:#1e8e5a"></span>✔ Completato</span>' +
        '<span><span class="sw" style="background:#b8860b"></span>◐ In corso</span>' +
        '<span><span class="sw" style="background:#c0392b"></span>Da fare</span>' +
        '<span><span class="sw" style="background:#6b7280"></span>— N/A</span>' +
        "</div>",
    );

    ctx14.htmlParts.push('<div class="adp-legend">');
    ctx14.columns.forEach(function (adp) {
      ctx14.htmlParts.push(
        "<div><strong>" +
          escAttr(adp.codice || "") +
          "</strong> — " +
          escAttr(adp.nome) +
          "</div>",
      );
    });
    ctx14.htmlParts.push("</div>");
  }
}

function _generaFinestraStampaParte4(ctx14) {
  const html = ctx14.htmlParts.join("");

  const iframe = document.createElement("iframe");
  iframe.style.position = "absolute";
  iframe.style.width = "0";
  iframe.style.height = "0";
  iframe.style.border = "none";
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow.document;
  doc.open();
  doc.write(html);
  doc.close();

  iframe.contentWindow.focus();
  iframe.contentWindow.print();

  setTimeout(function () {
    if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
  }, 10000);
}
