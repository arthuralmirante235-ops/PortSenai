import { useState } from 'react';
import { api, urlImagem } from '../api.js';
import { useCarregar, Estado, Vazio, Confirmar } from '../ui.jsx';

export default function Imagens() {
  const { dados, recarregar, ...estado } = useCarregar(async () => {
    const [imagens, conteudos] = await Promise.all([api.get('/imagens'), api.get('/conteudos?todos=1')]);
    return { imagens, conteudos };
  });
  const [excluir, setExcluir] = useState(null);
  const [destino, setDestino] = useState('');
  const [arquivos, setArquivos] = useState([]);
  const [msg, setMsg] = useState({ texto: '', erro: false });

  async function enviar(e) {
    e.preventDefault();
    if (!destino) return setMsg({ texto: 'Selecione o conteúdo que receberá as imagens.', erro: true });
    if (arquivos.length === 0) return setMsg({ texto: 'Selecione ao menos uma imagem.', erro: true });
    const corpo = new FormData();
    arquivos.forEach((a) => corpo.append('imagens', a));
    try {
      await api.post(`/conteudos/${destino}/imagens`, corpo);
      setArquivos([]); e.target.reset();
      setMsg({ texto: 'Imagens adicionadas.', erro: false });
      await recarregar();
    } catch (err) { setMsg({ texto: err.message, erro: true }); }
  }

  async function apagar() {
    const i = excluir; setExcluir(null);
    try { await api.del(`/imagens/${i.id}`); setMsg({ texto: 'Imagem excluída.', erro: false }); await recarregar(); }
    catch (err) { setMsg({ texto: err.message, erro: true }); }
  }

  return (
    <>
      <h1>Imagens</h1>
      <Estado {...estado} recarregar={recarregar}>
        {dados && (
          <>
            <form className="formulario linha" onSubmit={enviar}>
              <label>Conteúdo
                <select value={destino} onChange={(e) => setDestino(e.target.value)}>
                  <option value="">Selecione</option>
                  {dados.conteudos.map((c) => <option key={c.id} value={c.id}>{c.titulo}</option>)}
                </select>
              </label>
              <label>Imagens<input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e) => setArquivos([...e.target.files])} /></label>
              <button className="btn primario">Enviar imagens</button>
            </form>
            {msg.texto && <p className={msg.erro ? 'erro' : 'aviso'} role={msg.erro ? 'alert' : 'status'}>{msg.texto}</p>}
            {dados.imagens.length === 0 ? <Vazio>Nenhuma imagem enviada ainda.</Vazio> : (
              <div className="miniaturas grandes">
                {dados.imagens.map((i) => (
                  <figure key={i.id}>
                    <img src={urlImagem(i.arquivo)} alt={`Imagem de ${i.conteudo_titulo}`} loading="lazy" />
                    <figcaption>{i.conteudo_titulo}</figcaption>
                    <button className="btn perigo" onClick={() => setExcluir(i)}>Excluir</button>
                  </figure>
                ))}
              </div>
            )}
          </>
        )}
      </Estado>
      {excluir && <Confirmar titulo="Excluir imagem?" texto="A imagem será removida do conteúdo e apagada do servidor." onCancelar={() => setExcluir(null)} onConfirmar={apagar} />}
    </>
  );
}
