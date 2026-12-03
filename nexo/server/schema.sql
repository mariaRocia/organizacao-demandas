CREATE TABLE IF NOT EXISTS schema_migrations (
  version VARCHAR(80) PRIMARY KEY,
  applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS demands (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  sector VARCHAR(60) NOT NULL,
  requester VARCHAR(100) NOT NULL DEFAULT '',
  assignee VARCHAR(100) NOT NULL DEFAULT '',
  status ENUM('recebida','analise','andamento','aguardando','concluida') NOT NULL DEFAULT 'recebida',
  impact TINYINT UNSIGNED NOT NULL,
  urgency TINYINT UNSIGNED NOT NULL,
  due_date DATE NULL,
  blocked BOOLEAN NOT NULL DEFAULT FALSE,
  blocker VARCHAR(500) NOT NULL DEFAULT '',
  history JSON NOT NULL,
  created_at DATETIME(3) NOT NULL,
  updated_at DATETIME(3) NOT NULL,
  CONSTRAINT check_impact CHECK (impact BETWEEN 1 AND 3),
  CONSTRAINT check_urgency CHECK (urgency BETWEEN 1 AND 3),
  INDEX idx_status (status),
  INDEX idx_sector (sector)
);

CREATE TABLE IF NOT EXISTS evaluations (
  id CHAR(36) PRIMARY KEY,
  participant VARCHAR(5) NOT NULL,
  first_view ENUM('planilha','kanban') NOT NULL,
  planilha_time DECIMAL(10,2) NOT NULL,
  kanban_time DECIMAL(10,2) NOT NULL,
  planilha_correct TINYINT UNSIGNED NOT NULL,
  kanban_correct TINYINT UNSIGNED NOT NULL,
  feedback TEXT NOT NULL,
  snapshot JSON NOT NULL,
  created_at DATETIME(3) NOT NULL,
  CONSTRAINT check_planilha_correct CHECK (planilha_correct BETWEEN 0 AND 5),
  CONSTRAINT check_kanban_correct CHECK (kanban_correct BETWEEN 0 AND 5),
  CONSTRAINT check_planilha_time CHECK (planilha_time > 0),
  CONSTRAINT check_kanban_time CHECK (kanban_time > 0)
);
