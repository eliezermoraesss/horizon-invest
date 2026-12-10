//#region node_modules/.nitro/vite/services/ssr/assets/meses-Bm7A-yGr.js
var YM = /^(\d{4})-(0[1-9]|1[0-2])$/;
function parseYm(ym) {
	const match = YM.exec(ym);
	if (!match) return null;
	return {
		y: Number(match[1]),
		m: Number(match[2])
	};
}
function ymValido(ym) {
	return parseYm(ym) !== null;
}
function ymAdd(ym, delta) {
	const p = parseYm(ym);
	if (!p) throw new Error("Competência inválida");
	const idx = p.y * 12 + (p.m - 1) + delta;
	const y = Math.floor(idx / 12);
	const m = idx - y * 12 + 1;
	return `${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}`;
}
/** Mês do plano, 1 na competência de início. */
function ymIndex(inicio, ym) {
	const a = parseYm(inicio);
	const b = parseYm(ym);
	if (!a || !b) throw new Error("Competência inválida");
	return (b.y - a.y) * 12 + (b.m - a.m) + 1;
}
function ymFromIndex(inicio, mes) {
	return ymAdd(inicio, mes - 1);
}
function compararYm(a, b) {
	if (a === b) return 0;
	return a < b ? -1 : 1;
}
function ymAgora(date = /* @__PURE__ */ new Date()) {
	const parts = new Intl.DateTimeFormat("en-CA", {
		timeZone: "America/Sao_Paulo",
		year: "numeric",
		month: "2-digit"
	}).formatToParts(date);
	return `${parts.find((p) => p.type === "year")?.value ?? "1970"}-${parts.find((p) => p.type === "month")?.value ?? "01"}`;
}
function rotuloMes(ym) {
	const p = parseYm(ym);
	if (!p) return ym;
	return new Date(Date.UTC(p.y, p.m - 1, 1)).toLocaleDateString("pt-BR", {
		month: "short",
		year: "numeric",
		timeZone: "UTC"
	}).replace(".", "");
}
//#endregion
export { ymFromIndex as a, ymAgora as i, rotuloMes as n, ymIndex as o, ymAdd as r, ymValido as s, compararYm as t };
