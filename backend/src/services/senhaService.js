const crypto = require('crypto');

// Hash de senha com scrypt (embutido no Node), salt aleatório por senha.
const N = 16384;
const TAMANHO = 64;

function gerarHash(senha) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.scryptSync(senha, salt, TAMANHO, { N });
  return `scrypt$${N}$${salt.toString('hex')}$${hash.toString('hex')}`;
}

function verificar(senha, armazenado) {
  const [algoritmo, n, saltHex, hashHex] = String(armazenado).split('$');
  if (algoritmo !== 'scrypt' || !saltHex || !hashHex) return false;
  const esperado = Buffer.from(hashHex, 'hex');
  const calculado = crypto.scryptSync(senha, Buffer.from(saltHex, 'hex'), esperado.length, { N: Number(n) });
  return crypto.timingSafeEqual(calculado, esperado);
}

module.exports = { gerarHash, verificar };
