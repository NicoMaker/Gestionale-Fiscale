function assistantAvvia() {
  "use strict";
  const ctx = {};
  assistantAvviaFunzioni1(ctx);
  assistantAvviaFunzioni2(ctx);
  assistantAvviaFunzioni3(ctx);
  const esito0 = assistantAvviaParte1(ctx);
  if (esito0 && "v" in esito0) return esito0.v;
  assistantAvviaParte4(ctx);
  assistantAvviaParte5(ctx);
}

assistantAvvia();
