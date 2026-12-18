import React, { useEffect, useRef, useState } from 'react';
import { ArrowUp, BookOpen, Headset, Maximize2, Package, RotateCcw, Search, Tag, X } from 'lucide-react';

// Nomes que a pessoa entende no lugar dos nomes das funções do backend.
const FERRAMENTAS = {
  buscar_produtos: { rotulo: 'Catálogo', Icone: Search },
  detalhes_produto: { rotulo: 'Ficha do produto', Icone: Tag },
  consultar_pedido: { rotulo: 'Pedido', Icone: Package },
  consultar_politica: { rotulo: 'Políticas da loja', Icone: BookOpen },
  encaminhar_atendente: { rotulo: 'Atendente humano', Icone: Headset },
};

// A conversa fica no navegador e é a mesma no balão da loja e na página de atendimento.
const CHAVE = 'emilio-conversa-v2';
const ERRO = 'O atendimento não respondeu agora. Envie a mensagem de novo em alguns segundos.';
const conversaNova = () => ({ mensagens: [], historico: [], conversaId: null });

function lerConversa() {
  try {
    const c = JSON.parse(localStorage.getItem(CHAVE));
    if (Array.isArray(c?.mensagens) && Array.isArray(c?.historico)) return c;
  } catch {}
  return conversaNova();
}

// Markdown mínimo e seguro: negrito, listas com "-" e quebras de linha, sem HTML injetado.
function Inline({ texto }) {
  return texto.split(/(\*\*[^*]+\*\*)/g).map((parte, i) =>
    parte.startsWith('**') && parte.endsWith('**') ? <strong key={i}>{parte.slice(2, -2)}</strong> : parte,
  );
}
function Texto({ texto }) {
  const blocos = [];
  for (const linha of texto.split('\n')) {
    const item = linha.match(/^\s*[-•*]\s+(.*)/);
    const ultimo = blocos[blocos.length - 1];
    if (item) {
      if (ultimo?.tipo === 'lista') ultimo.itens.push(item[1]);
      else blocos.push({ tipo: 'lista', itens: [item[1]] });
    } else if (linha.trim()) {
      blocos.push({ tipo: 'p', texto: linha });
    }
  }
  return blocos.map((b, i) =>
    b.tipo === 'lista' ? (
      <ul key={i}>{b.itens.map((t, j) => <li key={j}><Inline texto={t} /></li>)}</ul>
    ) : (
      <p key={i}><Inline texto={b.texto} /></p>
    ),
  );
}

const formatoCusto = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 4, maximumFractionDigits: 5 });

function Bastidores({ ferramentas = [], uso }) {
  const unicas = [...new Set(ferramentas)];
  return (
    <div className="bastidores" aria-label="O que o Emilio consultou">
      {unicas.length === 0 ? (
        <span className="consulta consulta-vazia">Respondeu sem consultar dados</span>
      ) : (
        unicas.map((nome) => {
          const { rotulo, Icone } = FERRAMENTAS[nome] ?? { rotulo: nome, Icone: Search };
          return <span className="consulta" key={nome}><Icone size={13} aria-hidden="true" />{rotulo}</span>;
        })
      )}
      {uso && (
        <span className="medida">
          {(uso.input_tokens + uso.output_tokens).toLocaleString('pt-BR')} tokens
          {uso.custo_usd != null && <>, US$ {formatoCusto.format(uso.custo_usd)}</>}
        </span>
      )}
    </div>
  );
}

function Cordas({ vibrando }) {
  const espessuras = [0.8, 1.1, 1.5, 2, 2.5, 3];
  return (
    <svg className={'cordas' + (vibrando ? ' vibrando' : '')} viewBox="0 0 600 64" preserveAspectRatio="none" aria-hidden="true">
      {espessuras.map((e, i) => (
        <line key={i} x1="0" x2="600" y1={8 + i * 9.6} y2={8 + i * 9.6} strokeWidth={e} vectorEffect="non-scaling-stroke" style={{ animationDelay: `${i * 35}ms` }} />
      ))}
    </svg>
  );
}

// Outras partes da página pedem uma pergunta ao chat com este evento.
export const perguntarAoEmilio = (texto) => window.dispatchEvent(new CustomEvent('emilio:perguntar', { detail: texto }));

