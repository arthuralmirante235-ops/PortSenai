const { db } = require('../config/database');

module.exports = {
  listar: () => db.prepare(`
    SELECT c.*,
      (SELECT COUNT(*) FROM materias m WHERE m.categoria_id = c.id) AS total_materias,
      (SELECT COUNT(*) FROM conteudos x JOIN materias m ON m.id = x.materia_id
        WHERE m.categoria_id = c.id AND x.publicado = 1) AS total_publicados
    FROM categorias c ORDER BY c.nome`).all(),
  buscar: (id) => db.prepare('SELECT * FROM categorias WHERE id = ?').get(id),
  buscarPorNome: (nome) => db.prepare('SELECT * FROM categorias WHERE nome = ?').get(nome),
  criar({ nome, descricao }) {
    return Number(db.prepare('INSERT INTO categorias (nome, descricao) VALUES (?, ?)').run(nome, descricao).lastInsertRowid);
  },
  atualizar: (id, { nome, descricao }) =>
    db.prepare('UPDATE categorias SET nome = ?, descricao = ? WHERE id = ?').run(nome, descricao, id),
  remover: (id) => db.prepare('DELETE FROM categorias WHERE id = ?').run(id).changes,
};
