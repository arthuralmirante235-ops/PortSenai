const { db } = require('../config/database');

const BASE = `
  SELECT m.*, c.nome AS categoria_nome,
    (SELECT COUNT(*) FROM conteudos x WHERE x.materia_id = m.id) AS total_conteudos,
    (SELECT COUNT(*) FROM conteudos x WHERE x.materia_id = m.id AND x.publicado = 1) AS total_publicados
  FROM materias m LEFT JOIN categorias c ON c.id = m.categoria_id`;

module.exports = {
  listar({ instituicao = null, categoriaId = null } = {}) {
    return db.prepare(`${BASE}
      WHERE (? IS NULL OR m.instituicao = ?) AND (? IS NULL OR m.categoria_id = ?)
      ORDER BY m.nome`).all(instituicao, instituicao, categoriaId, categoriaId);
  },
  buscar: (id) => db.prepare(`${BASE} WHERE m.id = ?`).get(id),
  buscarPorNome: (nome, instituicao) =>
    db.prepare('SELECT * FROM materias WHERE nome = ? AND instituicao = ?').get(nome, instituicao),
  criar({ nome, instituicao, categoriaId }) {
    return Number(db.prepare('INSERT INTO materias (nome, instituicao, categoria_id) VALUES (?, ?, ?)')
      .run(nome, instituicao, categoriaId).lastInsertRowid);
  },
  atualizar: (id, { nome, instituicao, categoriaId }) =>
    db.prepare('UPDATE materias SET nome = ?, instituicao = ?, categoria_id = ? WHERE id = ?')
      .run(nome, instituicao, categoriaId, id),
  contarConteudos: (id) => db.prepare('SELECT COUNT(*) AS n FROM conteudos WHERE materia_id = ?').get(id).n,
  remover: (id) => db.prepare('DELETE FROM materias WHERE id = ?').run(id).changes,
};
