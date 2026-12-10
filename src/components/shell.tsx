import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="border-b border-ink/10">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3">
          <Link to="/" className="font-display text-2xl leading-none tracking-tight">
            Horizonte
          </Link>
          <nav className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
            <Link
              to="/"
              activeOptions={{ exact: true }}
              className="text-muted"
              activeProps={{ className: "text-ink font-medium" }}
            >
              Calcular
            </Link>
            <Link to="/planos" className="text-muted" activeProps={{ className: "text-ink font-medium" }}>
              Planos
            </Link>
            <AuthSlot />
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl px-4 py-8">{children}</main>
    </div>
  );
}

function AuthSlot() {
  const { user, isPending } = useCurrentUserState();
  if (isPending) return <div className="h-8 w-24 animate-pulse rounded-full bg-ink/10" aria-hidden />;
  if (!user) {
    return (
      <Link to="/login" className="font-medium">
        Entrar
      </Link>
    );
  }
  return (
    <span className="flex items-center gap-3">
      <Link to="/conta" className="text-muted">
        Conta
      </Link>
      <UserButton />
    </span>
  );
}

export const inputClass =
  "h-11 w-full rounded-2xl border border-ink/15 bg-card px-3 text-base text-ink tabular-nums";
