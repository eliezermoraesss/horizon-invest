import { useEffect, useMemo, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { GraficoAcompanhamento, type PontoAcompanhamento } from "@/components/graficos";
import { inputClass, Shell } from "@/components/shell";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import type { LinhaAcompanhamento, Situacao, TaxaFutura } from "@/lib/calculo/acompanhamento";
import { brl, parseNumeroPt, pct, taxaLabel } from "@/lib/calculo/dinheiro";
import { compararYm, rotuloMes, ymAgora } from "@/lib/calculo/meses";
import {
  excluirLancamento,
  excluirPlano,
  obterPlano,
  salvarLancamento,
  type PlanoDetalhe,
} from "@/lib/planos.functions";

export const Route = createFileRoute("/planos/$id")({
  head: () => ({ meta: [{ title: "Acompanhamento — Horizonte" }] }),
  component: PlanoPage,
});

const SITUACAO: Record<Situacao, string> = {
  NO_CAMINHO: "No caminho",
  ADIANTADO: "Adiantado",
  ATRASADO: "Atrasado",
};

function PlanoPage() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const { user, isPending } = useCurrentUserState();
  const [taxaFutura, setTaxaFutura] = useState<TaxaFutura>("PLANEJADA");
  const [detalhe, setDetalhe] = useState<PlanoDetalhe | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [versao, setVersao] = useState(0);
  const [competencia, setCompetencia] = useState("");
  const [aporte, setAporte] = useState("");
  const [saldo, setSaldo] = useState("");
  const [avisoForm, setAvisoForm] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);
  const [visao, setVisao] = useState<"mes" | "ano">("mes");
  const [cenarioGrafico, setCenarioGrafico] = useState<"recalculado" | "planejado" | "media">("recalculado");
  const [confirmarExclusao, setConfirmarExclusao] = useState(false);

  useEffect(() => {
    if (!user) return;
    let vivo = true;
    setCarregando(true);
    obterPlano({ data: { id, taxaFutura } })
      .then((res) => {
        if (!vivo) return;
        if (!res.ok) {
          setDetalhe(null);
          setErro(res.mensagem);
        } else {
          setErro(null);
          setDetalhe(res.dados);
        }
      })
      .catch(() => {
        if (vivo) setErro("Não foi possível carregar o plano.");
      })
      .finally(() => {
        if (vivo) setCarregando(false);
      });
    return () => {
      vivo = false;
    };
  }, [user?.id, id, taxaFutura, versao]);

  useEffect(() => {
    if (!detalhe) return;
    setCompetencia((atual) => atual || sugerirMes(detalhe));
  }, [detalhe]);

  useEffect(() => {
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

  const grafico = useMemo(() => (detalhe ? montarGrafico(detalhe, cenarioGrafico) : []), [detalhe, cenarioGrafico]);

  if (isPending || (user && carregando && !detalhe && !erro)) {
    return (
      <Shell>
        <div className="h-48 animate-pulse rounded-3xl bg-ink/5" />
      </Shell>
    );
  }
  if (!user) return <RedirectToSignIn />;
  if (!detalhe) {
    return (
      <Shell>
        <h1 className="font-display text-4xl">Plano não encontrado</h1>
        <p className="mt-2 text-sm text-muted">{erro ?? "Esse plano não está na sua conta."}</p>
        <Link to="/planos" className="mt-6 inline-block text-sm font-medium">
          Voltar aos planos
        </Link>
      </Shell>
    );
  }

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
      const res = await salvarLancamento({
        data: { planoId: id, competencia, aporte: aporteN, saldoFinal: saldoN },
      });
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
      const res = await excluirLancamento({ data: { planoId: id, competencia } });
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
    void navigate({ to: "/planos" });
  }

  return (
    <Shell>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs tracking-[0.16em] text-brass uppercase">Acompanhamento</p>
          <h1 className="font-display text-4xl">{detalhe.nome}</h1>
          <p className="mt-1 text-sm text-muted">
            Meta {brl(detalhe.plano.meta)} · {detalhe.plano.anos} anos · {taxaLabel(detalhe.plano.taxaAnual)} · início{" "}
            {rotuloMes(detalhe.plano.mesInicio)}
          </p>
        </div>
        {a.situacao ? (
          <p className="rounded-full border border-ink/15 px-4 py-2 text-sm font-medium">{SITUACAO[a.situacao]}</p>
        ) : (
          <p className="rounded-full border border-ink/15 px-4 py-2 text-sm">Sem lançamentos</p>
        )}
      </div>

      <section className="mt-8 grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <div className="rounded-3xl border border-ink/10 bg-card p-5">
          <p className="text-sm text-muted">Aporte necessário a partir do próximo mês</p>
          <p className="font-display text-5xl tabular-nums text-brass">
            {a.aporteNecessarioProximoMes == null ? "—" : brl(a.aporteNecessarioProximoMes)}
          </p>
          <p className="mt-2 text-sm">
            Planejado para esse mês:{" "}
            <span className="tabular-nums">
              {a.aportePlanejadoProximoMes == null ? "prazo encerrado" : brl(a.aportePlanejadoProximoMes)}
            </span>
          </p>
          {a.diferencaAporte != null ? (
            <p className="mt-1 text-sm text-muted">
              {a.diferencaAporte === 0
                ? "Igual ao que estava planejado."
                : a.diferencaAporte > 0
                  ? `${brl(a.diferencaAporte)} a mais do que o planejado.`
                  : `${brl(Math.abs(a.diferencaAporte))} a menos do que o planejado.`}
            </p>
          ) : null}
          {a.prazoEncerrado ? (
            <p className="mt-2 text-sm">O prazo do plano terminou.</p>
          ) : null}
        </div>
        <div className="space-y-3">
          <div className="flex rounded-full border border-ink/15 p-1 text-sm">
            <button
              type="button"
              className={taxaFutura === "PLANEJADA" ? "flex-1 rounded-full bg-ink py-2 text-paper" : "flex-1 py-2"}
              onClick={() => setTaxaFutura("PLANEJADA")}
            >
              Taxa planejada
            </button>
            <button
              type="button"
              disabled={!a.podeUsarRealizada && taxaFutura !== "REALIZADA"}
              className={
                taxaFutura === "REALIZADA"
                  ? "flex-1 rounded-full bg-ink py-2 text-paper disabled:opacity-100"
                  : "flex-1 py-2 disabled:opacity-40"
              }
              onClick={() => setTaxaFutura("REALIZADA")}
            >
              Minha rentabilidade
            </button>
          </div>
          <p className="text-sm text-muted">
            Usando {taxaLabel(a.taxaFuturaUsada)}
            {a.taxaFuturaOrigem === "PLANEJADA" ? " (a taxa do plano)" : " (anualizada do que já foi lançado)"}. Esperado
            no plano: {taxaLabel(a.taxaEsperada)}
          </p>
          {!a.podeUsarRealizada ? (
            <p className="text-xs text-muted">
              A rentabilidade realizada pede pelo menos 3 meses seguidos com saldo anterior. Hoje há{" "}
              {a.mesesComRentabilidade}.
            </p>
          ) : null}
        </div>
      </section>

      {a.temLancamento ? (
        <dl className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Mini termo="Saldo planejado" valor={brl(a.saldoPlanejado ?? 0)} />
          <Mini termo="Saldo real" valor={brl(a.saldoReal ?? 0)} />
          <Mini
            termo="Diferença"
            valor={`${brl(a.diferencaReais ?? 0)} (${pct(a.diferencaPercentual ?? 0)})`}
          />
          <Mini
            termo="Rentabilidade acumulada"
            valor={a.rentabilidadeAcumulada == null ? "—" : pct(a.rentabilidadeAcumulada)}
          />
          <Mini termo="Investido no plano" valor={brl(a.investidoPlanejado ?? 0)} />
          <Mini termo="Investido de verdade" valor={brl(a.investidoReal ?? 0)} />
          <Mini
            termo="Rentabilidade anualizada"
            valor={a.rentabilidadeAnualizada == null ? "—" : pct(a.rentabilidadeAnualizada)}
          />
          <Mini termo="Meta nominal" valor={brl(a.alvo)} />
        </dl>
      ) : (
        <p className="mt-4 text-sm text-muted">
          Registre o primeiro mês para comparar o planejado com o saldo real e recalcular o aporte.
        </p>
      )}

      {a.emValorDeHoje ? (
        <p className="mt-3 text-sm text-muted">
          Em poder de compra de hoje: saldo real {brl(a.emValorDeHoje.saldoReal)}, planejado{" "}
          {brl(a.emValorDeHoje.saldoPlanejado)}, meta {brl(a.emValorDeHoje.alvo)}.
        </p>
      ) : null}
      {a.pendencias > 0 ? (
        <p className="mt-2 text-sm text-muted">
          Há {a.pendencias} {a.pendencias === 1 ? "mês pendente" : "meses pendentes"} antes do último lançamento. Esses
          intervalos não entram na rentabilidade.
        </p>
      ) : null}

      <section className="mt-8 rounded-3xl border border-ink/10 bg-card p-5">
        <h2 className="font-display text-2xl">Lançar mês</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="text-sm font-medium" htmlFor="competencia">
            Mês
            <select
              id="competencia"
              className={`${inputClass} mt-1.5`}
              value={competencia}
              onChange={(e) => setCompetencia(e.target.value)}
            >
              {a.serie
                .filter((l) => compararYm(l.competencia, agora) <= 0)
                .map((l) => (
                  <option key={l.competencia} value={l.competencia}>
                    {rotuloMes(l.competencia)}
                    {l.estado === "pendente" ? " · pendente" : l.estado === "lancado" ? " · lançado" : ""}
                  </option>
                ))}
            </select>
          </label>
          <label className="text-sm font-medium" htmlFor="aporte-real">
            Aporte do mês
            <input
              id="aporte-real"
              inputMode="decimal"
              className={`${inputClass} mt-1.5`}
              value={aporte}
              onChange={(e) => setAporte(e.target.value)}
            />
          </label>
          <label className="text-sm font-medium" htmlFor="saldo-real">
            Saldo no fim do mês
            <input
              id="saldo-real"
              inputMode="decimal"
              className={`${inputClass} mt-1.5`}
              value={saldo}
              onChange={(e) => setSaldo(e.target.value)}
            />
          </label>
        </div>
        {linhaAtual?.estado === "lancado" ? (
          <p className="mt-2 text-xs text-muted">
            Rentabilidade do mês: {linhaAtual.rentabilidade == null ? "não calculável" : pct(linhaAtual.rentabilidade)}
          </p>
        ) : null}
        {avisoForm ? (
          <p role="alert" className="mt-3 text-sm">
            {avisoForm}
          </p>
        ) : null}
        <div className="mt-4 flex flex-wrap gap-2">
          <Button type="button" onClick={() => void registrar()} disabled={salvando || !competencia}>
            {salvando ? "Salvando…" : "Salvar mês"}
          </Button>
          {linhaAtual?.estado === "lancado" ? (
            <Button type="button" variant="quiet" onClick={() => void removerMes()} disabled={salvando}>
              Apagar este mês
            </Button>
          ) : null}
        </div>
      </section>

      {a.cenarios ? (
        <section className="mt-8">
          <h2 className="font-display text-2xl">Onde o saldo pode chegar</h2>
          <div className="mt-3 grid gap-3 md:grid-cols-3">
            <Cenario
              titulo="Se mantiver o planejado"
              valor={brl(a.cenarios.planejado)}
              ativo={cenarioGrafico === "planejado"}
              onClick={() => setCenarioGrafico("planejado")}
            />
            <Cenario
              titulo="Se repetir a média recente"
              valor={brl(a.cenarios.mediaRecente)}
              detalhe={`Média dos últimos aportes: ${brl(a.cenarios.mediaAportes)}`}
              ativo={cenarioGrafico === "media"}
              onClick={() => setCenarioGrafico("media")}
            />
            <Cenario
              titulo="Se aportar o valor recalculado"
              valor={brl(a.cenarios.recalculado)}
              detalhe="Este caminho é o que fecha na meta."
              ativo={cenarioGrafico === "recalculado"}
              onClick={() => setCenarioGrafico("recalculado")}
            />
          </div>
        </section>
      ) : null}

      <section className="mt-8 rounded-3xl border border-ink/10 bg-card p-4">
        <h2 className="mb-2 font-display text-xl">Planejado, realizado e projeção</h2>
        <GraficoAcompanhamento dados={grafico} />
        <p className="mt-2 text-xs text-muted">
          Neutro: planejado. Dourado: realizado. Tracejado: projeção do cenário selecionado.
        </p>
      </section>

      <Tabela serie={a.serie} visao={visao} onVisao={setVisao} onMes={setCompetencia} />

      <div className="mt-10">
        {confirmarExclusao ? (
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm">Excluir este plano e todos os lançamentos?</p>
            <Button type="button" onClick={() => void removerPlano()}>
              Confirmar exclusão
            </Button>
            <Button type="button" variant="quiet" onClick={() => setConfirmarExclusao(false)}>
              Cancelar
            </Button>
          </div>
        ) : (
          <Button type="button" variant="ghost" onClick={() => setConfirmarExclusao(true)}>
            Excluir plano
          </Button>
        )}
      </div>
    </Shell>
  );
}

