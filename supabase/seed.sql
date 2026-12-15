-- =============================================================================
-- Bibliomoedas (B$) — Script de Schema e Carga Inicial (Supabase / PostgreSQL)
-- Alinhado com src/types/library.ts e src/data/readerMockData.ts
-- =============================================================================

-- 1. Tabela de usuários
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  avatar_url TEXT DEFAULT '',
  role VARCHAR(20) CHECK (role IN ('reader', 'admin')) NOT NULL,
  total_points INTEGER NOT NULL DEFAULT 0,
  available_points INTEGER NOT NULL DEFAULT 0,
  level VARCHAR(20) CHECK (level IN ('bronze', 'silver', 'gold', 'diamond')) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);
CREATE INDEX IF NOT EXISTS idx_users_level ON users (level);
CREATE INDEX IF NOT EXISTS idx_users_points ON users (total_points);
CREATE INDEX IF NOT EXISTS idx_users_available ON users (available_points);

INSERT INTO users (id, name, email, avatar_url, role, total_points, available_points, level, created_at) VALUES
('11111111-1111-1111-1111-111111111111', 'Admin Biblioteca', 'admin@bibliomoedas.app', '', 'admin', 1000, 200, 'diamond', '2026-08-01T08:00:00Z'),
('55555555-5555-5555-5555-555555555555', 'Rafael Oliveira Mendes', 'rafael.mendes@email.com', '', 'reader', 230, 110, 'diamond', '2026-08-10T10:00:00Z'),
('66666666-6666-6666-6666-666666666666', 'Helena Ribeiro Santos', 'helena.santos@email.com', '', 'reader', 165, 95, 'gold', '2026-09-04T14:30:00Z'),
('44444444-4444-4444-4444-444444444444', 'Mariana Costa Silva', 'mariana.silva@email.com', '', 'reader', 135, 85, 'gold', '2026-09-18T09:15:00Z'),
('33333333-3333-3333-3333-333333333333', 'Lucas Ferreira Lima', 'lucas.lima@email.com', '', 'reader', 95, 95, 'silver', '2026-10-02T11:20:00Z'),
('22222222-2222-2222-2222-222222222222', 'Ana Beatriz Souza', 'ana.souza@email.com', '', 'reader', 40, 40, 'bronze', '2026-11-12T16:00:00Z')
ON CONFLICT (id) DO NOTHING;

-- 2. Tabela de livros do acervo
CREATE TABLE IF NOT EXISTS books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tombo VARCHAR(50) NOT NULL,
  classification_code VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(255) NOT NULL DEFAULT '',
  synopsis TEXT NOT NULL DEFAULT '',
  category VARCHAR(100) NOT NULL DEFAULT 'Literatura',
  status VARCHAR(20) CHECK (status IN ('available', 'borrowed', 'reserved')) DEFAULT 'available',
  cover_url TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_books_classification ON books (classification_code);
CREATE INDEX IF NOT EXISTS idx_books_tombo ON books (tombo);
CREATE INDEX IF NOT EXISTS idx_books_status ON books (status);

