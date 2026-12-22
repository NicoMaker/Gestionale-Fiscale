function renderCestinoTabellaParte2(ctx6) {
  ctx6.rows = ctx6.filteredData
    .map((item) => {
      const info = TABELLA_LABELS[item.tabella] || {
        label: item.tabella,
        icon: "📄",
      };
      const dati = item.dati || {};
      const nome =
        item.tabella === "adempimenti_cliente"
          ? dati.adempimento_nome ||
            dati.adempimento_codice ||
            `Adempimento #${dati.id_adempimento}`
          : dati.nome || dati.titolo || dati.codice || `#${item.record_id}`;

      const dataEl = new Date(item.data_eliminazione);
      const eliminatoIl = new Date(
        dataEl.getFullYear(),
        dataEl.getMonth(),
        dataEl.getDate(),
      );
      const giorni = Math.round(
        (ctx6.oggi - eliminatoIl) / (1000 * 60 * 60 * 24),
      );
      const rimanenti = 15 - giorni;

      // 0 giorni rimasti = verrà eliminato stanotte: non mostrarlo
      if (rimanenti <= 0) return null;

      const dataFmt = dataEl.toLocaleDateString("it-IT", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });

      const urgente = rimanenti <= 5;
      const badgeColor = urgente
        ? "var(--red, #dc2626)"
        : rimanenti <= 10
          ? "var(--yellow, #d97706)"
          : "var(--text3, #6b7280)";
      const ripristinabile = isRipristinabile(item);
      const selezionato = cestinoSelezione.has(item.id);

      let extra = "";
      if (item.tabella === "clienti") {
        extra = [dati.codice_fiscale, dati.partita_iva, dati.email]
          .filter(Boolean)
          .join(" · ");
      } else if (item.tabella === "adempimenti") {
        extra = [dati.codice, dati.scadenza_tipo].filter(Boolean).join(" · ");
      } else if (item.tabella === "adempimenti_cliente") {
        let periodo = "";
        if (dati.mese) {
          const mesi = [
            "Gen",
            "Feb",
            "Mar",
            "Apr",
            "Mag",
            "Giu",
            "Lug",
            "Ago",
            "Set",
            "Ott",
            "Nov",
            "Dic",
          ];
          periodo = mesi[(dati.mese || 1) - 1];
        } else if (dati.trimestre) {
          periodo = `T${dati.trimestre}`;
        } else if (dati.semestre) {
          periodo = `S${dati.semestre}`;
        } else {
          periodo = "Annuale";
        }
        const statoLabel = {
          da_fare: "Da fare",
          fatto: "Completato",
          non_applicabile: "N/A",
          in_corso: "In corso",
          text_only: "Testo",
        };
        extra = `${dati.cliente_nome || `Cliente #${dati.id_cliente}`} · ${periodo} ${dati.anno} · ${statoLabel[dati.stato] || dati.stato}`;
      } else if (item.tabella === "appunti") {
        extra = dati.contenuto
          ? dati.contenuto.substring(0, 80) +
            (dati.contenuto.length > 80 ? "…" : "")
          : "";
      } else if (item.tabella === "pagina_bianca") {
        extra = [
          dati.tipo === "cliente" ? "Note cliente" : "Note studio",
          dati.cliente_nome,
        ]
          .filter(Boolean)
          .join(" · ");
      }

      const ripristinaBtn = ripristinabile
        ? `<button class="btn btn-sm btn-primary" onclick="ripristinaDaCestino(${item.id})" style="font-size:12px;margin-right:6px" title="Ripristina">↩️ Ripristina</button>`
        : `<button class="btn btn-sm" disabled style="font-size:12px;margin-right:6px;opacity:0.45;cursor:not-allowed;background:var(--s1);color:var(--text3);border-color:var(--border)" title="Non ripristinabile: dipendenze mancanti">↩️ N/R</button>`;

      return `
      <tr class="${selezionato ? "cestino-row-selected" : ""}" style="transition:background 0.15s">
        <td style="width:32px;padding:8px 4px 8px 12px">
          <input type="checkbox" class="cestino-checkbox"
            onchange="toggleSelezione(${item.id})"
            ${selezionato ? "checked" : ""}
            style="width:15px;height:15px;cursor:pointer;accent-color:var(--accent,#2563eb)">
        </td>
        <td style="white-space:nowrap">
          <span style="font-size:18px">${info.icon}</span>
          <span style="font-size:12px;color:var(--text2);margin-left:4px">${info.label}</span>
          ${!ripristinabile ? `<span style="font-size:10px;color:var(--text3);margin-left:4px" title="Dipendenze mancanti">⚠️</span>` : ""}
        </td>
        <td>
          <strong>${escapeHtml(nome)}</strong>
          ${extra ? `<br><span style="font-size:12px;color:var(--text2)">${escapeHtml(extra)}</span>` : ""}
        </td>
        <td style="white-space:nowrap;font-size:12px;color:var(--text2)">${dataFmt}</td>
        <td style="white-space:nowrap">
          <span style="font-size:12px;color:${badgeColor};font-weight:600">
            ${urgente ? "⚠️ " : ""}${rimanenti} giorn${rimanenti === 1 ? "o" : "i"} rimast${rimanenti === 1 ? "o" : "i"}
          </span>
        </td>
        <td style="white-space:nowrap">
          ${ripristinaBtn}
          <button class="btn btn-sm btn-danger" onclick="eliminaDefinitivoCestino(${item.id})" style="font-size:12px">🗑️ Elimina</button>
        </td>
      </tr>`;
    })
    .filter(Boolean)
    .join("");
}