function Mini({ termo, valor }: { termo: string; valor: string }) {
  return (
    <div className="rounded-2xl border border-ink/10 px-3 py-3">
      <dt className="text-xs text-muted">{termo}</dt>
      <dd className="mt-1 text-sm tabular-nums">{valor}</dd>
    </div>
  );
}

function Cenario({
  titulo,
  valor,
  detalhe,
  ativo,
  onClick,
}: {
  titulo: string;
  valor: string;
  detalhe?: string;
  ativo: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        ativo
          ? "rounded-2xl border-2 border-brass bg-card p-4 text-left"
          : "rounded-2xl border border-ink/10 bg-card p-4 text-left"
      }
    >
      <span className="block text-sm">{titulo}</span>
      <span className="mt-2 block font-display text-2xl tabular-nums">{valor}</span>
      {detalhe ? <span className="mt-1 block text-xs text-muted">{detalhe}</span> : null}
    </button>
  );
}

function Tabela({
  serie,
  visao,
  onVisao,
  onMes,
}: {
  serie: LinhaAcompanhamento[];
  visao: "mes" | "ano";
  onVisao: (v: "mes" | "ano") => void;
  onMes: (competencia: string) => void;
}) {
  const anos = [...new Set(serie.map((l) => l.ano))];
  return (
    <section className="mt-8">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="font-display text-xl">Mês a mês</h2>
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
      <div className="max-h-[28rem] overflow-auto rounded-2xl border border-ink/10">
        <table className="w-full min-w-[40rem] text-left text-sm tabular-nums">
          <thead className="sticky top-0 bg-card text-muted">
            <tr>
              <th className="px-3 py-2 font-medium">Quando</th>
              <th className="px-3 py-2 font-medium">Aporte plano</th>
              <th className="px-3 py-2 font-medium">Aporte real</th>
              <th className="px-3 py-2 font-medium">Saldo plano</th>
              <th className="px-3 py-2 font-medium">Saldo real</th>
              <th className="px-3 py-2 font-medium">Rentabilidade</th>
            </tr>
          </thead>
          <tbody>
            {visao === "mes"
              ? serie.map((l) => (
                  <tr key={l.competencia} className="border-t border-ink/10">
                    <td className="px-3 py-2">
                      <button type="button" className="underline-offset-2 hover:underline" onClick={() => onMes(l.competencia)}>
                        {rotuloMes(l.competencia)}
                      </button>
                      {l.estado === "pendente" ? <span className="ml-2 text-xs text-muted">pendente</span> : null}
                    </td>
                    <td className="px-3 py-2">{brl(l.aportePlanejado)}</td>
                    <td className="px-3 py-2">{l.aporteReal == null ? "—" : brl(l.aporteReal)}</td>
                    <td className="px-3 py-2">{brl(l.saldoPlanejado)}</td>
                    <td className="px-3 py-2">{l.saldoReal == null ? "—" : brl(l.saldoReal)}</td>
                    <td className="px-3 py-2">{l.rentabilidade == null ? "—" : pct(l.rentabilidade)}</td>
                  </tr>
                ))
              : anos.map((ano) => {
                  const doAno = serie.filter((l) => l.ano === ano);
                  const fim = doAno[doAno.length - 1];
                  const real = [...doAno].reverse().find((l) => l.saldoReal != null);
                  const aporteReal = doAno.reduce((s, l) => s + (l.aporteReal ?? 0), 0);
                  const aportePlano = doAno.reduce((s, l) => s + l.aportePlanejado, 0);
                  return (
                    <tr key={ano} className="border-t border-ink/10">
                      <td className="px-3 py-2">Ano {ano}</td>
                      <td className="px-3 py-2">{brl(aportePlano)}</td>
                      <td className="px-3 py-2">{real ? brl(aporteReal) : "—"}</td>
                      <td className="px-3 py-2">{fim ? brl(fim.saldoPlanejado) : "—"}</td>
                      <td className="px-3 py-2">{real?.saldoReal == null ? "—" : brl(real.saldoReal)}</td>
                      <td className="px-3 py-2">—</td>
                    </tr>
                  );
                })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function sugerirMes(d: PlanoDetalhe): string {
  const agora = ymAgora();
  const aberto = d.acompanhamento.serie.find(
    (l) => l.estado !== "lancado" && compararYm(l.competencia, agora) <= 0,
  );
  if (aberto) return aberto.competencia;
  const ultimo = [...d.acompanhamento.serie].reverse().find((l) => l.estado === "lancado");
  return ultimo?.competencia ?? d.plano.mesInicio;
}

function montarGrafico(d: PlanoDetalhe, cenario: "recalculado" | "planejado" | "media"): PontoAcompanhamento[] {
  const serie = d.acompanhamento.serie;
  const usar = serie.length > 180 ? serie.filter((l, i) => l.mes % 12 === 0 || i === serie.length - 1 || l.saldoReal != null) : serie;
  return usar.map((l) => ({
    rotulo: serie.length > 36 ? `A${l.ano}` : rotuloMes(l.competencia),
    planejado: l.saldoPlanejado,
    real: l.saldoReal,
    projecao:
      cenario === "planejado"
        ? l.projecaoPlanejada
        : cenario === "media"
          ? l.projecaoMedia
          : l.projecaoRecalculada,
  }));
}
