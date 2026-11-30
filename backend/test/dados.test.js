const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'portsenai-'));
process.env.DATA_DIR = tmp;
process.env.UPLOADS_DIR = path.join(tmp, 'uploads');

const Materia = require('../src/models/materiaModel');
const Categoria = require('../src/models/categoriaModel');
const Conteudo = require('../src/models/conteudoModel');
const Aluno = require('../src/models/alunoModel');
const Usuario = require('../src/models/usuarioModel');
const Servico = require('../src/services/conteudoService');
const Senha = require('../src/services/senhaService');

const arquivo = (nome) => {
  fs.writeFileSync(path.join(process.env.UPLOADS_DIR, nome), 'x');
  return { filename: nome };
};
const existe = (nome) => fs.existsSync(path.join(process.env.UPLOADS_DIR, nome));

test('senha: hash seguro e verificação', () => {
  const h = Senha.gerarHash('segredo123');
  assert.ok(h.startsWith('scrypt$'));
  assert.notStrictEqual(h, Senha.gerarHash('segredo123')); // salt diferente
  assert.ok(Senha.verificar('segredo123', h));
  assert.ok(!Senha.verificar('errada', h));
});

test('aluno: existe um único registro e é editável', () => {
  assert.strictEqual(Aluno.obter().id, 1);
  Aluno.atualizar({ nome: 'Teste', apresentacao: '', curso: '', turma: '', email: '', foto: null });
  assert.strictEqual(Aluno.obter().nome, 'Teste');
});

test('usuário: permissão inválida é rejeitada pelo banco; e-mail é único', () => {
  Usuario.criar({ nome: 'A', email: 'a@a.com', senhaHash: 'h', permissao: 'editor' });
  assert.throws(() => Usuario.criar({ nome: 'B', email: 'b@b.com', senhaHash: 'h', permissao: 'admin' }));
  assert.throws(() => Usuario.criar({ nome: 'C', email: 'a@a.com', senhaHash: 'h', permissao: 'leitor' }));
});

test('matéria: instituição obrigatória, nome único por instituição', () => {
  const cat = Categoria.criar({ nome: 'Tecnologia', descricao: '' });
  Materia.criar({ nome: 'Informática', instituicao: 'SENAI', categoriaId: cat });
  Materia.criar({ nome: 'Informática', instituicao: 'SESI', categoriaId: null }); // permitido
  assert.throws(() => Materia.criar({ nome: 'Informática', instituicao: 'SENAI', categoriaId: null }));
  assert.throws(() => Materia.criar({ nome: 'X', instituicao: 'OUTRA', categoriaId: null }));
  assert.strictEqual(Materia.listar({ instituicao: 'SENAI' }).length, 1);
  assert.strictEqual(Materia.listar().length, 2);
});

test('conteúdo: criar com imagens, publicar/despublicar, filtros', () => {
  const m = Materia.listar({ instituicao: 'SENAI' })[0];
  const c = Servico.criar(
    { titulo: 'Intro', descricao: 'd', atividades: '', reflexao: '', materiaId: m.id, publicado: false },
    [arquivo('a.png'), arquivo('b.png')],
  );
  assert.strictEqual(c.imagens.length, 2);
  assert.strictEqual(c.publicado, false);
  assert.strictEqual(Conteudo.listar({ materiaId: m.id }).length, 0); // visitante não vê rascunho
  assert.strictEqual(Conteudo.listar({ materiaId: m.id, incluirNaoPublicados: true }).length, 1);
  Conteudo.definirPublicacao(c.id, true);
  const lista = Conteudo.listar({ instituicao: 'SENAI' });
  assert.strictEqual(lista.length, 1);
  assert.strictEqual(lista[0].capa, 'a.png');
  assert.strictEqual(Materia.buscar(m.id).total_publicados, 1);
});

test('conteúdo: editar remove imagem do banco e do disco, adiciona nova', () => {
  const c = Conteudo.listar({ incluirNaoPublicados: true })[0];
  const antes = Conteudo.buscar(c.id);
  const remover = antes.imagens[0];
  const novo = Servico.atualizar(c.id,
    { titulo: 'Intro 2', descricao: '', atividades: '', reflexao: '', materiaId: c.materia_id, publicado: true },
    [arquivo('c.png')], [remover.id]);
  assert.strictEqual(novo.titulo, 'Intro 2');
  assert.strictEqual(novo.imagens.length, 2);
  assert.ok(!existe(remover.arquivo));
  assert.ok(existe('c.png'));
});

test('matéria com conteúdo não pode ser excluída (RESTRICT)', () => {
  const m = Materia.listar({ instituicao: 'SENAI' })[0];
  assert.strictEqual(Materia.contarConteudos(m.id), 1);
  assert.throws(() => Materia.remover(m.id));
});

test('conteúdo: excluir apaga imagens (banco e disco); depois a matéria pode ser excluída', () => {
  const c = Conteudo.listar({ incluirNaoPublicados: true })[0];
  const arquivos = Conteudo.buscar(c.id).imagens.map((i) => i.arquivo);
  Servico.remover(c.id);
  assert.strictEqual(Conteudo.buscar(c.id), undefined);
  arquivos.forEach((a) => assert.ok(!existe(a)));
  assert.strictEqual(Materia.remover(c.materia_id), 1);
});

test('categoria: excluir mantém matérias (sem categoria)', () => {
  const cat = Categoria.listar()[0];
  const sesi = Materia.listar({ instituicao: 'SESI' })[0];
  const m = Materia.criar({ nome: 'Redes', instituicao: 'SESI', categoriaId: cat.id });
  Categoria.remover(cat.id);
  assert.strictEqual(Materia.buscar(m).categoria_id, null);
  assert.ok(sesi);
});
