-- Segurança (alerta do Supabase em 15/12/2026): habilita Row-Level Security
-- em todas as tabelas do schema public, sem criar policies.
-- O app acessa o banco direto pelo servidor (conexão Postgres, que ignora
-- RLS); sem policies, os papéis anon/authenticated da API pública do
-- Supabase (PostgREST) ficam sem acesso a nenhuma tabela.
DO $$
DECLARE
  t record;
BEGIN
  FOR t IN
    SELECT tablename FROM pg_tables WHERE schemaname = 'public'
  LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', t.tablename);
  END LOOP;
END $$;
