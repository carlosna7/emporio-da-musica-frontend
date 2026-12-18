import { defineConfig, loadEnv } from 'vite';

// Em desenvolvimento, o Vite faz o papel de api/chat.js: repassa /api/chat para o backend com o token.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const backend = env.BACKEND_URL || 'https://emporio-da-musica-backend.vercel.app';
  return {
    appType: 'spa',
    server: {
      proxy: {
        '/api/chat': {
          target: backend,
          changeOrigin: true,
          rewrite: () => '/chat',
          headers: env.API_TOKEN ? { Authorization: `Bearer ${env.API_TOKEN}` } : {},
        },
      },
    },
  };
});