INSERT INTO books (id, tombo, classification_code, title, author, synopsis, category, status, cover_url) VALUES
('b0000000-0000-4000-8000-000000000001', '42391', '869.93', 'Sombras de um verão', 'Autor do Exemplar', 'Sinopse obtida na consulta da Google Books API ou preenchida manualmente quando não houver retorno na API.', 'Literatura', 'borrowed', ''),
('b0000000-0000-4000-8000-000000000002', '42392', '869.94', 'O verão que não foi', 'Autor do Exemplar', 'Sinopse obtida na consulta da Google Books API ou preenchida manualmente quando não houver retorno na API.', 'Literatura', 'available', ''),
('b0000000-0000-4000-8000-000000000003', '42393', '869.95', 'Fim de semana em casa', 'Autor do Exemplar', 'Sinopse obtida na consulta da Google Books API ou preenchida manualmente quando não houver retorno na API.', 'Literatura', 'borrowed', ''),
('b0000000-0000-4000-8000-000000000004', '42394', '869.93', 'Quarto de Despejo: Diário de uma Favelada', 'Carolina Maria de Jesus', 'Relato autêntico e potente do cotidiano na favela do Canindé, em São Paulo, escrito em diários entre 1955 e 1960 por uma das vozes mais marcantes da literatura brasileira.', 'Biografia', 'available', ''),
('b0000000-0000-4000-8000-000000000005', '42395', '869.93', 'Dom Casmurro', 'Machado de Assis', 'Bento Santiago narra suas memórias de juventude e seu relacionamento com Capitu, construindo um dos maiores clássicos sobre memória, ciúme e ambiguidade da língua portuguesa.', 'Romance', 'available', ''),
('b0000000-0000-4000-8000-000000000006', '42396', '869.93', 'Capitães da Areia', 'Jorge Amado', 'A trajetória de Pedro Bala e de um grupo de meninos em situação de rua que vivem em um trapiche abandonado em Salvador, buscando amizade, sobrevivência e liberdade.', 'Romance', 'borrowed', ''),
('b0000000-0000-4000-8000-000000000007', '42397', '869.93', 'A Hora da Estrela', 'Clarice Lispector', 'A história de Macabéa, jovem alagoana datilógrafa no Rio de Janeiro, narrada com sensibilidade profunda sobre existência, invisibilidade social e esperança.', 'Romance', 'available', ''),
('b0000000-0000-4000-8000-000000000008', '42398', '028.5', 'O Menino Maluquinho', 'Ziraldo', 'Com uma panela na cabeça e muita imaginação, um garoto cheio de alegria vive aventuras inesquecíveis ao lado dos amigos e da família.', 'Infantil', 'available', ''),
('b0000000-0000-4000-8000-000000000009', '42399', '869.91', 'Alguma Poesia', 'Carlos Drummond de Andrade', 'Obra inaugural do poeta mineiro que reúne poemas emblemáticos do modernismo brasileiro, combinando humor, cotidiano e reflexão humana.', 'Poesia', 'reserved', ''),
('b0000000-0000-4000-8000-000000000010', '42400', '869.93', 'Torto Arado', 'Itamar Vieira Junior', 'No sertão da Chapada Diamantina, as irmãs Bibiana e Belonísia têm suas vidas transformadas por um acidente de infância e pela luta por terra, voz e dignidade.', 'Romance', 'available', ''),
('b0000000-0000-4000-8000-000000000011', '42401', '028.5', 'Reinações de Narizinho', 'Monteiro Lobato', 'As aventuras fantásticas no Sítio do Picapau Amarelo com Narizinho, Pedrinho, a boneca falante Emília e o sábio Visconde de Sabugosa.', 'Infantil', 'available', ''),
('b0000000-0000-4000-8000-000000000012', '42402', '869.93', 'Vidas Secas', 'Graciliano Ramos', 'Fabiano, Sinhá Vitória, seus dois filhos e a cadela Baleia enfrentam a seca implacável no sertão nordestino em busca de uma vida digna.', 'Literatura', 'available', '')
ON CONFLICT (id) DO NOTHING;

-- 3. Tabela de brindes da vitrine
CREATE TABLE IF NOT EXISTS rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  points_cost INTEGER NOT NULL DEFAULT 0,
  stock INTEGER NOT NULL DEFAULT 0,
  image_url TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rewards_points_cost ON rewards (points_cost);
CREATE INDEX IF NOT EXISTS idx_rewards_stock ON rewards (stock);
CREATE INDEX IF NOT EXISTS idx_rewards_title ON rewards (title);

