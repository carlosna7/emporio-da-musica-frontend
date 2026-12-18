import React from 'react';
import { Github, Store } from 'lucide-react';
import { Chat, perguntarAoEmilio } from './chat.jsx';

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

export function Atendimento() {
  return (
    <div className="pagina">
      <header className="barra">
        <a className="marca" href="/atendimento">chatbot-ai</a>
        <nav className="links">
          <a href="/"><Store size={16} aria-hidden="true" />Ver a loja</a>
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
              <li key={s}><button onClick={() => perguntarAoEmilio(s)}>{s}</button></li>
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

        <Chat />
      </main>

      <footer className="rodape">
        Feito por <a href="https://github.com/carlosna7" target="_blank" rel="noreferrer">Carlos Eduardo</a> com Python, FastAPI, React e Vercel.
      </footer>
    </div>
  );
}
