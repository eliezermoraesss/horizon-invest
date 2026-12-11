import { o as __toESM } from "../_runtime.mjs";
import { a as taxaLabel, n as brl } from "./dinheiro-HVhhKvvn.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { Y as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as rotuloMes } from "./meses-Bm7A-yGr.mjs";
import { n as RedirectToSignIn, o as useCurrentUserState, r as Shell, t as Button } from "./shell-xiabgB_5.mjs";
import { a as listarPlanos } from "./planos.functions-DCqzhTe4.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/planos-O5fZN8OP.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SITUACAO = {
	NO_CAMINHO: "No caminho",
	ADIANTADO: "Adiantado",
	ATRASADO: "Atrasado"
};
function Planos() {
	const { user, isPending } = useCurrentUserState();
	const [planos, setPlanos] = (0, import_react.useState)(null);
	const [erro, setErro] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let vivo = true;
		listarPlanos().then((lista) => {
			if (vivo) setPlanos(lista);
		}).catch(() => {
			if (vivo) setErro("Não foi possível carregar seus planos.");
		});
		return () => {
			vivo = false;
		};
	}, [user?.id]);
	if (isPending || user && planos === null && !erro) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-3xl bg-ink/5" }) });
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-6 flex flex-wrap items-end justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-4xl",
				children: "Seus planos"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted",
				children: "Até 5 planos ativos. O aporte planejado fica congelado na criação."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					children: "Nova simulação"
				})
			})]
		}),
		erro ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			role: "alert",
			children: erro
		}) : null,
		planos && planos.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-3xl border border-dashed border-ink/20 p-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-display text-2xl",
				children: "Nenhum plano ainda."
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Calcule um aporte e salve como plano para acompanhar mês a mês."
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "grid gap-3",
			children: planos?.map((plano) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/planos/$id",
				params: { id: plano.id },
				className: "block rounded-3xl border border-ink/10 bg-card p-5 hover:border-ink/30",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-baseline justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-2xl",
							children: plano.nome
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-sm text-brass",
							children: plano.situacao ? SITUACAO[plano.situacao] : "Sem lançamentos"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm text-muted",
						children: [
							"Meta ",
							brl(plano.meta),
							" · ",
							plano.anos,
							" anos · ",
							taxaLabel(plano.taxaAnual)
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 text-sm tabular-nums",
						children: [
							"Aporte planejado ",
							brl(plano.aportePlanejado),
							plano.saldoReal != null && plano.competenciaAtual ? ` · saldo em ${rotuloMes(plano.competenciaAtual)} ${brl(plano.saldoReal)}` : ""
						]
					})
				]
			}) }, plano.id))
		})
	] });
}
//#endregion
export { Planos as component };
