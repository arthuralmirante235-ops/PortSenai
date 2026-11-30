const Imagem = require('../models/imagemModel');
const Servico = require('../services/conteudoService');
const V = require('../util/validar');
const { HttpError } = require('../util/http');

module.exports = {
  listar: (req, res) => res.json(Imagem.listar()),

  adicionar(req, res) {
    if (!req.files || req.files.length === 0) throw new HttpError(400, 'Selecione ao menos uma imagem.');
    res.status(201).json(Servico.adicionarImagens(V.inteiro(req.params.id, 'ID'), req.files));
  },

  remover(req, res) {
    Servico.removerImagem(V.inteiro(req.params.id, 'ID'));
    res.status(204).end();
  },
};
