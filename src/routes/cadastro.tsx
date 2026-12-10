import { useState, type FormEvent } from "react";
import { createFileRoute, Link, Navigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { inputClass, Shell } from "@/components/shell";
import { GROK_PROVIDERS, authClient, signIn } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { lerRascunho } from "@/lib/rascunho";

export const Route = createFileRoute("/cadastro")({
  head: () => ({ meta: [{ title: "Criar conta — Horizonte" }] }),
  component: Cadastro,
});

function destino(): "/planos/novo" | "/planos" {
  return lerRascunho() ? "/planos/novo" : "/planos";
}

function Cadastro() {
  const { user, isPending } = useCurrentUserState();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirma, setConfirma] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  if (isPending) {
    return (
      <Shell>
        <div className="mx-auto h-48 max-w-md animate-pulse rounded-3xl bg-ink/5" />
      </Shell>
    );
  }
  if (user) return <Navigate to={destino()} />;

  async function criar(event: FormEvent) {
    event.preventDefault();
    if (nome.trim().length < 2) {
      setErro("Informe seu nome.");
      return;
    }
    if (senha.length < 10) {
      setErro("A senha precisa ter pelo menos 10 caracteres.");
      return;
    }
    if (senha !== confirma) {
      setErro("As senhas não coincidem.");
      return;
    }
    setEnviando(true);
    setErro(null);
    const { error } = await authClient.signUp.email({
      name: nome.trim(),
      email: email.trim(),
      password: senha,
    });
    setEnviando(false);
    if (error) {
      setErro("Não foi possível criar a conta. Verifique os dados e tente novamente.");
      return;
    }
    window.location.assign(destino());
  }

  return (
    <Shell>
      <div className="mx-auto w-full max-w-md">
        <h1 className="font-display text-4xl">Criar conta</h1>
        <p className="mt-2 text-sm text-muted">
          Guardamos só o nome e o e-mail. A simulação que você preencheu continua salva neste navegador.
        </p>
        <form onSubmit={(e) => void criar(e)} className="mt-6 space-y-4">
          <label className="block text-sm font-medium" htmlFor="nome">
            Nome
            <input
              id="nome"
              autoComplete="name"
              required
              className={`${inputClass} mt-1.5`}
              value={nome}
              onChange={(e) => setNome(e.target.value)}
            />
          </label>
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
              autoComplete="new-password"
              required
              minLength={10}
              className={`${inputClass} mt-1.5`}
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
            />
          </label>
          <label className="block text-sm font-medium" htmlFor="confirma">
            Confirmar senha
            <input
              id="confirma"
              type="password"
              autoComplete="new-password"
              required
              minLength={10}
              className={`${inputClass} mt-1.5`}
              value={confirma}
              onChange={(e) => setConfirma(e.target.value)}
            />
          </label>
          <p className="text-xs text-muted">Mínimo de 10 caracteres.</p>
          {erro ? (
            <p role="alert" className="text-sm">
              {erro}
            </p>
          ) : null}
          <Button type="submit" className="w-full" disabled={enviando}>
            {enviando ? "Criando…" : "Criar conta"}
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
          Já tem conta?{" "}
          <Link to="/login" className="font-medium text-ink">
            Entrar
          </Link>
        </p>
      </div>
    </Shell>
  );
}
