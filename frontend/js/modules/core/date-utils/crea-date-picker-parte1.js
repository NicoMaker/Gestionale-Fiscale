function creaDatePickerParte1(ctx2) {
  // Crea il contenitore del date picker
  ctx2.pickerContainer = document.createElement("div");
  ctx2.pickerContainer.className = "date-picker-container";
  ctx2.pickerContainer.style.cssText = `
    position: fixed;
    background: var(--s0);
    border:1px solid var(--border);
    border-radius:8px;
    box-shadow:0 8px 24px rgba(0,0,0,0.25);
    z-index:9999;
    padding:12px;
    min-width:280px;
    max-width:320px;
    display: none;
    font-family: var(--sans);
  `;

  // Crea l'header con mese e anno
  const header = document.createElement("div");
  header.style.cssText = `
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 12px;
    padding: 8px;
    background: var(--surface2);
    border-radius: 6px;
  `;

  ctx2.prevBtn = document.createElement("button");
  ctx2.prevBtn.innerHTML = "‹";
  ctx2.prevBtn.style.cssText = `
    background: none;
    border: none;
    font-size: 18px;
    cursor: pointer;
    padding: 4px 8px;
    color: var(--text1);
  `;

  ctx2.nextBtn = document.createElement("button");
  ctx2.nextBtn.innerHTML = "›";
  ctx2.nextBtn.style.cssText = `
    background: none;
    border: none;
    font-size: 18px;
    cursor: pointer;
    padding: 4px 8px;
    color: var(--text1);
  `;

  ctx2.monthYearLabel = document.createElement("div");
  ctx2.monthYearLabel.style.cssText = `
    font-weight: 600;
    color: var(--text1);
    font-size: 14px;
  `;

  header.appendChild(ctx2.prevBtn);
  header.appendChild(ctx2.monthYearLabel);
  header.appendChild(ctx2.nextBtn);

  // Crea la griglia dei giorni
  ctx2.grid = document.createElement("div");
  ctx2.grid.style.cssText = `
    display: grid;
    grid-template-columns: repeat(7, 1fr);
    gap: 4px;
    font-size: 12px;
  `;

  // Aggiungi header giorni della settimana
  const giorniSettimana = ["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"];
  giorniSettimana.forEach((giorno) => {
    const dayHeader = document.createElement("div");
    dayHeader.textContent = giorno;
    dayHeader.style.cssText = `
      text-align: center;
      font-weight: 600;
      color: var(--text2);
      padding: 4px;
    `;
    ctx2.grid.appendChild(dayHeader);
  });

  ctx2.pickerContainer.appendChild(header);
  ctx2.pickerContainer.appendChild(ctx2.grid);

  // Variabili di stato
  ctx2.currentDate = new Date();
  ctx2.selectedDate = null;
  ctx2.isVisible = false;
}

function creaDatePickerParte2(ctx2) {
  // Funzione per renderizzare il calendario
}

function creaDatePickerParte3(ctx2) {
  // Funzione per ottenere il nome del mese in italiano

  // Funzione per mostrare il picker

  // Funzione per nascondere il picker

  // Event handlers
  ctx2.prevBtn.addEventListener("click", () => {
    ctx2.currentDate.setMonth(ctx2.currentDate.getMonth() - 1);
    ctx2.renderCalendar();
  });

  ctx2.nextBtn.addEventListener("click", () => {
    ctx2.currentDate.setMonth(ctx2.currentDate.getMonth() + 1);
    ctx2.renderCalendar();
  });

  // Click sull'input per mostrare il picker
  ctx2.inputElement.addEventListener("click", (e) => {
    e.stopPropagation();
    ctx2.showPicker();
  });

  // Click fuori per nascondere
  document.addEventListener("click", (e) => {
    if (
      !ctx2.pickerContainer.contains(e.target) &&
      e.target !== ctx2.inputElement
    ) {
      ctx2.hidePicker();
    }
  });

  // ESC per nascondere
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && ctx2.isVisible) {
      ctx2.hidePicker();
    }
  });

  // Funzione pubblica per aggiornare il picker
  ctx2.inputElement.updatePicker = ctx2.renderCalendar;
}
