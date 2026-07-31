-- ============================================================
-- SST SECURE — Schema completo para Supabase
-- Execute no SQL Editor do seu projeto Supabase
-- ============================================================

-- 1. PERFIS DE USUÁRIO (vinculado ao auth.users)
CREATE TABLE perfis (
  id       UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nome     TEXT NOT NULL,
  cargo    TEXT,
  email    TEXT,
  role     TEXT DEFAULT 'usuario',  -- 'admin' ou 'usuario'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. COLABORADORES (trabalhadores que recebem EPI, assinam com PIN)
CREATE TABLE colaboradores (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nome       TEXT NOT NULL,
  cargo      TEXT,
  setor      TEXT,
  cpf        TEXT,
  pin        TEXT NOT NULL,  -- PIN de 4 dígitos
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. ESTOQUE DE EPIs
CREATE TABLE epis_estoque (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  nome            TEXT NOT NULL,
  numero_ca       TEXT NOT NULL,
  validade_ca     DATE,
  estoque_atual   INTEGER DEFAULT 0,
  estoque_critico INTEGER DEFAULT 5,
  unidade         TEXT DEFAULT 'un',
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 4. ENTREGAS DE EPI
CREATE TABLE entregas_epi (
  id              UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  doc_id          TEXT NOT NULL,
  user_id         UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  colaborador_id  UUID REFERENCES colaboradores(id) ON DELETE SET NULL,
  motivo          TEXT,
  epis            JSONB,          -- lista [{id, nome, ca}]
  assinatura_img  TEXT,           -- base64 da assinatura canvas
  chancela        TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 5. APRs
CREATE TABLE aprs (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  doc_id      TEXT NOT NULL,
  user_id     UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  atividade   TEXT NOT NULL,
  setor       TEXT,
  riscos      TEXT[],
  controles   TEXT,
  responsavel TEXT,
  assinatura_img TEXT,
  chancela    TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- 6. PERMISSÕES DE TRABALHO
CREATE TABLE pts (
  id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  doc_id       TEXT NOT NULL,
  user_id      UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  local        TEXT NOT NULL,
  categoria    TEXT,
  executante   TEXT,
  autorizador  TEXT,
  assinatura_img TEXT,
  chancela     TEXT,
  created_at   TIMESTAMPTZ DEFAULT NOW()
);

-- 7. CHECKLISTS DE MÁQUINAS
CREATE TABLE checklists (
  id         UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  doc_id     TEXT NOT NULL,
  user_id    UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  maquina    TEXT NOT NULL,
  operador   TEXT,
  itens      JSONB,   -- {item: 'C'|'NC'}
  status     TEXT,    -- 'Aprovado' | 'Reprovado'
  assinatura_img TEXT,
  chancela   TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. LOG DE ATIVIDADES (auditoria completa)
CREATE TABLE logs (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  tipo        TEXT NOT NULL,   -- 'EPI' | 'APR' | 'PT' | 'CHECKLIST'
  descricao   TEXT,
  doc_id      TEXT,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE perfis        ENABLE ROW LEVEL SECURITY;
ALTER TABLE colaboradores ENABLE ROW LEVEL SECURITY;
ALTER TABLE epis_estoque  ENABLE ROW LEVEL SECURITY;
ALTER TABLE entregas_epi  ENABLE ROW LEVEL SECURITY;
ALTER TABLE aprs          ENABLE ROW LEVEL SECURITY;
ALTER TABLE pts           ENABLE ROW LEVEL SECURITY;
ALTER TABLE checklists    ENABLE ROW LEVEL SECURITY;
ALTER TABLE logs          ENABLE ROW LEVEL SECURITY;

-- Políticas: qualquer usuário autenticado pode ler/escrever
-- (o controle de admin é feito no frontend + API Routes)
CREATE POLICY "auth_all" ON perfis        FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON colaboradores FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON epis_estoque  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON entregas_epi  FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON aprs          FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON pts           FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON checklists    FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "auth_all" ON logs          FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- ============================================================
-- TRIGGER: cria perfil automaticamente ao registrar novo usuário
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.perfis (id, email, nome, role)
  VALUES (NEW.id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'nome', NEW.email), 'usuario')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- ============================================================
-- DADOS INICIAIS DE EXEMPLO
-- ============================================================

INSERT INTO colaboradores (nome, cargo, setor, pin) VALUES
  ('Roberto Alencar', 'Operador de Torno', 'Usinagem', '1234'),
  ('Jonas de Souza', 'Soldador', 'Caldeiraria', '4321'),
  ('Carla Mendes', 'Encarregada', 'Logística', '1111'),
  ('Eduardo Antunes', 'Técnico de Manutenção', 'Manutenção', '2222');

INSERT INTO epis_estoque (nome, numero_ca, estoque_atual, estoque_critico) VALUES
  ('Protetor Auditivo Concha 3M', '14235', 48, 15),
  ('Luva de Raspa para Soldagem', '28345', 9, 10),
  ('Óculos de Segurança Fumê', '39281', 45, 12),
  ('Máscara Respiratória PFF2', '42344', 14, 20),
  ('Cinto de Segurança Paraquedista', '18392', 5, 6);

-- ============================================================
-- VARIÁVEIS DE AMBIENTE NECESSÁRIAS (.env.local)
-- ============================================================
-- NEXT_PUBLIC_SUPABASE_URL=https://SEU_PROJETO.supabase.co
-- NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_chave_anon
-- SUPABASE_SERVICE_ROLE_KEY=sua_service_role_key  ← usada nas API Routes para criar/excluir usuários
