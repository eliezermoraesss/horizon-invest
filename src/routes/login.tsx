import { useState, type FormEvent } from "react";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { inputClass, Shell } from "@/components/shell";
import { GROK_PROVIDERS, authClient, signIn } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { lerRascunho } from "@/lib/rascunho";

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "Entrar — Horizonte" }] }),
  component: Login,
});

function destino(): "/planos/novo" | "/planos" {
  return lerRascunho() ? "/planos/novo" : "/planos";
}

function Login() {
  const { user, isPending } = useCurrentUserState();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  if (isPending) {
    return (
      <Shell>
        <div className="mx-auto h-40 max-w-md animate-pulse rounded-3xl bg-ink/5" />
      </Shell>
    );
  }
  if (user) return <Navigate to={destino()} />;

  async function entrar(event: FormEvent) {
    event.preventDefault();
    setEnviando(true);
    setErro(null);
    const { error } = await authClient.signIn.email({ email: email.trim(), password: senha });
    setEnviando(false);
    if (error) {
      setErro("E-mail ou senha incorretos.");
      return;
    }
    window.location.assign(destino());
  }

  return (
    <Shell>
      <div className="mx-auto w-full max-w-md">
        <h1 className="font-display text-4xl">Entrar</h1>
        <p className="mt-2 text-sm text-muted">Para ver seus planos e lançar o mês.</p>
        <form onSubmit={(e) => void entrar(e)} className="mt-6 space-y-4">
          <label className="block text-sm font-medium" htmlFor="email">
            E-mail
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              className={`${inputClass} mt-1.5`}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <label className="block text-sm font-medium" htmlFor="senha">
            Senha
            <input
              id="senha"
              type="password"
              autoComplete="current-password"
              required
              className={`${inputClass} mt-1.5`}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </label>
          {erro ? (
            <p role="alert" className="text-sm">
              {erro}
            </p>
          ) : null}
          <Button type="submit" className="w-full" disabled={enviando}>
            {enviando ? "Entrando…" : "Entrar"}
          </Button>
        </form>
        <p className="my-4 text-center text-xs tracking-wide text-muted uppercase">ou</p>
        <div className="space-y-2">
          {GROK_PROVIDERS.map((p) => (
            <Button
              key={p.providerId}
              type="button"
              variant="quiet"
              className="w-full"
              onClick={() => void signIn(p.providerId, { callbackURL: destino() })}
            >
              Continuar com {p.label}
            </Button>
          ))}
        </div>
        <p className="mt-6 text-sm text-muted">
          Ainda não tem conta?{" "}
          <Link to="/cadastro" className="font-medium text-ink">
            Criar conta
          </Link>
        </p>
      </div>
    </Shell>
  );
}
