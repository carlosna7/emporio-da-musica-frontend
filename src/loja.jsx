import React, { useEffect, useMemo, useState } from 'react';
import { Clock, CreditCard, MapPin, MessageCircle, Phone, RotateCcw, Search, Truck, X, Mail, Percent, Bot } from 'lucide-react';
import dados from './catalogo.json';
import { Chat, perguntarAoEmilio } from './chat.jsx';
import { Ilustracao } from './ilustracoes.jsx';
import { FOTOS, fotoDe } from './fotos.js';

const reais = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const DESCONTO_PIX = 5;

// Mesmas regras do manual da loja (§3.1) e do backend: promoção não acumula com o desconto do PIX.
function precoDe(produto) {
  const promocional = produto.desconto ? Math.round(produto.preco * (100 - produto.desconto)) / 100 : null;
  const base = promocional ?? produto.preco;
  const pix = promocional ? null : Math.round(produto.preco * (100 - DESCONTO_PIX)) / 100;
  let parcelas = { n: 1, valor: base };
  for (let n = 12; n >= 2; n--) {
    const minimo = n <= 3 ? 50 : n <= 6 ? 80 : 100;
    if (base / n >= minimo) { parcelas = { n, valor: base / n }; break; }
  }
  return { promocional, base, pix, parcelas };
}

const produtos = dados.produtos.filter((p) => p.status !== 'discontinued');
const categorias = dados.categorias
  .map((nome) => ({ nome, total: produtos.filter((p) => p.categoria === nome).length }))
  .filter((c) => c.total > 0);
const ofertas = produtos.filter((p) => p.desconto && p.status === 'active');
const destaque = [...ofertas].sort((a, b) => b.desconto - a.desconto)[0] ?? produtos[0];

const ORDENS = {
  relevancia: { rotulo: 'Mais relevantes', fn: (a, b) => (b.desconto ?? 0) - (a.desconto ?? 0) || b.estoque - a.estoque },
  menor: { rotulo: 'Menor preço', fn: (a, b) => precoDe(a).base - precoDe(b).base },
  maior: { rotulo: 'Maior preço', fn: (a, b) => precoDe(b).base - precoDe(a).base },
};

function Marca({ claro = false }) {
  return (
    <a href="/" className={'logo' + (claro ? ' logo-claro' : '')} aria-label="Empório da Música, página inicial">
      <svg viewBox="0 0 32 32" className="logo-simbolo" aria-hidden="true">
        <rect width="32" height="32" rx="8" />
        <circle cx="16" cy="16" r="7.5" className="boca" />
        <path d="M12.5 4v24" strokeWidth="1" /><path d="M16 4v24" strokeWidth="1.4" /><path d="M19.5 4v24" strokeWidth="1.8" />
      </svg>
      <span>Empório da Música</span>
    </a>
  );
}

function Preco({ produto, grande = false }) {
  const { promocional, pix, parcelas } = precoDe(produto);
  return (
    <div className={'preco' + (grande ? ' preco-grande' : '')}>
      {promocional ? (
        <>
          <span className="preco-de">{reais.format(produto.preco)}</span>
          <span className="preco-por">{reais.format(promocional)}</span>
        </>
      ) : (
        <span className="preco-por">{reais.format(produto.preco)}</span>
      )}
      {pix && <span className="preco-pix">{reais.format(pix)} no PIX</span>}
      {parcelas.n > 1 && <span className="preco-parcela">ou {parcelas.n}x de {reais.format(parcelas.valor)} sem juros</span>}
    </div>
  );
}

function Selo({ produto }) {
  if (produto.status === 'coming_soon') return <span className="selo selo-neutro">Em breve</span>;
  if (produto.estoque === 0) return <span className="selo selo-neutro">Esgotado</span>;
  if (produto.desconto) return <span className="selo selo-oferta">{produto.desconto}% off</span>;
  if (produto.estoque <= 3) return <span className="selo selo-aviso">Últimas unidades</span>;
  return null;
}

