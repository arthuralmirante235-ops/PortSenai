const fs = require('fs');
const path = require('path');
const { UPLOADS_DIR } = require('../config/env');

// Remove um arquivo de upload. path.basename impede sair da pasta de uploads.
function removerArquivo(nome) {
  if (!nome) return;
  try {
    fs.unlinkSync(path.join(UPLOADS_DIR, path.basename(nome)));
  } catch (erro) {
    if (erro.code !== 'ENOENT') console.error('Falha ao remover arquivo:', nome, erro.message);
  }
}

function removerArquivosEnviados(arquivos = []) {
  arquivos.forEach((f) => removerArquivo(f.filename));
}

module.exports = { removerArquivo, removerArquivosEnviados };
