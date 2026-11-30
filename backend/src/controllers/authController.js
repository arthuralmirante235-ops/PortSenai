const Usuario = require('../models/usuarioModel');
const Senha = require('../services/senhaService');
const Token = require('../services/tokenService');
const V = require('../util/validar');
const { HttpError } = require('../util/http');

// Hash falso para gastar o mesmo tempo quando o e-mail não existe.
const HASH_FALSO = Senha.gerarHash('senha-falsa-para-igualar-tempo');
const publico = ({ id, nome, email, permissao }) => ({ id, nome, email, permissao });

module.exports = {
  login(req, res) {
    const email = V.email(req.body.email);
    const senha = typeof req.body.senha === 'string' ? req.body.senha : '';
    const usuario = Usuario.buscarPorEmail(email);
    const ok = Senha.verificar(senha, usuario ? usuario.senha_hash : HASH_FALSO);
    if (!usuario || !ok) throw new HttpError(401, 'E-mail ou senha incorretos.');
    res.json({ token: Token.gerar(usuario), usuario: publico(usuario) });
  },

  me: (req, res) => res.json({ usuario: req.usuario }),

  alterarSenha(req, res) {
    const atual = Usuario.buscarComHash(req.usuario.id);
    if (!Senha.verificar(String(req.body.senha_atual || ''), atual.senha_hash)) {
      throw new HttpError(400, 'A senha atual está incorreta.');
    }
    Usuario.definirSenha(req.usuario.id, Senha.gerarHash(V.senha(req.body.nova_senha)));
    res.json({ mensagem: 'Senha alterada.' });
  },
};
