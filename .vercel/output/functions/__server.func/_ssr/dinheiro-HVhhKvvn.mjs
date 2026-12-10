//#region node_modules/.nitro/vite/services/ssr/assets/dinheiro-HVhhKvvn.js
/** Arredonda para `casas` com HALF_UP (empate longe de zero). Só usar na saída. */
function arredondar(valor, casas = 2) {
	if (!Number.isFinite(valor)) return 0;
	const fator = 10 ** casas;
	const sign = valor < 0 ? -1 : 1;
	const x = Math.abs(valor) * fator;
	const base = Math.floor(x);
	return sign * (base + (x - base + 1e-8 >= .5 ? 1 : 0)) / fator;
}
function brl(valor) {
	return arredondar(valor).toLocaleString("pt-BR", {
		style: "currency",
		currency: "BRL"
	});
}
function pct(fracao, casas = 1) {
	return arredondar(fracao * 100, casas).toLocaleString("pt-BR", {
		minimumFractionDigits: casas,
		maximumFractionDigits: casas
	}) + "%";
}
function taxaLabel(n) {
	return n.toLocaleString("pt-BR", {
		maximumFractionDigits: 2,
		minimumFractionDigits: 0
	}) + "% a.a.";
}
/** Aceita 1000000, 1000000.5, 1.000.000 e 1.000.000,50. */
function parseNumeroPt(raw) {
	let t = raw.trim().replace(/\s/g, "").replace(/^R\$/i, "");
	if (!t) return null;
	if (t.includes(",")) t = t.replace(/\./g, "").replace(",", ".");
	else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, "");
	const n = Number(t);
	return Number.isFinite(n) ? n : null;
}
//#endregion
export { taxaLabel as a, pct as i, brl as n, parseNumeroPt as r, arredondar as t };
