import { o as __toESM } from "../_runtime.mjs";
import { i as pct, n as brl, r as parseNumeroPt } from "./dinheiro-HVhhKvvn.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { Y as require_jsx_runtime, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as inputClass, i as cn, o as useCurrentUserState, r as Shell, t as Button } from "./shell-BK9NG8m6.mjs";
import { l as simularPublico } from "./planos.functions-BxNsqd0b.mjs";
import { a as salvarRascunho, i as salvarCampos, t as lerCampos } from "./rascunho-Bp1URIpV.mjs";
import { i as fraseEfeito } from "./calculadora-uKE5ssaJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-CsNI1tqO.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Switch({ checked, onCheckedChange, id, className }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		id,
		type: "button",
		role: "switch",
		"aria-checked": checked,
		onClick: () => onCheckedChange(!checked),
		className: cn("relative h-7 w-12 shrink-0 rounded-full border border-ink/15 transition-colors", checked ? "bg-brass" : "bg-ink/10", className),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			"aria-hidden": true,
			className: cn("block size-5 rounded-full bg-card shadow-sm transition-transform", checked ? "translate-x-6" : "translate-x-1")
		})
	});
}
var GraficoSaldo = (0, import_react.lazy)(() => import("./graficos-Bdw4Fx48.mjs").then((m) => ({ default: m.GraficoSaldo })));
var INICIAL = {
	meta: "1000000",
	anos: "10",
	taxa: "13",
	saldo: "0",
	usaInflacao: false,
	inflacao: "4",
	reajustar: false
};
function lerPremissas(campos) {
	const meta = parseNumeroPt(campos.meta);
	const anos = Number(campos.anos);
	const taxa = parseNumeroPt(campos.taxa);
	const saldo = parseNumeroPt(campos.saldo || "0");
	const inflacao = parseNumeroPt(campos.inflacao || "0");
	if (meta == null || meta <= 0) return { erro: "A meta deve ser maior que zero." };
	if (!Number.isInteger(anos) || anos < 1 || anos > 50) return { erro: "O prazo deve ser um número inteiro de 1 a 50 anos." };
	if (taxa == null || taxa < 0 || taxa > 100) return { erro: "A taxa anual deve ficar entre 0% e 100%." };
	if (saldo == null || saldo < 0) return { erro: "O saldo inicial não pode ser negativo." };
	if (campos.usaInflacao && (inflacao == null || inflacao < 0 || inflacao > 50)) return { erro: "A inflação anual deve ficar entre 0% e 50%." };
	return { premissas: {
		meta,
		anos,
		taxaAnual: taxa,
		saldoInicial: saldo,
		usaInflacao: campos.usaInflacao,
		inflacaoAnual: campos.usaInflacao ? inflacao ?? 0 : 0,
		reajustarAporte: campos.usaInflacao && campos.reajustar
	} };
}
function Home() {
	const navigate = useNavigate();
	const { user } = useCurrentUserState();
	const [campos, setCampos] = (0, import_react.useState)(INICIAL);
	const [pronto, setPronto] = (0, import_react.useState)(false);
	const [resultado, setResultado] = (0, import_react.useState)(null);
	const [usadas, setUsadas] = (0, import_react.useState)(null);
	const [base, setBase] = (0, import_react.useState)(null);
	const [erro, setErro] = (0, import_react.useState)(null);
	const [calculando, setCalculando] = (0, import_react.useState)(false);
	const [visao, setVisao] = (0, import_react.useState)("ano");
	const [anoTabela, setAnoTabela] = (0, import_react.useState)(1);
	(0, import_react.useEffect)(() => {
		const salvo = lerCampos();
		if (salvo && typeof salvo.meta === "string") setCampos(salvo);
		setPronto(true);
	}, []);
	(0, import_react.useEffect)(() => {
		if (pronto) salvarCampos(campos);
	}, [campos, pronto]);
	const assinatura = (0, import_react.useMemo)(() => JSON.stringify(lerPremissas(campos)), [campos]);
	const alterado = Boolean(resultado && base && assinatura !== base);
	function patch(parcial) {
		setCampos((atual) => ({
			...atual,
			...parcial
		}));
	}
	async function calcular(event) {
		event?.preventDefault();
		const lido = lerPremissas(campos);
		if ("erro" in lido) {
			setErro(lido.erro);
			return;
		}
		setCalculando(true);
		setErro(null);
		try {
			const resposta = await simularPublico({ data: lido.premissas });
			if (!resposta.ok) {
				setErro(resposta.mensagem);
				return;
			}
			setResultado(resposta.dados);
			setUsadas(lido.premissas);
			setBase(JSON.stringify({ premissas: lido.premissas }));
			setAnoTabela(1);
			setVisao("ano");
		} catch {
			setErro("Não foi possível calcular agora. Tente de novo.");
		} finally {
			setCalculando(false);
		}
	}
	function salvar() {
		const lido = lerPremissas(campos);
		if (!resultado || alterado || "erro" in lido) {
			setErro("Calcule de novo antes de salvar. Os valores mudaram.");
			return;
		}
		salvarRascunho(lido.premissas);
		if (user) navigate({ to: "/planos/novo" });
		else navigate({ to: "/cadastro" });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mb-8 max-w-2xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs font-medium tracking-[0.18em] text-brass uppercase",
				children: "Aportes e metas"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "mt-2 font-display text-4xl leading-tight sm:text-5xl",
				children: "Quanto guardar por mês para chegar lá."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 max-w-xl text-muted",
				children: "Juros compostos, com ou sem inflação. O cálculo só roda quando você pede — e nada é gravado até virar um plano."
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid items-start gap-8 lg:grid-cols-[22rem_minmax(0,1fr)]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
			onSubmit: (event) => void calcular(event),
			className: "space-y-4 rounded-3xl border border-ink/10 bg-card p-5 lg:sticky lg:top-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Campo, {
					label: "Meta",
					htmlFor: "meta",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "meta",
						inputMode: "decimal",
						className: inputClass,
						value: campos.meta,
						onChange: (e) => patch({ meta: e.target.value })
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-2 gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Campo, {
						label: "Prazo (anos)",
						htmlFor: "anos",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "anos",
							inputMode: "numeric",
							className: inputClass,
							value: campos.anos,
							onChange: (e) => patch({ anos: e.target.value })
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Campo, {
						label: "Taxa ao ano",
						htmlFor: "taxa",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "taxa",
							inputMode: "decimal",
							className: inputClass,
							value: campos.taxa,
							onChange: (e) => patch({ taxa: e.target.value })
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Campo, {
					label: "Saldo que você já tem",
					htmlFor: "saldo",
					hint: "Deixe 0 se está começando agora.",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "saldo",
						inputMode: "decimal",
						className: inputClass,
						value: campos.saldo,
						onChange: (e) => patch({ saldo: e.target.value })
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3 rounded-2xl border border-ink/10 px-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: "inflacao",
						className: "text-sm font-medium",
						children: "Considerar inflação"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
						id: "inflacao",
						checked: campos.usaInflacao,
						onCheckedChange: (usaInflacao) => patch({ usaInflacao })
					})]
				}),
				campos.usaInflacao ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Campo, {
					label: "Inflação ao ano",
					htmlFor: "inflacao-taxa",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "inflacao-taxa",
						inputMode: "decimal",
						className: inputClass,
						value: campos.inflacao,
						onChange: (e) => patch({ inflacao: e.target.value })
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-3 rounded-2xl border border-ink/10 px-3 py-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
						htmlFor: "reajuste",
						className: "text-sm",
						children: "Reajustar o aporte todo ano"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
						id: "reajuste",
						checked: campos.reajustar,
						onCheckedChange: (reajustar) => patch({ reajustar })
					})]
				})] }) : null,
				erro ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "text-sm text-ink",
					children: erro
				}) : null,
				alterado ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "status",
					className: "text-sm text-brass",
					children: "Valores alterados, clique em Calcular."
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "submit",
					size: "lg",
					className: "w-full",
					disabled: calculando,
					children: calculando ? "Calculando…" : "Calcular"
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
			"aria-live": "polite",
			children: resultado ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Resultado, {
				resultado,
				reajustar: Boolean(usadas?.usaInflacao && usadas?.reajustarAporte),
				visao,
				anoTabela,
				onVisao: setVisao,
				onAno: setAnoTabela,
				onSalvar: salvar,
				logado: Boolean(user),
				alterado
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl border border-dashed border-ink/20 p-8",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-2xl",
					children: "O aporte aparece aqui."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 max-w-md text-sm text-muted",
					children: "O exemplo já preenchido é R$ 1 milhão em 10 anos, a 13% ao ano, sem saldo inicial. O aporte fica em torno de R$ 4.275."
				})]
			})
		})]
	})] });
}
function Campo({ label, htmlFor, hint, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
			htmlFor,
			className: "mb-1.5 block text-sm font-medium",
			children: label
		}),
		children,
		hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-xs text-muted",
			children: hint
		}) : null
	] });
}
function Resultado({ resultado, reajustar, visao, anoTabela, onVisao, onAno, onSalvar, logado, alterado }) {
	const anos = agruparAnos(resultado.evolucao);
	const linhasMes = resultado.evolucao.filter((m) => m.ano === anoTabela);
	const dadosGrafico = resultado.evolucao.length > 36 ? anos.map((a) => ({
		rotulo: `Ano ${a.ano}`,
		saldo: a.saldo,
		investido: a.investido
	})) : resultado.evolucao.map((m) => ({
		rotulo: String(m.mes),
		saldo: m.saldo,
		investido: m.investido
	}));
	const efeito = resultado.efeitoInflacao;
	const frase = efeito ? fraseEfeito(efeito, reajustar) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: reajustar ? "Aporte no primeiro ano" : "Aporte mensal"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-5xl tabular-nums text-brass sm:text-6xl",
					children: brl(resultado.aporteMensal)
				}),
				reajustar ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-sm text-muted",
					children: [
						"No último ano o aporte chega a ",
						brl(resultado.aporteUltimoAno),
						"."
					]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-sm text-muted",
					children: [
						"Para uma meta corrigida de ",
						brl(resultado.metaCorrigida),
						"."
					]
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "grid grid-cols-2 gap-3 sm:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						termo: "Investido",
						valor: brl(resultado.totalInvestido)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						termo: "Juros",
						valor: brl(resultado.totalJuros)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						termo: "Saldo final",
						valor: brl(resultado.saldoFinal)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						termo: "Juros sobre o investido",
						valor: pct(resultado.percentualJuros / 100, 1)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						termo: "Meta corrigida",
						valor: brl(resultado.metaCorrigida)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Card, {
						termo: "Saldo em valor de hoje",
						valor: brl(resultado.saldoValorHoje)
					})
				]
			}),
			efeito && frase ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-2xl",
						children: "Efeito da inflação no aporte"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 md:grid-cols-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cenario, {
								titulo: "Sem inflação",
								aporte: efeito.semInflacao.aporte,
								detalhe: "Meta nominal, inflação ignorada",
								destaque: false
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cenario, {
								titulo: "Fixo, meta corrigida",
								aporte: efeito.fixoCorrigido.aporte,
								detalhe: textoDiff(efeito.fixoCorrigido.diferencaReais, efeito.fixoCorrigido.diferencaPercentual),
								destaque: !reajustar
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cenario, {
								titulo: "Reajustado todo ano",
								aporte: efeito.reajustado.aporte,
								detalhe: `${textoDiff(efeito.reajustado.diferencaReais, efeito.reajustado.diferencaPercentual)}${efeito.reajustado.aporteUltimoAno ? ` · último ano ${brl(efeito.reajustado.aporteUltimoAno)}` : ""}`,
								destaque: reajustar
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: frase.direcao === "igual" ? "Corrigir a inflação não muda o aporte mensal." : frase.direcao === "mais" ? `Corrigir a inflação exige ${brl(frase.valor)} a mais por mês.` : `Corrigir a inflação pede ${brl(frase.valor)} a menos por mês no começo.`
					})
				]
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl border border-ink/10 bg-card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "mb-2 font-display text-xl",
						children: "Evolução"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
						fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-72 rounded-2xl bg-ink/5" }),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GraficoSaldo, { dados: dadosGrafico })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 flex gap-4 text-xs text-muted",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Linha dourada: saldo" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "Linha neutra: total investido" })]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-xl",
						children: "Tabela"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex rounded-full border border-ink/15 p-1 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: visao === "ano" ? "rounded-full bg-ink px-3 py-1 text-paper" : "px-3 py-1",
							onClick: () => onVisao("ano"),
							children: "Ano a ano"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: visao === "mes" ? "rounded-full bg-ink px-3 py-1 text-paper" : "px-3 py-1",
							onClick: () => onVisao("mes"),
							children: "Mês a mês"
						})]
					})]
				}),
				visao === "mes" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "mb-3 flex items-center gap-2 text-sm",
					children: ["Ano", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						className: "h-11 rounded-xl border border-ink/15 bg-card px-2",
						value: anoTabela,
						onChange: (e) => onAno(Number(e.target.value)),
						children: anos.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: a.ano,
							children: a.ano
						}, a.ano))
					})]
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto rounded-2xl border border-ink/10",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full min-w-[36rem] text-left text-sm tabular-nums",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "bg-ink/5 text-muted",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: visao === "ano" ? "Ano" : "Mês"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: "Aporte"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: "Investido"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: "Juros"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: "Saldo"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-2 font-medium",
									children: "Em valor de hoje"
								})
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: visao === "ano" ? anos.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t border-ink/10",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: a.ano
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: brl(a.aporte)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: brl(a.investido)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: brl(a.juros)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: brl(a.saldo)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: brl(a.saldoHoje)
								})
							]
						}, a.ano)) : linhasMes.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "border-t border-ink/10",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: m.mes
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: brl(m.aporte)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: brl(m.investido)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: brl(m.juros)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: brl(m.saldo)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2",
									children: brl(m.saldoHoje)
								})
							]
						}, m.mes)) })]
					})
				})
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-col gap-3 rounded-3xl border border-ink/10 bg-card p-5 sm:flex-row sm:items-center sm:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted",
					children: logado ? "Salve essas premissas como um plano e registre o que você aportar de verdade." : "Crie uma conta para guardar a simulação. Os números digitados continuam aqui."
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					type: "button",
					onClick: onSalvar,
					disabled: alterado,
					children: "Salvar como plano"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted",
				children: "Estimativa. Rentabilidade passada não garante o resultado da sua carteira."
			})
		]
	});
}
function Card({ termo, valor }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-ink/10 bg-card px-3 py-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-xs text-muted",
			children: termo
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "mt-1 font-medium tabular-nums",
			children: valor
		})]
	});
}
function Cenario({ titulo, aporte, detalhe, destaque }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: destaque ? "rounded-2xl border-2 border-brass bg-card p-4" : "rounded-2xl border border-ink/10 bg-card p-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "text-sm font-medium",
				children: titulo
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 font-display text-2xl tabular-nums",
				children: brl(aporte)
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-xs text-muted",
				children: detalhe
			}),
			destaque ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-xs font-medium text-brass",
				children: "Cenário escolhido"
			}) : null
		]
	});
}
function textoDiff(reais, percentual) {
	const sinal = reais > 0 ? "a mais" : reais < 0 ? "a menos" : "igual";
	if (sinal === "igual") return "Igual ao cenário sem inflação";
	const pctTxt = percentual == null ? "" : ` (${percentual.toLocaleString("pt-BR")}%)`;
	return `${brl(Math.abs(reais))} ${sinal} por mês${pctTxt}`;
}
function agruparAnos(meses) {
	const mapa = /* @__PURE__ */ new Map();
	for (const m of meses) {
		const atual = mapa.get(m.ano) ?? {
			ano: m.ano,
			aporte: 0,
			investido: m.investido,
			juros: m.juros,
			saldo: m.saldo,
			saldoHoje: m.saldoHoje
		};
		atual.aporte += m.aporte;
		atual.investido = m.investido;
		atual.juros = m.juros;
		atual.saldo = m.saldo;
		atual.saldoHoje = m.saldoHoje;
		mapa.set(m.ano, atual);
	}
	return [...mapa.values()];
}
//#endregion
export { Home as component };
