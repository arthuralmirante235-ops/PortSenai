const Usuario = require('../models/usuarioModel');
const Senha = require('../services/senhaService');
const V = require('../util/validar');
const { HttpError } = require('../util/http');

const PERMISSOES = ['leitor', 'editor'];

function ler(body) {
  return {
    nome: V.texto(body.nome, 'Nome', { obrigatorio: true, min: 2, max: 100 }),
    email: V.email(body.email),
    permissao: V.opcao(body.permissao || 'leitor', 'Permissão', PERMISSOES),
  };
}

function exigirExistente(id) {
  const usuario = Usuario.buscarPorId(id);
  if (!usuario) throw new HttpError(404, 'Usuário não encontrado.');
  return usuario;
}

module.exports = {
  listar: (req, res) => res.json(Usuario.listar()),

  buscar: (req, res) => res.json(exigirExistente(V.inteiro(req.params.id, 'ID'))),

  // Único caminho para criar contas: só o editor chega aqui.
  criar(req, res) {
    const dados = ler(req.body);
    if (Usuario.buscarPorEmail(dados.email)) throw new HttpError(409, 'Já existe um usuário com este e-mail.');
    const id = Usuario.criar({ ...dados, senhaHash: Senha.gerarHash(V.senha(req.body.senha)) });
    res.status(201).json(Usuario.buscarPorId(id));
  },

  atualizar(req, res) {
    const id = V.inteiro(req.params.id, 'ID');
    const atual = exigirExistente(id);
    const dados = ler({ ...req.body, permissao: req.body.permissao || atual.permissao });
    if (id === req.usuario.id && dados.permissao !== atual.permissao) {
      throw new HttpError(400, 'Você não pode alterar a sua própria permissão.');
    }
    const outro = Usuario.buscarPorEmail(dados.email);
    if (outro && outro.id !== id) throw new HttpError(409, 'Já existe um usuário com este e-mail.');
    Usuario.atualizar(id, dados);
    if (req.body.senha) Usuario.definirSenha(id, Senha.gerarHash(V.senha(req.body.senha)));
    res.json(Usuario.buscarPorId(id));
  },

  remover(req, res) {
    const id = V.inteiro(req.params.id, 'ID');
    exigirExistente(id);
    if (id === req.usuario.id) throw new HttpError(400, 'Você não pode excluir a sua própria conta.');
    Usuario.remover(id);
    res.status(204).end();
  },
};
