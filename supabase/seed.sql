CREATE TABLE IF NOT EXISTS books (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tombo VARCHAR(50) NOT NULL,
  classification_code VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(255),
  synopsis TEXT,
  category VARCHAR(100),
  status VARCHAR(20) CHECK (status IN ('available', 'borrowed', 'reserved')),
  cover_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Inserção de 3 livros iniciais
INSERT INTO books (tombo, classification_code, title, author, synopsis, category, status, cover_url) VALUES
('42391', '869.93', 'Sombras de um verão', 'Autor do Exemplar', 'Sinopse obtida na consulta da Google Books API ou preenchida manualmente quando não houver retorno na API.', 'Literatura', 'borrowed', 'https://books.google.com/books/content?id=EXEMPLO&printsec=frontcover&img=1&zoom=1'),
('42392', '869.94', 'O verão que não foi', 'Autor do Exemplar', 'Sinopse obtida na consulta da Google Books API ou preenchida manualmente quando não houver retorno na API.', 'Literatura', 'available', 'https://books.google.com/books/content?id=EXEMPLO2&printsec=frontcover&img=1&zoom=1'),
('42393', '869.95', 'Fim de semana em casa', 'Autor do Exemplar', 'Sinopse obtida na consulta da Google Books API ou preenchida manualmente quando não houver retorno na API.', 'Literatura', 'reserved', 'https://books.google.com/books/content?id=EXEMPLO3&printsec=frontcover&img=1&zoom=1');

-- Criar índice para classificação e tombo
CREATE INDEX IF NOT EXISTS idx_books_classification ON books (classification_code);
CREATE INDEX IF NOT EXISTS idx_books_tombo ON books (tombo);

-- Criar índice para status de empréstimo
CREATE INDEX IF NOT EXISTS idx_books_status ON books (status);


-- Inserção de pontos
CREATE TABLE IF NOT EXISTS point_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  type VARCHAR(50) NOT NULL CHECK (type IN ('loan_return', 'donation_approved', 'reward_redemption', 'admin_adjustment')),
  points INTEGER NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Inserção de transações iniciais
INSERT INTO point_transactions (user_id, type, points, description) VALUES
('42391', 'loan_return', 5, 'Devolução no prazo'),
('42392', 'loan_return', 10, 'Devolução antecipada'),
('42393', 'donation_approved', 20, 'Doação aprovada'),
('42394', 'admin_adjustment', -50, 'Ajuste administrativo');

-- Criar índice para user_id e type
CREATE INDEX IF NOT EXISTS idx_point_transactions_user_id ON point_transactions (user_id);
CREATE INDEX IF NOT EXISTS idx_point_transactions_type ON point_transactions (type);
CREATE INDEX IF NOT EXISTS idx_point_transactions_points ON point_transactions (points);

--Tabela de intenção de doação
CREATE TABLE IF NOT EXISTS donation_intents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  title VARCHAR(255) NOT NULL,
  author VARCHAR(255) NOT NULL,
  condition_notes TEXT,
  photo_url TEXT NOT NULL,
  status VARCHAR(20) CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW(),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Inserção de intenções de doação iniciais
INSERT INTO donation_intents (user_id, title, author, condition_notes, photo_url, status) VALUES
('42391', 'Livro de Histórias', 'Autor do Livro', 'Bom estado, sem rasgos', 'https://via.placeholder.com/200', 'pending'),
('42392', 'Kit de Leitura', 'Autor do Livro', 'Bom estado, sem mofo', 'https://via.placeholder.com/200', 'pending'),
('42393', 'Acesso a Evento', 'Autor do Livro', 'Bom estado, sem danos', 'https://via.placeholder.com/200', 'pending');

-- Criar índice para user_id e status
CREATE INDEX IF NOT EXISTS idx_donation_intents_user_id ON donation_intents (user_id);
CREATE INDEX IF NOT EXISTS idx_donation_intents_status ON donation_intents (status);
CREATE INDEX IF NOT EXISTS idx_donation_intents_title ON donation_intents (title);

--Tabela de recompensas
CREATE TABLE IF NOT EXISTS rewards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  points_cost INTEGER NOT NULL DEFAULT 0,
  stock INTEGER NOT NULL DEFAULT 0,
  image_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Inserção de brindes iniciais
INSERT INTO rewards (title, description, points_cost, stock, image_url) VALUES
('Livro de Histórias', 'Livro de histórias para crianças', 50, 20, 'https://via.placeholder.com/200'),
('Kit de Leitura', 'Kit com 5 livros e 1 caderno', 120, 15, 'https://via.placeholder.com/200'),
('Acesso a Evento', 'Ingresso para evento cultural', 80, 10, 'https://via.placeholder.com/200'),
('Troféu de Leitor', 'Troféu personalizado para leitor', 200, 5, 'https://via.placeholder.com/200');

-- Criar índice para points_cost e stock
CREATE INDEX IF NOT EXISTS idx_rewards_points_cost ON rewards (points_cost);
CREATE INDEX IF NOT EXISTS idx_rewards_stock ON rewards (stock);
CREATE INDEX IF NOT EXISTS idx_rewards_title ON rewards (title);


--Tabela de empréstimos
CREATE TABLE IF NOT EXISTS loans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  book_id UUID NOT NULL,
  borrowed_at TIMESTAMP NOT NULL DEFAULT NOW(),
  due_date TIMESTAMP NOT NULL,
  returned_at TIMESTAMP,
  status VARCHAR(20) CHECK (status IN ('active', 'returned', 'overdue')) DEFAULT 'active',
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (book_id) REFERENCES books(id) ON DELETE CASCADE
);

