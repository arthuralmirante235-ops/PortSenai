const Categoria = require('../models/categoriaModel');
const V = require('../util/validar');
const { HttpError } = require('../util/http');

function ler(body, idAtual = null) {
  const dados = {
    nome: V.texto(body.nome, 'Nome da categoria', { obrigatorio: true, min: 2, max: 80 }),
    descricao: V.texto(body.descricao, 'Descrição', { max: 300 }),
  };
  const repetida = Categoria.buscarPorNome(dados.nome);
  if (repetida && repetida.id !== idAtual) throw new HttpError(409, 'Já existe uma categoria com este nome.');
  return dados;
}

function exigir(id) {
  const c = Categoria.buscar(id);
  if (!c) throw new HttpError(404, 'Categoria não encontrada.');
  return c;
}

module.exports = {
  listar: (req, res) => res.json(Categoria.listar()),
  criar: (req, res) => res.status(201).json(Categoria.buscar(Categoria.criar(ler(req.body)))),
  atualizar(req, res) {
    const id = V.inteiro(req.params.id, 'ID');
    exigir(id);
    Categoria.atualizar(id, ler(req.body, id));
    res.json(Categoria.buscar(id));
  },
  // Matérias da categoria ficam sem categoria (ON DELETE SET NULL); nada é perdido.
  remover(req, res) {
    const id = V.inteiro(req.params.id, 'ID');
    exigir(id);
    Categoria.remover(id);
    res.status(204).end();
  },
};
