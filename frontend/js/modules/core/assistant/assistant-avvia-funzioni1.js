function assistantAvviaFunzioni1(ctx) {
  ctx.togglePanel = function togglePanel(open) {
    ctx.panel.hidden = !open;
    ctx.launcher.setAttribute("aria-expanded", String(open));
    if (open) ctx.input.focus();
    else ctx.launcher.focus();
  };

  ctx.addMessage = function addMessage(role, text, className) {
    const message = document.createElement("div");
    message.className = `assistant-message assistant-message-${role}${className ? ` ${className}` : ""}`;
    const label = document.createElement("div");
    label.className = "assistant-message-label";
    label.textContent = role === "user" ? "TU" : "ASSISTENTE";
    const content = document.createElement("div");
    content.className = "assistant-message-text";
    content.textContent = text;
    message.append(label, content);
    ctx.messages.appendChild(message);
    ctx.messages.scrollTop = ctx.messages.scrollHeight;
    return message;
  };

  ctx.addStatus = function addStatus(text, isError) {
    const status = document.createElement("div");
    status.className = isError ? "assistant-error" : "assistant-empty";
    status.setAttribute("role", isError ? "alert" : "status");
    status.textContent = text;
    ctx.messages.appendChild(status);
    ctx.messages.scrollTop = ctx.messages.scrollHeight;
    return status;
  };

  ctx.formatValue = function formatValue(value) {
    if (value === null || value === undefined || value === "") return "—";
    if (typeof value === "boolean") return value ? "Sì" : "No";
    if (value === 1) return "Sì";
    if (value === 0) return "No";
    return String(value);
  };

  ctx.appendResultRows = function appendResultRows(body, rows, columns) {
    rows.forEach((row) => {
      const tr = document.createElement("tr");
      columns.forEach((column) => {
        const td = document.createElement("td");
        td.textContent = ctx.formatValue(row[column]);
        tr.appendChild(td);
      });
      body.appendChild(tr);
    });
  };

  ctx.appendNavigationButton = function appendNavigationButton(parent, page) {
    if (!ctx.pageLabels[page]) return;
    const button = document.createElement("button");
    button.type = "button";
    button.className = "assistant-quiet-button";
    button.textContent = `Apri ${ctx.pageLabels[page]}`;
    button.addEventListener("click", () => {
      const navItem = document.querySelector(`.nav-item[data-page="${page}"]`);
      if (navItem) navItem.click();
      ctx.togglePanel(false);
    });
    parent.appendChild(button);
  };
}
