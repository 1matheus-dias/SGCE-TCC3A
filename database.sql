CREATE DATABASE IF NOT EXISTS celeirodb CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE celeirodb;

CREATE TABLE IF NOT EXISTS clientes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  sexo ENUM('Masculino', 'Feminino', 'Outro') NOT NULL,
  dataNascimento DATE NOT NULL,
  numero VARCHAR(15) NOT NULL,
  cpf VARCHAR(14) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS fornecedores (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nomeServico VARCHAR(100) NOT NULL,
  empresa VARCHAR(100) NOT NULL,
  numeroContato VARCHAR(15) NOT NULL,
  dataServico DATE NOT NULL,
  cnpj VARCHAR(18) NOT NULL UNIQUE,
  observacoes VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS contratos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tipoEvento VARCHAR(50) NOT NULL,
  arquivo VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS estoque (
  id INT AUTO_INCREMENT PRIMARY KEY,
  item VARCHAR(50) NOT NULL,
  quantidade INT NOT NULL,
  data DATE NOT NULL,
  tipoMovimentacao VARCHAR(50) NOT NULL,
  descricao VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS eventos (
  id INT AUTO_INCREMENT PRIMARY KEY,
  cliente VARCHAR(255) NOT NULL,
  qtdPessoas INT NOT NULL,
  nomeEvento VARCHAR(255) NOT NULL,
  dataEvento DATE NOT NULL,
  horarioInicio TIME NOT NULL,
  horarioFim TIME NOT NULL,
  servicos VARCHAR(255),
  preco DECIMAL(10,2) NOT NULL,
  formaPagamento VARCHAR(50),
  observacao TEXT,
  arquivado BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS arquivados (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nomeEvento VARCHAR(255) NOT NULL,
  dataArquivamento DATE NOT NULL,
  descricao TEXT
);

/* ===== ADMINS (com foto) ===== */
CREATE TABLE IF NOT EXISTS admins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  senhaHash VARCHAR(255) NOT NULL,
  foto VARCHAR(255) NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

/* Agenda */
CREATE TABLE IF NOT EXISTS agenda (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(100) NOT NULL,
  descricao TEXT,
  data_hora DATETIME NOT NULL,
  local VARCHAR(255),
  evento_id INT,
  FOREIGN KEY (evento_id) REFERENCES eventos(id) ON DELETE SET NULL
);

/* ===== Fale Conosco =====
   Campos do formulário + status de leitura
*/
CREATE TABLE IF NOT EXISTS fale_conosco (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  contato VARCHAR(50) NOT NULL,
  email VARCHAR(255) NOT NULL,
  assunto VARCHAR(255) NOT NULL,
  mensagem TEXT NOT NULL,
  lida TINYINT(1) NOT NULL DEFAULT 0,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO admins (nome, email, senhaHash, foto)
VALUES
  ('Rivelino', 'admin@celeiro.com',
   CONCAT('sha256:', SHA2('celeiro2025@', 256)),
   '/imagens/usuarios/admin.png'),
  ('Clair', 'gerente@celeiro.com',
   CONCAT('sha256:', SHA2('celeiro2025@', 256)),
   '/imagens/usuarios/gerente.png')
ON DUPLICATE KEY UPDATE
  nome = VALUES(nome),
  senhaHash = VALUES(senhaHash),
  foto = VALUES(foto);
