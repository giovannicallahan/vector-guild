/* Foundations Q04. Each packing action transfers one batch to the racks.
   The surrounding simulation owns the controls, accessible counts and reward. */
(function (root) {
  'use strict';
  let serial = 0;
  const repeat = (count, fn) => Array.from({ length: count }, (_, i) => fn(i)).join('');

  function scene({ d, q, r } = {}) {
    if (![d, q, r].every(Number.isInteger) || d < 3 || d > 9 || q < 11 || q > 30 || r < 1 || r >= d) return '';
    const id = 'vg-boxing-' + (++serial);
    const paint = name => 'url(#' + id + '-' + name + ')';
    const use = (name, x, y) => `<use href="#${id}-${name}" x="${x}" y="${y}"/>`;

    // A single batch is staged in the feeder. Centre the last row even when
    // the number of packets per box isn't a multiple of three.
    const feeder = repeat(d, i => {
      const row = Math.floor(i / 3), width = Math.min(3, d - row * 3);
      const x = 91 + 36 * (i % 3 - (width - 1) / 2);
      const y = 89 + 26 * (row - (Math.ceil(d / 3) - 1) / 2);
      return use('packet', x, y);
    });
    const loose = repeat(r, i => use('packet', 91 + 21 * (i - (r - 1) / 2), 146));
    // Fill bottom to top. Each row is a ten with a gap between its fives.
    const racks = repeat(30, i => {
      const column = i % 10;
      const x = 225 + 34 * column + (column >= 5 ? 10 : 0);
      const y = 136 - 44 * Math.floor(i / 10);
      return `<g transform="translate(${x} ${y})">
        <rect x=".5" y=".5" width="29" height="32" rx="3" fill="#162938" stroke="#365365" stroke-dasharray="4 3"/>
        ${i < q ? `<g class="vg-boxing-box" visibility="hidden">${use('crate', 0, 0)}</g>` : ''}
      </g>`;
    });

    return `<svg class="vg-boxing-scene" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" width="100%" viewBox="0 0 600 220">
    <defs>
      <linearGradient id="${id}-sky" x2="0" y2="1">
        <stop stop-color="#091626"/><stop offset=".46" stop-color="#254f64"/><stop offset=".8" stop-color="#90c4bc"/>
      </linearGradient>
      <linearGradient id="${id}-hull" x2=".24" y2="1">
        <stop stop-color="#dcf4e6"/><stop offset=".75" stop-color="#809ea5"/><stop offset="1" stop-color="#4e6876"/>
      </linearGradient>
      <linearGradient id="${id}-moon" x2=".3" y2="1">
        <stop stop-color="#bcefe6"/><stop offset=".58" stop-color="#5fa6b1"/><stop offset="1" stop-color="#386882"/>
      </linearGradient>
      <pattern id="${id}-stars" width="91" height="53" patternUnits="userSpaceOnUse">
        <path fill="#d5f4fc" d="M6 6h2v2H6ZM61 8h1v1h-1ZM40 31h2v2h-2ZM20 13h1v1h-1ZM87 27h1v1h-1Z"/>
      </pattern>
      <g id="${id}-packet">
        <path d="M1 0H17L15 4 18 9V17L16 21H2L0 17V9L3 4Z" fill="#99ede0"/>
        <path d="M3 3H15M2 18H16" stroke="#367477" stroke-width="2"/>
        <path d="M9 6 14 11 9 16 4 11Z" fill="#1e5c66"/>
        <path stroke="#d6fff0" stroke-width="2" d="M7 11H11"/>
      </g>
      <g id="${id}-crate">
        <path fill="#b76638" d="M0 5 4 0H27L30 5V33H0Z"/>
        <path fill="#ffdb98" d="M0 5 4 0H27L30 5Z"/>
        <path fill="#f7ac58" d="M0 5H30V29H0Z"/>
        <path d="M5 4V31M25 4V31M1 11H29" stroke="#854738" stroke-width="2.5"/>
        <path fill="#4c3835" d="M10 15H20V23H10Z"/>
        <path fill="#ffdb98" d="M12 17H18V19H12Z"/>
      </g>
    </defs>
    <path fill="${paint('sky')}" d="M0 0H600V220H0Z"/>
    <path fill="${paint('stars')}" d="M0 0H600V125H0Z"/>
    <circle cx="158" cy="53" r="42" fill="${paint('moon')}"/>
    <path fill="#327289" opacity=".45" d="M124 29Q178 40 190 67Q145 47 124 29Z"/>
    <g fill="#447d91" opacity=".6"><circle cx="170" cy="24" r="6"/><circle cx="162" cy="32" r="3"/><circle cx="187" cy="48" r="8"/></g>
    <path fill="#4d7387" d="M0 101 64 81 116 123 207 64 308 113 487 62 565 105 600 79V153H0Z"/>
    <path fill="#2b5264" d="M0 121 54 97 128 135 199 92 260 133 495 100 560 132 600 101V169H0Z"/>
    <path fill="#172b36" d="M0 141 88 134 201 149 460 155 600 135V220H0Z"/>
    <path fill="#2d4654" d="M0 175 584 146 600 198 0 211Z"/>
    <path d="M0 196 600 184M173 168 143 217M381 174 419 215M550 167 600 204" stroke="#58727b" stroke-width="2"/>
    <path d="M5 200 582 192" stroke="#ddb67e" stroke-width="3" stroke-dasharray="14 10"/>

    <path d="M58 47V14M48 28H68" stroke="#9fbec4" stroke-width="3"/>
    <circle cx="58" cy="14" r="3" fill="#ffbb6b"/>
    <path d="M19 163V63L38 35H161L181 62V163Z" fill="${paint('hull')}"/>
    <path d="M27 65H172V151H27Z" fill="#112431" stroke="#557689" stroke-width="4"/>
    <path d="M20 56H180V65H20Z" fill="#325264"/>
    <path stroke="#d9f984" stroke-width="4" d="M33 60H66M133 60H166"/>
    <path stroke="#375162" stroke-width="4" stroke-dasharray="4 4" d="M78 46H124"/>
    <path stroke="#99e5d9" stroke-width="3" d="M33 77V133M166 77V133"/>
    <g class="vg-boxing-batch">${feeder}</g>
    <path d="M26 178V190M169 178V190" stroke="#6a8792" stroke-width="10"/>
    <rect x="9" y="162" width="223" height="23" rx="11" fill="#0f1e29" stroke="#8babb0" stroke-width="3"/>
    <path class="vg-boxing-belt" d="M19 174H222" stroke="#d69560" stroke-width="9" stroke-dasharray="10 8"/>
    <g class="vg-boxing-loose" visibility="hidden">
      <path d="M10 167H190" stroke="#ddf583" stroke-width="5"/>
      ${loose}
    </g>

    <path fill="#101f2c" stroke="#486676" stroke-width="5" d="M216 32H580V179H216Z"/>
    <path fill="${paint('hull')}" d="M202 37 219 20H575L591 37Z"/>
    <path stroke="#638291" stroke-width="3" d="M248 23 237 35M320 23 315 35M480 23 485 35M546 23 557 35"/>
    <path d="M202 38H591V44H202Z" fill="#2a4552"/>
    <path stroke="#d2f987" stroke-width="3" d="M230 41H260M384 41H414M533 41H563"/>
    <path stroke="#91aeb4" stroke-width="11" d="M214 42V177M580 42V177"/>
    <path stroke="#688d9b" stroke-width="5" d="M219 84H575M219 128H575M219 172H575M398 45V172"/>
    <path stroke="#ffc777" stroke-width="3" d="M398 52V75M398 96V119M398 140V163"/>
    ${racks}
    <path d="M201 177H590V185H201Z" fill="#5a7783"/>
    </svg>`;
  }

  /* loose: show the leftover packets. The station shows them only once the leftover has been typed and checked. */
  function draw(root, n, loose = false) {
    const svg = root?.querySelector?.('.vg-boxing-scene');
    if (!svg?.querySelectorAll || !Number.isInteger(n)) return;
    const boxes = svg.querySelectorAll('.vg-boxing-box');
    const packed = Math.min(boxes.length, Math.max(0, n));
    const visible = (el, show) => el.setAttribute('visibility', show ? 'visible' : 'hidden');
    boxes.forEach((box, i) => visible(box, i < packed));
    visible(svg.querySelector('.vg-boxing-batch'), packed < boxes.length);
    visible(svg.querySelector('.vg-boxing-loose'), packed === boxes.length && !!loose);
    svg.querySelector('.vg-boxing-belt').setAttribute('stroke-dashoffset', String(-packed * 36));
  }

  root.VGBoxing = { scene, draw };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.VGBoxing;
})(typeof window !== 'undefined' ? window : globalThis);
