import { t as arredondar } from "./dinheiro-HVhhKvvn.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/calculadora-uKE5ssaJ.js
function validarPremissas(p) {
	if (!Number.isFinite(p.meta) || p.meta <= 0) return "A meta deve ser maior que zero.";
	if (!Number.isInteger(p.anos) || p.anos < 1 || p.anos > 50) return "O prazo deve ser um número inteiro de 1 a 50 anos.";
	if (!Number.isFinite(p.taxaAnual) || p.taxaAnual < 0 || p.taxaAnual > 100) return "A taxa anual deve ficar entre 0% e 100%.";
	if (!Number.isFinite(p.saldoInicial) || p.saldoInicial < 0) return "O saldo inicial não pode ser negativo.";
	if (typeof p.usaInflacao !== "boolean" || typeof p.reajustarAporte !== "boolean") return "Dados inválidos.";
	if (p.usaInflacao) {
		if (!Number.isFinite(p.inflacaoAnual) || p.inflacaoAnual < 0 || p.inflacaoAnual > 50) return "A inflação anual deve ficar entre 0% e 50%.";
	}
	return null;
}
function taxaMensalEquivalente(taxaAnualPct) {
	return Math.pow(1 + taxaAnualPct / 100, 1 / 12) - 1;
}
function alvoNominal(p) {
	if (!p.usaInflacao) return p.meta;
	return p.meta * Math.pow(1 + p.inflacaoAnual / 100, p.anos);
}
function anoDoMes(mes) {
	return Math.floor((mes - 1) / 12) + 1;
}
/** Aporte daquele mês do plano. Com reajuste, P é o valor do primeiro ano. */
function aporteNoMes(aporteBase, mes, inflacaoAnualPct, reajustar) {
	if (!reajustar) return aporteBase;
	return aporteBase * Math.pow(1 + inflacaoAnualPct / 100, anoDoMes(mes) - 1);
}
/**
* Simula aportes no fim de cada mês.
* `aporteFixo`, quando informado, ignora o reajuste e deposita o mesmo valor todo mês.
*/
function simular(opts) {
	const r = taxaMensalEquivalente(opts.taxaAnual);
	const pontos = [];
	let saldo = opts.saldoDePartida;
	let investido = opts.investidoInicial ?? opts.saldoDePartida;
	for (let i = 0; i < opts.meses; i++) {
		const mes = opts.mesInicial + i;
		const aporte = opts.aporteFixo != null ? opts.aporteFixo : aporteNoMes(opts.aporteBase, mes, opts.inflacaoAnual, opts.reajustarAporte);
		saldo = saldo * (1 + r) + aporte;
		investido += aporte;
		const juros = saldo - investido;
		pontos.push({
			mes,
			ano: anoDoMes(mes),
			aporte,
			saldo,
			investido,
			juros,
			saldoHoje: valorHoje(saldo, mes, opts.inflacaoAnual)
		});
	}
	return {
		saldoFinal: saldo,
		pontos
	};
}
function valorHoje(saldo, mes, inflacaoAnualPct) {
	const inf = inflacaoAnualPct / 100;
	if (inf === 0) return saldo;
	return saldo / Math.pow(1 + inf, mes / 12);
}
/** P linear: (alvo − FV com P=0) / (FV com P=1 e saldo 0). Nunca negativo. */
function resolverAporte(opts) {
	if (opts.meses <= 0) return 0;
	const comum = {
		taxaAnual: opts.taxaAnual,
		inflacaoAnual: opts.inflacaoAnual,
		reajustarAporte: opts.reajustarAporte,
		mesInicial: opts.mesInicial,
		meses: opts.meses
	};
	const fvInicial = simular({
		...comum,
		aporteBase: 0,
		saldoDePartida: opts.saldoDePartida
	}).saldoFinal;
	const fvUnitario = simular({
		...comum,
		aporteBase: 1,
		saldoDePartida: 0
	}).saldoFinal;
	if (fvUnitario <= 1e-12) return 0;
	return Math.max(0, (opts.alvo - fvInicial) / fvUnitario);
}
function arredondarPonto(p) {
	const saldo = arredondar(p.saldo);
	const investido = arredondar(p.investido);
	return {
		mes: p.mes,
		ano: p.ano,
		aporte: arredondar(p.aporte),
		saldo,
		investido,
		juros: arredondar(saldo - investido),
		saldoHoje: arredondar(p.saldoHoje)
	};
}
function cenario(premissas, patch, baseSemInflacao) {
	const variante = {
		...premissas,
		...patch
	};
	const resultado = calcularInterno(variante, partidaCheia(variante), true);
	const aporte = resultado.aporteMensal;
	const diferencaReais = arredondar(aporte - baseSemInflacao);
	const diferencaPercentual = baseSemInflacao === 0 ? null : arredondar(diferencaReais / baseSemInflacao * 100, 2);
	return {
		aporte,
		aporteUltimoAno: variante.reajustarAporte ? resultado.aporteUltimoAno : null,
		diferencaReais,
		diferencaPercentual
	};
}
function partidaCheia(p) {
	return {
		saldoDePartida: p.saldoInicial,
		mesInicial: 1,
		mesesRestantes: p.anos * 12
	};
}
function calcularInterno(p, partida, pularEfeito) {
	const erro = validarPremissas(p);
	if (erro) throw new Error(erro);
	if (!Number.isInteger(partida.mesInicial) || partida.mesInicial < 1) throw new Error("O mês inicial da simulação é inválido.");
	if (!Number.isInteger(partida.mesesRestantes) || partida.mesesRestantes < 0) throw new Error("Os meses restantes da simulação são inválidos.");
	if (!Number.isFinite(partida.saldoDePartida) || partida.saldoDePartida < 0) throw new Error("O saldo de partida não pode ser negativo.");
	const inflacao = p.usaInflacao ? p.inflacaoAnual : 0;
	const alvo = alvoNominal(p);
	const exato = resolverAporte({
		taxaAnual: p.taxaAnual,
		inflacaoAnual: inflacao,
		reajustarAporte: p.usaInflacao && p.reajustarAporte,
		saldoDePartida: partida.saldoDePartida,
		mesInicial: partida.mesInicial,
		meses: partida.mesesRestantes,
		alvo
	});
	const trajeto = simular({
		taxaAnual: p.taxaAnual,
		inflacaoAnual: inflacao,
		reajustarAporte: p.usaInflacao && p.reajustarAporte,
		aporteBase: exato,
		saldoDePartida: partida.saldoDePartida,
		mesInicial: partida.mesInicial,
		meses: partida.mesesRestantes,
		investidoInicial: partida.saldoDePartida
	});
	const ultimo = trajeto.pontos[trajeto.pontos.length - 1];
	const saldoFinal = arredondar(ultimo ? ultimo.saldo : partida.saldoDePartida);
	const totalInvestido = arredondar(ultimo ? ultimo.investido : partida.saldoDePartida);
	const totalJuros = arredondar(saldoFinal - totalInvestido);
	const aporteMensal = arredondar(exato);
	const aporteUltimoAno = arredondar(aporteNoMes(exato, p.anos * 12, inflacao, p.usaInflacao && p.reajustarAporte));
	const mesFinal = ultimo?.mes ?? partida.mesInicial - 1;
	const saldoValorHoje = arredondar(mesFinal >= 1 ? valorHoje(ultimo?.saldo ?? partida.saldoDePartida, mesFinal, inflacao) : partida.saldoDePartida);
	const cheia = partida.mesInicial === 1 && partida.mesesRestantes === p.anos * 12 && partida.saldoDePartida === p.saldoInicial;
	let efeitoInflacao = null;
	if (!pularEfeito && p.usaInflacao && cheia) {
		const sem = calcularInterno({
			...p,
			usaInflacao: false,
			inflacaoAnual: 0,
			reajustarAporte: false
		}, partidaCheia({
			...p,
			saldoInicial: p.saldoInicial
		}), true);
		efeitoInflacao = {
			semInflacao: { aporte: sem.aporteMensal },
			fixoCorrigido: cenario(p, {
				usaInflacao: true,
				reajustarAporte: false
			}, sem.aporteMensal),
			reajustado: cenario(p, {
				usaInflacao: true,
				reajustarAporte: true
			}, sem.aporteMensal)
		};
	}
	return {
		aporteMensal,
		aporteExato: exato,
		aporteUltimoAno,
		totalInvestido,
		totalJuros,
		saldoFinal,
		percentualJuros: totalInvestido > 0 ? arredondar(totalJuros / totalInvestido * 100, 2) : 0,
		metaCorrigida: arredondar(alvo),
		saldoValorHoje,
		evolucao: trajeto.pontos.map(arredondarPonto),
		efeitoInflacao
	};
}
function calcular(p, partida) {
	const mesesTotais = p.anos * 12;
	return calcularInterno(p, {
		saldoDePartida: partida?.saldoDePartida ?? p.saldoInicial,
		mesInicial: partida?.mesInicial ?? 1,
		mesesRestantes: partida?.mesesRestantes ?? (Number.isInteger(mesesTotais) ? mesesTotais : 0)
	}, false);
}
function fraseEfeito(efeito, reajustarAporte) {
	const escolhido = reajustarAporte ? efeito.reajustado : efeito.fixoCorrigido;
	if (escolhido.diferencaReais > 0) return {
		direcao: "mais",
		valor: escolhido.diferencaReais
	};
	if (escolhido.diferencaReais < 0) return {
		direcao: "menos",
		valor: Math.abs(escolhido.diferencaReais)
	};
	return {
		direcao: "igual",
		valor: 0
	};
}
//#endregion
export { resolverAporte as a, fraseEfeito as i, aporteNoMes as n, simular as o, calcular as r, validarPremissas as s, alvoNominal as t };
