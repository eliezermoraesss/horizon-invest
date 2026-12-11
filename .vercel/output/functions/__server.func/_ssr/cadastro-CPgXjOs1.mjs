import { o as __toESM } from "../_runtime.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { Y as require_jsx_runtime, b as Navigate, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as GROK_PROVIDERS } from "./server-BnPmDlXd.mjs";
import { r as signIn, t as authClient } from "./client-IWHfIGH2.mjs";
import { a as inputClass, o as useCurrentUserState, r as Shell, t as Button } from "./shell-xiabgB_5.mjs";
import { n as lerRascunho } from "./rascunho-Bp1URIpV.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/cadastro-CPgXjOs1.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function destino() {
	return lerRascunho() ? "/planos/novo" : "/planos";
}
function Cadastro() {
	const { user, isPending } = useCurrentUserState();
	const [nome, setNome] = (0, import_react.useState)("");
	const [email, setEmail] = (0, import_react.useState)("");
	const [senha, setSenha] = (0, import_react.useState)("");
	const [confirma, setConfirma] = (0, import_react.useState)("");
	const [erro, setErro] = (0, import_react.useState)(null);
	const [enviando, setEnviando] = (0, import_react.useState)(false);
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "mx-auto h-48 max-w-md animate-pulse rounded-3xl bg-ink/5" }) });
	if (user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigate, { to: destino() });
	async function criar(event) {
		event.preventDefault();
		if (nome.trim().length < 2) {
			setErro("Informe seu nome.");
			return;
		}
		if (senha.length < 10) {
			setErro("A senha precisa ter pelo menos 10 caracteres.");
			return;
		}
		if (senha !== confirma) {
			setErro("As senhas não coincidem.");
			return;
		}
		setEnviando(true);
		setErro(null);
		const { error } = await authClient.signUp.email({
			name: nome.trim(),
			email: email.trim(),
			password: senha
		});
		setEnviando(false);
		if (error) {
			setErro("Não foi possível criar a conta. Verifique os dados e tente novamente.");
			return;
		}
		window.location.assign(destino());
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto w-full max-w-md",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-display text-4xl",
				children: "Criar conta"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-sm text-muted",
				children: "Guardamos só o nome e o e-mail. A simulação que você preencheu continua salva neste navegador."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: (e) => void criar(e),
				className: "mt-6 space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm font-medium",
						htmlFor: "nome",
						children: ["Nome", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "nome",
							autoComplete: "name",
							required: true,
							className: `${inputClass} mt-1.5`,
							value: nome,
							onChange: (e) => setNome(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm font-medium",
						htmlFor: "email",
						children: ["E-mail", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "email",
							type: "email",
							autoComplete: "email",
							required: true,
							className: `${inputClass} mt-1.5`,
							value: email,
							onChange: (e) => setEmail(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm font-medium",
						htmlFor: "senha",
						children: ["Senha", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "senha",
							type: "password",
							autoComplete: "new-password",
							required: true,
							minLength: 10,
							className: `${inputClass} mt-1.5`,
							value: senha,
							onChange: (e) => setSenha(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm font-medium",
						htmlFor: "confirma",
						children: ["Confirmar senha", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "confirma",
							type: "password",
							autoComplete: "new-password",
							required: true,
							minLength: 10,
							className: `${inputClass} mt-1.5`,
							value: confirma,
							onChange: (e) => setConfirma(e.target.value)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted",
						children: "Mínimo de 10 caracteres."
					}),
					erro ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						role: "alert",
						className: "text-sm",
						children: erro
					}) : null,
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "submit",
						className: "w-full",
						disabled: enviando,
						children: enviando ? "Criando…" : "Criar conta"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "my-4 text-center text-xs tracking-wide text-muted uppercase",
				children: "ou"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-2",
				children: GROK_PROVIDERS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					type: "button",
					variant: "quiet",
					className: "w-full",
					onClick: () => void signIn(p.providerId, { callbackURL: destino() }),
					children: ["Continuar com ", p.label]
				}, p.providerId))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mt-6 text-sm text-muted",
				children: [
					"Já tem conta?",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/login",
						className: "font-medium text-ink",
						children: "Entrar"
					})
				]
			})
		]
	}) });
}
//#endregion
export { Cadastro as component };
