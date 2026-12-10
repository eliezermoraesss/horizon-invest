import { useEffect, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Shell } from "@/components/shell";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { signOut } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { excluirConta, obterConta } from "@/lib/planos.functions";

export const Route = createFileRoute("/conta")({
  head: () => ({ meta: [{ title: "Conta — Horizonte" }] }),
  component: Conta,
});

function Conta() {
  const { user, isPending } = useCurrentUserState();
  const [dados, setDados] = useState<{ nome: string; email: string } | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [confirmar, setConfirmar] = useState("");
  const [apagando, setApagando] = useState(false);

  useEffect(() => {
    if (!user) return;
    let vivo = true;
    obterConta()
      .then((res) => {
        if (!vivo) return;
        if (res.ok) setDados(res.dados);
        else setErro(res.mensagem);
      })
      .catch(() => vivo && setErro("Não foi possível carregar a conta."));
    return () => {
      vivo = false;
    };
  }, [user?.id]);

  if (isPending || (user && !dados && !erro)) {
    return (
      <Shell>
        <div className="h-40 animate-pulse rounded-3xl bg-ink/5" />
      </Shell>
    );
  }
  if (!user) return <RedirectToSignIn />;

  async function apagar() {
    setApagando(true);
    setErro(null);
    try {
      const res = await excluirConta();
      if (!res.ok) {
        setErro(res.mensagem);
        setApagando(false);
        return;
      }
      await signOut().catch(() => undefined);
      window.location.assign("/");
    } catch {
      setErro("Não foi possível excluir a conta.");
      setApagando(false);
    }
  }

  return (
    <Shell>
      <h1 className="font-display text-4xl">Sua conta</h1>
      <p className="mt-2 max-w-xl text-sm text-muted">
        Coletamos só o nome e o e-mail. Excluir a conta apaga planos, lançamentos e a sessão.
      </p>
      {dados ? (
        <dl className="mt-6 max-w-md space-y-2 text-sm">
          <div>
            <dt className="text-muted">Nome</dt>
            <dd>{dados.nome}</dd>
          </div>
          <div>
            <dt className="text-muted">E-mail</dt>
            <dd>{dados.email}</dd>
          </div>
        </dl>
      ) : null}
      <div className="mt-10 max-w-md rounded-3xl border border-ink/15 p-5">
        <h2 className="font-display text-2xl">Excluir conta</h2>
        <p className="mt-2 text-sm text-muted">Digite EXCLUIR para confirmar. Essa ação não volta atrás.</p>
        <input
          className="mt-3 h-11 w-full rounded-2xl border border-ink/15 bg-card px-3"
          value={confirmar}
          onChange={(e) => setConfirmar(e.target.value)}
          aria-label="Confirmação de exclusão"
        />
        {erro ? (
          <p role="alert" className="mt-2 text-sm">
            {erro}
          </p>
        ) : null}
        <Button
          type="button"
          className="mt-3"
          variant="quiet"
          disabled={confirmar !== "EXCLUIR" || apagando}
          onClick={() => void apagar()}
        >
          {apagando ? "Excluindo…" : "Excluir minha conta"}
        </Button>
      </div>
    </Shell>
  );
}
