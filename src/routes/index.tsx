import { lazy, Suspense, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { inputClass, Shell } from "@/components/shell";
import { fraseEfeito, type Premissas, type ResultadoCalculo } from "@/lib/calculo/calculadora";
import { brl, parseNumeroPt, pct } from "@/lib/calculo/dinheiro";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { simularPublico } from "@/lib/planos.functions";
import { lerCampos, salvarCampos, salvarRascunho } from "@/lib/rascunho";

export const Route = createFileRoute("/")({
  head: () => ({ meta: [{ title: "Calculadora — Horizonte" }] }),
  component: Home,
});

const GraficoSaldo = lazy(() =>
  import("@/components/graficos").then((m) => ({ default: m.GraficoSaldo })),
);

type Campos = {
  meta: string;
  anos: string;
  taxa: string;
  saldo: string;
  usaInflacao: boolean;
  inflacao: string;
  reajustar: boolean;
};

const INICIAL: Campos = {
  meta: "1000000",
  anos: "10",
  taxa: "13",
  saldo: "0",
  usaInflacao: false,
  inflacao: "4",
  reajustar: false,
};

function lerPremissas(campos: Campos): { premissas: Premissas } | { erro: string } {
  const meta = parseNumeroPt(campos.meta);
  const anos = Number(campos.anos);
  const taxa = parseNumeroPt(campos.taxa);
  const saldo = parseNumeroPt(campos.saldo || "0");
  const inflacao = parseNumeroPt(campos.inflacao || "0");
  if (meta == null || meta <= 0) return { erro: "A meta deve ser maior que zero." };
  if (!Number.isInteger(anos) || anos < 1 || anos > 50) {
    return { erro: "O prazo deve ser um número inteiro de 1 a 50 anos." };
  }
  if (taxa == null || taxa < 0 || taxa > 100) return { erro: "A taxa anual deve ficar entre 0% e 100%." };
  if (saldo == null || saldo < 0) return { erro: "O saldo inicial não pode ser negativo." };
  if (campos.usaInflacao && (inflacao == null || inflacao < 0 || inflacao > 50)) {
    return { erro: "A inflação anual deve ficar entre 0% e 50%." };
  }
  return {
    premissas: {
      meta,
      anos,
      taxaAnual: taxa,
      saldoInicial: saldo,
      usaInflacao: campos.usaInflacao,
      inflacaoAnual: campos.usaInflacao ? (inflacao ?? 0) : 0,
      reajustarAporte: campos.usaInflacao && campos.reajustar,
    },
  };
}

function Home() {
  const navigate = useNavigate();
  const { user } = useCurrentUserState();
  const [campos, setCampos] = useState<Campos>(INICIAL);
  const [pronto, setPronto] = useState(false);
  const [resultado, setResultado] = useState<ResultadoCalculo | null>(null);
  const [usadas, setUsadas] = useState<Premissas | null>(null);
  const [base, setBase] = useState<string | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [calculando, setCalculando] = useState(false);
  const [visao, setVisao] = useState<"ano" | "mes">("ano");
  const [anoTabela, setAnoTabela] = useState(1);

  useEffect(() => {
    const salvo = lerCampos<Campos>();
    if (salvo && typeof salvo.meta === "string") setCampos(salvo);
    setPronto(true);
  }, []);

  useEffect(() => {
    if (pronto) salvarCampos(campos);
  }, [campos, pronto]);

  const assinatura = useMemo(() => JSON.stringify(lerPremissas(campos)), [campos]);
  const alterado = Boolean(resultado && base && assinatura !== base);

  function patch(parcial: Partial<Campos>) {
    setCampos((atual) => ({ ...atual, ...parcial }));
  }

  async function calcular(event?: FormEvent) {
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
    if (user) void navigate({ to: "/planos/novo" });
    else void navigate({ to: "/cadastro" });
  }

  return (
    <Shell>
      <div className="mb-8 max-w-2xl">
        <p className="text-xs font-medium tracking-[0.18em] text-brass uppercase">Aportes e metas</p>
        <h1 className="mt-2 font-display text-4xl leading-tight sm:text-5xl">
          Quanto guardar por mês para chegar lá.
        </h1>
        <p className="mt-3 max-w-xl text-muted">
          Juros compostos, com ou sem inflação. O cálculo só roda quando você pede — e nada é gravado até
          virar um plano.
        </p>
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <form
          onSubmit={(event) => void calcular(event)}
          className="space-y-4 rounded-3xl border border-ink/10 bg-card p-5 lg:sticky lg:top-4"
        >
          <Campo label="Meta" htmlFor="meta">
            <input
              id="meta"
              inputMode="decimal"
              className={inputClass}
              value={campos.meta}
              onChange={(e) => patch({ meta: e.target.value })}
            />
          </Campo>
          <div className="grid grid-cols-2 gap-3">
            <Campo label="Prazo (anos)" htmlFor="anos">
              <input
                id="anos"
                inputMode="numeric"
                className={inputClass}
                value={campos.anos}
                onChange={(e) => patch({ anos: e.target.value })}
              />
            </Campo>
            <Campo label="Taxa ao ano" htmlFor="taxa">
              <input
                id="taxa"
                inputMode="decimal"
                className={inputClass}
                value={campos.taxa}
                onChange={(e) => patch({ taxa: e.target.value })}
              />
            </Campo>
          </div>
          <Campo label="Saldo que você já tem" htmlFor="saldo" hint="Deixe 0 se está começando agora.">
            <input
              id="saldo"
              inputMode="decimal"
              className={inputClass}
              value={campos.saldo}
              onChange={(e) => patch({ saldo: e.target.value })}
            />
          </Campo>
          <div className="flex items-center justify-between gap-3 rounded-2xl border border-ink/10 px-3 py-2">
            <label htmlFor="inflacao" className="text-sm font-medium">
              Considerar inflação
            </label>
            <Switch
              id="inflacao"
              checked={campos.usaInflacao}
              onCheckedChange={(usaInflacao) => patch({ usaInflacao })}
            />
          </div>
          {campos.usaInflacao ? (
            <>
              <Campo label="Inflação ao ano" htmlFor="inflacao-taxa">
                <input
                  id="inflacao-taxa"
                  inputMode="decimal"
                  className={inputClass}
                  value={campos.inflacao}
                  onChange={(e) => patch({ inflacao: e.target.value })}
                />
              </Campo>
              <div className="flex items-center justify-between gap-3 rounded-2xl border border-ink/10 px-3 py-2">
                <label htmlFor="reajuste" className="text-sm">
                  Reajustar o aporte todo ano
                </label>
                <Switch
                  id="reajuste"
                  checked={campos.reajustar}
                  onCheckedChange={(reajustar) => patch({ reajustar })}
                />
              </div>
            </>
          ) : null}
          {erro ? (
            <p role="alert" className="text-sm text-ink">
              {erro}
            </p>
          ) : null}
          {alterado ? (
            <p role="status" className="text-sm text-brass">
              Valores alterados, clique em Calcular.
            </p>
          ) : null}
          <Button type="submit" size="lg" className="w-full" disabled={calculando}>
            {calculando ? "Calculando…" : "Calcular"}
          </Button>
        </form>

        <section aria-live="polite">
          {resultado ? (
            <Resultado
              resultado={resultado}
              reajustar={Boolean(usadas?.usaInflacao && usadas?.reajustarAporte)}
              visao={visao}
              anoTabela={anoTabela}
              onVisao={setVisao}
              onAno={setAnoTabela}
              onSalvar={salvar}
              logado={Boolean(user)}
              alterado={alterado}
            />
          ) : (
            <div className="rounded-3xl border border-dashed border-ink/20 p-8">
              <p className="font-display text-2xl">O aporte aparece aqui.</p>
              <p className="mt-2 max-w-md text-sm text-muted">
                O exemplo já preenchido é R$ 1 milhão em 10 anos, a 13% ao ano, sem saldo inicial. O aporte
                fica em torno de R$ 4.275.
              </p>
            </div>
          )}
        </section>
      </div>
    </Shell>
  );
}

function Campo({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

function Resultado({
  resultado,
  reajustar,
  visao,
  anoTabela,
  onVisao,
  onAno,
  onSalvar,
  logado,
  alterado,
}: {
  resultado: ResultadoCalculo;
  reajustar: boolean;
  visao: "ano" | "mes";
  anoTabela: number;
  onVisao: (v: "ano" | "mes") => void;
  onAno: (n: number) => void;
  onSalvar: () => void;
  logado: boolean;
  alterado: boolean;
}) {
  const anos = agruparAnos(resultado.evolucao);
  const linhasMes = resultado.evolucao.filter((m) => m.ano === anoTabela);
  const dadosGrafico =
    resultado.evolucao.length > 36
      ? anos.map((a) => ({ rotulo: `Ano ${a.ano}`, saldo: a.saldo, investido: a.investido }))
      : resultado.evolucao.map((m) => ({
          rotulo: String(m.mes),
          saldo: m.saldo,
          investido: m.investido,
        }));
  const efeito = resultado.efeitoInflacao;
  const frase = efeito ? fraseEfeito(efeito, reajustar) : null;

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted">{reajustar ? "Aporte no primeiro ano" : "Aporte mensal"}</p>
        <p className="font-display text-5xl tabular-nums text-brass sm:text-6xl">
          {brl(resultado.aporteMensal)}
        </p>
        {reajustar ? (
          <p className="mt-1 text-sm text-muted">
            No último ano o aporte chega a {brl(resultado.aporteUltimoAno)}.
          </p>
        ) : null}
        <p className="mt-2 text-sm text-muted">
          Para uma meta corrigida de {brl(resultado.metaCorrigida)}.
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Card termo="Investido" valor={brl(resultado.totalInvestido)} />
        <Card termo="Juros" valor={brl(resultado.totalJuros)} />
        <Card termo="Saldo final" valor={brl(resultado.saldoFinal)} />
        <Card termo="Juros sobre o investido" valor={pct(resultado.percentualJuros / 100, 1)} />
        <Card termo="Meta corrigida" valor={brl(resultado.metaCorrigida)} />
        <Card termo="Saldo em valor de hoje" valor={brl(resultado.saldoValorHoje)} />
      </dl>

      {efeito && frase ? (
        <div className="space-y-3">
          <h2 className="font-display text-2xl">Efeito da inflação no aporte</h2>
          <div className="grid gap-3 md:grid-cols-3">
            <Cenario
              titulo="Sem inflação"
              aporte={efeito.semInflacao.aporte}
              detalhe="Meta nominal, inflação ignorada"
              destaque={false}
            />
            <Cenario
              titulo="Fixo, meta corrigida"
              aporte={efeito.fixoCorrigido.aporte}
              detalhe={textoDiff(efeito.fixoCorrigido.diferencaReais, efeito.fixoCorrigido.diferencaPercentual)}
              destaque={!reajustar}
            />
            <Cenario
              titulo="Reajustado todo ano"
              aporte={efeito.reajustado.aporte}
              detalhe={`${textoDiff(efeito.reajustado.diferencaReais, efeito.reajustado.diferencaPercentual)}${
                efeito.reajustado.aporteUltimoAno
                  ? ` · último ano ${brl(efeito.reajustado.aporteUltimoAno)}`
                  : ""
              }`}
              destaque={reajustar}
            />
          </div>
          <p className="text-sm">
            {frase.direcao === "igual"
              ? "Corrigir a inflação não muda o aporte mensal."
              : frase.direcao === "mais"
                ? `Corrigir a inflação exige ${brl(frase.valor)} a mais por mês.`
                : `Corrigir a inflação pede ${brl(frase.valor)} a menos por mês no começo.`}
          </p>
        </div>
      ) : null}

      <div className="rounded-3xl border border-ink/10 bg-card p-4">
        <h2 className="mb-2 font-display text-xl">Evolução</h2>
        <Suspense fallback={<div className="h-72 rounded-2xl bg-ink/5" />}>
          <GraficoSaldo dados={dadosGrafico} />
        </Suspense>
        <p className="mt-2 flex gap-4 text-xs text-muted">
          <span>Linha dourada: saldo</span>
          <span>Linha neutra: total investido</span>
        </p>
      </div>

      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-xl">Tabela</h2>
          <div className="flex rounded-full border border-ink/15 p-1 text-sm">
            <button
              type="button"
              className={visao === "ano" ? "rounded-full bg-ink px-3 py-1 text-paper" : "px-3 py-1"}
              onClick={() => onVisao("ano")}
            >
              Ano a ano
            </button>
            <button
              type="button"
              className={visao === "mes" ? "rounded-full bg-ink px-3 py-1 text-paper" : "px-3 py-1"}
              onClick={() => onVisao("mes")}
            >
              Mês a mês
            </button>
          </div>
        </div>
        {visao === "mes" ? (
          <label className="mb-3 flex items-center gap-2 text-sm">
            Ano
            <select
              className="h-11 rounded-xl border border-ink/15 bg-card px-2"
              value={anoTabela}
              onChange={(e) => onAno(Number(e.target.value))}
            >
              {anos.map((a) => (
                <option key={a.ano} value={a.ano}>
                  {a.ano}
                </option>
              ))}
            </select>
          </label>
        ) : null}
        <div className="overflow-x-auto rounded-2xl border border-ink/10">
          <table className="w-full min-w-[36rem] text-left text-sm tabular-nums">
            <thead className="bg-ink/5 text-muted">
              <tr>
                <th className="px-3 py-2 font-medium">{visao === "ano" ? "Ano" : "Mês"}</th>
                <th className="px-3 py-2 font-medium">Aporte</th>
                <th className="px-3 py-2 font-medium">Investido</th>
                <th className="px-3 py-2 font-medium">Juros</th>
                <th className="px-3 py-2 font-medium">Saldo</th>
                <th className="px-3 py-2 font-medium">Em valor de hoje</th>
              </tr>
            </thead>
            <tbody>
              {visao === "ano"
                ? anos.map((a) => (
                    <tr key={a.ano} className="border-t border-ink/10">
                      <td className="px-3 py-2">{a.ano}</td>
                      <td className="px-3 py-2">{brl(a.aporte)}</td>
                      <td className="px-3 py-2">{brl(a.investido)}</td>
                      <td className="px-3 py-2">{brl(a.juros)}</td>
                      <td className="px-3 py-2">{brl(a.saldo)}</td>
                      <td className="px-3 py-2">{brl(a.saldoHoje)}</td>
                    </tr>
                  ))
                : linhasMes.map((m) => (
                    <tr key={m.mes} className="border-t border-ink/10">
                      <td className="px-3 py-2">{m.mes}</td>
                      <td className="px-3 py-2">{brl(m.aporte)}</td>
                      <td className="px-3 py-2">{brl(m.investido)}</td>
                      <td className="px-3 py-2">{brl(m.juros)}</td>
                      <td className="px-3 py-2">{brl(m.saldo)}</td>
                      <td className="px-3 py-2">{brl(m.saldoHoje)}</td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-col gap-3 rounded-3xl border border-ink/10 bg-card p-5 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted">
          {logado
            ? "Salve essas premissas como um plano e registre o que você aportar de verdade."
            : "Crie uma conta para guardar a simulação. Os números digitados continuam aqui."}
        </p>
        <Button type="button" onClick={onSalvar} disabled={alterado}>
          Salvar como plano
        </Button>
      </div>
      <p className="text-xs text-muted">
        Estimativa. Rentabilidade passada não garante o resultado da sua carteira.
      </p>
    </div>
  );
}

function Card({ termo, valor }: { termo: string; valor: string }) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-card px-3 py-3">
      <dt className="text-xs text-muted">{termo}</dt>
      <dd className="mt-1 font-medium tabular-nums">{valor}</dd>
    </div>
  );
}

function Cenario({
  titulo,
  aporte,
  detalhe,
  destaque,
}: {
  titulo: string;
  aporte: number;
  detalhe: string;
  destaque: boolean;
}) {
  return (
    <article className={destaque ? "rounded-2xl border-2 border-brass bg-card p-4" : "rounded-2xl border border-ink/10 bg-card p-4"}>
      <h3 className="text-sm font-medium">{titulo}</h3>
      <p className="mt-2 font-display text-2xl tabular-nums">{brl(aporte)}</p>
      <p className="mt-1 text-xs text-muted">{detalhe}</p>
      {destaque ? <p className="mt-2 text-xs font-medium text-brass">Cenário escolhido</p> : null}
    </article>
  );
}

function textoDiff(reais: number, percentual: number | null): string {
  const sinal = reais > 0 ? "a mais" : reais < 0 ? "a menos" : "igual";
  if (sinal === "igual") return "Igual ao cenário sem inflação";
  const pctTxt = percentual == null ? "" : ` (${percentual.toLocaleString("pt-BR")}%)`;
  return `${brl(Math.abs(reais))} ${sinal} por mês${pctTxt}`;
}

function agruparAnos(
  meses: ResultadoCalculo["evolucao"],
): { ano: number; aporte: number; investido: number; juros: number; saldo: number; saldoHoje: number }[] {
  const mapa = new Map<number, { ano: number; aporte: number; investido: number; juros: number; saldo: number; saldoHoje: number }>();
  for (const m of meses) {
    const atual = mapa.get(m.ano) ?? {
      ano: m.ano,
      aporte: 0,
      investido: m.investido,
      juros: m.juros,
      saldo: m.saldo,
      saldoHoje: m.saldoHoje,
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
