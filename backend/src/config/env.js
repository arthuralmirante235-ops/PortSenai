const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const RAIZ = path.join(__dirname, '..', '..');
const DATA_DIR = process.env.DATA_DIR || path.join(RAIZ, 'data');
const UPLOADS_DIR = process.env.UPLOADS_DIR || path.join(RAIZ, 'uploads');

fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

// Em produção defina JWT_SECRET. Sem ele, um segredo é gerado e guardado em data/.jwt_secret.
function obterSegredoJwt() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  const arquivo = path.join(DATA_DIR, '.jwt_secret');
  if (fs.existsSync(arquivo)) return fs.readFileSync(arquivo, 'utf8').trim();
  const novo = crypto.randomBytes(48).toString('hex');
  fs.writeFileSync(arquivo, novo, { mode: 0o600 });
  return novo;
}

module.exports = {
  PORT: Number(process.env.PORT) || 3001,
  DATA_DIR,
  UPLOADS_DIR,
  DB_FILE: process.env.DB_FILE || path.join(DATA_DIR, 'portsenai.db'),
  JWT_SEGREDO: obterSegredoJwt(),
  TOKEN_EXPIRA: '8h',
  TAMANHO_MAX_IMAGEM: 5 * 1024 * 1024,
};
