// Cria (ou promove) o primeiro editor. Uso: npm run criar-editor -- "Nome" email@exemplo.com senha-com-8-ou-mais
const Usuario = require('../src/models/usuarioModel');
const Senha = require('../src/services/senhaService');
const V = require('../src/util/validar');

const [nome, email, senha] = process.argv.slice(2);
if (!nome || !email || !senha) {
  console.error('Uso: npm run criar-editor -- "Nome" email@exemplo.com senha');
  process.exit(1);
}
try {
  const dados = {
    nome: V.texto(nome, 'Nome', { obrigatorio: true, min: 2, max: 100 }),
    email: V.email(email),
    senhaHash: Senha.gerarHash(V.senha(senha)),
    permissao: 'editor',
  };
  if (Usuario.buscarPorEmail(dados.email)) throw new Error('Já existe um usuário com este e-mail.');
  Usuario.criar(dados);
  console.log(`Editor criado: ${dados.email}`);
} catch (erro) {
  console.error('Erro:', erro.message);
  process.exit(1);
}
