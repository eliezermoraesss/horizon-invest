import { createServerFn } from "@tanstack/react-start";
import { authMiddleware } from "@/lib/auth/middleware";
import {
  acompanhar,
  type Acompanhamento,
  type PlanoAcompanhamento,
  type Situacao,
  type TaxaFutura,
} from "@/lib/calculo/acompanhamento.ts";
import { calcular, validarPremissas, type Premissas } from "@/lib/calculo/calculadora.ts";
import { compararYm, ymAdd, ymAgora, ymIndex, ymValido } from "@/lib/calculo/meses.ts";

export type Resposta<T> = { ok: true; dados: T } | { ok: false; mensagem: string };

type PlanoRow = {
  id: string;
  nome: string;
  meta: string | number;
  anos: number;
  taxa_anual: string | number;
  saldo_inicial: string | number;
  usa_inflacao: boolean;
  inflacao_anual: string | number;
  reajustar_aporte: boolean;
  mes_inicio: string;
  aporte_planejado: string | number;
  status: string;
  criado_em: string | Date;
};

type LancamentoRow = {
  plano_id: string;
  competencia: string;
  aporte: string | number;
  saldo_final: string | number;
};

function num(v: string | number | null | undefined): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : NaN;
}

function paraPremissas(row: PlanoRow): PlanoAcompanhamento {
  return {
    meta: num(row.meta),
    anos: Number(row.anos),
    taxaAnual: num(row.taxa_anual),
    saldoInicial: num(row.saldo_inicial),
    usaInflacao: Boolean(row.usa_inflacao),
    inflacaoAnual: num(row.inflacao_anual),
    reajustarAporte: Boolean(row.reajustar_aporte),
    mesInicio: row.mes_inicio,
    aportePlanejado: num(row.aporte_planejado),
  };
}

function falha(mensagem: string): Resposta<never> {
  return { ok: false, mensagem };
}

async function sql() {
  const { getSql } = await import("@/lib/db");
  return getSql();
}

export const simularPublico = createServerFn({ method: "POST" })
  .validator((input: Premissas) => input)
  .handler(async ({ data }): Promise<Resposta<ReturnType<typeof calcular>>> => {
    if (!data || typeof data !== "object") return falha("Dados inválidos.");
    const msg = validarPremissas(data);
    if (msg) return falha(msg);
    return { ok: true, dados: calcular(data) };
  });

export type PlanoResumo = {
  id: string;
  nome: string;
  meta: number;
  anos: number;
  taxaAnual: number;
  aportePlanejado: number;
  mesInicio: string;
  status: string;
  situacao: Situacao | null;
  saldoReal: number | null;
  competenciaAtual: string | null;
};

export const listarPlanos = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<PlanoResumo[]> => {
    const db = await sql();
    const planos = await db<PlanoRow>`
      select id, nome, meta, anos, taxa_anual, saldo_inicial, usa_inflacao, inflacao_anual,
             reajustar_aporte, mes_inicio, aporte_planejado, status, criado_em
      from plano
      where user_id = ${context.userId} and status = 'ATIVO'
      order by criado_em desc
    `;
    if (planos.length === 0) return [];
    const lancamentos = await db<LancamentoRow>`
      select l.plano_id, l.competencia, l.aporte, l.saldo_final
      from lancamento l
      join plano p on p.id = l.plano_id
      where p.user_id = ${context.userId} and p.status = 'ATIVO'
    `;
    const porPlano = new Map<string, LancamentoRow[]>();
    for (const l of lancamentos) {
      const lista = porPlano.get(l.plano_id) ?? [];
      lista.push(l);
      porPlano.set(l.plano_id, lista);
    }
    return planos.map((row) => {
      const premissas = paraPremissas(row);
      const linhas = (porPlano.get(row.id) ?? []).map((l) => ({
        competencia: l.competencia,
        aporte: num(l.aporte),
        saldoFinal: num(l.saldo_final),
      }));
      const acomp = acompanhar({ plano: premissas, lancamentos: linhas, taxaFutura: "PLANEJADA" });
      return {
        id: row.id,
        nome: row.nome,
        meta: premissas.meta,
        anos: premissas.anos,
        taxaAnual: premissas.taxaAnual,
        aportePlanejado: premissas.aportePlanejado,
        mesInicio: premissas.mesInicio,
        status: row.status,
        situacao: acomp.situacao,
        saldoReal: acomp.saldoReal,
        competenciaAtual: acomp.competenciaAtual,
      };
    });
  });

