import React from 'react';
import { createRoot } from 'react-dom/client';
import { Atendimento } from './atendimento.jsx';
import { Loja } from './loja.jsx';
import './style.css';
import './loja.css';

// Duas páginas no mesmo app: a loja com o balão de chat e a página só do atendimento.
const naPaginaDeAtendimento = window.location.pathname.replace(/\/$/, '') === '/atendimento';
document.body.classList.add(naPaginaDeAtendimento ? 'tema-atendimento' : 'tema-loja');
document.title = naPaginaDeAtendimento ? 'Emilio | Atendente com IA da Empório da Música' : 'Empório da Música | Instrumentos musicais em Campo Grande';

createRoot(document.getElementById('root')).render(naPaginaDeAtendimento ? <Atendimento /> : <Loja />);
