//#region node_modules/.nitro/vite/services/ssr/assets/rascunho-Bp1URIpV.js
var CHAVE = "horizonte-rascunho";
var CAMPOS = "horizonte-campos";
function salvarRascunho(premissas) {
	sessionStorage.setItem(CHAVE, JSON.stringify(premissas));
}
function lerRascunho() {
	try {
		const raw = sessionStorage.getItem(CHAVE);
		if (!raw) return null;
		const data = JSON.parse(raw);
		if (!data || typeof data.meta !== "number") return null;
		return data;
	} catch {
		return null;
	}
}
function limparRascunho() {
	sessionStorage.removeItem(CHAVE);
}
function salvarCampos(campos) {
	sessionStorage.setItem(CAMPOS, JSON.stringify(campos));
}
function lerCampos() {
	try {
		const raw = sessionStorage.getItem(CAMPOS);
		return raw ? JSON.parse(raw) : null;
	} catch {
		return null;
	}
}
//#endregion
export { salvarRascunho as a, salvarCampos as i, lerRascunho as n, limparRascunho as r, lerCampos as t };
