CREATE DATABASE IF NOT EXISTS tshirt_lab_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE tshirt_lab_db;

DROP TABLE IF EXISTS estampas;
DROP TABLE IF EXISTS usuarios;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nome VARCHAR(100) NOT NULL,
  email VARCHAR(120) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE estampas (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titulo VARCHAR(120) NOT NULL,
  categoria VARCHAR(60) NOT NULL,
  preco DECIMAL(10, 2) NOT NULL,
  resumo TEXT NOT NULL,
  imagem VARCHAR(255) DEFAULT 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=400',
  usuario_id INT NOT NULL,
  criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_estampa_usuario
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
    ON DELETE CASCADE
);

-- Usuário padrão para testes (E-mail: admin@tshirtlab.com | Senha: 123456)
INSERT INTO usuarios (nome, email, senha_hash) VALUES
('João Pedro Miranda Araújo', 'admin@tshirtlab.com', '$2b$10$wT.1S1y8Z0f5L/Z9zG6Q7.5U6I4X2mY3nN8vP9qR0sT1uV2wX3yZa');

-- Registros iniciais vinculados ao usuario_id = 1
INSERT INTO estampas (titulo, categoria, preco, resumo, imagem, usuario_id) VALUES
('Cyberpunk Code Neon', 'Geek', 79.90, 'Estampa estilizada com linhas de código e iluminação neon futurista em algodão pima.', 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=400', 1),
('Gato Samurai Ukiyo-e', 'Animes', 84.90, 'Ilustração oriental clássica de gato guerreiro com katana em serigrafia 4 cores.', 'https://images.unsplash.com/photo-1583743814966-8936f5b7be1a?w=400', 1),
('Coffee & Syntax Error', 'Geek', 69.90, 'Design minimalista dedicado a desenvolvedores movidos a café e código limpo.', 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=400', 1),
('Linha Contínua Rosto', 'Minimalista', 74.90, 'Arte abstrata em linha única formando um perfil humano bordado em alta precisão.', 'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=400', 1),
('Cassete Retrô Synthwave', 'Música', 79.90, 'Fita cassete vintage dos anos 80 com cores vibrantes e toque zero.', 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=400', 1),
('Onda de Kanagawa Mangá', 'Animes', 89.90, 'Reinterpretação da grande onda japonesa com estética moderna de mangá.', 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?w=400', 1);