// Foto real do instrumento; se a imagem não carregar, volta para o desenho de traço.
function FotoProduto({ produto, className = '' }) {
  const [falhou, setFalhou] = useState(false);
  const foto = fotoDe(produto);
  if (falhou || !foto) return <Ilustracao categoria={produto.categoria} className={className} />;
  return (
    <img
      className={`foto-produto ${className}`}
      src={foto.url}
      alt={produto.nome}
      loading="lazy"
      decoding="async"
      onError={() => setFalhou(true)}
    />
  );
}

function CartaoProduto({ produto, aoPerguntar }) {
  const disponivel = produto.status === 'active' && produto.estoque > 0;
  return (
    <article className="produto">
      <div className="produto-foto">
        <Selo produto={produto} />
        <FotoProduto produto={produto} />
      </div>
      <p className="produto-cat">{produto.categoria}</p>
      <h3 className="produto-nome">{produto.nome}</h3>
      {disponivel ? <Preco produto={produto} /> : <p className="produto-indisponivel">{produto.status === 'coming_soon' ? 'Chega em breve à loja' : 'Sem estoque no momento'}</p>}
      <button className="produto-pergunta" onClick={() => aoPerguntar(`Quero saber mais sobre o ${produto.nome}`)}>
        <MessageCircle size={15} aria-hidden="true" />Perguntar ao Emilio
      </button>
    </article>
  );
}

