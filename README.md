# Empório da Música — Frontend

Frontend responsivo para a loja fictícia **Empório da Música**, criado com base nos documentos do desafio técnico AI Engineer (Artefact) e no Manual de Políticas e Procedimentos da loja (versão 2.1, junho de 2025).

## Tecnologias
- React 19
- Vite 6
- CSS responsivo
- lucide-react (ícones)

## Como executar

Requer Node.js 18 ou superior.

```bash
npm install
cp .env.example .env.local   # opcional: BACKEND_URL e API_TOKEN
npm run dev
```

Em desenvolvimento, o Vite repassa `/api/chat` para o backend (por padrão, a API publicada na Vercel), acrescentando o `API_TOKEN` se houver.

Abra o endereço informado no terminal (normalmente `http://localhost:5173`).

Para gerar a versão estática de produção:

```bash
npm run build
npm run preview
```

## Funcionalidades
- Landing page responsiva com identidade visual da loja
- Catálogo **ilustrativo** de categorias de instrumentos com busca e filtros
- Informações sobre horários, localização, formas de pagamento, entrega e devoluções
- FAQ interativo
- Chat com o **Emilio**, o agente de atendimento com IA do [backend](https://github.com/carlosna7/emporio-da-musica-backend): preços, estoque, promoções, pedidos e políticas da loja
- Modal de categorias de instrumentos
- Navegação mobile

## Chat e API

- O navegador chama `/api/chat`, uma função de servidor da Vercel ([api/chat.js](api/chat.js)) que repassa a pergunta para a API do backend. O `API_TOKEN` fica só no servidor e nunca chega ao navegador.
- A API não guarda estado: o site mantém a conversa no `localStorage` e envia o histórico a cada pergunta. O botão de nova conversa limpa o histórico.
- Variáveis do projeto na Vercel: `BACKEND_URL` (URL da API) e `API_TOKEN` (o mesmo do backend).

## Limites desta etapa

O catálogo da página é ilustrativo e não mostra preços nem disponibilidade; esses dados vêm do Emilio, consultados no banco do backend. Não há autenticação de clientes: a consulta de pedidos usa a verificação por e-mail ou telefone do próprio agente.

O manual contém divergências entre canais de contato em diferentes páginas; para contato geral, o frontend exibe o número (67) 3341-4444 e o e-mail `contato@emporiodamusica.com.br` da capa.
