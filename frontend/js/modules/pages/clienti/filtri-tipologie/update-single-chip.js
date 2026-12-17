function _updateSingleChip(key, tipCod, col2, col3, per) {
  // Trova tutti i chip e cerca quello corrispondente
  const chips = document.querySelectorAll(".tip-percorso-chip");

  for (let i = 0; i < chips.length; i++) {
    const chip = chips[i];
    const onclickAttr = chip.getAttribute("onclick") || "";

    // Verifica se questo chip corrisponde ai parametri
    if (
      onclickAttr.includes(`'${tipCod}'`) &&
      onclickAttr.includes(`'${col2 || ""}'`) &&
      onclickAttr.includes(`'${col3 || ""}'`) &&
      onclickAttr.includes(`'${per}'`)
    ) {
      const isActive = _activeFiltroKeys.has(key);
      const data = _getTipologiePercorsiData();
      const tip = data[tipCod];
      const tipColor = tip ? tip.color : "#888";

      if (isActive) {
        chip.classList.add("tip-active");
        chip.style.background = `${tipColor}22`;
        chip.style.borderColor = tipColor;
        chip.style.color = tipColor;
      } else {
        chip.classList.remove("tip-active");
        chip.style.background = "";
        chip.style.borderColor = "";
        chip.style.color = "";
      }
      break; // Trovato il chip corretto, esci dal ciclo
    }
  }
}

function _aggiornaTipFiltroCounter() {
  const badge = document.getElementById("tip-filtro-count");
  if (!badge) return;
  const allKeys = _getAllKeys();
  const isAll =
    !_filtroManualeNessuno && _activeFiltroKeys.size === allKeys.length;
  const isNone = _filtroManualeNessuno || _activeFiltroKeys.size === 0;
  // Mostra numero solo se parziale; se tutto → nasconde badge; se nessuno → "0" in rosso
  if (isNone) {
    badge.textContent = "0";
    badge.style.display = "inline-flex";
    badge.style.background = "var(--red)";
  } else if (isAll) {
    badge.textContent = "";
    badge.style.display = "none";
  } else {
    badge.textContent = _activeFiltroKeys.size;
    badge.style.display = "inline-flex";
    badge.style.background = "var(--accent)";
  }
}

// ─── COSTRUISCE I FILTRI PER LA RICHIESTA AL SERVER ───────────
