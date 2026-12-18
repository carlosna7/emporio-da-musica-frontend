# Empório da Música — Frontend

Loja online de uma loja fictícia de instrumentos em Campo Grande, criada para demonstrar o **Emilio**, um agente de atendimento com IA. O agente roda no [backend](https://github.com/carlosna7/emporio-da-musica-backend) e consulta catálogo, pedidos e políticas da loja antes de responder.

É um projeto autoral, feito para estudar na prática como integrar um agente com function calling a uma interface de e-commerce.

## O que tem no site

- **Loja (`/`):** vitrine com o maior desconto da semana, ofertas, catálogo com busca, filtro por categoria e ordenação. Cada produto mostra preço no PIX e parcelas calculados pelas regras da loja, e tem o botão "Perguntar ao Emilio".
- **Balão do Emilio:** botão verde no canto da tela que pulsa como uma batida e, uma vez por visita, dá um oi. Abre o chat sem sair da página.
- **Página do Emilio (`/atendimento`):** o mesmo chat em tela cheia, com sugestões de perguntas e uma explicação de como o agente funciona. A conversa continua de uma página para a outra.
- **Bastidores de cada resposta:** o chat mostra quais ferramentas o agente consultou (catálogo, pedido, políticas), os tokens usados e o custo estimado.

## Tecnologias

- React 19 e Vite 6
- CSS próprio, sem framework de componentes
- lucide-react (ícones)
- Função de servidor da Vercel como proxy para a API

## Como executar

Requer Node.js 18 ou superior.

```bash
npm install
cp .env.example .env.local   # opcional: BACKEND_URL e API_TOKEN
npm run dev
```

Em desenvolvimento, o Vite repassa `/api/chat` para o backend (por padrão, a API publicada na Vercel), acrescentando o `API_TOKEN` se houver.

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## Chat e API

- O navegador chama `/api/chat`, uma função de servidor da Vercel ([api/chat.js](api/chat.js)) que repassa a pergunta para a API do backend. O `API_TOKEN` fica só no servidor e nunca chega ao navegador.
- A API não guarda estado: o site mantém a conversa no `localStorage` e envia o histórico a cada pergunta. O botão de nova conversa limpa o histórico.
- Variáveis do projeto na Vercel: `BACKEND_URL` (URL da API) e `API_TOKEN` (o mesmo do backend).

## Dados e fotos

- Produtos, preços, promoções e estoque vêm dos CSVs de exemplo do backend (`src/catalogo.json` é gerado a partir deles). Os pedidos são consultados pelo próprio agente, com verificação por e-mail ou telefone.
- As fotos dos instrumentos são do [Wikimedia Commons](https://commons.wikimedia.org/), usadas conforme a licença de cada uma. Autor e licença aparecem no rodapé do site e em `src/fotos.js`. Elas ilustram o tipo do instrumento, não o modelo exato.