export type PlanoDetalhe = {
  id: string;
  nome: string;
  status: string;
  plano: PlanoAcompanhamento;
  acompanhamento: Acompanhamento;
};

async function carregarPlano(userId: string, id: string) {
  const db = await sql();
  const rows = await db<PlanoRow>`
    select id, nome, meta, anos, taxa_anual, saldo_inicial, usa_inflacao, inflacao_anual,
           reajustar_aporte, mes_inicio, aporte_planejado, status, criado_em
    from plano
    where id = ${id} and user_id = ${userId}
  `;
  const row = rows[0];
  if (!row) return null;
  const lancamentos = await db<LancamentoRow>`
    select plano_id, competencia, aporte, saldo_final
    from lancamento
    where plano_id = ${id}
    order by competencia
  `;
  return {
    row,
    plano: paraPremissas(row),
    lancamentos: lancamentos.map((l) => ({
      competencia: l.competencia,
      aporte: num(l.aporte),
      saldoFinal: num(l.saldo_final),
    })),
  };
}

export const obterPlano = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .validator((input: { id: string; taxaFutura?: TaxaFutura }) => input)
  .handler(async ({ context, data }): Promise<Resposta<PlanoDetalhe>> => {
    if (!data?.id) return falha("Plano não encontrado.");
    const carregado = await carregarPlano(context.userId, data.id);
    if (!carregado) return falha("Plano não encontrado.");
    const taxaFutura = data.taxaFutura === "REALIZADA" ? "REALIZADA" : "PLANEJADA";
    return {
      ok: true,
      dados: {
        id: carregado.row.id,
        nome: carregado.row.nome,
        status: carregado.row.status,
        plano: carregado.plano,
        acompanhamento: acompanhar({
          plano: carregado.plano,
          lancamentos: carregado.lancamentos,
          taxaFutura,
        }),
      },
    };
  });

export const criarPlano = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { nome: string; mesInicio: string; premissas: Premissas }) => input)
  .handler(async ({ context, data }): Promise<Resposta<{ id: string }>> => {
    const nome = data?.nome?.trim() ?? "";
    if (nome.length < 1 || nome.length > 80) return falha("Dê um nome ao plano, com até 80 caracteres.");
    if (!data?.mesInicio || !ymValido(data.mesInicio)) return falha("Informe o mês de início.");
    const agora = ymAgora();
    if (compararYm(data.mesInicio, ymAdd(agora, 24)) > 0) {
      return falha("O início do plano não pode passar de dois anos à frente.");
    }
    if (compararYm(data.mesInicio, "1980-01") < 0) return falha("O mês de início é antigo demais.");
    const msg = data.premissas ? validarPremissas(data.premissas) : "Dados inválidos.";
    if (msg) return falha(msg);
    const db = await sql();
    const contagem = await db<{ n: number }>`
      select count(*) as n from plano where user_id = ${context.userId} and status = 'ATIVO'
    `;
    if (Number(contagem[0]?.n ?? 0) >= 5) {
      return falha("Você já tem 5 planos ativos. Exclua um para criar outro.");
    }
    const resultado = calcular(data.premissas);
    const id = crypto.randomUUID();
    const p = data.premissas;
    await db`
      insert into plano (
        id, user_id, nome, meta, anos, taxa_anual, saldo_inicial, usa_inflacao,
        inflacao_anual, reajustar_aporte, mes_inicio, aporte_planejado, status
      ) values (
        ${id}, ${context.userId}, ${nome}, ${p.meta}, ${p.anos}, ${p.taxaAnual}, ${p.saldoInicial},
        ${p.usaInflacao}, ${p.usaInflacao ? p.inflacaoAnual : 0}, ${p.usaInflacao && p.reajustarAporte},
        ${data.mesInicio}, ${resultado.aporteExato}, 'ATIVO'
      )
    `;
    return { ok: true, dados: { id } };
  });