export function Chat({ compacto = false, aoFechar }) {
  const [conversa, setConversa] = useState(lerConversa);
  const [rascunho, setRascunho] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [vibrando, setVibrando] = useState(false);
  const fim = useRef(null);
  const entrada = useRef(null);
  const { mensagens } = conversa;

  useEffect(() => { fim.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [mensagens, enviando]);
  useEffect(() => { try { localStorage.setItem(CHAVE, JSON.stringify(conversa)); } catch {} }, [conversa]);
  useEffect(() => {
    const ouvir = (e) => { enviar(e.detail); entrada.current?.focus(); };
    window.addEventListener('emilio:perguntar', ouvir);
    return () => window.removeEventListener('emilio:perguntar', ouvir);
  });
  useEffect(() => { if (compacto) entrada.current?.focus(); }, [compacto]);

  async function enviar(texto) {
    const valor = (texto ?? rascunho).trim();
    if (!valor || enviando) return;
    setRascunho('');
    setEnviando(true);
    setConversa((c) => ({ ...c, mensagens: [...c.mensagens, { de: 'cliente', texto: valor }] }));
    try {
      const r = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mensagem: valor,
          historico: conversa.historico.slice(-40),
          ...(conversa.conversaId && { conversa_id: conversa.conversaId }),
        }),
      });
      if (!r.ok) throw new Error(String(r.status));
      const d = await r.json();
      setConversa((c) => ({
        mensagens: [...c.mensagens, { de: 'emilio', texto: d.resposta, ferramentas: d.ferramentas, uso: d.uso, erro: d.status === 'erro_llm' }],
        historico: [...c.historico, ...d.historico],
        conversaId: d.conversa_id,
      }));
      setVibrando(true);
      setTimeout(() => setVibrando(false), 900);
    } catch {
      setConversa((c) => ({ ...c, mensagens: [...c.mensagens, { de: 'emilio', texto: ERRO, erro: true }] }));
    } finally {
      setEnviando(false);
    }
  }

  function aoDigitar(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); enviar(); }
  }

  return (
    <section className={'chat' + (compacto ? ' chat-compacto' : '')} aria-label="Conversa com o Emilio">
      <header className="chat-topo">
        <div>
          <h2>Emilio</h2>
          <p>Atendente da Empório da Música</p>
        </div>
        <div className="chat-acoes">
          <button className="nova" onClick={() => setConversa(conversaNova())} disabled={enviando || mensagens.length === 0} aria-label="Começar nova conversa" title="Nova conversa">
            <RotateCcw size={15} aria-hidden="true" />{!compacto && 'Nova conversa'}
          </button>
          {compacto && (
            <>
              <a className="nova" href="/atendimento" aria-label="Abrir em tela cheia" title="Abrir em tela cheia"><Maximize2 size={15} aria-hidden="true" /></a>
              <button className="nova" onClick={aoFechar} aria-label="Fechar o chat" title="Fechar"><X size={16} aria-hidden="true" /></button>
            </>
          )}
        </div>
      </header>
      <Cordas vibrando={vibrando} />

      <div className="mensagens" aria-live="polite">
        {mensagens.length === 0 && (
          <div className="vazio">
            <p className="vazio-titulo">Oi! Eu sou o Emilio.</p>
            <p>Pergunte sobre instrumentos, preços, formas de pagamento, entrega ou um pedido. Eu consulto a loja antes de responder.</p>
          </div>
        )}
        {mensagens.map((m, i) => (
          <article key={i} className={'msg msg-' + m.de + (m.erro ? ' msg-erro' : '')}>
            <div className="balao"><Texto texto={m.texto} /></div>
            {m.de === 'emilio' && !m.erro && <Bastidores ferramentas={m.ferramentas} uso={m.uso} />}
          </article>
        ))}
        {enviando && (
          <article className="msg msg-emilio">
            <div className="balao balao-espera"><span className="ponto" /><span className="ponto" /><span className="ponto" /><span className="sr">Consultando a loja</span></div>
          </article>
        )}
        <div ref={fim} />
      </div>

      <form className="compositor" onSubmit={(e) => { e.preventDefault(); enviar(); }}>
        <label htmlFor={compacto ? 'mensagem-balao' : 'mensagem'} className="sr">Sua mensagem</label>
        <textarea
          id={compacto ? 'mensagem-balao' : 'mensagem'}
          ref={entrada}
          rows={1}
          value={rascunho}
          onChange={(e) => setRascunho(e.target.value)}
          onKeyDown={aoDigitar}
          placeholder="Escreva sua pergunta"
          maxLength={1000}
        />
        <button type="submit" className="enviar" disabled={!rascunho.trim() || enviando} aria-label="Enviar mensagem">
          <ArrowUp size={20} aria-hidden="true" />
        </button>
      </form>
    </section>
  );
}
