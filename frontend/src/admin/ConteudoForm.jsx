import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api, urlImagem } from '../api.js';
import { useCarregar, Estado } from '../ui.jsx';

const TIPOS = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const MAX = 5 * 1024 * 1024;
const VAZIO = { titulo: '', descricao: '', atividades: '', reflexao: '', materia_id: '', publicado: false };

export default function ConteudoForm() {
  const { id } = useParams();
  const navegar = useNavigate();
  const { dados, ...estado } = useCarregar(async () => {
    const [materias, conteudo] = await Promise.all([api.get('/materias'), id ? api.get(`/conteudos/${id}`) : null]);
    return { materias, conteudo };
  }, [id]);

  const [form, setForm] = useState(VAZIO);
  const [existentes, setExistentes] = useState([]);
  const [remover, setRemover] = useState([]);
  const [novas, setNovas] = useState([]); // { arquivo, url }
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    const c = dados?.conteudo;
    if (c) {
      setForm({ titulo: c.titulo, descricao: c.descricao, atividades: c.atividades, reflexao: c.reflexao, materia_id: String(c.materia_id), publicado: c.publicado });
      setExistentes(c.imagens);
    }
  }, [dados]);

  useEffect(() => () => novas.forEach((n) => URL.revokeObjectURL(n.url)), [novas]);

  const campo = (nome) => ({ value: form[nome], onChange: (e) => setForm({ ...form, [nome]: e.target.value }) });

  function escolher(e) {
    const arquivos = [...e.target.files];
    e.target.value = '';
    const ruim = arquivos.find((a) => !TIPOS.includes(a.type) || a.size > MAX);
    if (ruim) return setErro(`“${ruim.name}” não pode ser enviada. Use JPG, PNG, WEBP ou GIF de até 5 MB.`);
    setErro('');
    setNovas([...novas, ...arquivos.map((arquivo) => ({ arquivo, url: URL.createObjectURL(arquivo) }))]);
  }

  async function salvar(e) {
    e.preventDefault();
    if (form.titulo.trim().length < 3) return setErro('O título precisa ter pelo menos 3 caracteres.');
    if (!form.materia_id) return setErro('Selecione a matéria do conteúdo.');
    setErro('');
    setSalvando(true);
    const corpo = new FormData();
    Object.entries({ ...form, publicado: form.publicado ? 'true' : 'false' }).forEach(([k, v]) => corpo.append(k, v));
    corpo.append('remover_imagens', JSON.stringify(remover));
    novas.forEach((n) => corpo.append('imagens', n.arquivo));
    try {
      if (id) await api.put(`/conteudos/${id}`, corpo); else await api.post('/conteudos', corpo);
      navegar('/editor/conteudos');
    } catch (err) {
      setErro(err.message);
      setSalvando(false);
    }
  }

  const porInstituicao = (inst) => (dados?.materias || []).filter((m) => m.instituicao === inst);

  return (
    <>
      <h1>{id ? 'Editar conteúdo' : 'Cadastrar novo conteúdo'}</h1>
      <Estado {...estado}>
        {dados && (
          <form className="formulario" onSubmit={salvar} noValidate>
            {dados.materias.length === 0 && (
              <p className="aviso">Cadastre uma matéria antes de criar conteúdos. <Link to="/editor/materias">Ir para matérias</Link></p>
            )}
            <label>Título do conteúdo<input {...campo('titulo')} maxLength={150} placeholder="Digite um título" /></label>
            <label>Matéria
              <select {...campo('materia_id')}>
                <option value="">Selecione uma matéria</option>
                {['SESI', 'SENAI'].map((inst) => porInstituicao(inst).length > 0 && (
                  <optgroup key={inst} label={inst}>
                    {porInstituicao(inst).map((m) => <option key={m.id} value={m.id}>{m.nome}</option>)}
                  </optgroup>
                ))}
              </select>
            </label>
            <label>Descrição<textarea rows={4} {...campo('descricao')} maxLength={5000} placeholder="Escreva uma descrição" /></label>
            <label>Atividades realizadas<textarea rows={4} {...campo('atividades')} maxLength={5000} /></label>
            <label>Reflexão sobre o aprendizado<textarea rows={4} {...campo('reflexao')} maxLength={5000} /></label>

            <fieldset>
              <legend>Imagens</legend>
              <input type="file" accept={TIPOS.join(',')} multiple onChange={escolher} aria-label="Escolher imagens" />
              <div className="miniaturas">
                {existentes.filter((i) => !remover.includes(i.id)).map((i) => (
                  <figure key={i.id}>
                    <img src={urlImagem(i.arquivo)} alt="" />
                    <button type="button" className="btn perigo" onClick={() => setRemover([...remover, i.id])}>Remover</button>
                  </figure>
                ))}
                {novas.map((n, k) => (
                  <figure key={n.url}>
                    <img src={n.url} alt="" />
                    <figcaption>Prévia (ainda não salva)</figcaption>
                    <button type="button" className="btn" onClick={() => setNovas(novas.filter((_, j) => j !== k))}>Tirar</button>
                  </figure>
                ))}
              </div>
            </fieldset>

            <label className="marcar"><input type="checkbox" checked={form.publicado} onChange={(e) => setForm({ ...form, publicado: e.target.checked })} /> Publicar este conteúdo</label>
            {erro && <p className="erro" role="alert">{erro}</p>}
            <div className="acoes">
              <Link className="btn" to="/editor/conteudos">Cancelar</Link>
              <button className="btn primario" disabled={salvando}>{salvando ? 'Salvando…' : 'Salvar conteúdo'}</button>
            </div>
          </form>
        )}
      </Estado>
    </>
  );
}
