import { o as __toESM } from "../_runtime.mjs";
import { n as brl } from "./dinheiro-HVhhKvvn.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { Y as require_jsx_runtime, x as useNavigate, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as ymAgora } from "./meses-Bm7A-yGr.mjs";
import { a as inputClass, n as RedirectToSignIn, o as useCurrentUserState, r as Shell, t as Button } from "./shell-xiabgB_5.mjs";
import { l as simularPublico, t as criarPlano } from "./planos.functions-DCqzhTe4.mjs";
import { n as lerRascunho, r as limparRascunho } from "./rascunho-Bp1URIpV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/novo-CGyXKqvo.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function NovoPlano() {
	const navigate = useNavigate();
	const { user, isPending } = useCurrentUserState();
	const [premissas, setPremissas] = (0, import_react.useState)(null);
	const [resultado, setResultado] = (0, import_react.useState)(null);
	const [nome, setNome] = (0, import_react.useState)("");
	const [mesInicio, setMesInicio] = (0, import_react.useState)(ymAgora());
	const [erro, setErro] = (0, import_react.useState)(null);
	const [enviando, setEnviando] = (0, import_react.useState)(false);
	const [lido, setLido] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const r = lerRascunho();
		setPremissas(r);
		setNome(r ? `Meta de ${brl(r.meta)}` : "");
		setLido(true);
		if (!r) return;
		simularPublico({ data: r }).then((res) => {
			if (res.ok) setResultado(res.dados);
		});
	}, []);
	if (isPending || !lido) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-3xl bg-ink/5" }) });
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, {});
	if (!premissas) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-4xl",
			children: "Nada para salvar"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted",
			children: "Calcule uma meta primeiro. Os números ficam guardados neste navegador."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/",
			className: "mt-6 inline-block",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				children: "Ir para a calculadora"
			})
		})
	] });
	async function confirmar() {
		if (!premissas) return;
		setEnviando(true);
		setErro(null);
		try {
			const res = await criarPlano({ data: {
				nome,
				mesInicio,
				premissas
			} });
			if (!res.ok) {
				setErro(res.mensagem);
				setEnviando(false);
				return;
			}
			limparRascunho();
			navigate({
				to: "/planos/$id",
				params: { id: res.dados.id }
			});
		} catch {
			setErro("Não foi possível salvar o plano.");
			setEnviando(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-4xl",
			children: "Salvar como plano"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-2 max-w-xl text-sm text-muted",
			children: [
				"O aporte de ",
				resultado ? brl(resultado.aporteMensal) : "…",
				" fica registrado como planejado e não muda quando você lançar os meses."
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
			className: "mt-6 grid max-w-xl grid-cols-2 gap-3 text-sm",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
					termo: "Meta",
					valor: brl(premissas.meta)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
					termo: "Prazo",
					valor: `${premissas.anos} anos`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
					termo: "Taxa",
					valor: `${premissas.taxaAnual}% a.a.`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Item, {
					termo: "Saldo inicial",
					valor: brl(premissas.saldoInicial)
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-6 max-w-xl space-y-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm font-medium",
					htmlFor: "nome",
					children: ["Nome do plano", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "nome",
						className: `${inputClass} mt-1.5`,
						value: nome,
						onChange: (e) => setNome(e.target.value)
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "block text-sm font-medium",
					htmlFor: "inicio",
					children: ["Mês de início", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "inicio",
						type: "month",
						className: `${inputClass} mt-1.5`,
						value: mesInicio,
						onChange: (e) => setMesInicio(e.target.value)
					})]
				}),
				erro ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "text-sm",
					children: erro
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					onClick: () => void confirmar(),
					disabled: enviando,
					children: enviando ? "Salvando…" : "Criar plano"
				})
			]
		})
	] });
}
function Item({ termo, valor }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-ink/10 bg-card px-3 py-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-xs text-muted",
			children: termo
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "mt-1 tabular-nums",
			children: valor
		})]
	});
}
//#endregion
export { NovoPlano as component };
