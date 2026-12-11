import { t as arredondar } from "./dinheiro-HVhhKvvn.mjs";
import { a as ymFromIndex, i as ymAgora, o as ymIndex, r as ymAdd, s as ymValido, t as compararYm } from "./meses-Bm7A-yGr.mjs";
import { i as TSS_SERVER_FUNCTION, r as createServerFn } from "./ssr.mjs";
import { t as authMiddleware } from "./middleware-ktCIXF4e.mjs";
import { a as resolverAporte, n as aporteNoMes, o as simular, r as calcular, s as validarPremissas, t as alvoNominal } from "./calculadora-uKE5ssaJ.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/planos.functions-Bi7xsrqk.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
function inflacaoEfetiva(p) {
	return p.usaInflacao ? p.inflacaoAnual : 0;
}
function ordenar(lancamentos) {
	return [...lancamentos].sort((a, b) => compararYm(a.competencia, b.competencia));
}
function acompanhar(input) {
	const { plano } = input;
	const mesesTotais = plano.anos * 12;
	const inflacao = inflacaoEfetiva(plano);
	const reajustar = plano.usaInflacao && plano.reajustarAporte;
	const alvo = alvoNominal(plano);
	const lancamentos = ordenar(input.lancamentos);
	const planejado = simular({
		taxaAnual: plano.taxaAnual,
		inflacaoAnual: inflacao,
		reajustarAporte: reajustar,
		aporteBase: plano.aportePlanejado,
		saldoDePartida: plano.saldoInicial,
		mesInicial: 1,
		meses: mesesTotais,
		investidoInicial: plano.saldoInicial
	});
	const porMes = /* @__PURE__ */ new Map();
	for (const l of lancamentos) {
		const mes = ymIndex(plano.mesInicio, l.competencia);
		if (mes >= 1 && mes <= mesesTotais) porMes.set(mes, l);
	}
	const ultimo = lancamentos.length ? lancamentos.reduce((a, b) => compararYm(a.competencia, b.competencia) >= 0 ? a : b) : null;
	const k = ultimo ? ymIndex(plano.mesInicio, ultimo.competencia) : null;
	const rentabilidades = [];
	let pendencias = 0;
	const serieBase = [];
	for (let mes = 1; mes <= mesesTotais; mes++) {
		const ponto = planejado.pontos[mes - 1];
		if (!ponto) continue;
		const real = porMes.get(mes) ?? null;
		const anterior = porMes.get(mes - 1) ?? null;
		let estado = "futuro";
		if (k != null && mes < k && !real) {
			estado = "pendente";
			pendencias += 1;
		} else if (k != null && mes <= k && real) estado = "lancado";
		else if (k != null && mes <= k && !real) estado = "pendente";
		else estado = "futuro";
		let rentabilidade = null;
		if (real && anterior && anterior.saldoFinal > 0) {
			rentabilidade = (real.saldoFinal - anterior.saldoFinal - real.aporte) / anterior.saldoFinal;
			rentabilidades.push(rentabilidade);
		}
		serieBase.push({
			mes,
			competencia: ymFromIndex(plano.mesInicio, mes),
			ano: ponto.ano,
			estado,
			aportePlanejado: arredondar(ponto.aporte),
			saldoPlanejado: arredondar(ponto.saldo),
			aporteReal: real ? arredondar(real.aporte) : null,
			saldoReal: real ? arredondar(real.saldoFinal) : null,
			rentabilidade,
			projecaoPlanejada: null,
			projecaoMedia: null,
			projecaoRecalculada: null
		});
	}
	const acumulada = rentabilidades.length === 0 ? null : rentabilidades.reduce((acc, r) => acc * (1 + r), 1) - 1;
	const anualizada = acumulada == null || 1 + acumulada <= 0 ? null : Math.pow(1 + acumulada, 12 / rentabilidades.length) - 1;
	const podeUsarRealizada = rentabilidades.length >= 3 && anualizada != null && Number.isFinite(anualizada);
	const origem = input.taxaFutura === "REALIZADA" && podeUsarRealizada ? "REALIZADA" : "PLANEJADA";
	const taxaFuturaUsada = origem === "REALIZADA" && anualizada != null ? anualizada * 100 : plano.taxaAnual;
	if (k == null || !ultimo) return {
		temLancamento: false,
		mesAtual: null,
		competenciaAtual: null,
		situacao: null,
		saldoPlanejado: null,
		saldoReal: null,
		diferencaReais: null,
		diferencaPercentual: null,
		investidoPlanejado: null,
		investidoReal: null,
		rentabilidadeAcumulada: null,
		rentabilidadeAnualizada: null,
		mesesComRentabilidade: 0,
		podeUsarRealizada: false,
		taxaEsperada: plano.taxaAnual,
		taxaFuturaUsada: plano.taxaAnual,
		taxaFuturaOrigem: "PLANEJADA",
		aportePlanejadoProximoMes: serieBase[0] ? serieBase[0].aportePlanejado : null,
		aporteNecessarioProximoMes: null,
		diferencaAporte: null,
		mesesRestantes: mesesTotais,
		alvo: arredondar(alvo),
		prazoEncerrado: false,
		pendencias: 0,
		cenarios: null,
		emValorDeHoje: null,
		serie: serieBase
	};
	const pontoK = planejado.pontos[k - 1];
	const saldoPlanejado = pontoK ? pontoK.saldo : 0;
	const saldoReal = ultimo.saldoFinal;
	const diferencaReais = saldoReal - saldoPlanejado;
	const diferencaPercentual = saldoPlanejado === 0 ? saldoReal === 0 ? 0 : 1 : diferencaReais / saldoPlanejado;
	let situacao = "NO_CAMINHO";
	if (Math.abs(diferencaPercentual) > .02 + 1e-12) situacao = diferencaReais > 0 ? "ADIANTADO" : "ATRASADO";
	const investidoPlanejado = pontoK ? pontoK.investido : plano.saldoInicial;
	const investidoReal = plano.saldoInicial + lancamentos.reduce((acc, l) => acc + (ymIndex(plano.mesInicio, l.competencia) <= k ? l.aporte : 0), 0);
	const nRestante = mesesTotais - k;
	const prazoEncerrado = nRestante <= 0;
	const proximoMes = k + 1;
	const aportePlanejadoProximo = prazoEncerrado ? null : aporteNoMes(plano.aportePlanejado, proximoMes, inflacao, reajustar);
	const aporteBaseNecessario = prazoEncerrado ? 0 : resolverAporte({
		taxaAnual: taxaFuturaUsada,
		inflacaoAnual: inflacao,
		reajustarAporte: reajustar,
		saldoDePartida: saldoReal,
		mesInicial: proximoMes,
		meses: nRestante,
		alvo
	});
	const aporteNecessarioProximo = prazoEncerrado ? null : aporteNoMes(aporteBaseNecessario, proximoMes, inflacao, reajustar);
	const ultimosAportes = lancamentos.slice(-3).map((l) => l.aporte);
	const mediaAportes = ultimosAportes.length === 0 ? 0 : ultimosAportes.reduce((a, b) => a + b, 0) / ultimosAportes.length;
	const projetar = (modo) => {
		if (nRestante <= 0) return [];
		if (modo === "planejado") return simular({
			taxaAnual: taxaFuturaUsada,
			inflacaoAnual: inflacao,
			reajustarAporte: reajustar,
			aporteBase: plano.aportePlanejado,
			saldoDePartida: saldoReal,
			mesInicial: proximoMes,
			meses: nRestante
		}).pontos.map((p) => p.saldo);
		if (modo === "media") return simular({
			taxaAnual: taxaFuturaUsada,
			inflacaoAnual: inflacao,
			reajustarAporte: false,
			aporteBase: 0,
			aporteFixo: mediaAportes,
			saldoDePartida: saldoReal,
			mesInicial: proximoMes,
			meses: nRestante
		}).pontos.map((p) => p.saldo);
		return simular({
			taxaAnual: taxaFuturaUsada,
			inflacaoAnual: inflacao,
			reajustarAporte: reajustar,
			aporteBase: aporteBaseNecessario,
			saldoDePartida: saldoReal,
			mesInicial: proximoMes,
			meses: nRestante
		}).pontos.map((p) => p.saldo);
	};
	const trilhaPlano = projetar("planejado");
	const trilhaMedia = projetar("media");
	const trilhaRecalc = projetar("recalculado");
	const serie = serieBase.map((linha) => {
		if (linha.mes < k) return linha;
		if (linha.mes === k) return {
			...linha,
			projecaoPlanejada: arredondar(saldoReal),
			projecaoMedia: arredondar(saldoReal),
			projecaoRecalculada: arredondar(saldoReal)
		};
		const i = linha.mes - k - 1;
		return {
			...linha,
			projecaoPlanejada: trilhaPlano[i] != null ? arredondar(trilhaPlano[i]) : null,
			projecaoMedia: trilhaMedia[i] != null ? arredondar(trilhaMedia[i]) : null,
			projecaoRecalculada: trilhaRecalc[i] != null ? arredondar(trilhaRecalc[i]) : null
		};
	});
	const fim = (trilha) => trilha.length ? trilha[trilha.length - 1] : saldoReal;
	const emValorDeHoje = plano.usaInflacao ? {
		saldoReal: arredondar(saldoReal / Math.pow(1 + inflacao / 100, k / 12)),
		saldoPlanejado: arredondar(saldoPlanejado / Math.pow(1 + inflacao / 100, k / 12)),
		alvo: arredondar(alvo / Math.pow(1 + inflacao / 100, mesesTotais / 12))
	} : null;
	return {
		temLancamento: true,
		mesAtual: k,
		competenciaAtual: ultimo.competencia,
		situacao,
		saldoPlanejado: arredondar(saldoPlanejado),
		saldoReal: arredondar(saldoReal),
		diferencaReais: arredondar(diferencaReais),
		diferencaPercentual,
		investidoPlanejado: arredondar(investidoPlanejado),
		investidoReal: arredondar(investidoReal),
		rentabilidadeAcumulada: acumulada,
		rentabilidadeAnualizada: anualizada,
		mesesComRentabilidade: rentabilidades.length,
		podeUsarRealizada,
		taxaEsperada: plano.taxaAnual,
		taxaFuturaUsada,
		taxaFuturaOrigem: origem,
		aportePlanejadoProximoMes: aportePlanejadoProximo == null ? null : arredondar(aportePlanejadoProximo),
		aporteNecessarioProximoMes: aporteNecessarioProximo == null ? null : arredondar(aporteNecessarioProximo),
		diferencaAporte: aportePlanejadoProximo == null || aporteNecessarioProximo == null ? null : arredondar(aporteNecessarioProximo - aportePlanejadoProximo),
		mesesRestantes: nRestante,
		alvo: arredondar(alvo),
		prazoEncerrado,
		pendencias,
		cenarios: {
			planejado: arredondar(fim(trilhaPlano)),
			mediaRecente: arredondar(fim(trilhaMedia)),
			recalculado: arredondar(fim(trilhaRecalc)),
			mediaAportes: arredondar(mediaAportes)
		},
		emValorDeHoje,
		serie
	};
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : NaN;
}
function paraPremissas(row) {
	return {
		meta: num(row.meta),
		anos: Number(row.anos),
		taxaAnual: num(row.taxa_anual),
		saldoInicial: num(row.saldo_inicial),
		usaInflacao: Boolean(row.usa_inflacao),
		inflacaoAnual: num(row.inflacao_anual),
		reajustarAporte: Boolean(row.reajustar_aporte),
		mesInicio: row.mes_inicio,
		aportePlanejado: num(row.aporte_planejado)
	};
}
function falha(mensagem) {
	return {
		ok: false,
		mensagem
	};
}
async function sql() {
	const { getSql } = await import("./db-x8gSiIbO.mjs").then((n) => n.t).then((n) => n.t);
	return getSql();
}
var simularPublico_createServerFn_handler = createServerRpc({
	id: "7bbf753ea5f3a6019dd81a9118eb30e266f7fcdf55d5afbcd0df1673cd363bc7",
	name: "simularPublico",
	filename: "src/lib/planos.functions.ts"
}, (opts) => simularPublico.__executeServer(opts));
var simularPublico = createServerFn({ method: "POST" }).validator((input) => input).handler(simularPublico_createServerFn_handler, async ({ data }) => {
	if (!data || typeof data !== "object") return falha("Dados inválidos.");
	const msg = validarPremissas(data);
	if (msg) return falha(msg);
	return {
		ok: true,
		dados: calcular(data)
	};
});
var listarPlanos_createServerFn_handler = createServerRpc({
	id: "a1ce90892b406adb4d5998cd439b6479ff6081c420215080597045a25e756c21",
	name: "listarPlanos",
	filename: "src/lib/planos.functions.ts"
}, (opts) => listarPlanos.__executeServer(opts));
var listarPlanos = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(listarPlanos_createServerFn_handler, async ({ context }) => {
	const db = await sql();
	const planos = await db`
      select id, nome, meta, anos, taxa_anual, saldo_inicial, usa_inflacao, inflacao_anual,
             reajustar_aporte, mes_inicio, aporte_planejado, status, criado_em
      from plano
      where user_id = ${context.userId} and status = 'ATIVO'
      order by criado_em desc
    `;
	if (planos.length === 0) return [];
	const lancamentos = await db`
      select l.plano_id, l.competencia, l.aporte, l.saldo_final
      from lancamento l
      join plano p on p.id = l.plano_id
      where p.user_id = ${context.userId} and p.status = 'ATIVO'
    `;
	const porPlano = /* @__PURE__ */ new Map();
	for (const l of lancamentos) {
		const lista = porPlano.get(l.plano_id) ?? [];
		lista.push(l);
		porPlano.set(l.plano_id, lista);
	}
	return planos.map((row) => {
		const premissas = paraPremissas(row);
		const acomp = acompanhar({
			plano: premissas,
			lancamentos: (porPlano.get(row.id) ?? []).map((l) => ({
				competencia: l.competencia,
				aporte: num(l.aporte),
				saldoFinal: num(l.saldo_final)
			})),
			taxaFutura: "PLANEJADA"
		});
		return {
			id: row.id,
			nome: row.nome,
			meta: premissas.meta,
			anos: premissas.anos,
			taxaAnual: premissas.taxaAnual,
			aportePlanejado: premissas.aportePlanejado,
			mesInicio: premissas.mesInicio,
			status: row.status,
			situacao: acomp.situacao,
			saldoReal: acomp.saldoReal,
			competenciaAtual: acomp.competenciaAtual
		};
	});
});
async function carregarPlano(userId, id) {
	const db = await sql();
	const row = (await db`
    select id, nome, meta, anos, taxa_anual, saldo_inicial, usa_inflacao, inflacao_anual,
           reajustar_aporte, mes_inicio, aporte_planejado, status, criado_em
    from plano
    where id = ${id} and user_id = ${userId}
  `)[0];
	if (!row) return null;
	const lancamentos = await db`
    select plano_id, competencia, aporte, saldo_final
    from lancamento
    where plano_id = ${id}
    order by competencia
  `;
	return {
		row,
		plano: paraPremissas(row),
		lancamentos: lancamentos.map((l) => ({
			competencia: l.competencia,
			aporte: num(l.aporte),
			saldoFinal: num(l.saldo_final)
		}))
	};
}
var obterPlano_createServerFn_handler = createServerRpc({
	id: "86d24ece353a73a108072b5f02ce52cbf15f66d62da7f8bc5d8d8e15c335e2e9",
	name: "obterPlano",
	filename: "src/lib/planos.functions.ts"
}, (opts) => obterPlano.__executeServer(opts));
var obterPlano = createServerFn({ method: "GET" }).middleware([authMiddleware]).validator((input) => input).handler(obterPlano_createServerFn_handler, async ({ context, data }) => {
	if (!data?.id) return falha("Plano não encontrado.");
	const carregado = await carregarPlano(context.userId, data.id);
	if (!carregado) return falha("Plano não encontrado.");
	const taxaFutura = data.taxaFutura === "REALIZADA" ? "REALIZADA" : "PLANEJADA";
	return {
		ok: true,
		dados: {
			id: carregado.row.id,
			nome: carregado.row.nome,
			status: carregado.row.status,
			plano: carregado.plano,
			acompanhamento: acompanhar({
				plano: carregado.plano,
				lancamentos: carregado.lancamentos,
				taxaFutura
			})
		}
	};
});
var criarPlano_createServerFn_handler = createServerRpc({
	id: "e7e25eb1bcdebf8a8873271c27b665968a2c94e08f8e35764a867b4dd08b939f",
	name: "criarPlano",
	filename: "src/lib/planos.functions.ts"
}, (opts) => criarPlano.__executeServer(opts));
var criarPlano = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(criarPlano_createServerFn_handler, async ({ context, data }) => {
	const nome = data?.nome?.trim() ?? "";
	if (nome.length < 1 || nome.length > 80) return falha("Dê um nome ao plano, com até 80 caracteres.");
	if (!data?.mesInicio || !ymValido(data.mesInicio)) return falha("Informe o mês de início.");
	const agora = ymAgora();
	if (compararYm(data.mesInicio, ymAdd(agora, 24)) > 0) return falha("O início do plano não pode passar de dois anos à frente.");
	if (compararYm(data.mesInicio, "1980-01") < 0) return falha("O mês de início é antigo demais.");
	const msg = data.premissas ? validarPremissas(data.premissas) : "Dados inválidos.";
	if (msg) return falha(msg);
	const db = await sql();
	const contagem = await db`
      select count(*) as n from plano where user_id = ${context.userId} and status = 'ATIVO'
    `;
	if (Number(contagem[0]?.n ?? 0) >= 5) return falha("Você já tem 5 planos ativos. Exclua um para criar outro.");
	const resultado = calcular(data.premissas);
	const id = crypto.randomUUID();
	const p = data.premissas;
	await db`
      insert into plano (
        id, user_id, nome, meta, anos, taxa_anual, saldo_inicial, usa_inflacao,
        inflacao_anual, reajustar_aporte, mes_inicio, aporte_planejado, status
      ) values (
        ${id}, ${context.userId}, ${nome}, ${p.meta}, ${p.anos}, ${p.taxaAnual}, ${p.saldoInicial},
        ${p.usaInflacao}, ${p.usaInflacao ? p.inflacaoAnual : 0}, ${p.usaInflacao && p.reajustarAporte},
        ${data.mesInicio}, ${resultado.aporteExato}, 'ATIVO'
      )
    `;
	return {
		ok: true,
		dados: { id }
	};
});
var excluirPlano_createServerFn_handler = createServerRpc({
	id: "d2dec344402fc968fa50f61f4d5da7aa9ec6c7b40450ca9d30569773401d7af3",
	name: "excluirPlano",
	filename: "src/lib/planos.functions.ts"
}, (opts) => excluirPlano.__executeServer(opts));
var excluirPlano = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(excluirPlano_createServerFn_handler, async ({ context, data }) => {
	if (!(await (await sql())`
      delete from plano where id = ${data.id} and user_id = ${context.userId} returning id
    `)[0]) return falha("Plano não encontrado.");
	return {
		ok: true,
		dados: { id: data.id }
	};
});
var salvarLancamento_createServerFn_handler = createServerRpc({
	id: "d0607fd895dfe304e0ac62cc58c29f44e33f1405aba7fbdd0965bd57305affcc",
	name: "salvarLancamento",
	filename: "src/lib/planos.functions.ts"
}, (opts) => salvarLancamento.__executeServer(opts));
var salvarLancamento = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(salvarLancamento_createServerFn_handler, async ({ context, data }) => {
	if (!data?.planoId || !ymValido(data.competencia ?? "")) return falha("Mês inválido.");
	if (!Number.isFinite(data.aporte) || data.aporte < 0) return falha("O aporte não pode ser negativo.");
	if (!Number.isFinite(data.saldoFinal) || data.saldoFinal < 0) return falha("O saldo da carteira não pode ser negativo.");
	const carregado = await carregarPlano(context.userId, data.planoId);
	if (!carregado) return falha("Plano não encontrado.");
	const meses = carregado.plano.anos * 12;
	let indice;
	try {
		indice = ymIndex(carregado.plano.mesInicio, data.competencia);
	} catch {
		return falha("Mês inválido.");
	}
	if (indice < 1 || indice > meses) return falha("Esse mês está fora do período do plano.");
	if (compararYm(data.competencia, ymAgora()) > 0) return falha("Não é possível lançar um mês futuro.");
	await (await sql())`
      insert into lancamento (id, plano_id, competencia, aporte, saldo_final)
      values (${crypto.randomUUID()}, ${data.planoId}, ${data.competencia}, ${data.aporte}, ${data.saldoFinal})
      on conflict (plano_id, competencia)
      do update set aporte = excluded.aporte, saldo_final = excluded.saldo_final
    `;
	return {
		ok: true,
		dados: { competencia: data.competencia }
	};
});
var excluirLancamento_createServerFn_handler = createServerRpc({
	id: "8ffeaf378e5bf3205d8bd8cc30126ba33465a71c6f0135b12e02778104a30f2d",
	name: "excluirLancamento",
	filename: "src/lib/planos.functions.ts"
}, (opts) => excluirLancamento.__executeServer(opts));
var excluirLancamento = createServerFn({ method: "POST" }).middleware([authMiddleware]).validator((input) => input).handler(excluirLancamento_createServerFn_handler, async ({ context, data }) => {
	if (!(await (await sql())`
      delete from lancamento l
      using plano p
      where l.plano_id = p.id
        and p.user_id = ${context.userId}
        and p.id = ${data.planoId}
        and l.competencia = ${data.competencia}
      returning l.competencia
    `)[0]) return falha("Lançamento não encontrado.");
	return {
		ok: true,
		dados: { competencia: data.competencia }
	};
});
var obterConta_createServerFn_handler = createServerRpc({
	id: "780f81d27efb7f22c15d33f5fac0503579625faa260c84994351b41cb4b7f97d",
	name: "obterConta",
	filename: "src/lib/planos.functions.ts"
}, (opts) => obterConta.__executeServer(opts));
var obterConta = createServerFn({ method: "GET" }).middleware([authMiddleware]).handler(obterConta_createServerFn_handler, async ({ context }) => {
	const user = (await (await sql())`
      select name, email from "user" where id = ${context.userId}
    `)[0];
	if (!user) return falha("Conta não encontrada.");
	return {
		ok: true,
		dados: {
			nome: user.name,
			email: user.email
		}
	};
});
var excluirConta_createServerFn_handler = createServerRpc({
	id: "932fde1f73622759d2302468402adfe04aaea66db0ffa23f7ade8a0c6f8106b0",
	name: "excluirConta",
	filename: "src/lib/planos.functions.ts"
}, (opts) => excluirConta.__executeServer(opts));
var excluirConta = createServerFn({ method: "POST" }).middleware([authMiddleware]).handler(excluirConta_createServerFn_handler, async ({ context }) => {
	const db = await sql();
	const email = (await db`select email from "user" where id = ${context.userId}`)[0]?.email;
	if (email) await db`delete from "verification" where identifier = ${email}`;
	await db`delete from "user" where id = ${context.userId}`;
	return {
		ok: true,
		dados: true
	};
});
//#endregion
export { criarPlano_createServerFn_handler, excluirConta_createServerFn_handler, excluirLancamento_createServerFn_handler, excluirPlano_createServerFn_handler, listarPlanos_createServerFn_handler, obterConta_createServerFn_handler, obterPlano_createServerFn_handler, salvarLancamento_createServerFn_handler, simularPublico_createServerFn_handler };
