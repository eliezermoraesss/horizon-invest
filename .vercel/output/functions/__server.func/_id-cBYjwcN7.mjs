import { o as __toESM } from "./_runtime.mjs";
import { a as taxaLabel, i as pct, n as brl, r as parseNumeroPt } from "./_ssr/dinheiro-HVhhKvvn.mjs";
import { n as require_react } from "./_libs/@radix-ui/react-compose-refs+[...].mjs";
import { Y as require_jsx_runtime, x as useNavigate, y as Link } from "./_libs/@tanstack/react-router+[...].mjs";
import { GraficoAcompanhamento } from "./_ssr/graficos-Bdw4Fx48.mjs";
import { i as ymAgora, n as rotuloMes, t as compararYm } from "./_ssr/meses-Bm7A-yGr.mjs";
import { n as Route$2 } from "./_ssr/router-CrH7uirh.mjs";
import { a as inputClass, n as RedirectToSignIn, o as useCurrentUserState, r as Shell, t as Button } from "./_ssr/shell-BK9NG8m6.mjs";
import { c as salvarLancamento, i as excluirPlano, r as excluirLancamento, s as obterPlano } from "./_ssr/planos.functions-BxNsqd0b.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/_id-cBYjwcN7.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var SITUACAO = {
	NO_CAMINHO: "No caminho",
	ADIANTADO: "Adiantado",
	ATRASADO: "Atrasado"
};
function PlanoPage() {
	const { id } = Route$2.useParams();
	const navigate = useNavigate();
	const { user, isPending } = useCurrentUserState();
	const [taxaFutura, setTaxaFutura] = (0, import_react.useState)("PLANEJADA");
	const [detalhe, setDetalhe] = (0, import_react.useState)(null);
	const [erro, setErro] = (0, import_react.useState)(null);
	const [carregando, setCarregando] = (0, import_react.useState)(true);
	const [versao, setVersao] = (0, import_react.useState)(0);
	const [competencia, setCompetencia] = (0, import_react.useState)("");
	const [aporte, setAporte] = (0, import_react.useState)("");
	const [saldo, setSaldo] = (0, import_react.useState)("");
	const [avisoForm, setAvisoForm] = (0, import_react.useState)(null);
	const [salvando, setSalvando] = (0, import_react.useState)(false);
	const [visao, setVisao] = (0, import_react.useState)("mes");
	const [cenarioGrafico, setCenarioGrafico] = (0, import_react.useState)("recalculado");
	const [confirmarExclusao, setConfirmarExclusao] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!user) return;
		let vivo = true;
		setCarregando(true);
		obterPlano({ data: {
			id,
			taxaFutura
		} }).then((res) => {
			if (!vivo) return;
			if (!res.ok) {
				setDetalhe(null);
				setErro(res.mensagem);
			} else {
				setErro(null);
				setDetalhe(res.dados);
			}
		}).catch(() => {
			if (vivo) setErro("Não foi possível carregar o plano.");
		}).finally(() => {
			if (vivo) setCarregando(false);
		});
		return () => {
			vivo = false;
		};
	}, [
		user?.id,
		id,
		taxaFutura,
		versao
	]);
	(0, import_react.useEffect)(() => {
		if (!detalhe) return;
		setCompetencia((atual) => atual || sugerirMes(detalhe));
	}, [detalhe]);
	(0, import_react.useEffect)(() => {
		if (!detalhe || !competencia) return;
		const linha = detalhe.acompanhamento.serie.find((l) => l.competencia === competencia);
		if (!linha) return;
		if (linha.aporteReal != null) {
			setAporte(linha.aporteReal.toLocaleString("pt-BR"));
			setSaldo((linha.saldoReal ?? 0).toLocaleString("pt-BR"));
		} else {
			setAporte(linha.aportePlanejado.toLocaleString("pt-BR"));
			setSaldo("");
		}
	}, [detalhe, competencia]);
	const grafico = (0, import_react.useMemo)(() => detalhe ? montarGrafico(detalhe, cenarioGrafico) : [], [detalhe, cenarioGrafico]);
	if (isPending || user && carregando && !detalhe && !erro) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-48 animate-pulse rounded-3xl bg-ink/5" }) });
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RedirectToSignIn, {});
	if (!detalhe) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "font-display text-4xl",
			children: "Plano não encontrado"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted",
			children: erro ?? "Esse plano não está na sua conta."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/planos",
			className: "mt-6 inline-block text-sm font-medium",
			children: "Voltar aos planos"
		})
	] });
	const a = detalhe.acompanhamento;
	const linhaAtual = a.serie.find((l) => l.competencia === competencia);
	const agora = ymAgora();
	async function registrar() {
		const aporteN = parseNumeroPt(aporte);
		const saldoN = parseNumeroPt(saldo);
		if (aporteN == null || aporteN < 0) {
			setAvisoForm("Informe um aporte igual ou maior que zero.");
			return;
		}
		if (saldoN == null || saldoN < 0) {
			setAvisoForm("Informe o saldo da carteira no fim do mês.");
			return;
		}
		setSalvando(true);
		setAvisoForm(null);
		try {
			const res = await salvarLancamento({ data: {
				planoId: id,
				competencia,
				aporte: aporteN,
				saldoFinal: saldoN
			} });
			if (!res.ok) setAvisoForm(res.mensagem);
			else setVersao((v) => v + 1);
		} catch {
			setAvisoForm("Não foi possível salvar o lançamento.");
		} finally {
			setSalvando(false);
		}
	}
	async function removerMes() {
		setSalvando(true);
		setAvisoForm(null);
		try {
			const res = await excluirLancamento({ data: {
				planoId: id,
				competencia
			} });
			if (!res.ok) setAvisoForm(res.mensagem);
			else setVersao((v) => v + 1);
		} catch {
			setAvisoForm("Não foi possível apagar o lançamento.");
		} finally {
			setSalvando(false);
		}
	}
	async function removerPlano() {
		const res = await excluirPlano({ data: { id } });
		if (!res.ok) {
			setErro(res.mensagem);
			return;
		}
		navigate({ to: "/planos" });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Shell, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-start justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs tracking-[0.16em] text-brass uppercase",
					children: "Acompanhamento"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "font-display text-4xl",
					children: detalhe.nome
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-1 text-sm text-muted",
					children: [
						"Meta ",
						brl(detalhe.plano.meta),
						" · ",
						detalhe.plano.anos,
						" anos · ",
						taxaLabel(detalhe.plano.taxaAnual),
						" · início",
						" ",
						rotuloMes(detalhe.plano.mesInicio)
					]
				})
			] }), a.situacao ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-full border border-ink/15 px-4 py-2 text-sm font-medium",
				children: SITUACAO[a.situacao]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-full border border-ink/15 px-4 py-2 text-sm",
				children: "Sem lançamentos"
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-8 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-3xl border border-ink/10 bg-card p-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: "Aporte necessário a partir do próximo mês"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "font-display text-5xl tabular-nums text-brass",
						children: a.aporteNecessarioProximoMes == null ? "—" : brl(a.aporteNecessarioProximoMes)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-2 text-sm",
						children: [
							"Planejado para esse mês:",
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "tabular-nums",
								children: a.aportePlanejadoProximoMes == null ? "prazo encerrado" : brl(a.aportePlanejadoProximoMes)
							})
						]
					}),
					a.diferencaAporte != null ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-sm text-muted",
						children: a.diferencaAporte === 0 ? "Igual ao que estava planejado." : a.diferencaAporte > 0 ? `${brl(a.diferencaAporte)} a mais do que o planejado.` : `${brl(Math.abs(a.diferencaAporte))} a menos do que o planejado.`
					}) : null,
					a.prazoEncerrado ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm",
						children: "O prazo do plano terminou."
					}) : null
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex rounded-full border border-ink/15 p-1 text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: taxaFutura === "PLANEJADA" ? "flex-1 rounded-full bg-ink py-2 text-paper" : "flex-1 py-2",
							onClick: () => setTaxaFutura("PLANEJADA"),
							children: "Taxa planejada"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							disabled: !a.podeUsarRealizada && taxaFutura !== "REALIZADA",
							className: taxaFutura === "REALIZADA" ? "flex-1 rounded-full bg-ink py-2 text-paper disabled:opacity-100" : "flex-1 py-2 disabled:opacity-40",
							onClick: () => setTaxaFutura("REALIZADA"),
							children: "Minha rentabilidade"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-sm text-muted",
						children: [
							"Usando ",
							taxaLabel(a.taxaFuturaUsada),
							a.taxaFuturaOrigem === "PLANEJADA" ? " (a taxa do plano)" : " (anualizada do que já foi lançado)",
							". Esperado no plano: ",
							taxaLabel(a.taxaEsperada)
						]
					}),
					!a.podeUsarRealizada ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted",
						children: [
							"A rentabilidade realizada pede pelo menos 3 meses seguidos com saldo anterior. Hoje há",
							" ",
							a.mesesComRentabilidade,
							"."
						]
					}) : null
				]
			})]
		}),
		a.temLancamento ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
			className: "mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mini, {
					termo: "Saldo planejado",
					valor: brl(a.saldoPlanejado ?? 0)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mini, {
					termo: "Saldo real",
					valor: brl(a.saldoReal ?? 0)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mini, {
					termo: "Diferença",
					valor: `${brl(a.diferencaReais ?? 0)} (${pct(a.diferencaPercentual ?? 0)})`
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mini, {
					termo: "Rentabilidade acumulada",
					valor: a.rentabilidadeAcumulada == null ? "—" : pct(a.rentabilidadeAcumulada)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mini, {
					termo: "Investido no plano",
					valor: brl(a.investidoPlanejado ?? 0)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mini, {
					termo: "Investido de verdade",
					valor: brl(a.investidoReal ?? 0)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mini, {
					termo: "Rentabilidade anualizada",
					valor: a.rentabilidadeAnualizada == null ? "—" : pct(a.rentabilidadeAnualizada)
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mini, {
					termo: "Meta nominal",
					valor: brl(a.alvo)
				})
			]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 text-sm text-muted",
			children: "Registre o primeiro mês para comparar o planejado com o saldo real e recalcular o aporte."
		}),
		a.emValorDeHoje ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-3 text-sm text-muted",
			children: [
				"Em poder de compra de hoje: saldo real ",
				brl(a.emValorDeHoje.saldoReal),
				", planejado",
				" ",
				brl(a.emValorDeHoje.saldoPlanejado),
				", meta ",
				brl(a.emValorDeHoje.alvo),
				"."
			]
		}) : null,
		a.pendencias > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-2 text-sm text-muted",
			children: [
				"Há ",
				a.pendencias,
				" ",
				a.pendencias === 1 ? "mês pendente" : "meses pendentes",
				" antes do último lançamento. Esses intervalos não entram na rentabilidade."
			]
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-8 rounded-3xl border border-ink/10 bg-card p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-display text-2xl",
					children: "Lançar mês"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 grid gap-3 sm:grid-cols-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm font-medium",
							htmlFor: "competencia",
							children: ["Mês", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								id: "competencia",
								className: `${inputClass} mt-1.5`,
								value: competencia,
								onChange: (e) => setCompetencia(e.target.value),
								children: a.serie.filter((l) => compararYm(l.competencia, agora) <= 0).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
									value: l.competencia,
									children: [rotuloMes(l.competencia), l.estado === "pendente" ? " · pendente" : l.estado === "lancado" ? " · lançado" : ""]
								}, l.competencia))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm font-medium",
							htmlFor: "aporte-real",
							children: ["Aporte do mês", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "aporte-real",
								inputMode: "decimal",
								className: `${inputClass} mt-1.5`,
								value: aporte,
								onChange: (e) => setAporte(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "text-sm font-medium",
							htmlFor: "saldo-real",
							children: ["Saldo no fim do mês", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								id: "saldo-real",
								inputMode: "decimal",
								className: `${inputClass} mt-1.5`,
								value: saldo,
								onChange: (e) => setSaldo(e.target.value)
							})]
						})
					]
				}),
				linhaAtual?.estado === "lancado" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 text-xs text-muted",
					children: ["Rentabilidade do mês: ", linhaAtual.rentabilidade == null ? "não calculável" : pct(linhaAtual.rentabilidade)]
				}) : null,
				avisoForm ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					role: "alert",
					className: "mt-3 text-sm",
					children: avisoForm
				}) : null,
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						onClick: () => void registrar(),
						disabled: salvando || !competencia,
						children: salvando ? "Salvando…" : "Salvar mês"
					}), linhaAtual?.estado === "lancado" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "quiet",
						onClick: () => void removerMes(),
						disabled: salvando,
						children: "Apagar este mês"
					}) : null]
				})
			]
		}),
		a.cenarios ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-8",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-2xl",
				children: "Onde o saldo pode chegar"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mt-3 grid gap-3 md:grid-cols-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cenario, {
						titulo: "Se mantiver o planejado",
						valor: brl(a.cenarios.planejado),
						ativo: cenarioGrafico === "planejado",
						onClick: () => setCenarioGrafico("planejado")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cenario, {
						titulo: "Se repetir a média recente",
						valor: brl(a.cenarios.mediaRecente),
						detalhe: `Média dos últimos aportes: ${brl(a.cenarios.mediaAportes)}`,
						ativo: cenarioGrafico === "media",
						onClick: () => setCenarioGrafico("media")
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cenario, {
						titulo: "Se aportar o valor recalculado",
						valor: brl(a.cenarios.recalculado),
						detalhe: "Este caminho é o que fecha na meta.",
						ativo: cenarioGrafico === "recalculado",
						onClick: () => setCenarioGrafico("recalculado")
					})
				]
			})]
		}) : null,
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mt-8 rounded-3xl border border-ink/10 bg-card p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-2 font-display text-xl",
					children: "Planejado, realizado e projeção"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GraficoAcompanhamento, { dados: grafico }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-xs text-muted",
					children: "Neutro: planejado. Dourado: realizado. Tracejado: projeção do cenário selecionado."
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tabela, {
			serie: a.serie,
			visao,
			onVisao: setVisao,
			onMes: setCompetencia
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-10",
			children: confirmarExclusao ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: "Excluir este plano e todos os lançamentos?"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						onClick: () => void removerPlano(),
						children: "Confirmar exclusão"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						type: "button",
						variant: "quiet",
						onClick: () => setConfirmarExclusao(false),
						children: "Cancelar"
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
				type: "button",
				variant: "ghost",
				onClick: () => setConfirmarExclusao(true),
				children: "Excluir plano"
			})
		})
	] });
}
function Mini({ termo, valor }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-2xl border border-ink/10 px-3 py-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-xs text-muted",
			children: termo
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: "mt-1 text-sm tabular-nums",
			children: valor
		})]
	});
}
function Cenario({ titulo, valor, detalhe, ativo, onClick }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		onClick,
		className: ativo ? "rounded-2xl border-2 border-brass bg-card p-4 text-left" : "rounded-2xl border border-ink/10 bg-card p-4 text-left",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "block text-sm",
				children: titulo
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-2 block font-display text-2xl tabular-nums",
				children: valor
			}),
			detalhe ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-1 block text-xs text-muted",
				children: detalhe
			}) : null
		]
	});
}
function Tabela({ serie, visao, onVisao, onMes }) {
	const anos = [...new Set(serie.map((l) => l.ano))];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mt-8",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-3 flex flex-wrap items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-xl",
				children: "Mês a mês"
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
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "max-h-[28rem] overflow-auto rounded-2xl border border-ink/10",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
				className: "w-full min-w-[40rem] text-left text-sm tabular-nums",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
					className: "sticky top-0 bg-card text-muted",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-3 py-2 font-medium",
							children: "Quando"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-3 py-2 font-medium",
							children: "Aporte plano"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-3 py-2 font-medium",
							children: "Aporte real"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-3 py-2 font-medium",
							children: "Saldo plano"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-3 py-2 font-medium",
							children: "Saldo real"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
							className: "px-3 py-2 font-medium",
							children: "Rentabilidade"
						})
					] })
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", { children: visao === "mes" ? serie.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
					className: "border-t border-ink/10",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
							className: "px-3 py-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "button",
								className: "underline-offset-2 hover:underline",
								onClick: () => onMes(l.competencia),
								children: rotuloMes(l.competencia)
							}), l.estado === "pendente" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 text-xs text-muted",
								children: "pendente"
							}) : null]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-2",
							children: brl(l.aportePlanejado)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-2",
							children: l.aporteReal == null ? "—" : brl(l.aporteReal)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-2",
							children: brl(l.saldoPlanejado)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-2",
							children: l.saldoReal == null ? "—" : brl(l.saldoReal)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							className: "px-3 py-2",
							children: l.rentabilidade == null ? "—" : pct(l.rentabilidade)
						})
					]
				}, l.competencia)) : anos.map((ano) => {
					const doAno = serie.filter((l) => l.ano === ano);
					const fim = doAno[doAno.length - 1];
					const real = [...doAno].reverse().find((l) => l.saldoReal != null);
					const aporteReal = doAno.reduce((s, l) => s + (l.aporteReal ?? 0), 0);
					const aportePlano = doAno.reduce((s, l) => s + l.aportePlanejado, 0);
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
						className: "border-t border-ink/10",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
								className: "px-3 py-2",
								children: ["Ano ", ano]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2",
								children: brl(aportePlano)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2",
								children: real ? brl(aporteReal) : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2",
								children: fim ? brl(fim.saldoPlanejado) : "—"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2",
								children: real?.saldoReal == null ? "—" : brl(real.saldoReal)
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
								className: "px-3 py-2",
								children: "—"
							})
						]
					}, ano);
				}) })]
			})
		})]
	});
}
function sugerirMes(d) {
	const agora = ymAgora();
	const aberto = d.acompanhamento.serie.find((l) => l.estado !== "lancado" && compararYm(l.competencia, agora) <= 0);
	if (aberto) return aberto.competencia;
	return [...d.acompanhamento.serie].reverse().find((l) => l.estado === "lancado")?.competencia ?? d.plano.mesInicio;
}
function montarGrafico(d, cenario) {
	const serie = d.acompanhamento.serie;
	return (serie.length > 180 ? serie.filter((l, i) => l.mes % 12 === 0 || i === serie.length - 1 || l.saldoReal != null) : serie).map((l) => ({
		rotulo: serie.length > 36 ? `A${l.ano}` : rotuloMes(l.competencia),
		planejado: l.saldoPlanejado,
		real: l.saldoReal,
		projecao: cenario === "planejado" ? l.projecaoPlanejada : cenario === "media" ? l.projecaoMedia : l.projecaoRecalculada
	}));
}
//#endregion
export { PlanoPage as component };
