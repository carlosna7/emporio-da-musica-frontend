import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowUp, BookOpen, Github, Headset, Package, RotateCcw, Search, Tag } from 'lucide-react';
import './style.css';

// O GitHub redireciona o endereço antigo depois que o repositório muda de nome.
const REPO_AGENTE = 'https://github.com/carlosna7/emporio-da-musica-backend';
const REPO_INTERFACE = 'https://github.com/carlosna7/emporio-da-musica-frontend';

const SUGESTOES = [
  'Quais ukuleles vocês têm até R$ 500?',
  'Quanto fica o Yamaha F310 no PIX?',
  'Tem algum instrumento em promoção?',
  'Vocês abrem no sábado?',
  'Quero saber do meu pedido 5',
];

// Nomes que a pessoa entende no lugar dos nomes das funções do backend.
const FERRAMENTAS = {
  buscar_produtos: { rotulo: 'Catálogo', Icone: Search },
  detalhes_produto: { rotulo: 'Ficha do produto', Icone: Tag },
  consultar_pedido: { rotulo: 'Pedido', Icone: Package },
  consultar_politica: { rotulo: 'Políticas da loja', Icone: BookOpen },
  encaminhar_atendente: { rotulo: 'Atendente humano', Icone: Headset },
};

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

function Chat({ entradaRef }) {
  const [conversa, setConversa] = useState(lerConversa);
  const [rascunho, setRascunho] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [vibrando, setVibrando] = useState(false);
  const fim = useRef(null);
  const { mensagens } = conversa;

  useEffect(() => { fim.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }); }, [mensagens, enviando]);
  useEffect(() => { try { localStorage.setItem(CHAVE, JSON.stringify(conversa)); } catch {} }, [conversa]);
  useEffect(() => {
    const ouvir = (e) => enviar(e.detail);
    window.addEventListener('emilio:perguntar', ouvir);
    return () => window.removeEventListener('emilio:perguntar', ouvir);
  });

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
    <section className="chat" aria-label="Conversa com o Emilio">
      <header className="chat-topo">
        <div>
          <h2>Emilio</h2>
          <p>Atendente da Empório da Música</p>
        </div>
        <button className="nova" onClick={() => setConversa(conversaNova())} disabled={enviando || mensagens.length === 0}>
          <RotateCcw size={15} aria-hidden="true" />Nova conversa
        </button>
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
        <label htmlFor="mensagem" className="sr">Sua mensagem</label>
        <textarea
          id="mensagem"
          ref={entradaRef}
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

function App() {
  const entradaRef = useRef(null);
  const perguntar = (texto) => {
    window.dispatchEvent(new CustomEvent('emilio:perguntar', { detail: texto }));
    entradaRef.current?.focus();
  };

  return (
    <div className="pagina">
      <header className="barra">
        <a className="marca" href="/">chatbot-ai</a>
        <nav className="links">
          <a href={REPO_AGENTE} target="_blank" rel="noreferrer"><Github size={16} aria-hidden="true" />Código do agente</a>
          <a href={REPO_INTERFACE} target="_blank" rel="noreferrer"><Github size={16} aria-hidden="true" />Código da interface</a>
        </nav>
      </header>

      <main className="grade">
        <aside className="lateral">
          <h1>Um atendente que consulta a loja antes de responder.</h1>
          <p className="lead">
            O Emilio atende a Empório da Música, uma loja fictícia de instrumentos em Campo Grande, MS.
            Ele busca no catálogo, confere estoque e promoções, lê as políticas da loja e verifica pedidos.
            Embaixo de cada resposta aparece o que ele consultou.
          </p>

          <h3>Experimente perguntar</h3>
          <ul className="sugestoes">
            {SUGESTOES.map((s) => (
              <li key={s}><button onClick={() => perguntar(s)}>{s}</button></li>
            ))}
          </ul>

          <div className="dica">
            <strong>Para testar pedidos:</strong> use o pedido 5 com o e-mail rafael.pereira@jmail.com.
            Os clientes e pedidos são fictícios.
          </div>

          <h3>Como ele funciona</h3>
          <ul className="como">
            <li><strong>Ferramentas próprias:</strong> um loop de raciocínio escolhe entre cinco funções, sem framework de agente.</li>
            <li><strong>Preços no código:</strong> descontos de PIX e promoções são calculados no Python, não pelo modelo.</li>
            <li><strong>Dados protegidos:</strong> só mostra um pedido depois de conferir o e-mail ou telefone da compra.</li>
            <li><strong>Passa a vez:</strong> encaminha para uma pessoa quando o caso pede.</li>
            <li><strong>Medido:</strong> 25 casos de avaliação automática comparam modelos em acerto, custo e tempo.</li>
          </ul>
        </aside>

        <Chat entradaRef={entradaRef} />
      </main>

      <footer className="rodape">
        Feito por <a href="https://github.com/carlosna7" target="_blank" rel="noreferrer">Carlos Eduardo</a> com Python, FastAPI, React e Vercel.
      </footer>
    </div>
  );
}

createRoot(document.getElementById('root')).render(<App />);
