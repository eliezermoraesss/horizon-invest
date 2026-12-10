import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Shell } from "@/components/shell";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { brl, taxaLabel } from "@/lib/calculo/dinheiro";
import { rotuloMes } from "@/lib/calculo/meses";
import { listarPlanos, type PlanoResumo } from "@/lib/planos.functions";

export const Route = createFileRoute("/planos/")({
  head: () => ({ meta: [{ title: "Planos — Horizonte" }] }),
  component: Planos,
});

const SITUACAO: Record<string, string> = {
  NO_CAMINHO: "No caminho",
  ADIANTADO: "Adiantado",
  ATRASADO: "Atrasado",
};

function Planos() {
  const { user, isPending } = useCurrentUserState();
  const [planos, setPlanos] = useState<PlanoResumo[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;
    let vivo = true;
    listarPlanos()
      .then((lista) => {
        if (vivo) setPlanos(lista);
      })
      .catch(() => {
        if (vivo) setErro("Não foi possível carregar seus planos.");
      });
    return () => {
      vivo = false;
    };
  }, [user?.id]);

  if (isPending || (user && planos === null && !erro)) {
    return (
      <Shell>
        <div className="h-40 animate-pulse rounded-3xl bg-ink/5" />
      </Shell>
    );
  }
  if (!user) return <RedirectToSignIn />;

  return (
    <Shell>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-4xl">Seus planos</h1>
          <p className="mt-1 text-sm text-muted">Até 5 planos ativos. O aporte planejado fica congelado na criação.</p>
        </div>
        <Link to="/">
          <Button type="button">Nova simulação</Button>
        </Link>
      </div>
      {erro ? <p role="alert">{erro}</p> : null}
      {planos && planos.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-ink/20 p-8">
          <p className="font-display text-2xl">Nenhum plano ainda.</p>
          <p className="mt-2 text-sm text-muted">Calcule um aporte e salve como plano para acompanhar mês a mês.</p>
        </div>
      ) : (
        <ul className="grid gap-3">
          {planos?.map((plano) => (
            <li key={plano.id}>
              <Link
                to="/planos/$id"
                params={{ id: plano.id }}
                className="block rounded-3xl border border-ink/10 bg-card p-5 hover:border-ink/30"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h2 className="font-display text-2xl">{plano.nome}</h2>
                  <span className="text-sm text-brass">
                    {plano.situacao ? SITUACAO[plano.situacao] : "Sem lançamentos"}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted">
                  Meta {brl(plano.meta)} · {plano.anos} anos · {taxaLabel(plano.taxaAnual)}
                </p>
                <p className="mt-1 text-sm tabular-nums">
                  Aporte planejado {brl(plano.aportePlanejado)}
                  {plano.saldoReal != null && plano.competenciaAtual
                    ? ` · saldo em ${rotuloMes(plano.competenciaAtual)} ${brl(plano.saldoReal)}`
                    : ""}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Shell>
  );
}
