import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { arredondar } from "./dinheiro.ts";
import {
  aporteNoMes,
  calcular,
  resolverAporte,
  simular,
  type Premissas,
} from "./calculadora.ts";

const base: Premissas = {
  meta: 1_000_000,
  anos: 10,
  taxaAnual: 13,
  saldoInicial: 0,
  usaInflacao: false,
  inflacaoAnual: 0,
  reajustarAporte: false,
};

describe("arredondar", () => {
  it("usa HALF_UP", () => {
    assert.equal(arredondar(1.005), 1.01);
    assert.equal(arredondar(1.004), 1);
    assert.equal(arredondar(2.675), 2.68);
    assert.equal(arredondar(4275.028717612678), 4275.03);
  });
});

describe("CalculadoraAportes", () => {
  it("aceita meta de 1 milhão em 10 anos a 13% a.a.", () => {
    const r = calcular(base);
    assert.ok(Math.abs(r.aporteMensal - 4275) <= 10, `aporte ${r.aporteMensal}`);
    assert.equal(r.saldoFinal, 1_000_000);
    assert.equal(r.metaCorrigida, 1_000_000);
    assert.equal(r.evolucao.length, 120);
    assert.equal(r.efeitoInflacao, null);
  });

  it("com taxa 0% divide a meta pelos meses", () => {
    const r = calcular({
      ...base,
      meta: 12_000,
      anos: 1,
      taxaAnual: 0,
    });
    assert.equal(r.aporteMensal, 1000);
    assert.equal(r.saldoFinal, 12_000);
    assert.equal(r.totalJuros, 0);
  });

  it("considera saldo inicial", () => {
    const r = calcular({
      ...base,
      meta: 13_000,
      anos: 1,
      taxaAnual: 0,
      saldoInicial: 1000,
    });
    assert.equal(r.aporteMensal, 1000);
    assert.equal(r.totalInvestido, 13_000);
  });

  it("zera o aporte quando a meta já foi atingida", () => {
    const r = calcular({ ...base, saldoInicial: 1_000_000 });
    assert.equal(r.aporteMensal, 0);
    assert.ok(r.saldoFinal >= 1_000_000);
  });

  it("recalcula o mesmo P a partir de um mês intermediário no caminho", () => {
    const cheio = calcular(base);
    const meio = simular({
      taxaAnual: base.taxaAnual,
      inflacaoAnual: 0,
      reajustarAporte: false,
      aporteBase: cheio.aporteExato,
      saldoDePartida: 0,
      mesInicial: 1,
      meses: 36,
    });
    const deNovo = resolverAporte({
      taxaAnual: 13,
      inflacaoAnual: 0,
      reajustarAporte: false,
      saldoDePartida: meio.saldoFinal,
      mesInicial: 37,
      meses: 84,
      alvo: 1_000_000,
    });
    assert.ok(Math.abs(deNovo - cheio.aporteExato) < 0.01, `P' ${deNovo} vs ${cheio.aporteExato}`);
  });

  it("reajuste anual aumenta o aporte a cada ano", () => {
    const r = calcular({
      ...base,
      meta: 100_000,
      anos: 5,
      taxaAnual: 8,
      usaInflacao: true,
      inflacaoAnual: 4,
      reajustarAporte: true,
    });
    assert.ok(r.aporteUltimoAno > r.aporteMensal);
    const ano1 = r.evolucao.filter((m) => m.ano === 1).every((m) => m.aporte === r.aporteMensal);
    const ano2 = r.evolucao.find((m) => m.ano === 2);
    assert.equal(ano1, true);
    assert.ok(ano2 && ano2.aporte > r.aporteMensal);
  });

  it("efeito da inflação: fixo corrigido pede mais que o cenário sem inflação", () => {
    const r = calcular({
      ...base,
      meta: 100_000,
      anos: 10,
      taxaAnual: 10,
      usaInflacao: true,
      inflacaoAnual: 5,
      reajustarAporte: false,
    });
    assert.ok(r.efeitoInflacao);
    const efeito = r.efeitoInflacao;
    assert.ok(efeito.fixoCorrigido.aporte > efeito.semInflacao.aporte);
    assert.ok(efeito.fixoCorrigido.diferencaReais > 0);
    assert.ok(efeito.reajustado.aporteUltimoAno && efeito.reajustado.aporteUltimoAno > efeito.reajustado.aporte);
    assert.equal(r.metaCorrigida, arredondar(100_000 * Math.pow(1.05, 10)));
  });

  it("saldo em valor de hoje desconta a inflação", () => {
    const r = calcular({
      ...base,
      meta: 50_000,
      anos: 2,
      taxaAnual: 0,
      usaInflacao: true,
      inflacaoAnual: 10,
      reajustarAporte: false,
    });
    assert.ok(r.saldoValorHoje < r.saldoFinal);
    const manual = arredondar(r.saldoFinal / Math.pow(1.1, 2));
    assert.equal(r.saldoValorHoje, manual);
  });

  it("aporte do mês segue o ano do plano, não a janela restante", () => {
    const noAno2 = aporteNoMes(1000, 13, 10, true);
    assert.ok(Math.abs(noAno2 - 1100) < 1e-9);
  });
});
