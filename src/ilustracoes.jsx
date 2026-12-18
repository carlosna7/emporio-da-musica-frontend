import React from 'react';

// Desenhos de traço para cada categoria, no lugar de fotos de produto (os dados da loja não trazem imagens).
const corpoViolao = 'M60 78 C40 78 36 92 42 102 C46 108 30 112 30 128 C30 146 46 154 60 154 C74 154 90 146 90 128 C90 112 74 108 78 102 C84 92 80 78 60 78 Z';
const corpoGuitarra = 'M48 92 C38 84 30 88 34 100 C38 110 30 116 30 130 C30 148 46 154 60 154 C76 154 90 146 88 128 C86 116 80 110 84 100 C90 88 84 78 74 86 C70 90 52 96 48 92 Z';

function Violao() {
  return (
    <>
      <path d="M55 6 L65 6 L64 20 L56 20 Z" />
      <rect x="56.5" y="20" width="7" height="60" />
      <path d={corpoViolao} />
      <circle cx="60" cy="112" r="7.5" />
      <rect x="51" y="136" width="18" height="4" rx="1" />
      <path d="M58.5 22 V136 M61.5 22 V136" className="fio" />
    </>
  );
}
function Ukulele() {
  return <g transform="translate(60 100) scale(0.72) translate(-60 -80)"><Violao /></g>;
}
function Guitarra() {
  return (
    <>
      <path d="M55 2 L69 5 L66 17 L56 17 Z" />
      <rect x="56.5" y="17" width="7" height="76" />
      <path d={corpoGuitarra} />
      <rect x="50" y="110" width="20" height="5" rx="2" />
      <rect x="50" y="122" width="20" height="5" rx="2" />
      <rect x="51" y="136" width="18" height="4" rx="1" />
      <circle cx="78" cy="138" r="2.5" /><circle cx="74" cy="146" r="2.5" />
    </>
  );
}
function Baixo() {
  return (
    <g transform="translate(0 4)">
      <path d="M54 -2 L72 0 L68 12 L56 12 Z" />
      <rect x="56.5" y="12" width="7" height="82" />
      <path d={corpoGuitarra} />
      <rect x="49" y="114" width="22" height="7" rx="2" />
      <rect x="51" y="134" width="18" height="5" rx="1" />
    </g>
  );
}
function Teclado() {
  const brancas = Array.from({ length: 12 }, (_, i) => 12 + i * 8);
  const pretas = [0, 1, 3, 4, 5, 7, 8, 10];
  return (
    <>
      <rect x="8" y="60" width="104" height="48" rx="4" />
      <rect x="8" y="60" width="104" height="12" rx="4" />
      {brancas.map((x) => <path key={x} d={`M${x + 4} 72 V108`} className="fio" />)}
      {pretas.map((i) => <rect key={i} x={13.5 + i * 8} y="72" width="5" height="20" className="cheio" />)}
      <path d="M22 108 V122 M98 108 V122" />
    </>
  );
}
function Bateria() {
  return (
    <>
      <circle cx="60" cy="118" r="28" />
      <circle cx="60" cy="118" r="8" />
      <ellipse cx="30" cy="86" rx="16" ry="5" />
      <path d="M14 86 V96 C14 99 46 99 46 96 V86" />
      <ellipse cx="92" cy="80" rx="15" ry="5" />
      <path d="M77 80 V90 C77 93 107 93 107 90 V80" />
      <path d="M24 46 L52 52 M98 42 L72 50" />
      <path d="M38 49 V146 M84 46 V146" className="fio" />
    </>
  );
}

const POR_CATEGORIA = {
  'Violões': Violao,
  'Ukuleles': Ukulele,
  'Guitarras': Guitarra,
  'Baixos': Baixo,
  'Teclados e Pianos': Teclado,
  'Baterias e Percussão': Bateria,
};

export function Ilustracao({ categoria, className = '' }) {
  const Desenho = POR_CATEGORIA[categoria] ?? Violao;
  return (
    <svg className={'ilustracao ' + className} viewBox="0 0 120 160" aria-hidden="true">
      <Desenho />
    </svg>
  );
}
