import {
  alvoNominal,
  aporteNoMes,
  calcular,
  resolverAporte,
  simular,
  type Premissas,
} from "./calculadora.ts";
import { arredondar } from "./dinheiro.ts";
import { compararYm, ymFromIndex, ymIndex } from "./meses.ts";

export type PlanoAcompanhamento = Premissas & {
  mesInicio: string;
  /** Snapshot exato gravado na criação. Não muda com os lançamentos. */
  aportePlanejado: number;
};

export type Lancamento = {
  competencia: string;
  aporte: number;
  saldoFinal: number;
};

export type TaxaFutura = "PLANEJADA" | "REALIZADA";
export type Situacao = "NO_CAMINHO" | "ADIANTADO" | "ATRASADO";
export type EstadoMes = "lancado" | "pendente" | "futuro";

export type LinhaAcompanhamento = {
  mes: number;
  competencia: string;
  ano: number;
  estado: EstadoMes;
  aportePlanejado: number;
  saldoPlanejado: number;
  aporteReal: number | null;
  saldoReal: number | null;
  /** Fração do mês. Nula sem mês anterior lançado ou sem saldo anterior positivo. */
  rentabilidade: number | null;
  projecaoPlanejada: number | null;
  projecaoMedia: number | null;
  projecaoRecalculada: number | null;
};

export type Acompanhamento = {
  temLancamento: boolean;
  mesAtual: number | null;
  competenciaAtual: string | null;
  situacao: Situacao | null;
  saldoPlanejado: number | null;
  saldoReal: number | null;
  diferencaReais: number | null;
  diferencaPercentual: number | null;
  investidoPlanejado: number | null;
  investidoReal: number | null;
  /** Frações (0,13 = 13%). */
  rentabilidadeAcumulada: number | null;
  rentabilidadeAnualizada: number | null;
  mesesComRentabilidade: number;
  podeUsarRealizada: boolean;
  taxaEsperada: number;
  taxaFuturaUsada: number;
  taxaFuturaOrigem: TaxaFutura;
  aportePlanejadoProximoMes: number | null;
  aporteNecessarioProximoMes: number | null;
  diferencaAporte: number | null;
  mesesRestantes: number;
  alvo: number;
  prazoEncerrado: boolean;
  pendencias: number;
  cenarios: {
    planejado: number;
    mediaRecente: number;
    recalculado: number;
    mediaAportes: number;
  } | null;
  emValorDeHoje: {
    saldoReal: number;
    saldoPlanejado: number;
    alvo: number;
  } | null;
  serie: LinhaAcompanhamento[];
};

function inflacaoEfetiva(p: Premissas): number {
  return p.usaInflacao ? p.inflacaoAnual : 0;
}

function ordenar(lancamentos: Lancamento[]): Lancamento[] {
  return [...lancamentos].sort((a, b) => compararYm(a.competencia, b.competencia));
}

