import type { GuideShot } from './plan';

// A schematic viewed by the photographer, not a mirrored selfie preview.
export function PoseDiagram({ shot }: { shot: GuideShot }) {
  const side = shot.view.endsWith('side'), quarter = shot.view.endsWith('quarter'), left = shot.view.startsWith('left');
  const frameLabel = { head: 'Head close-up', chest: 'Head and shoulders', waist: 'Waist up', full: 'Full body' }[shot.framing];
  const headY = shot.framing === 'full' ? 45 : shot.framing === 'waist' ? 65 : shot.framing === 'head' ? 110 : 93;
  const scale = shot.framing === 'full' ? .48 : shot.framing === 'waist' ? .9 : shot.framing === 'head' ? 1.65 : 1;
  const nose = left ? 27 : -27;
  return <figure className="pose-diagram">
    <svg viewBox="0 0 320 300" role="img" aria-label={`${shot.title}. ${frameLabel}. Camera view, not mirrored.`}>
      <path className="diagram-crop" d="M22 48V22h26 M272 22h26v26 M298 252v26h-26 M48 278H22v-26" />
      <g transform={`translate(160 ${headY}) scale(${scale})`} className="diagram-person">
        {side ? <path d={`M${-nose / 2} -43 Q${nose} -42 ${nose} -10 L${nose * 1.45} 5 L${nose} 12 Q${nose} 42 ${-nose / 2} 43 Q${-nose * 1.3} 34 ${-nose * 1.3} -5 Q${-nose * 1.3} -38 ${-nose / 2} -43 Z`} /> : <ellipse cx="0" cy="0" rx={quarter ? 31 : 37} ry="45" />}
        {side ? <circle cx={nose * .65} cy="-6" r="2" /> : <>
          <circle cx={quarter ? (left ? 1 : -20) : -13} cy="-7" r="2" />
          <circle cx={quarter ? (left ? 20 : -1) : 13} cy="-7" r="2" />
          <path d={quarter ? `M${left ? 15 : -15} -3 l${left ? 5 : -5} 13 h-7` : 'M0 -3 v13 h5'} />
          <path d={shot.expression === 'smile' ? 'M-10 23 Q0 34 10 23' : 'M-8 26 h16'} />
        </>}
        <path d="M-17 42v19 M17 42v19 M-17 61l-48 16q-14 5-16 26l-9 133 M17 61l48 16q14 5 16 26l9 133 M-49 93l3 133h92l3-133" />
        {shot.framing === 'full' && <path d="M-46 226l-9 207h43l12-167 12 167h43L46 226" />}
      </g>
      {quarter && <path className="diagram-direction" d={left ? 'M114 192q46 26 92 0m-12-4 12 4-7 11' : 'M206 192q-46 26-92 0m12-4-12 4 7 11'} />}
    </svg>
    <figcaption>{frameLabel}<span>Camera view · not mirrored</span></figcaption>
  </figure>;
}