function BalaoChat({ aberto, setAberto }) {
  const [convite, setConvite] = useState(false);
  useEffect(() => {
    // Um "oi" por visita, alguns segundos depois de abrir a loja, sem abrir o chat inteiro.
    if (sessionStorage.getItem('emilio-convite')) return;
    const t = setTimeout(() => { setConvite(true); sessionStorage.setItem('emilio-convite', '1'); }, 4000);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => { if (aberto) setConvite(false); }, [aberto]);

  return (
    <div className="balao-chat">
      {aberto && <div className="balao-painel"><Chat compacto aoFechar={() => setAberto(false)} /></div>}
      {convite && !aberto && (
        <div className="convite" role="status">
          <button className="convite-fechar" onClick={() => setConvite(false)} aria-label="Fechar aviso"><X size={14} /></button>
          <button className="convite-texto" onClick={() => setAberto(true)}>
            <strong>Oi! Eu sou o Emilio.</strong> Se tiver alguma dúvida sobre instrumentos, preços ou pedidos, fala comigo.
          </button>
        </div>
      )}
      <button className={'fab' + (aberto ? ' fab-aberto' : '')} onClick={() => setAberto(!aberto)} aria-label={aberto ? 'Fechar o chat' : 'Falar com o Emilio'} aria-expanded={aberto}>
        {aberto ? <X size={26} aria-hidden="true" /> : (
          <svg viewBox="0 0 32 32" className="fab-ondas" aria-hidden="true">
            <path d="M5 16h3l2-6 3 13 3-17 3 19 3-14 2 5h3" />
          </svg>
        )}
      </button>
    </div>
  );
}

export function Loja() {
  const [busca, setBusca] = useState('');
  const [categoria, setCategoria] = useState('Todos');
  const [ordem, setOrdem] = useState('relevancia');
  const [limite, setLimite] = useState(12);
  const [chatAberto, setChatAberto] = useState(false);

  const perguntar = (texto) => {
    setChatAberto(true);
    setTimeout(() => perguntarAoEmilio(texto), 60);
  };

  const lista = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return produtos
      .filter((p) => categoria === 'Todos' || p.categoria === categoria)
      .filter((p) => !termo || `${p.nome} ${p.categoria}`.toLowerCase().includes(termo))
      .sort(ORDENS[ordem].fn);
  }, [busca, categoria, ordem]);

  function escolherCategoria(nome) {
    setCategoria(nome);
    setLimite(12);
    document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' });
  }

  return (
    <div className="loja">
      <div className="faixa">
        <span><Truck size={14} aria-hidden="true" />Frete grátis acima de R$ 500 na Grande Campo Grande</span>
        <span><Percent size={14} aria-hidden="true" />5% de desconto no PIX</span>
        <span><CreditCard size={14} aria-hidden="true" />Até 12x sem juros</span>
      </div>

      <header className="topo">
        <div className="topo-linha">
          <Marca />
          <label className="busca">
            <Search size={18} aria-hidden="true" />
            <span className="sr">Buscar no catálogo</span>
            <input
              type="search"
              value={busca}
              onChange={(e) => { setBusca(e.target.value); setLimite(12); }}
              onKeyDown={(e) => e.key === 'Enter' && document.getElementById('catalogo')?.scrollIntoView({ behavior: 'smooth' })}
              placeholder="Buscar violão, guitarra, marca..."
            />
          </label>
          <nav className="topo-acoes">
            <a href="tel:+556733414444"><Phone size={17} aria-hidden="true" /><span>(67) 3341-4444</span></a>
            <a href="/atendimento"><Bot size={17} aria-hidden="true" /><span>Atendimento com IA</span></a>
          </nav>
        </div>
        <nav className="menu" aria-label="Categorias">
          {categorias.map((c) => (
            <button key={c.nome} onClick={() => escolherCategoria(c.nome)} className={categoria === c.nome ? 'ativo' : ''}>{c.nome}</button>
          ))}
          <button onClick={() => document.getElementById('ofertas')?.scrollIntoView({ behavior: 'smooth' })} className="menu-ofertas">Ofertas</button>
        </nav>
      </header>

      <main>
        <section className="vitrine">
          <div className="vitrine-texto">
            <h1>Instrumentos escolhidos por quem toca, em Campo Grande desde 2008.</h1>
            <p>Violões, guitarras, baixos, ukuleles, teclados e baterias de Yamaha, Fender, Takamine, Tagima e outras marcas. Entrega na região em até 3 dias úteis.</p>
            <div className="vitrine-botoes">
              <a href="#catalogo" className="botao botao-claro">Ver o catálogo</a>
              <button className="botao botao-linha" onClick={() => setChatAberto(true)}>Tirar uma dúvida</button>
            </div>
          </div>
          <div className="vitrine-destaque">
            <p className="destaque-rotulo">Maior desconto da semana</p>
            <FotoProduto produto={destaque} className="destaque-desenho" />
            <h2>{destaque.nome}</h2>
            <Preco produto={destaque} grande />
          </div>
        </section>

        <ul className="vantagens">
          <li><Truck size={22} aria-hidden="true" /><div><strong>Frete grátis</strong><span>Acima de R$ 500 na região metropolitana</span></div></li>
          <li><Percent size={22} aria-hidden="true" /><div><strong>5% off no PIX</strong><span>Sobre o preço de tabela</span></div></li>
          <li><CreditCard size={22} aria-hidden="true" /><div><strong>Até 12x sem juros</strong><span>No cartão de crédito</span></div></li>
          <li><RotateCcw size={22} aria-hidden="true" /><div><strong>7 dias para devolver</strong><span>Compras online, por arrependimento</span></div></li>
        </ul>

        {ofertas.length > 0 && (
          <section className="bloco" id="ofertas">
            <div className="bloco-cabeca">
              <h2>Ofertas da semana</h2>
              <p>Descontos válidos enquanto durar o estoque.</p>
            </div>
            <div className="grade-produtos">
              {ofertas.map((p) => <CartaoProduto key={p.id} produto={p} aoPerguntar={perguntar} />)}
            </div>
          </section>
        )}

        <section className="bloco catalogo" id="catalogo">
          <div className="bloco-cabeca">
            <h2>Catálogo</h2>
            <p>{lista.length} {lista.length === 1 ? 'instrumento' : 'instrumentos'}{categoria !== 'Todos' && ` em ${categoria}`}{busca.trim() && ` para "${busca.trim()}"`}</p>
          </div>
          <div className="catalogo-corpo">
            <aside className="filtros" aria-label="Filtrar por categoria">
              <h3>Categorias</h3>
              <ul>
                {[{ nome: 'Todos', total: produtos.length }, ...categorias].map((c) => (
                  <li key={c.nome}>
                    <button className={categoria === c.nome ? 'ativo' : ''} onClick={() => { setCategoria(c.nome); setLimite(12); }}>
                      <span>{c.nome}</span><span className="filtro-total">{c.total}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </aside>
            <div>
              <div className="catalogo-barra">
                <label>
                  Ordenar por{' '}
                  <select value={ordem} onChange={(e) => setOrdem(e.target.value)}>
                    {Object.entries(ORDENS).map(([k, o]) => <option key={k} value={k}>{o.rotulo}</option>)}
                  </select>
                </label>
              </div>
              {lista.length === 0 ? (
                <div className="sem-resultado">
                  <p>Nenhum instrumento encontrado para essa busca.</p>
                  <button className="botao botao-escuro" onClick={() => perguntar(`Vocês têm ${busca.trim() || 'esse instrumento'}?`)}>Perguntar ao Emilio</button>
                </div>
              ) : (
                <>
                  <div className="grade-produtos">
                    {lista.slice(0, limite).map((p) => <CartaoProduto key={p.id} produto={p} aoPerguntar={perguntar} />)}
                  </div>
                  {limite < lista.length && (
                    <button className="botao botao-escuro mais" onClick={() => setLimite(limite + 12)}>
                      Mostrar mais {Math.min(12, lista.length - limite)} de {lista.length - limite}
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </section>

        <section className="loja-fisica">
          <div>
            <h2>Venha experimentar na loja</h2>
            <p>Teste o instrumento antes de levar, com ajuda de quem entende de regulagem e timbre.</p>
          </div>
          <ul>
            <li><MapPin size={20} aria-hidden="true" /><div><strong>Rua 14 de Maio, 3200</strong><span>Centro, Campo Grande, MS</span></div></li>
            <li><Clock size={20} aria-hidden="true" /><div><strong>Segunda a sexta, 9h às 18h</strong><span>Sábado, 9h às 13h</span></div></li>
            <li><Phone size={20} aria-hidden="true" /><div><strong>(67) 3341-4444</strong><span>Telefone e WhatsApp</span></div></li>
            <li><Mail size={20} aria-hidden="true" /><div><strong>contato@emporiodamusica.com.br</strong><span>Respondemos em horário comercial</span></div></li>
          </ul>
        </section>
      </main>

      <footer className="rodape-loja">
        <div className="rodape-colunas">
          <div>
            <Marca claro />
            <p>Instrumentos musicais para quem está começando e para quem já vive de música.</p>
          </div>
          <div>
            <h4>Compre por categoria</h4>
            {categorias.map((c) => <button key={c.nome} onClick={() => escolherCategoria(c.nome)}>{c.nome}</button>)}
          </div>
          <div>
            <h4>Atendimento</h4>
            <a href="/atendimento">Página do Emilio</a>
            <button onClick={() => perguntar('Como funcionam as trocas e devoluções?')}>Trocas e devoluções</button>
            <button onClick={() => perguntar('Quais são as formas de pagamento?')}>Formas de pagamento</button>
            <button onClick={() => perguntar('Como funciona a entrega?')}>Entrega</button>
          </div>
        </div>
        <details className="rodape-creditos">
          <summary>Créditos das fotos</summary>
          <p>Fotos ilustrativas do Wikimedia Commons, usadas conforme a licença de cada uma. Não mostram o modelo exato à venda.</p>
          <ul>
            {Object.values(FOTOS).map((f) => (
              <li key={f.url}><a href={f.pagina} target="_blank" rel="noreferrer">{decodeURIComponent(f.pagina.split('File:')[1]).replace(/_/g, ' ')}</a>, por {f.autor} ({f.licenca})</li>
            ))}
          </ul>
        </details>
        <p className="rodape-aviso">
          Loja fictícia criada para demonstrar o Emilio, um agente de atendimento com IA. Produtos, preços e pedidos são dados de exemplo.
          Projeto de <a href="https://github.com/carlosna7" target="_blank" rel="noreferrer">Carlos Eduardo</a>.
        </p>
      </footer>

      <BalaoChat aberto={chatAberto} setAberto={setChatAberto} />
    </div>
  );
}