INSERT INTO rewards (id, title, description, points_cost, stock, image_url) VALUES
('c0000000-0000-4000-8000-000000000001', 'Marca-páginas Magnético Nina Silva', 'Kit com 2 marca-páginas magnéticos ilustrados com frases de autores brasileiros.', 25, 12, ''),
('c0000000-0000-4000-8000-000000000002', 'Ecobag Literária em Algodão Cru', 'Sacola ecológica reforçada ideal para transportar seus livros emprestados com segurança.', 50, 6, ''),
('c0000000-0000-4000-8000-000000000003', 'Caderno de Leituras Capa Dura', 'Caderno pautado com fichas para registrar resenhas, citações favoritas e metas literárias.', 75, 3, ''),
('c0000000-0000-4000-8000-000000000004', 'Box Clássicos da Literatura Brasileira', 'Edição especial com três obras clássicas comentadas para a estante do leitor.', 120, 2, ''),
('c0000000-0000-4000-8000-000000000005', 'Caneca Cerâmica Bibliomoedas', 'Caneca exclusiva de 320ml da Biblioteca Comunitária para acompanhar suas leituras.', 60, 0, '')
ON CONFLICT (id) DO NOTHING;

-- 4. Tabela de empréstimos
CREATE TABLE IF NOT EXISTS loans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  book_id UUID NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  borrowed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  due_date TIMESTAMPTZ NOT NULL,
  returned_at TIMESTAMPTZ,
  status VARCHAR(20) CHECK (status IN ('active', 'returned', 'overdue')) DEFAULT 'active'
);

CREATE INDEX IF NOT EXISTS idx_loans_user_id ON loans (user_id);
CREATE INDEX IF NOT EXISTS idx_loans_book_id ON loans (book_id);
CREATE INDEX IF NOT EXISTS idx_loans_status ON loans (status);
CREATE INDEX IF NOT EXISTS idx_loans_due_date ON loans (due_date);

INSERT INTO loans (id, user_id, book_id, borrowed_at, due_date, status) VALUES
('d0000000-0000-4000-8000-000000000001', '44444444-4444-4444-4444-444444444444', 'b0000000-0000-4000-8000-000000000001', '2026-12-05T14:00:00Z', '2026-12-19T18:00:00Z', 'active'),
('d0000000-0000-4000-8000-000000000002', '44444444-4444-4444-4444-444444444444', 'b0000000-0000-4000-8000-000000000006', '2026-12-09T10:30:00Z', '2026-12-23T18:00:00Z', 'active'),
('d0000000-0000-4000-8000-000000000003', '33333333-3333-3333-3333-333333333333', 'b0000000-0000-4000-8000-000000000003', '2026-11-25T11:00:00Z', '2026-12-09T18:00:00Z', 'overdue')
ON CONFLICT (id) DO NOTHING;

-- 5. Tabela de intenções de doação
CREATE TABLE IF NOT EXISTS donation_intents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(255) NOT NULL,
  condition_notes TEXT,
  photo_url TEXT NOT NULL DEFAULT '',
  status VARCHAR(20) CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
  awarded_points INTEGER,
  rejection_reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Garante compatibilidade caso a tabela já tenha sido criada anteriormente sem as colunas novas
ALTER TABLE donation_intents ADD COLUMN IF NOT EXISTS awarded_points INTEGER;
ALTER TABLE donation_intents ADD COLUMN IF NOT EXISTS rejection_reason TEXT;
ALTER TABLE donation_intents ALTER COLUMN photo_url SET DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_donation_intents_user_id ON donation_intents (user_id);
CREATE INDEX IF NOT EXISTS idx_donation_intents_status ON donation_intents (status);
CREATE INDEX IF NOT EXISTS idx_donation_intents_title ON donation_intents (title);

