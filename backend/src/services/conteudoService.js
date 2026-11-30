const { transacao } = require('../config/database');
const Conteudo = require('../models/conteudoModel');
const Imagem = require('../models/imagemModel');
const { removerArquivo } = require('./arquivoService');
const { HttpError } = require('../util/http');

function criar(dados, arquivos = []) {
  return transacao(() => {
    const id = Conteudo.criar(dados);
    arquivos.forEach((f, i) => Imagem.criar({ conteudoId: id, arquivo: f.filename, ordem: i }));
    return Conteudo.buscar(id);
  });
}

function atualizar(id, dados, arquivos = [], idsParaRemover = []) {
  const atual = Conteudo.buscar(id);
  if (!atual) throw new HttpError(404, 'Conteúdo não encontrado.');
  const paraRemover = atual.imagens.filter((i) => idsParaRemover.includes(i.id));

  const resultado = transacao(() => {
    Conteudo.atualizar(id, dados);
    paraRemover.forEach((i) => Imagem.remover(i.id));
    const base = Imagem.proximaOrdem(id);
    arquivos.forEach((f, k) => Imagem.criar({ conteudoId: id, arquivo: f.filename, ordem: base + k }));
    return Conteudo.buscar(id);
  });
  // Só apaga os arquivos depois que o banco confirmou a alteração.
  paraRemover.forEach((i) => removerArquivo(i.arquivo));
  return resultado;
}

function remover(id) {
  const atual = Conteudo.buscar(id);
  if (!atual) throw new HttpError(404, 'Conteúdo não encontrado.');
  Conteudo.remover(id); // imagens saem do banco por ON DELETE CASCADE
  atual.imagens.forEach((i) => removerArquivo(i.arquivo));
}

function adicionarImagens(conteudoId, arquivos) {
  if (!Conteudo.buscar(conteudoId)) throw new HttpError(404, 'Conteúdo não encontrado.');
  return transacao(() => {
    const base = Imagem.proximaOrdem(conteudoId);
    arquivos.forEach((f, k) => Imagem.criar({ conteudoId, arquivo: f.filename, ordem: base + k }));
    return Conteudo.buscar(conteudoId);
  });
}

function removerImagem(id) {
  const imagem = Imagem.buscar(id);
  if (!imagem) throw new HttpError(404, 'Imagem não encontrada.');
  Imagem.remover(id);
  removerArquivo(imagem.arquivo);
}

module.exports = { criar, atualizar, remover, adicionarImagens, removerImagem };
