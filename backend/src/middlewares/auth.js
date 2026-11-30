const Token = require('../services/tokenService');
const Usuario = require('../models/usuarioModel');
const { HttpError } = require('../util/http');

function lerUsuario(req) {
  const cabecalho = req.headers.authorization || '';
  if (!cabecalho.startsWith('Bearer ')) return null;
  const payload = Token.verificar(cabecalho.slice(7));
  if (!payload) return null;
  // Consulta o banco a cada requisição: usuário removido ou rebaixado perde o acesso na hora.
  return Usuario.buscarPorId(payload.sub) || null;
}

// Exige login válido.
function autenticar(req, res, next) {
  const usuario = lerUsuario(req);
  if (!usuario) throw new HttpError(401, 'Sessão inválida ou expirada. Entre novamente.');
  req.usuario = usuario;
  next();
}

// Rotas públicas: identifica o usuário se houver token, mas não exige.
function autenticarOpcional(req, res, next) {
  req.usuario = lerUsuario(req);
  next();
}

function exigirEditor(req, res, next) {
  if (!req.usuario || req.usuario.permissao !== 'editor') {
    throw new HttpError(403, 'Apenas editores podem realizar esta ação.');
  }
  next();
}

const editor = [autenticar, exigirEditor];

module.exports = { autenticar, autenticarOpcional, exigirEditor, editor };
