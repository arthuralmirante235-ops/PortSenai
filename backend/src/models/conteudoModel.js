const { db } = require('../config/database');
const Imagem = require('./imagemModel');

const BASE = `
  SELECT c.*, m.nome AS materia_nome, m.instituicao,
    (SELECT arquivo FROM imagens i WHERE i.conteudo_id = c.id ORDER BY ordem, id LIMIT 1) AS capa
  FROM conteudos c JOIN materias m ON m.id = c.materia_id`;

const formatar = (linha) => (linha ? { ...linha, publicado: linha.publicado === 1 } : linha);

module.exports = {
  listar({ materiaId = null, instituicao = null, incluirNaoPublicados = false } = {}) {
    return db.prepare(`${BASE}
      WHERE (? IS NULL OR c.materia_id = ?) AND (? IS NULL OR m.instituicao = ?)
        AND (? = 1 OR c.publicado = 1)
      ORDER BY c.criado_em DESC, c.id DESC`)
      .all(materiaId, materiaId, instituicao, instituicao, incluirNaoPublicados ? 1 : 0)
      .map(formatar);
  },
  buscar(id) {
    const c = formatar(db.prepare(`${BASE} WHERE c.id = ?`).get(id));
    if (c) c.imagens = Imagem.listarPorConteudo(id);
    return c;
  },
  criar({ titulo, descricao, atividades, reflexao, materiaId, publicado }) {
    return Number(db.prepare(`INSERT INTO conteudos (titulo, descricao, atividades, reflexao, materia_id, publicado)
      VALUES (?, ?, ?, ?, ?, ?)`).run(titulo, descricao, atividades, reflexao, materiaId, publicado ? 1 : 0).lastInsertRowid);
  },
  atualizar(id, { titulo, descricao, atividades, reflexao, materiaId, publicado }) {
    db.prepare(`UPDATE conteudos SET titulo = ?, descricao = ?, atividades = ?, reflexao = ?,
      materia_id = ?, publicado = ?, atualizado_em = datetime('now') WHERE id = ?`)
      .run(titulo, descricao, atividades, reflexao, materiaId, publicado ? 1 : 0, id);
  },
  definirPublicacao: (id, publicado) =>
    db.prepare("UPDATE conteudos SET publicado = ?, atualizado_em = datetime('now') WHERE id = ?")
      .run(publicado ? 1 : 0, id),
  remover: (id) => db.prepare('DELETE FROM conteudos WHERE id = ?').run(id).changes,
};
