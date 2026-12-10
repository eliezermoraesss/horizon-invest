/** Arredonda para `casas` com HALF_UP (empate longe de zero). Só usar na saída. */
export function arredondar(valor: number, casas = 2): number {
  if (!Number.isFinite(valor)) return 0;
  const fator = 10 ** casas;
  const sign = valor < 0 ? -1 : 1;
  const x = Math.abs(valor) * fator;
  const base = Math.floor(x);
  const frac = x - base;
  const sobe = frac + 1e-8 >= 0.5;
  return (sign * (base + (sobe ? 1 : 0))) / fator;
}

export function brl(valor: number): string {
  return arredondar(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function pct(fracao: number, casas = 1): string {
  const n = arredondar(fracao * 100, casas);
  return (
    n.toLocaleString("pt-BR", {
      minimumFractionDigits: casas,
      maximumFractionDigits: casas,
    }) + "%"
  );
}

export function taxaLabel(n: number): string {
  return (
    n.toLocaleString("pt-BR", { maximumFractionDigits: 2, minimumFractionDigits: 0 }) + "% a.a."
  );
}

/** Aceita 1000000, 1000000.5, 1.000.000 e 1.000.000,50. */
export function parseNumeroPt(raw: string): number | null {
  let t = raw.trim().replace(/\s/g, "").replace(/^R\$/i, "");
  if (!t) return null;
  if (t.includes(",")) {
    t = t.replace(/\./g, "").replace(",", ".");
  } else if (/^\d{1,3}(\.\d{3})+$/.test(t)) {
    t = t.replace(/\./g, "");
  }
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}
