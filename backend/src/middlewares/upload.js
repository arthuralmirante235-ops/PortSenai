const multer = require('multer');
const crypto = require('crypto');
const { UPLOADS_DIR, TAMANHO_MAX_IMAGEM } = require('../config/env');
const { HttpError } = require('../util/http');

const EXTENSOES = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' };

module.exports = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOADS_DIR),
    // Nome gerado pelo servidor: ignora o nome enviado pelo cliente.
    filename: (req, file, cb) => cb(null, crypto.randomUUID() + EXTENSOES[file.mimetype]),
  }),
  limits: { fileSize: TAMANHO_MAX_IMAGEM, files: 10 },
  fileFilter: (req, file, cb) =>
    EXTENSOES[file.mimetype]
      ? cb(null, true)
      : cb(new HttpError(400, 'Formato de imagem não aceito. Use JPG, PNG, WEBP ou GIF.')),
});
