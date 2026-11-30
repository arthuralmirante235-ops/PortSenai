const { Router } = require('express');
const upload = require('../middlewares/upload');
const limiteLogin = require('../middlewares/limiteLogin');
const { autenticar, autenticarOpcional, editor } = require('../middlewares/auth');
const auth = require('../controllers/authController');
const usuarios = require('../controllers/usuarioController');
const aluno = require('../controllers/alunoController');
const categorias = require('../controllers/categoriaController');
const materias = require('../controllers/materiaController');
const conteudos = require('../controllers/conteudoController');
const imagens = require('../controllers/imagemController');

const r = Router();

// Autenticação (não existe cadastro público: contas são criadas pelo editor)
r.post('/auth/login', limiteLogin, auth.login);
r.get('/auth/me', autenticar, auth.me);
r.put('/auth/senha', autenticar, auth.alterarSenha);

// Usuários (somente editor)
r.get('/usuarios', editor, usuarios.listar);
r.get('/usuarios/:id', editor, usuarios.buscar);
r.post('/usuarios', editor, usuarios.criar);
r.put('/usuarios/:id', editor, usuarios.atualizar);
r.delete('/usuarios/:id', editor, usuarios.remover);

// Aluno (leitura pública, edição só do editor)
r.get('/aluno', aluno.obter);
r.put('/aluno', editor, upload.single('foto'), aluno.atualizar);

// Categorias
r.get('/categorias', categorias.listar);
r.post('/categorias', editor, categorias.criar);
r.put('/categorias/:id', editor, categorias.atualizar);
r.delete('/categorias/:id', editor, categorias.remover);

// Matérias
r.get('/materias', materias.listar);
r.get('/materias/:id', materias.buscar);
r.post('/materias', editor, materias.criar);
r.put('/materias/:id', editor, materias.atualizar);
r.delete('/materias/:id', editor, materias.remover);

// Conteúdos (visitantes só veem publicados)
r.get('/conteudos', autenticarOpcional, conteudos.listar);
r.get('/conteudos/:id', autenticarOpcional, conteudos.buscar);
r.post('/conteudos', editor, upload.array('imagens', 10), conteudos.criar);
r.put('/conteudos/:id', editor, upload.array('imagens', 10), conteudos.atualizar);
r.patch('/conteudos/:id/publicacao', editor, conteudos.publicacao);
r.delete('/conteudos/:id', editor, conteudos.remover);
r.post('/conteudos/:id/imagens', editor, upload.array('imagens', 10), imagens.adicionar);

// Imagens
r.get('/imagens', editor, imagens.listar);
r.delete('/imagens/:id', editor, imagens.remover);

module.exports = r;
