const { db } = require('../config/database');

const publico = 'id, nome, email, permissao, criado_em';

module.exports = {
  contar: () => db.prepare('SELECT COUNT(*) AS n FROM usuarios').get().n,
  contarEditores: () => db.prepare("SELECT COUNT(*) AS n FROM usuarios WHERE permissao = 'editor'").get().n,
  listar: () => db.prepare(`SELECT ${publico} FROM usuarios ORDER BY nome`).all(),
  buscarPorId: (id) => db.prepare(`SELECT ${publico} FROM usuarios WHERE id = ?`).get(id),
  buscarPorEmail: (email) => db.prepare('SELECT * FROM usuarios WHERE email = ?').get(email),
  buscarComHash: (id) => db.prepare('SELECT * FROM usuarios WHERE id = ?').get(id),
  criar({ nome, email, senhaHash, permissao }) {
    const r = db.prepare('INSERT INTO usuarios (nome, email, senha_hash, permissao) VALUES (?, ?, ?, ?)')
      .run(nome, email, senhaHash, permissao);
    return Number(r.lastInsertRowid);
  },
  atualizar(id, { nome, email, permissao }) {
    db.prepare('UPDATE usuarios SET nome = ?, email = ?, permissao = ? WHERE id = ?').run(nome, email, permissao, id);
  },
  definirSenha: (id, senhaHash) => db.prepare('UPDATE usuarios SET senha_hash = ? WHERE id = ?').run(senhaHash, id),
  remover: (id) => db.prepare('DELETE FROM usuarios WHERE id = ?').run(id).changes,
};
