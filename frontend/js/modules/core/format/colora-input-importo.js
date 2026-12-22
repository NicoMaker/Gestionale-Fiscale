// ─── COLORAZIONE INPUT IN BASE AL SEGNO ──────────────────────
function coloraInputImporto(input) {
  if (!input) return;

  const value = input.value.trim();

  if (!value) {
    input.style.color = "";
    input.style.borderColor = "";
    return;
  }

  const num = parseNumeroItaliano(value);

  if (isNaN(num)) {
    input.style.color = "";
    input.style.borderColor = "";
  } else if (num < 0) {
    input.style.color = "var(--red)";
  } else if (num > 0) {
    input.style.color = "var(--green)";
  } else {
    input.style.color = "";
  }
}
