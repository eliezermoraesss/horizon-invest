import { o as __toESM } from "../_runtime.mjs";
import { n as brl } from "./dinheiro-HVhhKvvn.mjs";
import { n as require_react } from "../_libs/@radix-ui/react-compose-refs+[...].mjs";
import { Y as require_jsx_runtime } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Area, c as ResponsiveContainer, i as XAxis, l as Tooltip, n as LineChart, o as Line, r as YAxis, s as CartesianGrid, t as AreaChart } from "../_libs/recharts+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/graficos-Bdw4Fx48.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function eixo(n) {
	const abs = Math.abs(n);
	if (abs >= 1e6) return `${(n / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mi`;
	if (abs >= 1e3) return `${(n / 1e3).toLocaleString("pt-BR", { maximumFractionDigits: 0 })} mil`;
	return n.toLocaleString("pt-BR", { maximumFractionDigits: 0 });
}
function GraficoSaldo({ dados }) {
	if (!useMontado()) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-72 rounded-2xl bg-ink/5" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-72 w-full min-w-0",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
			width: "100%",
			height: "100%",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(AreaChart, {
				data: dados,
				margin: {
					top: 12,
					right: 8,
					left: 0,
					bottom: 0
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
						stroke: "var(--color-ink)",
						strokeOpacity: .08,
						vertical: false
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
						dataKey: "rotulo",
						tick: {
							fill: "var(--color-muted)",
							fontSize: 12
						},
						axisLine: false,
						tickLine: false,
						minTickGap: 24
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
						tickFormatter: eixo,
						tick: {
							fill: "var(--color-muted)",
							fontSize: 12
						},
						axisLine: false,
						tickLine: false,
						width: 56
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
						formatter: (value, name) => [brl(Number(value ?? 0)), name === "investido" ? "Investido" : "Saldo"],
						contentStyle: {
							background: "var(--color-card)",
							border: "1px solid color-mix(in srgb, var(--color-ink) 15%, transparent)",
							borderRadius: 12,
							color: "var(--color-ink)"
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
						type: "monotone",
						dataKey: "investido",
						stroke: "var(--color-muted)",
						fill: "var(--color-ink)",
						fillOpacity: .04,
						strokeWidth: 1.5,
						name: "investido"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
						type: "monotone",
						dataKey: "saldo",
						stroke: "var(--color-brass)",
						fill: "var(--color-brass)",
						fillOpacity: .18,
						strokeWidth: 2,
						name: "saldo"
					})
				]
			})
		})
	});
}
function GraficoAcompanhamento({ dados }) {
	if (!useMontado()) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-72 rounded-2xl bg-ink/5" });
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-72 w-full min-w-0",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResponsiveContainer, {
			width: "100%",
			height: "100%",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(LineChart, {
				data: dados,
				margin: {
					top: 12,
					right: 8,
					left: 0,
					bottom: 0
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CartesianGrid, {
						stroke: "var(--color-ink)",
						strokeOpacity: .08,
						vertical: false
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(XAxis, {
						dataKey: "rotulo",
						tick: {
							fill: "var(--color-muted)",
							fontSize: 12
						},
						axisLine: false,
						tickLine: false,
						minTickGap: 24
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(YAxis, {
						tickFormatter: eixo,
						tick: {
							fill: "var(--color-muted)",
							fontSize: 12
						},
						axisLine: false,
						tickLine: false,
						width: 56
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tooltip, {
						formatter: (value, name) => {
							const rotulo = name === "planejado" ? "Planejado" : name === "real" ? "Realizado" : "Projeção";
							return [value == null ? "—" : brl(Number(value)), rotulo];
						},
						contentStyle: {
							background: "var(--color-card)",
							border: "1px solid color-mix(in srgb, var(--color-ink) 15%, transparent)",
							borderRadius: 12,
							color: "var(--color-ink)"
						}
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
						type: "monotone",
						dataKey: "planejado",
						stroke: "var(--color-muted)",
						strokeWidth: 1.5,
						dot: false,
						connectNulls: true,
						name: "planejado"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
						type: "monotone",
						dataKey: "real",
						stroke: "var(--color-brass)",
						strokeWidth: 2.5,
						dot: false,
						connectNulls: false,
						name: "real"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Line, {
						type: "monotone",
						dataKey: "projecao",
						stroke: "var(--color-ink)",
						strokeDasharray: "5 4",
						strokeWidth: 1.5,
						dot: false,
						connectNulls: true,
						name: "projecao"
					})
				]
			})
		})
	});
}
function useMontado() {
	const [montado, setMontado] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => setMontado(true), []);
	return montado;
}
//#endregion
export { GraficoAcompanhamento, GraficoSaldo };
