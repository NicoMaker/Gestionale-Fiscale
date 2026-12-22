function creaDatePickerFunzioni1(ctx2) {
  ctx2.renderCalendar = function renderCalendar() {
    // Pulisci la griglia (mantiene gli header)
    while (ctx2.grid.children.length > 7) {
      ctx2.grid.removeChild(ctx2.grid.lastChild);
    }

    const year = ctx2.currentDate.getFullYear();
    const month = ctx2.currentDate.getMonth();

    // Aggiorna l'header
    ctx2.monthYearLabel.textContent = `${ctx2.getNomeMese(month)} ${year}`;

    // Calcola i giorni del mese
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, month, 0).getDate();

    // Aggiungi giorni vuoti all'inizio
    for (let i = firstDay - 1; i >= 0; i--) {
      const dayDiv = document.createElement("div");
      dayDiv.textContent = daysInPrevMonth - i;
      dayDiv.style.cssText = `
        text-align: center;
        padding: 6px;
        color: var(--text3);
        cursor: not-allowed;
      `;
      ctx2.grid.appendChild(dayDiv);
    }

    // Aggiungi giorni del mese
    for (let day = 1; day <= daysInMonth; day++) {
      const dayDiv = document.createElement("div");
      dayDiv.textContent = day;
      dayDiv.style.cssText = `
        text-align: center;
        padding: 6px;
        cursor: pointer;
        border-radius: 4px;
        color: var(--text1);
      `;

      // Evidenzia oggi
      const today = new Date();
      if (
        year === today.getFullYear() &&
        month === today.getMonth() &&
        day === today.getDate()
      ) {
        dayDiv.style.background = "var(--accent)";
        dayDiv.style.color = "white";
      }

      // Evidenzia la data selezionata
      if (
        ctx2.selectedDate &&
        year === ctx2.selectedDate.getFullYear() &&
        month === ctx2.selectedDate.getMonth() &&
        day === ctx2.selectedDate.getDate()
      ) {
        dayDiv.style.background = "var(--accent-hov)";
        dayDiv.style.color = "white";
      }

      // Hover effect
      dayDiv.addEventListener("mouseenter", () => {
        if (
          !dayDiv.style.background ||
          dayDiv.style.background === "var(--accent)"
        ) {
          dayDiv.style.background = "var(--surface2)";
        }
      });

      dayDiv.addEventListener("mouseleave", () => {
        if (
          !dayDiv.style.background ||
          dayDiv.style.background === "var(--accent)"
        ) {
          dayDiv.style.background = "";
        }
      });

      // Click sul giorno
      dayDiv.addEventListener("click", () => {
        ctx2.selectedDate = new Date(year, month, day);
        ctx2.inputElement.value = formattaDataItaliana(ctx2.selectedDate);
        ctx2.inputElement.style.borderColor = "";
        ctx2.inputElement.style.backgroundColor = "";
        ctx2.hidePicker();
      });

      ctx2.grid.appendChild(dayDiv);
    }

    // Aggiungi giorni vuoti alla fine per completare la griglia
    const totalCells = ctx2.grid.children.length - 7; // -7 per gli header
    const remainingCells = totalCells % 7;
    if (remainingCells > 0) {
      for (let i = 1; i <= 7 - remainingCells; i++) {
        const dayDiv = document.createElement("div");
        dayDiv.textContent = i;
        dayDiv.style.cssText = `
          text-align: center;
          padding: 6px;
          color: var(--text3);
          cursor: not-allowed;
        `;
        ctx2.grid.appendChild(dayDiv);
      }
    }
  };
}
