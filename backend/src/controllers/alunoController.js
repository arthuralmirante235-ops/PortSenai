const Aluno = require('../models/alunoModel');
const V = require('../util/validar');
const { removerArquivo } = require('../services/arquivoService');

module.exports = {
  obter: (req, res) => res.json(Aluno.obter()),

  atualizar(req, res) {
    const atual = Aluno.obter();
    let foto = atual.foto;
    if (req.file) foto = req.file.filename;
    else if (V.booleano(req.body.remover_foto)) foto = null;

    Aluno.atualizar({
      nome: V.texto(req.body.nome, 'Nome', { obrigatorio: true, min: 2, max: 100 }),
      apresentacao: V.texto(req.body.apresentacao, 'Apresentação', { max: 2000 }),
      curso: V.texto(req.body.curso, 'Curso', { max: 100 }),
      turma: V.texto(req.body.turma, 'Turma', { max: 50 }),
      email: req.body.email ? V.email(req.body.email) : '',
      foto,
    });
    if (atual.foto && atual.foto !== foto) removerArquivo(atual.foto);
    res.json(Aluno.obter());
  },
};
