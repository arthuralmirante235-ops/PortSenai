const { HttpError } = require('../util/http');

// Limite simples em memória: 10 tentativas de login por IP a cada 15 minutos.
const JANELA_MS = 15 * 60 * 1000;
const MAXIMO = 10;
const tentativas = new Map();

module.exports = function limiteLogin(req, res, next) {
  const agora = Date.now();
  const chave = req.ip;
  const registro = tentativas.get(chave);
  if (!registro || agora - registro.inicio > JANELA_MS) {
    tentativas.set(chave, { inicio: agora, total: 1 });
    return next();
  }
  registro.total += 1;
  if (registro.total > MAXIMO) throw new HttpError(429, 'Muitas tentativas de login. Aguarde alguns minutos.');
  next();
};
