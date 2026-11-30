const Conteudo = require('../models/conteudoModel');
const Materia = require('../models/materiaModel');
const Servico = require('../services/conteudoService');
const V = require('../util/validar');
const { HttpError } = require('../util/http');

const ehEditor = (req) => req.usuario && req.usuario.permissao === 'editor';

function ler(body) {
  const dados = {
    titulo: V.texto(body.titulo, 'Título', { obrigatorio: true, min: 3, max: 150 }),
    descricao: V.texto(body.descricao, 'Descrição', { max: 5000 }),
    atividades: V.texto(body.atividades, 'Atividades realizadas', { max: 5000 }),
    reflexao: V.texto(body.reflexao, 'Reflexão', { max: 5000 }),
    materiaId: V.inteiro(body.materia_id, 'Matéria'),
    publicado: V.booleano(body.publicado, false),
  };
  if (!Materia.buscar(dados.materiaId)) throw new HttpError(400, 'Matéria não encontrada.');
  return dados;
}

function exigirVisivel(req) {
  const c = Conteudo.buscar(V.inteiro(req.params.id, 'ID'));
  // Conteúdo não publicado "não existe" para visitantes.
  if (!c || (!c.publicado && !ehEditor(req))) throw new HttpError(404, 'Conteúdo não encontrado.');
  return c;
}

module.exports = {
  listar(req, res) {
    const filtros = { incluirNaoPublicados: ehEditor(req) && req.query.todos === '1' };
    if (req.query.materia_id) filtros.materiaId = V.inteiro(req.query.materia_id, 'Matéria');
    if (req.query.instituicao) {
      filtros.instituicao = V.opcao(String(req.query.instituicao).toUpperCase(), 'Instituição', ['SESI', 'SENAI']);
    }
    res.json(Conteudo.listar(filtros));
  },

  buscar: (req, res) => res.json(exigirVisivel(req)),

  criar: (req, res) => res.status(201).json(Servico.criar(ler(req.body), req.files || [])),

  atualizar(req, res) {
    const id = V.inteiro(req.params.id, 'ID');
    res.json(Servico.atualizar(id, ler(req.body), req.files || [], V.listaDeInteiros(req.body.remover_imagens)));
  },

  publicacao(req, res) {
    const id = V.inteiro(req.params.id, 'ID');
    if (!Conteudo.buscar(id)) throw new HttpError(404, 'Conteúdo não encontrado.');
    Conteudo.definirPublicacao(id, V.booleano(req.body.publicado));
    res.json(Conteudo.buscar(id));
  },

  remover(req, res) {
    Servico.remover(V.inteiro(req.params.id, 'ID'));
    res.status(204).end();
  },
};
