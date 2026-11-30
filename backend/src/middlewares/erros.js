const multer = require('multer');
const { HttpError } = require('../util/http');
const { removerArquivosEnviados } = require('../services/arquivoService');

module.exports = function tratarErros(erro, req, res, next) {
  // Se a requisição falhou depois do upload, apaga os arquivos já gravados.
  removerArquivosEnviados([...(req.files || []), ...(req.file ? [req.file] : [])]);

  if (erro instanceof HttpError) return res.status(erro.status).json({ erro: erro.message });
  if (erro instanceof multer.MulterError) {
    const mensagens = {
      LIMIT_FILE_SIZE: 'A imagem é maior que 5 MB.',
      LIMIT_FILE_COUNT: 'Envie no máximo 10 imagens por vez.',
      LIMIT_UNEXPECTED_FILE: 'Campo de arquivo inesperado.',
    };
    return res.status(400).json({ erro: mensagens[erro.code] || 'Falha no envio do arquivo.' });
  }
  if (erro.type === 'entity.parse.failed') return res.status(400).json({ erro: 'JSON inválido.' });
  if (/UNIQUE constraint/.test(erro.message || '')) return res.status(409).json({ erro: 'Já existe um registro com esses dados.' });
  console.error(erro);
  res.status(500).json({ erro: 'Erro interno do servidor.' });
};