export const excluirPlano = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { id: string }) => input)
  .handler(async ({ context, data }): Promise<Resposta<{ id: string }>> => {
    const db = await sql();
    const apagados = await db<{ id: string }>`
      delete from plano where id = ${data.id} and user_id = ${context.userId} returning id
    `;
    if (!apagados[0]) return falha("Plano não encontrado.");
    return { ok: true, dados: { id: data.id } };
  });

export const salvarLancamento = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator(
    (input: { planoId: string; competencia: string; aporte: number; saldoFinal: number }) => input,
  )
  .handler(async ({ context, data }): Promise<Resposta<{ competencia: string }>> => {
    if (!data?.planoId || !ymValido(data.competencia ?? "")) return falha("Mês inválido.");
    if (!Number.isFinite(data.aporte) || data.aporte < 0) return falha("O aporte não pode ser negativo.");
    if (!Number.isFinite(data.saldoFinal) || data.saldoFinal < 0) {
      return falha("O saldo da carteira não pode ser negativo.");
    }
    const carregado = await carregarPlano(context.userId, data.planoId);
    if (!carregado) return falha("Plano não encontrado.");
    const meses = carregado.plano.anos * 12;
    let indice: number;
    try {
      indice = ymIndex(carregado.plano.mesInicio, data.competencia);
    } catch {
      return falha("Mês inválido.");
    }
    if (indice < 1 || indice > meses) return falha("Esse mês está fora do período do plano.");
    if (compararYm(data.competencia, ymAgora()) > 0) return falha("Não é possível lançar um mês futuro.");
    const db = await sql();
    await db`
      insert into lancamento (id, plano_id, competencia, aporte, saldo_final)
      values (${crypto.randomUUID()}, ${data.planoId}, ${data.competencia}, ${data.aporte}, ${data.saldoFinal})
      on conflict (plano_id, competencia)
      do update set aporte = excluded.aporte, saldo_final = excluded.saldo_final
    `;
    return { ok: true, dados: { competencia: data.competencia } };
  });

export const excluirLancamento = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .validator((input: { planoId: string; competencia: string }) => input)
  .handler(async ({ context, data }): Promise<Resposta<{ competencia: string }>> => {
    const db = await sql();
    const apagados = await db<{ competencia: string }>`
      delete from lancamento l
      using plano p
      where l.plano_id = p.id
        and p.user_id = ${context.userId}
        and p.id = ${data.planoId}
        and l.competencia = ${data.competencia}
      returning l.competencia
    `;
    if (!apagados[0]) return falha("Lançamento não encontrado.");
    return { ok: true, dados: { competencia: data.competencia } };
  });

export const obterConta = createServerFn({ method: "GET" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<Resposta<{ nome: string; email: string }>> => {
    const db = await sql();
    const rows = await db<{ name: string; email: string }>`
      select name, email from "user" where id = ${context.userId}
    `;
    const user = rows[0];
    if (!user) return falha("Conta não encontrada.");
    return { ok: true, dados: { nome: user.name, email: user.email } };
  });

export const excluirConta = createServerFn({ method: "POST" })
  .middleware([authMiddleware])
  .handler(async ({ context }): Promise<Resposta<true>> => {
    const db = await sql();
    const rows = await db<{ email: string }>`select email from "user" where id = ${context.userId}`;
    const email = rows[0]?.email;
    if (email) {
      await db`delete from "verification" where identifier = ${email}`;
    }
    await db`delete from "user" where id = ${context.userId}`;
    return { ok: true, dados: true };
  });