INSERT INTO donation_intents (id, user_id, title, author, condition_notes, photo_url, status, created_at) VALUES
('e0000000-0000-4000-8000-000000000001', '44444444-4444-4444-4444-444444444444', 'O Pequeno Príncipe', 'Antoine de Saint-Exupéry', 'Capa íntegra, páginas limpas, sem grifos ou orelhas.', '', 'pending', '2026-12-08T13:20:00Z'),
('e0000000-0000-4000-8000-000000000002', '33333333-3333-3333-3333-333333333333', 'Memórias de um Sargento de Milícias', 'Manuel Antônio de Almeida', 'Edição brochura em ótimo estado, miolo firme e sem manchas.', '', 'pending', '2026-12-10T15:45:00Z')
ON CONFLICT (id) DO NOTHING;

-- 6. Tabela de transações de pontos
CREATE TABLE IF NOT EXISTS point_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL CHECK (type IN ('loan_return', 'donation_approved', 'reward_redemption', 'admin_adjustment')),
  points INTEGER NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_point_transactions_user_id ON point_transactions (user_id);
CREATE INDEX IF NOT EXISTS idx_point_transactions_type ON point_transactions (type);
CREATE INDEX IF NOT EXISTS idx_point_transactions_points ON point_transactions (points);

INSERT INTO point_transactions (id, user_id, type, points, description, created_at) VALUES
('f0000000-0000-4000-8000-000000000001', '44444444-4444-4444-4444-444444444444', 'donation_approved', 20, 'Doação aprovada: "Memórias Póstumas de Brás Cubas"', '2026-11-20T15:00:00Z'),
('f0000000-0000-4000-8000-000000000002', '44444444-4444-4444-4444-444444444444', 'reward_redemption', -50, 'Reserva de brinde: Ecobag Literária em Algodão Cru', '2026-11-28T11:10:00Z'),
('f0000000-0000-4000-8000-000000000003', '44444444-4444-4444-4444-444444444444', 'loan_return', 10, 'Devolução antecipada (3+ dias): "O Cortiço"', '2026-12-04T16:40:00Z')
ON CONFLICT (id) DO NOTHING;

-- 7. Tabela de reservas de brindes para retirada presencial
CREATE TABLE IF NOT EXISTS reward_reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reward_id UUID NOT NULL REFERENCES rewards(id) ON DELETE CASCADE,
  reward_title VARCHAR(255) NOT NULL,
  points_cost INTEGER NOT NULL,
  pickup_code VARCHAR(30) NOT NULL,
  status VARCHAR(20) CHECK (status IN ('pending', 'picked_up')) DEFAULT 'pending',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reward_reservations_user_id ON reward_reservations (user_id);
CREATE INDEX IF NOT EXISTS idx_reward_reservations_status ON reward_reservations (status);
CREATE INDEX IF NOT EXISTS idx_reward_reservations_pickup_code ON reward_reservations (pickup_code);

INSERT INTO reward_reservations (id, user_id, reward_id, reward_title, points_cost, pickup_code, status, created_at) VALUES
('a0000000-0000-4000-8000-000000000001', '44444444-4444-4444-4444-444444444444', 'c0000000-0000-4000-8000-000000000002', 'Ecobag Literária em Algodão Cru', 50, 'RET-4821', 'pending', '2026-11-28T11:10:00Z')
ON CONFLICT (id) DO NOTHING;

-- =============================================================================
-- Configuração intencional do protótipo MVP desacoplado (RN04):
-- RLS desativado nas 7 tabelas por não haver fluxo de autenticação externa no MVP.
-- Em uma V2 produtiva, ativar Row Level Security vinculada ao Supabase Auth.
-- =============================================================================
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE books DISABLE ROW LEVEL SECURITY;
ALTER TABLE rewards DISABLE ROW LEVEL SECURITY;
ALTER TABLE loans DISABLE ROW LEVEL SECURITY;
ALTER TABLE donation_intents DISABLE ROW LEVEL SECURITY;
ALTER TABLE point_transactions DISABLE ROW LEVEL SECURITY;
ALTER TABLE reward_reservations DISABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;