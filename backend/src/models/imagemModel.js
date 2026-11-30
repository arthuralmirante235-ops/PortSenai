const { db } = require('../config/database');

module.exports = {
  listar: () => db.prepare(`
    SELECT i.*, c.titulo AS conteudo_titulo FROM imagens i
    JOIN conteudos c ON c.id = i.conteudo_id ORDER BY i.id DESC`).all(),
  listarPorConteudo: (conteudoId) =>
    db.prepare('SELECT * FROM imagens WHERE conteudo_id = ? ORDER BY ordem, id').all(conteudoId),
  buscar: (id) => db.prepare('SELECT * FROM imagens WHERE id = ?').get(id),
  proximaOrdem: (conteudoId) =>
    db.prepare('SELECT COALESCE(MAX(ordem), -1) + 1 AS n FROM imagens WHERE conteudo_id = ?').get(conteudoId).n,
  criar: ({ conteudoId, arquivo, ordem }) =>
    Number(db.prepare('INSERT INTO imagens (conteudo_id, arquivo, ordem) VALUES (?, ?, ?)')
      .run(conteudoId, arquivo, ordem).lastInsertRowid),
  remover: (id) => db.prepare('DELETE FROM imagens WHERE id = ?').run(id).changes,
};
