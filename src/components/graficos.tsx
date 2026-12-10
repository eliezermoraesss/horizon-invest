import { useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { brl } from "@/lib/calculo/dinheiro";

function eixo(n: number): string {
  const abs = Math.abs(n);
  if (abs >= 1_000_000) {
    return `${(n / 1_000_000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mi`;
  }
  if (abs >= 1_000) {
    return `${(n / 1_000).toLocaleString("pt-BR", { maximumFractionDigits: 0 })} mil`;
  }
  return n.toLocaleString("pt-BR", { maximumFractionDigits: 0 });
}

export function GraficoSaldo({
  dados,
}: {
  dados: { rotulo: string; saldo: number; investido: number }[];
}) {
  const montado = useMontado();
  if (!montado) return <div className="h-72 rounded-2xl bg-ink/5" />;
  return (
    <div className="h-72 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={dados} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-ink)" strokeOpacity={0.08} vertical={false} />
          <XAxis
            dataKey="rotulo"
            tick={{ fill: "var(--color-muted)", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            minTickGap={24}
          />
          <YAxis
            tickFormatter={eixo}
            tick={{ fill: "var(--color-muted)", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={56}
          />
          <Tooltip
            formatter={(value, name) => [
              brl(Number(value ?? 0)),
              name === "investido" ? "Investido" : "Saldo",
            ]}
            contentStyle={{
              background: "var(--color-card)",
              border: "1px solid color-mix(in srgb, var(--color-ink) 15%, transparent)",
              borderRadius: 12,
              color: "var(--color-ink)",
            }}
          />
          <Area
            type="monotone"
            dataKey="investido"
            stroke="var(--color-muted)"
            fill="var(--color-ink)"
            fillOpacity={0.04}
            strokeWidth={1.5}
            name="investido"
          />
          <Area
            type="monotone"
            dataKey="saldo"
            stroke="var(--color-brass)"
            fill="var(--color-brass)"
            fillOpacity={0.18}
            strokeWidth={2}
            name="saldo"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export type PontoAcompanhamento = {
  rotulo: string;
  planejado: number | null;
  real: number | null;
  projecao: number | null;
};

export function GraficoAcompanhamento({ dados }: { dados: PontoAcompanhamento[] }) {
  const montado = useMontado();
  if (!montado) return <div className="h-72 rounded-2xl bg-ink/5" />;
  return (
    <div className="h-72 w-full min-w-0">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={dados} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="var(--color-ink)" strokeOpacity={0.08} vertical={false} />
          <XAxis
            dataKey="rotulo"
            tick={{ fill: "var(--color-muted)", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            minTickGap={24}
          />
          <YAxis
            tickFormatter={eixo}
            tick={{ fill: "var(--color-muted)", fontSize: 12 }}
            axisLine={false}
            tickLine={false}
            width={56}
          />
          <Tooltip
            formatter={(value, name) => {
              const rotulo =
                name === "planejado" ? "Planejado" : name === "real" ? "Realizado" : "Projeção";
              return [value == null ? "—" : brl(Number(value)), rotulo];
            }}
            contentStyle={{
              background: "var(--color-card)",
              border: "1px solid color-mix(in srgb, var(--color-ink) 15%, transparent)",
              borderRadius: 12,
              color: "var(--color-ink)",
            }}
          />
          <Line
            type="monotone"
            dataKey="planejado"
            stroke="var(--color-muted)"
            strokeWidth={1.5}
            dot={false}
            connectNulls
            name="planejado"
          />
          <Line
            type="monotone"
            dataKey="real"
            stroke="var(--color-brass)"
            strokeWidth={2.5}
            dot={false}
            connectNulls={false}
            name="real"
          />
          <Line
            type="monotone"
            dataKey="projecao"
            stroke="var(--color-ink)"
            strokeDasharray="5 4"
            strokeWidth={1.5}
            dot={false}
            connectNulls
            name="projecao"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function useMontado() {
  const [montado, setMontado] = useState(false);
  useEffect(() => setMontado(true), []);
  return montado;
}
