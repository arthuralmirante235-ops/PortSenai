const { db } = require('../config/database');

module.exports = {
  obter: () => db.prepare('SELECT * FROM aluno WHERE id = 1').get(),
  atualizar({ nome, apresentacao, curso, turma, email, foto }) {
    db.prepare('UPDATE aluno SET nome = ?, apresentacao = ?, curso = ?, turma = ?, email = ?, foto = ? WHERE id = 1')
      .run(nome, apresentacao, curso, turma, email, foto);
  },
};
