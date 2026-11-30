import { useEffect, useState, useCallback, useRef } from 'react';

// Carrega dados da API e expõe estado de carregamento/erro.
export function useCarregar(funcao, deps = []) {
  const [estado, setEstado] = useState({ dados: null, erro: '', carregando: true });
  const carregar = useCallback(() => {
    setEstado((e) => ({ ...e, carregando: true, erro: '' }));
    return funcao()
      .then((dados) => setEstado({ dados, erro: '', carregando: false }))
      .catch((erro) => setEstado({ dados: null, erro: erro.message, carregando: false }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  useEffect(() => { carregar(); }, [carregar]);
  return { ...estado, recarregar: carregar };
}

export function Estado({ carregando, erro, recarregar, children }) {
  if (carregando) return <p className="estado" role="status">Carregando…</p>;
  if (erro) {
    return (
      <div className="estado" role="alert">
        <p>{erro}</p>
        {recarregar && <button className="btn" onClick={recarregar}>Tentar de novo</button>}
      </div>
    );
  }
  return children;
}

export function Vazio({ children }) {
  return <p className="vazio">{children}</p>;
}

export function Confirmar({ titulo, texto, rotulo = 'Excluir', onConfirmar, onCancelar }) {
  const cancelar = useRef(null);
  useEffect(() => {
    cancelar.current?.focus();
    const esc = (e) => e.key === 'Escape' && onCancelar();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onCancelar]);
  return (
    <div className="fundo-modal" onClick={onCancelar}>
      <div className="modal" role="alertdialog" aria-modal="true" aria-labelledby="modal-titulo" onClick={(e) => e.stopPropagation()}>
        <h2 id="modal-titulo">{titulo}</h2>
        <p>{texto}</p>
        <div className="acoes">
          <button className="btn" ref={cancelar} onClick={onCancelar}>Cancelar</button>
          <button className="btn perigo" onClick={onConfirmar}>{rotulo}</button>
        </div>
      </div>
    </div>
  );
}

export const dataBr = (s) => (s ? new Date(`${s.replace(' ', 'T')}Z`).toLocaleDateString('pt-BR') : '');
export const resumo = (t, n = 140) => (t.length > n ? `${t.slice(0, n).trimEnd()}…` : t);
