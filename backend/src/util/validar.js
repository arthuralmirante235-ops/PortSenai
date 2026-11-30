const { HttpError } = require('./http');

function texto(valor, campo, { min = 0, max = 5000, obrigatorio = false } = {}) {
  const s = typeof valor === 'string' ? valor.trim() : '';
  if (!s) {
    if (obrigatorio) throw new HttpError(400, `${campo} é obrigatório.`);
    return '';
  }
  if (s.length < min) throw new HttpError(400, `${campo} deve ter pelo menos ${min} caracteres.`);
  if (s.length > max) throw new HttpError(400, `${campo} deve ter no máximo ${max} caracteres.`);
  return s;
}

function inteiro(valor, campo) {
  const n = Number(valor);
  if (!Number.isInteger(n) || n <= 0) throw new HttpError(400, `${campo} inválido.`);
  return n;
}

function email(valor) {
  const s = texto(valor, 'E-mail', { obrigatorio: true, max: 254 }).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s)) throw new HttpError(400, 'Informe um e-mail válido.');
  return s;
}

function senha(valor) {
  if (typeof valor !== 'string' || valor.length < 8) {
    throw new HttpError(400, 'A senha deve ter pelo menos 8 caracteres.');
  }
  if (valor.length > 128) throw new HttpError(400, 'A senha deve ter no máximo 128 caracteres.');
  return valor;
}

function booleano(valor, padrao = false) {
  if (valor === undefined || valor === null || valor === '') return padrao;
  return [true, 'true', '1', 1, 'on'].includes(valor);
}

function opcao(valor, campo, opcoes) {
  if (!opcoes.includes(valor)) throw new HttpError(400, `${campo} deve ser: ${opcoes.join(' ou ')}.`);
  return valor;
}

function listaDeInteiros(valor) {
  if (valor === undefined || valor === null || valor === '') return [];
  let lista = valor;
  if (typeof valor === 'string') {
    try { lista = JSON.parse(valor); } catch { throw new HttpError(400, 'Lista de imagens inválida.'); }
  }
  if (!Array.isArray(lista)) throw new HttpError(400, 'Lista de imagens inválida.');
  return lista.map((v) => inteiro(v, 'ID de imagem'));
}

module.exports = { texto, inteiro, email, senha, booleano, opcao, listaDeInteiros };
