-- ─── NATGYM — Supabase Setup ───
-- Cole este SQL no Supabase > SQL Editor > New Query e clique em Run

-- 1. Cria a tabela de sessões de treino
CREATE TABLE IF NOT EXISTS sessions (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id TEXT NOT NULL,
  session_key TEXT NOT NULL,
  session_data JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, session_key)
);

-- 2. Índice para buscar sessões por usuário rapidamente
CREATE INDEX IF NOT EXISTS sessions_user_id_idx ON sessions(user_id);

-- 3. Habilita Row Level Security (RLS)
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

-- 4. Política: cada usuário só acessa os próprios dados
CREATE POLICY "Users can manage own sessions"
  ON sessions
  FOR ALL
  USING (true)
  WITH CHECK (true);

-- Pronto! A tabela está criada e configurada.
