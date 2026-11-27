import { Client, formatMoney, Quote, quoteTotalCents, STATUS_LABEL } from './store';

/**
 * Genera la vista previa del PDF de una cotización como imagen SVG.
 * Lleva la marca del negocio que cotiza (no la de QuoteMade), como en el producto real.
 */
const BUSINESS = { name: 'Taller Norte', tagline: 'Diseño y desarrollo web', color: '#B4532A', city: 'Nagua, María Trinidad Sánchez' };

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

export function quotePreviewDataUri(q: Quote, client: Client | undefined): string {
  const W = 800;
  const H = 1100;
  const font = "font-family='Helvetica, Arial, sans-serif'";
  const rows = q.lines
    .map((l, i) => {
      const y = 560 + i * 64;
      return `
      <text x='60' y='${y}' ${font} font-size='22' fill='#1b1b1b'>${esc(l.description)}</text>
      <text x='520' y='${y}' ${font} font-size='22' fill='#555' text-anchor='end'>${l.qty}</text>
      <text x='740' y='${y}' ${font} font-size='22' fill='#1b1b1b' text-anchor='end'>${esc(formatMoney(l.qty * l.unitCents))}</text>
      <line x1='60' x2='740' y1='${y + 24}' y2='${y + 24}' stroke='#eee' stroke-width='2'/>`;
    })
    .join('');
  const totalY = 560 + q.lines.length * 64 + 50;

  const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${W} ${H}' width='${W}' height='${H}'>
    <rect width='${W}' height='${H}' fill='#ffffff'/>
    <rect width='${W}' height='14' fill='${BUSINESS.color}'/>
    <rect x='60' y='70' width='64' height='64' rx='14' fill='${BUSINESS.color}'/>
    <text x='92' y='114' ${font} font-size='30' font-weight='700' fill='#fff' text-anchor='middle'>TN</text>
    <text x='144' y='98' ${font} font-size='28' font-weight='700' fill='#1b1b1b'>${BUSINESS.name}</text>
    <text x='144' y='126' ${font} font-size='18' fill='#777'>${BUSINESS.tagline}</text>
    <text x='740' y='98' ${font} font-size='18' fill='#777' text-anchor='end'>COTIZACIÓN</text>
    <text x='740' y='130' ${font} font-size='30' font-weight='700' fill='${BUSINESS.color}' text-anchor='end'>${q.number}</text>

    <text x='60' y='230' ${font} font-size='16' fill='#999' letter-spacing='2'>PARA</text>
    <text x='60' y='262' ${font} font-size='26' font-weight='700' fill='#1b1b1b'>${esc(client?.name ?? '')}</text>
    <text x='60' y='292' ${font} font-size='19' fill='#555'>${esc(client?.contact ?? '')} · ${esc(client?.email ?? '')}</text>

    <text x='520' y='230' ${font} font-size='16' fill='#999' letter-spacing='2'>VÁLIDA HASTA</text>
    <text x='520' y='262' ${font} font-size='22' fill='#1b1b1b'>${q.validUntil}</text>
    <text x='520' y='292' ${font} font-size='18' fill='#555'>Estado: ${STATUS_LABEL[q.status]}</text>

    <text x='60' y='390' ${font} font-size='34' font-weight='700' fill='#1b1b1b'>${esc(q.title)}</text>
    <text x='60' y='426' ${font} font-size='19' fill='#777'>${BUSINESS.city}</text>

    <rect x='60' y='480' width='680' height='44' rx='8' fill='#f6f3f1'/>
    <text x='80' y='509' ${font} font-size='17' font-weight='700' fill='#555'>CONCEPTO</text>
    <text x='520' y='509' ${font} font-size='17' font-weight='700' fill='#555' text-anchor='end'>CANT.</text>
    <text x='724' y='509' ${font} font-size='17' font-weight='700' fill='#555' text-anchor='end'>IMPORTE</text>
    ${rows}
    <text x='520' y='${totalY}' ${font} font-size='24' fill='#555' text-anchor='end'>Total</text>
    <text x='740' y='${totalY}' ${font} font-size='32' font-weight='700' fill='${BUSINESS.color}' text-anchor='end'>${esc(formatMoney(quoteTotalCents(q)))}</text>

    <text x='60' y='${H - 190}' ${font} font-size='16' fill='#999' letter-spacing='2'>CONDICIONES</text>
    <text x='60' y='${H - 160}' ${font} font-size='18' fill='#555'>50 % de anticipo para iniciar. Entrega estimada: 3 semanas.</text>
    <text x='60' y='${H - 134}' ${font} font-size='18' fill='#555'>Precios en pesos dominicanos (RD$).</text>
    <line x1='60' x2='740' y1='${H - 80}' y2='${H - 80}' stroke='#eee' stroke-width='2'/>
    <text x='400' y='${H - 46}' ${font} font-size='15' fill='#aaa' text-anchor='middle'>Hecho con QuoteMade</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
