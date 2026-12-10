import { useEffect, useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { inputClass, Shell } from "@/components/shell";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import type { Premissas, ResultadoCalculo } from "@/lib/calculo/calculadora";
import { brl } from "@/lib/calculo/dinheiro";
import { ymAgora } from "@/lib/calculo/meses";
import { criarPlano, simularPublico } from "@/lib/planos.functions";
import { lerRascunho, limparRascunho } from "@/lib/rascunho";

export const Route = createFileRoute("/planos/novo")({
  head: () => ({ meta: [{ title: "Salvar plano — Horizonte" }] }),
  component: NovoPlano,
});

function NovoPlano() {
  const navigate = useNavigate();
  const { user, isPending } = useCurrentUserState();
  const [premissas, setPremissas] = useState<Premissas | null>(null);
  const [resultado, setResultado] = useState<ResultadoCalculo | null>(null);
  const [nome, setNome] = useState("");
  const [mesInicio, setMesInicio] = useState(ymAgora());
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [lido, setLido] = useState(false);

  useEffect(() => {
    const r = lerRascunho();
    setPremissas(r);
    setNome(r ? `Meta de ${brl(r.meta)}` : "");
    setLido(true);
    if (!r) return;
    void simularPublico({ data: r }).then((res) => {
      if (res.ok) setResultado(res.dados);
    });
  }, []);

  if (isPending || !lido) {
    return (
      <Shell>
        <div className="h-40 animate-pulse rounded-3xl bg-ink/5" />
      </Shell>
    );
  }
  if (!user) return <RedirectToSignIn />;

  if (!premissas) {
    return (
      <Shell>
        <h1 className="font-display text-4xl">Nada para salvar</h1>
        <p className="mt-2 text-sm text-muted">Calcule uma meta primeiro. Os números ficam guardados neste navegador.</p>
        <Link to="/" className="mt-6 inline-block">
          <Button type="button">Ir para a calculadora</Button>
        </Link>
      </Shell>
    );
  }

  async function confirmar() {
    if (!premissas) return;
    setEnviando(true);
    setErro(null);
    try {
      const res = await criarPlano({ data: { nome, mesInicio, premissas } });
      if (!res.ok) {
        setErro(res.mensagem);
        setEnviando(false);
        return;
      }
      limparRascunho();
      void navigate({ to: "/planos/$id", params: { id: res.dados.id } });
    } catch {
      setErro("Não foi possível salvar o plano.");
      setEnviando(false);
    }
  }

  return (
    <Shell>
      <h1 className="font-display text-4xl">Salvar como plano</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">
        O aporte de {resultado ? brl(resultado.aporteMensal) : "…"} fica registrado como planejado e não muda quando
        você lançar os meses.
      </p>
      <dl className="mt-6 grid max-w-xl grid-cols-2 gap-3 text-sm">
        <Item termo="Meta" valor={brl(premissas.meta)} />
        <Item termo="Prazo" valor={`${premissas.anos} anos`} />
        <Item termo="Taxa" valor={`${premissas.taxaAnual}% a.a.`} />
        <Item termo="Saldo inicial" valor={brl(premissas.saldoInicial)} />
      </dl>
      <div className="mt-6 max-w-xl space-y-4">
        <label className="block text-sm font-medium" htmlFor="nome">
          Nome do plano
          <input id="nome" className={`${inputClass} mt-1.5`} value={nome} onChange={(e) => setNome(e.target.value)} />
        </label>
        <label className="block text-sm font-medium" htmlFor="inicio">
          Mês de início
          <input
            id="inicio"
            type="month"
            className={`${inputClass} mt-1.5`}
            value={mesInicio}
            onChange={(e) => setMesInicio(e.target.value)}
          />
        </label>
        {erro ? (
          <p role="alert" className="text-sm">
            {erro}
          </p>
        ) : null}
        <Button type="button" onClick={() => void confirmar()} disabled={enviando}>
          {enviando ? "Salvando…" : "Criar plano"}
        </Button>
      </div>
    </Shell>
  );
}

function Item({ termo, valor }: { termo: string; valor: string }) {
  return (
    <div className="rounded-2xl border border-ink/10 bg-card px-3 py-3">
      <dt className="text-xs text-muted">{termo}</dt>
      <dd className="mt-1 tabular-nums">{valor}</dd>
    </div>
  );
}
