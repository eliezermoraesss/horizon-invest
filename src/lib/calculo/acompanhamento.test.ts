import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { acompanhar, saldoSeSeguirRecalculo, type PlanoAcompanhamento } from "./acompanhamento.ts";
import { calcular, simular } from "./calculadora.ts";

const planoZero: PlanoAcompanhamento = {
  meta: 12_000,
  anos: 1,
  taxaAnual: 0,
  saldoInicial: 0,
  usaInflacao: false,
  inflacaoAnual: 0,
  reajustarAporte: false,
  mesInicio: "2026-01",
  aportePlanejado: 1000,
};

describe("acompanhamento", () => {
  it("classifica a situação pela diferença de saldo de ±2%", () => {
    const noCaminho = acompanhar({
      plano: planoZero,
      taxaFutura: "PLANEJADA",
      lancamentos: [{ competencia: "2026-01", aporte: 1000, saldoFinal: 1000 }],
    });
    assert.equal(noCaminho.situacao, "NO_CAMINHO");

    const adiantado = acompanhar({
      plano: planoZero,
      taxaFutura: "PLANEJADA",
      lancamentos: [{ competencia: "2026-01", aporte: 1000, saldoFinal: 1040 }],
    });
    assert.equal(adiantado.situacao, "ADIANTADO");
    assert.ok((adiantado.diferencaPercentual ?? 0) > 0.02);

    const atrasado = acompanhar({
      plano: planoZero,
      taxaFutura: "PLANEJADA",
      lancamentos: [{ competencia: "2026-01", aporte: 1000, saldoFinal: 960 }],
    });
    assert.equal(atrasado.situacao, "ATRASADO");
  });

  it("deriva a rentabilidade só quando o mês anterior foi lançado", () => {
    const a = acompanhar({
      plano: planoZero,
      taxaFutura: "PLANEJADA",
      lancamentos: [
        { competencia: "2026-01", aporte: 1000, saldoFinal: 1000 },
        { competencia: "2026-03", aporte: 1000, saldoFinal: 2100 },
      ],
    });
    const jan = a.serie.find((l) => l.competencia === "2026-01");
    const fev = a.serie.find((l) => l.competencia === "2026-02");
    const mar = a.serie.find((l) => l.competencia === "2026-03");
    assert.equal(jan?.rentabilidade, null);
    assert.equal(fev?.estado, "pendente");
    assert.equal(fev?.rentabilidade, null);
    assert.equal(mar?.rentabilidade, null);
    assert.equal(a.pendencias, 1);
    assert.equal(a.podeUsarRealizada, false);
  });

  it("calcula rentabilidade do mês e a acumulada", () => {
    const a = acompanhar({
      plano: planoZero,
      taxaFutura: "PLANEJADA",
      lancamentos: [
        { competencia: "2026-01", aporte: 1000, saldoFinal: 1000 },
        { competencia: "2026-02", aporte: 1000, saldoFinal: 2100 },
      ],
    });
    const fev = a.serie.find((l) => l.competencia === "2026-02");
    assert.ok(fev?.rentabilidade != null && Math.abs(fev.rentabilidade - 0.1) < 1e-9);
    assert.ok(a.rentabilidadeAcumulada != null && Math.abs(a.rentabilidadeAcumulada - 0.1) < 1e-9);
  });

  it("P' no caminho repete o planejado e o cenário recalculado fecha na meta", () => {
    const cheio = calcular({
      meta: 1_000_000,
      anos: 10,
      taxaAnual: 13,
      saldoInicial: 0,
      usaInflacao: false,
      inflacaoAnual: 0,
      reajustarAporte: false,
    });
    const plano: PlanoAcompanhamento = {
      meta: 1_000_000,
      anos: 10,
      taxaAnual: 13,
      saldoInicial: 0,
      usaInflacao: false,
      inflacaoAnual: 0,
      reajustarAporte: false,
      mesInicio: "2020-01",
      aportePlanejado: cheio.aporteExato,
    };
    const trajeto = simular({
      taxaAnual: 13,
      inflacaoAnual: 0,
      reajustarAporte: false,
      aporteBase: cheio.aporteExato,
      saldoDePartida: 0,
      mesInicial: 1,
      meses: 24,
    });
    const lancamentos = trajeto.pontos.map((p, i) => ({
      competencia: `202${Math.floor(i / 12) + 0}-${String((i % 12) + 1).padStart(2, "0")}`.replace(
        /^2020/,
        i < 12 ? "2020" : "2021",
      ),
      aporte: p.aporte,
      saldoFinal: p.saldo,
    }));
    // competência explícita para não depender do replace
    const lancamentosOk = trajeto.pontos.map((p, i) => {
      const ano = 2020 + Math.floor(i / 12);
      const mes = (i % 12) + 1;
      return {
        competencia: `${ano}-${String(mes).padStart(2, "0")}`,
        aporte: p.aporte,
        saldoFinal: p.saldo,
      };
    });
    const a = acompanhar({ plano, lancamentos: lancamentosOk, taxaFutura: "PLANEJADA" });
    assert.equal(a.situacao, "NO_CAMINHO");
    assert.ok(
      Math.abs((a.aporteNecessarioProximoMes ?? 0) - cheio.aporteMensal) < 0.05,
      `necessário ${a.aporteNecessarioProximoMes}`,
    );
    assert.equal(a.cenarios?.recalculado, 1_000_000);
    const fechou = saldoSeSeguirRecalculo(plano, lancamentosOk);
    assert.equal(fechou, 1_000_000);
    void lancamentos;
  });

  it("exige três rentabilidades para usar a taxa realizada", () => {
    const a = acompanhar({
      plano: planoZero,
      taxaFutura: "REALIZADA",
      lancamentos: [
        { competencia: "2026-01", aporte: 1000, saldoFinal: 1000 },
        { competencia: "2026-02", aporte: 1000, saldoFinal: 2000 },
      ],
    });
    assert.equal(a.podeUsarRealizada, false);
    assert.equal(a.taxaFuturaOrigem, "PLANEJADA");

    const b = acompanhar({
      plano: {
        ...planoZero,
        meta: 100_000,
        anos: 10,
      },
      taxaFutura: "REALIZADA",
      lancamentos: [
        { competencia: "2026-01", aporte: 1000, saldoFinal: 1000 },
        { competencia: "2026-02", aporte: 1000, saldoFinal: 2020 },
        { competencia: "2026-03", aporte: 1000, saldoFinal: 3060.4 },
        { competencia: "2026-04", aporte: 1000, saldoFinal: 4121.608 },
      ],
    });
    assert.equal(b.mesesComRentabilidade, 3);
    assert.equal(b.podeUsarRealizada, true);
    assert.equal(b.taxaFuturaOrigem, "REALIZADA");
    assert.ok((b.rentabilidadeAnualizada ?? 0) > 0);
  });
});
