const Materia = require('../models/materiaModel');
const Categoria = require('../models/categoriaModel');
const V = require('../util/validar');
const { HttpError } = require('../util/http');

const INSTITUICOES = ['SESI', 'SENAI'];

function ler(body, idAtual = null) {
  const dados = {
    nome: V.texto(body.nome, 'Nome da matéria', { obrigatorio: true, min: 2, max: 100 }),
    instituicao: V.opcao(String(body.instituicao || '').toUpperCase(), 'Instituição', INSTITUICOES),
    categoriaId: null,
  };
  if (body.categoria_id) {
    dados.categoriaId = V.inteiro(body.categoria_id, 'Categoria');
    if (!Categoria.buscar(dados.categoriaId)) throw new HttpError(400, 'Categoria não encontrada.');
  }
  const repetida = Materia.buscarPorNome(dados.nome, dados.instituicao);
  if (repetida && repetida.id !== idAtual) {
    throw new HttpError(409, `Já existe uma matéria com este nome no ${dados.instituicao}.`);
  }
  return dados;
}

function exigir(id) {
  const m = Materia.buscar(id);
  if (!m) throw new HttpError(404, 'Matéria não encontrada.');
  return m;
}

module.exports = {
  listar(req, res) {
    const filtros = {};
    if (req.query.instituicao) {
      filtros.instituicao = V.opcao(String(req.query.instituicao).toUpperCase(), 'Instituição', INSTITUICOES);
    }
    if (req.query.categoria_id) filtros.categoriaId = V.inteiro(req.query.categoria_id, 'Categoria');
    res.json(Materia.listar(filtros));
  },
  buscar: (req, res) => res.json(exigir(V.inteiro(req.params.id, 'ID'))),
  criar: (req, res) => res.status(201).json(Materia.buscar(Materia.criar(ler(req.body)))),
  atualizar(req, res) {
    const id = V.inteiro(req.params.id, 'ID');
    exigir(id);
    Materia.atualizar(id, ler(req.body, id));
    res.json(Materia.buscar(id));
  },
  remover(req, res) {
    const id = V.inteiro(req.params.id, 'ID');
    exigir(id);
    const total = Materia.contarConteudos(id);
    if (total > 0) {
      throw new HttpError(409, `Esta matéria tem ${total} conteúdo(s). Exclua ou mova os conteúdos antes de excluí-la.`);
    }
    Materia.remover(id);
    res.status(204).end();
  },
};