export function acompanhar(input: {
  plano: PlanoAcompanhamento;
  lancamentos: Lancamento[];
  taxaFutura: TaxaFutura;
}): Acompanhamento {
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
    investidoInicial: plano.saldoInicial,
  });

  const porMes = new Map<number, Lancamento>();
  for (const l of lancamentos) {
    const mes = ymIndex(plano.mesInicio, l.competencia);
    if (mes >= 1 && mes <= mesesTotais) porMes.set(mes, l);
  }

  const ultimo = lancamentos.length
    ? lancamentos.reduce((a, b) => (compararYm(a.competencia, b.competencia) >= 0 ? a : b))
    : null;
  const k = ultimo ? ymIndex(plano.mesInicio, ultimo.competencia) : null;

  const rentabilidades: number[] = [];
  let pendencias = 0;
  const serieBase: LinhaAcompanhamento[] = [];

  for (let mes = 1; mes <= mesesTotais; mes++) {
    const ponto = planejado.pontos[mes - 1];
    if (!ponto) continue;
    const real = porMes.get(mes) ?? null;
    const anterior = porMes.get(mes - 1) ?? null;
    let estado: EstadoMes = "futuro";
    if (k != null && mes < k && !real) {
      estado = "pendente";
      pendencias += 1;
    } else if (k != null && mes <= k && real) {
      estado = "lancado";
    } else if (k != null && mes <= k && !real) {
      estado = "pendente";
    } else {
      estado = "futuro";
    }

    let rentabilidade: number | null = null;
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
      projecaoRecalculada: null,
    });
  }

  const acumulada =
    rentabilidades.length === 0
      ? null
      : rentabilidades.reduce((acc, r) => acc * (1 + r), 1) - 1;
  const anualizada =
    acumulada == null || 1 + acumulada <= 0
      ? null
      : Math.pow(1 + acumulada, 12 / rentabilidades.length) - 1;
  const podeUsarRealizada = rentabilidades.length >= 3 && anualizada != null && Number.isFinite(anualizada);

  const origem: TaxaFutura = input.taxaFutura === "REALIZADA" && podeUsarRealizada ? "REALIZADA" : "PLANEJADA";
  const taxaFuturaUsada =
    origem === "REALIZADA" && anualizada != null ? anualizada * 100 : plano.taxaAnual;

  if (k == null || !ultimo) {
    return {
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
      serie: serieBase,
    };
  }

  const pontoK = planejado.pontos[k - 1];
  const saldoPlanejado = pontoK ? pontoK.saldo : 0;
  const saldoReal = ultimo.saldoFinal;
  const diferencaReais = saldoReal - saldoPlanejado;
  const diferencaPercentual = saldoPlanejado === 0 ? (saldoReal === 0 ? 0 : 1) : diferencaReais / saldoPlanejado;
  let situacao: Situacao = "NO_CAMINHO";
  if (Math.abs(diferencaPercentual) > 0.02 + 1e-12) {
    situacao = diferencaReais > 0 ? "ADIANTADO" : "ATRASADO";
  }

  const investidoPlanejado = pontoK ? pontoK.investido : plano.saldoInicial;
  const investidoReal =
    plano.saldoInicial + lancamentos.reduce((acc, l) => acc + (ymIndex(plano.mesInicio, l.competencia) <= k ? l.aporte : 0), 0);

  const nRestante = mesesTotais - k;
  const prazoEncerrado = nRestante <= 0;
  const proximoMes = k + 1;
  const aportePlanejadoProximo = prazoEncerrado
    ? null
    : aporteNoMes(plano.aportePlanejado, proximoMes, inflacao, reajustar);

  const aporteBaseNecessario = prazoEncerrado
    ? 0
    : resolverAporte({
        taxaAnual: taxaFuturaUsada,
        inflacaoAnual: inflacao,
        reajustarAporte: reajustar,
        saldoDePartida: saldoReal,
        mesInicial: proximoMes,
        meses: nRestante,
        alvo,
      });
  const aporteNecessarioProximo = prazoEncerrado
    ? null
    : aporteNoMes(aporteBaseNecessario, proximoMes, inflacao, reajustar);

  const ultimosAportes = lancamentos.slice(-3).map((l) => l.aporte);
  const mediaAportes =
    ultimosAportes.length === 0 ? 0 : ultimosAportes.reduce((a, b) => a + b, 0) / ultimosAportes.length;

  const projetar = (modo: "planejado" | "media" | "recalculado"): number[] => {
    if (nRestante <= 0) return [];
    if (modo === "planejado") {
      return simular({
        taxaAnual: taxaFuturaUsada,
        inflacaoAnual: inflacao,
        reajustarAporte: reajustar,
        aporteBase: plano.aportePlanejado,
        saldoDePartida: saldoReal,
        mesInicial: proximoMes,
        meses: nRestante,
      }).pontos.map((p) => p.saldo);
    }
    if (modo === "media") {
      return simular({
        taxaAnual: taxaFuturaUsada,
        inflacaoAnual: inflacao,
        reajustarAporte: false,
        aporteBase: 0,
        aporteFixo: mediaAportes,
        saldoDePartida: saldoReal,
        mesInicial: proximoMes,
        meses: nRestante,
      }).pontos.map((p) => p.saldo);
    }
    return simular({
      taxaAnual: taxaFuturaUsada,
      inflacaoAnual: inflacao,
      reajustarAporte: reajustar,
      aporteBase: aporteBaseNecessario,
      saldoDePartida: saldoReal,
      mesInicial: proximoMes,
      meses: nRestante,
    }).pontos.map((p) => p.saldo);
  };

  const trilhaPlano = projetar("planejado");
  const trilhaMedia = projetar("media");
  const trilhaRecalc = projetar("recalculado");

  const serie = serieBase.map((linha) => {
    if (linha.mes < k) return linha;
    if (linha.mes === k) {
      return {
        ...linha,
        projecaoPlanejada: arredondar(saldoReal),
        projecaoMedia: arredondar(saldoReal),
        projecaoRecalculada: arredondar(saldoReal),
      };
    }
    const i = linha.mes - k - 1;
    return {
      ...linha,
      projecaoPlanejada: trilhaPlano[i] != null ? arredondar(trilhaPlano[i]) : null,
      projecaoMedia: trilhaMedia[i] != null ? arredondar(trilhaMedia[i]) : null,
      projecaoRecalculada: trilhaRecalc[i] != null ? arredondar(trilhaRecalc[i]) : null,
    };
  });

  const fim = (trilha: number[]) => (trilha.length ? trilha[trilha.length - 1] : saldoReal);

  const emValorDeHoje = plano.usaInflacao
    ? {
        saldoReal: arredondar(saldoReal / Math.pow(1 + inflacao / 100, k / 12)),
        saldoPlanejado: arredondar(saldoPlanejado / Math.pow(1 + inflacao / 100, k / 12)),
        alvo: arredondar(alvo / Math.pow(1 + inflacao / 100, mesesTotais / 12)),
      }
    : null;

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
    diferencaAporte:
      aportePlanejadoProximo == null || aporteNecessarioProximo == null
        ? null
        : arredondar(aporteNecessarioProximo - aportePlanejadoProximo),
    mesesRestantes: nRestante,
    alvo: arredondar(alvo),
    prazoEncerrado,
    pendencias,
    cenarios: {
      planejado: arredondar(fim(trilhaPlano)),
      mediaRecente: arredondar(fim(trilhaMedia)),
      recalculado: arredondar(fim(trilhaRecalc)),
      mediaAportes: arredondar(mediaAportes),
    },
    emValorDeHoje,
    serie,
  };
}

/** Confere que o aporte recalculado, reaplicado, chega na meta. Usado nos testes. */
export function saldoSeSeguirRecalculo(plano: PlanoAcompanhamento, lancamentos: Lancamento[]): number {
  const acomp = acompanhar({ plano, lancamentos, taxaFutura: "PLANEJADA" });
  if (!acomp.temLancamento || acomp.mesAtual == null || acomp.prazoEncerrado) {
    return acomp.saldoReal ?? plano.saldoInicial;
  }
  const resultado = calcular(plano, {
    saldoDePartida: acomp.saldoReal ?? 0,
    mesInicial: acomp.mesAtual + 1,
    mesesRestantes: acomp.mesesRestantes,
  });
  return resultado.saldoFinal;
}
