import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { Y as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as signOut } from "./client-IWHfIGH2.mjs";
import { n as RedirectToSignIn, o as useCurrentUserState, r as Shell, t as Button } from "./shell-5K4qR04X.mjs";
import { n as excluirConta, o as obterConta } from "./planos.functions-DVBA7a5b.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/conta-XBZLUkLO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Conta() {
	const { user, isPending } = useCurrentUserState();
	const [dados, setDados] = (0, import_react.useState)(null);
	const [erro, setErro] = (0, import_react.useState)(null);
	const [confirmar, setConfirmar] = (0, import_react.useState)("");
	const [apagando, setApagando] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let vivo = true;
		obterConta().then((res) => {
			if (!vivo) return;
			if (res.ok) setDados(res.dados);
			else setErro(res.mensagem);
		}).catch(() => vivo && setErro("Não foi possível carregar a conta."));
		return () => {
			vivo = false;
		};
	}, [user?.id]);
	if (isPending || user && !dados && !erro) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-3xl bg-ink/5" }) });
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, {});
	async function apagar() {
		setApagando(true);
		setErro(null);
		try {
			const res = await excluirConta();
			if (!res.ok) {
				setErro(res.mensagem);
				setApagando(false);
				return;
			}
			await signOut().catch(() => void 0);
			window.location.assign("/");
		} catch {
			setErro("Não foi possível excluir a conta.");
			setApagando(false);
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-4xl",
			children: "Sua conta"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 max-w-xl text-sm text-muted",
			children: "Coletamos só o nome e o e-mail. Excluir a conta apaga planos, lançamentos e a sessão."
		}),
		dados ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
			className: "mt-6 max-w-md space-y-2 text-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
				className: "text-muted",
				children: "Nome"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: dados.nome })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
				className: "text-muted",
				children: "E-mail"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", { children: dados.email })] })]
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-10 max-w-md rounded-3xl border border-ink/15 p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-2xl",
					children: "Excluir conta"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted",
					children: "Digite EXCLUIR para confirmar. Essa ação não volta atrás."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "mt-3 h-11 w-full rounded-2xl border border-ink/15 bg-card px-3",
					value: confirmar,
					onChange: (e) => setConfirmar(e.target.value),
					"aria-label": "Confirmação de exclusão"
				}),
				erro ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "mt-2 text-sm",
					children: erro
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					className: "mt-3",
					variant: "quiet",
					disabled: confirmar !== "EXCLUIR" || apagando,
					onClick: () => void apagar(),
					children: apagando ? "Excluindo…" : "Excluir minha conta"
				})
			]
		})
	] });
}
//#endregion
export { Conta as component };
