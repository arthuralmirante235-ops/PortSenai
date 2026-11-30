# PortSenai

Portfólio acadêmico (SESI e SENAI) com frontend React, API Node/Express e banco SQLite.

## Requisitos
Node.js 20 ou mais novo (recomendado 22). O banco usa `better-sqlite3`; se ele não instalar, o backend usa o SQLite embutido do Node 22.5+.

## Como rodar (desenvolvimento)

**Terminal 1: backend**
```
cd backend
npm install
npm run criar-editor -- "Seu Nome" seu@email.com suasenha123
npm run dev
```
A API sobe em http://localhost:3001. O banco (`backend/data/portsenai.db`) e a pasta `backend/uploads` são criados sozinhos.

**Terminal 2: frontend**
```
cd frontend
npm install
npm run dev
```
Abra http://localhost:5173 e entre em **Entrar** com o editor criado acima.

## Primeiros passos no painel
1. **Perfil do aluno**: nome, apresentação, curso, turma, foto.
2. **Matérias**: crie categorias (aparecem na página inicial) e matérias, escolhendo SESI ou SENAI.
3. **Conteúdos**: crie conteúdos com imagens e marque "Publicar este conteúdo".

## Produção
```
cd frontend && npm run build
cd ../backend && JWT_SECRET="uma-frase-longa-e-secreta" npm start
```
O backend serve o site compilado e a API juntos em http://localhost:3001.

## Testes
`cd backend && npm test` (camada de dados: banco, regras de exclusão e arquivos).

## API
| Recurso | Rotas | Acesso |
|---|---|---|
| Auth | `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/senha` | login público; demais logado |
| Usuários | `GET/POST /api/usuarios`, `GET/PUT/DELETE /api/usuarios/:id` | editor |
| Aluno | `GET /api/aluno` / `PUT /api/aluno` | público / editor |
| Categorias | `GET /api/categorias` / `POST, PUT /:id, DELETE /:id` | público / editor |
| Matérias | `GET /api/materias?instituicao=SESI`, `GET /:id` / `POST, PUT /:id, DELETE /:id` | público / editor |
| Conteúdos | `GET /api/conteudos?materia_id=&instituicao=`, `GET /:id` | público (só publicados; editor vê rascunhos com `todos=1`) |
| | `POST`, `PUT /:id`, `PATCH /:id/publicacao`, `DELETE /:id`, `POST /:id/imagens` | editor |
| Imagens | `GET /api/imagens`, `DELETE /api/imagens/:id` | editor |

## Regras implementadas
- Não existe cadastro público: só o editor cria contas.
- Ninguém altera a própria permissão ou exclui a própria conta; um usuário removido ou rebaixado perde o acesso na hora.
- Senhas com hash scrypt e salt; login limitado a 10 tentativas por IP a cada 15 min.
- Matéria com conteúdos não pode ser excluída; excluir categoria mantém as matérias.
- Excluir conteúdo ou imagem também apaga os arquivos do disco.
- Uploads: JPG, PNG, WEBP ou GIF, até 5 MB, nome gerado pelo servidor.
