const jwt = require('jsonwebtoken');
const { JWT_SEGREDO, TOKEN_EXPIRA } = require('../config/env');

module.exports = {
  gerar: (usuario) => jwt.sign({ sub: usuario.id }, JWT_SEGREDO, { expiresIn: TOKEN_EXPIRA }),
  verificar(token) {
    try {
      return jwt.verify(token, JWT_SEGREDO);
    } catch {
      return null;
    }
  },
};
