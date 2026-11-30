import { useEffect, useState } from 'react';
import { api, urlImagem } from '../api.js';
import { useCarregar, Estado } from '../ui.jsx';

export default function Perfil() {
  const { dados, ...estado } = useCarregar(() => api.get('/aluno'));
  const [form, setForm] = useState({ nome: '', apresentacao: '', curso: '', turma: '', email: '' });
  const [foto, setFoto] = useState(null);
  const [previa, setPrevia] = useState('');
  const [removerFoto, setRemoverFoto] = useState(false);
  const [msg, setMsg] = useState({ texto: '', erro: false });
  const [senhas, setSenhas] = useState({ senha_atual: '', nova_senha: '' });
  const [msgSenha, setMsgSenha] = useState({ texto: '', erro: false });

  useEffect(() => { if (dados) setForm({ nome: dados.nome, apresentacao: dados.apresentacao, curso: dados.curso, turma: dados.turma, email: dados.email }); }, [dados]);
  useEffect(() => { if (!foto) return undefined; const u = URL.createObjectURL(foto); setPrevia(u); return () => URL.revokeObjectURL(u); }, [foto]);

  async function salvar(e) {
    e.preventDefault();
    if (form.nome.trim().length < 2) return setMsg({ texto: 'Informe o nome do aluno.', erro: true });
    const corpo = new FormData();
    Object.entries(form).forEach(([k, v]) => corpo.append(k, v));
    if (foto) corpo.append('foto', foto);
    if (removerFoto) corpo.append('remover_foto', 'true');
    try { await api.put('/aluno', corpo); setFoto(null); setPrevia(''); setRemoverFoto(false); setMsg({ texto: 'Perfil salvo.', erro: false }); }
    catch (err) { setMsg({ texto: err.message, erro: true }); }
  }

  async function trocarSenha(e) {
    e.preventDefault();
    if (senhas.nova_senha.length < 8) return setMsgSenha({ texto: 'A nova senha deve ter pelo menos 8 caracteres.', erro: true });
    try { await api.put('/auth/senha', senhas); setSenhas({ senha_atual: '', nova_senha: '' }); setMsgSenha({ texto: 'Senha alterada.', erro: false }); }
    catch (err) { setMsgSenha({ texto: err.message, erro: true }); }
  }

  const campo = (n) => ({ value: form[n], onChange: (e) => setForm({ ...form, [n]: e.target.value }) });
  const fotoAtual = previa || (!removerFoto && dados?.foto ? urlImagem(dados.foto) : '');

  return (
    <>
      <h1>Perfil do aluno</h1>
      <Estado {...estado}>
        <form className="formulario" onSubmit={salvar} noValidate>
          <label>Nome<input {...campo('nome')} maxLength={100} /></label>
          <label>Apresentação<textarea rows={4} {...campo('apresentacao')} maxLength={2000} /></label>
          <label>Curso<input {...campo('curso')} maxLength={100} placeholder="Ex.: Técnico em Informática" /></label>
          <label>Turma<input {...campo('turma')} maxLength={50} /></label>
          <label>E-mail de contato<input type="email" {...campo('email')} /></label>
          <fieldset>
            <legend>Foto de perfil</legend>
            {fotoAtual && <div className="miniaturas"><figure><img src={fotoAtual} alt="Foto atual" /></figure></div>}
            <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => { setFoto(e.target.files[0] || null); setRemoverFoto(false); }} aria-label="Escolher foto" />
            {dados?.foto && !foto && <label className="marcar"><input type="checkbox" checked={removerFoto} onChange={(e) => setRemoverFoto(e.target.checked)} /> Remover foto atual</label>}
          </fieldset>
          {msg.texto && <p className={msg.erro ? 'erro' : 'aviso'} role={msg.erro ? 'alert' : 'status'}>{msg.texto}</p>}
          <div className="acoes"><button className="btn primario">Salvar perfil</button></div>
        </form>
      </Estado>

      <h2>Alterar minha senha</h2>
      <form className="formulario linha" onSubmit={trocarSenha} noValidate>
        <label>Senha atual<input type="password" value={senhas.senha_atual} onChange={(e) => setSenhas({ ...senhas, senha_atual: e.target.value })} autoComplete="current-password" /></label>
        <label>Nova senha<input type="password" value={senhas.nova_senha} onChange={(e) => setSenhas({ ...senhas, nova_senha: e.target.value })} autoComplete="new-password" /></label>
        <button className="btn">Alterar senha</button>
      </form>
      {msgSenha.texto && <p className={msgSenha.erro ? 'erro' : 'aviso'} role={msgSenha.erro ? 'alert' : 'status'}>{msgSenha.texto}</p>}
    </>
  );
}
