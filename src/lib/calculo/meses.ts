const YM = /^(\d{4})-(0[1-9]|1[0-2])$/;

export function parseYm(ym: string): { y: number; m: number } | null {
  const match = YM.exec(ym);
  if (!match) return null;
  return { y: Number(match[1]), m: Number(match[2]) };
}

export function ymValido(ym: string): boolean {
  return parseYm(ym) !== null;
}

export function ymAdd(ym: string, delta: number): string {
  const p = parseYm(ym);
  if (!p) throw new Error("Competência inválida");
  const idx = p.y * 12 + (p.m - 1) + delta;
  const y = Math.floor(idx / 12);
  const m = idx - y * 12 + 1;
  return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}`;
}

/** Mês do plano, 1 na competência de início. */
export function ymIndex(inicio: string, ym: string): number {
  const a = parseYm(inicio);
  const b = parseYm(ym);
  if (!a || !b) throw new Error("Competência inválida");
  return (b.y - a.y) * 12 + (b.m - a.m) + 1;
}

export function ymFromIndex(inicio: string, mes: number): string {
  return ymAdd(inicio, mes - 1);
}

export function compararYm(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

export function ymAgora(date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(date);
  const y = parts.find((p) => p.type === "year")?.value ?? "1970";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  return `${y}-${m}`;
}

export function rotuloMes(ym: string): string {
  const p = parseYm(ym);
  if (!p) return ym;
  const nome = new Date(Date.UTC(p.y, p.m - 1, 1)).toLocaleDateString("pt-BR", {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  return nome.replace(".", "");
}
