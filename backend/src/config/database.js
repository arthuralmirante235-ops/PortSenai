
// Usa better-sqlite3 quando instalado; senão cai para o SQLite embutido do Node (22.5+).
// As duas APIs (prepare/run/get/all/exec) são compatíveis para o que usamos aqui.
const { DB_FILE } = require('./env');
const { DatabaseSync } = require('node:sqlite');
const db = new DatabaseSync(DB_FILE);
db.exec('PRAGMA foreign_keys = ON');
db.exec('PRAGMA journal_mode = WAL');

db.exec(`
CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  senha_hash TEXT NOT NULL,
  permissao TEXT NOT NULL DEFAULT 'leitor' CHECK (permissao IN ('leitor','editor')),
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS aluno (
  id INTEGER PRIMARY KEY CHECK (id = 1),
  nome TEXT NOT NULL DEFAULT '',
  apresentacao TEXT NOT NULL DEFAULT '',
  curso TEXT NOT NULL DEFAULT '',
  turma TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  foto TEXT
);
INSERT OR IGNORE INTO aluno (id) VALUES (1);

CREATE TABLE IF NOT EXISTS categorias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL UNIQUE,
  descricao TEXT NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS materias (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  instituicao TEXT NOT NULL CHECK (instituicao IN ('SESI','SENAI')),
  categoria_id INTEGER REFERENCES categorias(id) ON DELETE SET NULL,
  aluno_id INTEGER NOT NULL DEFAULT 1 REFERENCES aluno(id),
  UNIQUE (nome, instituicao)
);

CREATE TABLE IF NOT EXISTS conteudos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  titulo TEXT NOT NULL,
  descricao TEXT NOT NULL DEFAULT '',
  atividades TEXT NOT NULL DEFAULT '',
  reflexao TEXT NOT NULL DEFAULT '',
  materia_id INTEGER NOT NULL REFERENCES materias(id) ON DELETE RESTRICT,
  publicado INTEGER NOT NULL DEFAULT 0,
  criado_em TEXT NOT NULL DEFAULT (datetime('now')),
  atualizado_em TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS imagens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  conteudo_id INTEGER NOT NULL REFERENCES conteudos(id) ON DELETE CASCADE,
  arquivo TEXT NOT NULL,
  ordem INTEGER NOT NULL DEFAULT 0,
  criado_em TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_conteudos_materia ON conteudos(materia_id);
CREATE INDEX IF NOT EXISTS idx_imagens_conteudo ON imagens(conteudo_id);
CREATE INDEX IF NOT EXISTS idx_materias_instituicao ON materias(instituicao);
`);

function transacao(fn) {
  db.exec('BEGIN');
  try {
    const resultado = fn();
    db.exec('COMMIT');
    return resultado;
  } catch (erro) {
    db.exec('ROLLBACK');
    throw erro;
  }
}

module.exports = { db, transacao };