-- Inserção de empréstimos iniciais
INSERT INTO loans (user_id, book_id, borrowed_at, due_date) VALUES
('42391', 'bk-001', '2026-12-01 08:00:00', '2026-12-08 08:00:00'),
('42392', 'bk-002', '2026-12-02 10:00:00', '2026-12-09 10:00:00'),
('42393', 'bk-003', '2026-12-03 14:00:00', '2026-12-10 14:00:00');

-- Criar índice para user_id e status
CREATE INDEX IF NOT EXISTS idx_loans_user_id ON loans (user_id);
CREATE INDEX IF NOT EXISTS idx_loans_book_id ON loans (book_id);
CREATE INDEX IF NOT EXISTS idx_loans_status ON loans (status);
CREATE INDEX IF NOT EXISTS idx_loans_due_date ON loans (due_date);

--Tabela de usuários
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  avatar_url TEXT,
  role VARCHAR(20) CHECK (role IN ('reader', 'admin')) NOT NULL,
  total_points INTEGER NOT NULL DEFAULT 0,
  available_points INTEGER NOT NULL DEFAULT 0,
  level VARCHAR(20) CHECK (level IN ('bronze', 'silver', 'gold', 'diamond')) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Inserção de usuários iniciais
INSERT INTO users (name, email, password, avatar_url, role, total_points, available_points, level) VALUES
('Admin Biblioteca', 'admin@bibliomoedas.app', 'admin_password', 'https://via.placeholder.com/150', 'admin', 1000, 200, 'diamond'),
('Leitor 1', 'reader1@bibliomoedas.app', 'reader_password', 'https://via.placeholder.com/150', 'reader', 40, 40, 'bronze'),
('Leitor 2', 'reader2@bibliomoedas.app', 'reader_password', 'https://via.placeholder.com/150', 'reader', 80, 80, 'silver'),
('Leitor 3', 'reader3@bibliomoedas.app', 'reader_password', 'https://via.placeholder.com/150', 'reader', 140, 140, 'gold'),
('Leitor 4', 'reader4@bibliomoedas.app', 'reader_password', 'https://via.placeholder.com/150', 'reader', 200, 200, 'diamond');

-- Criar índice para email e role
CREATE INDEX IF NOT EXISTS idx_users_email ON users (email);
CREATE INDEX IF NOT EXISTS idx_users_role ON users (role);
CREATE INDEX IF NOT EXISTS idx_users_level ON users (level);
CREATE INDEX IF NOT EXISTS idx_users_points ON users (total_points);
CREATE INDEX IF NOT EXISTS idx_users_available ON users (available_points);



