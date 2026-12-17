/* Foundations q03. The shelf is the repeating unit, then the whole rack. */
(function (root) {
  'use strict';
  let serial = 0;
  const repeat = (n, draw) => Array.from({ length: n }, (_, i) => draw(i)).join('');

  function scene({ k, m, r } = {}) {
    if (![k, m, r].every(Number.isInteger) || k < 1 || k > 9 || m < 1 || m > 29 || r < 1 || r > 6) return '';
    // Separate references for a lesson and a lab mounted in the same document.
    const id = 'mc-racks-' + ++serial;
    const use = (part, x, y = 0) => `<use href="#${id}-${part}" x="${x}" y="${y}"/>`;
    // A narrow break at five and a wider one at ten. Rails under the jugs
    // tie each complete ten together, with a gold rail for the remaining ones.
    const slot = i => i * 20 + 4 * Math.floor(i / 5) + 10 * Math.floor(i / 10);
    const width = slot(m - 1) + 20;
    const rails = repeat(Math.ceil(m / 10), i => {
      const first = i * 10, last = Math.min(m, first + 10);
      return `<rect x="${slot(first)}" width="${slot(last - 1) + 20 - slot(first)}" height="4" rx="2" fill="${last - first === 10 ? '#ddf484' : '#ffbb65'}"/>`;
    });
    const close = Math.min(3, 512 / width);
    const pitch = 144 / k;
    const rackWidth = Math.min(464, Math.max(202, width * pitch / 21));
    const rows = r <= 3 ? 1 : 2, cols = Math.ceil(r / rows);
    const wide = Math.min(rackWidth, (544 - 16 * (cols - 1)) / cols);
    const scale = rows === 1 ? .96 : .46;
    const fleet = repeat(r, i => {
      const row = Math.floor(i / cols), n = Math.min(cols, r - row * cols);
      const x = 300 - wide / 2 + (i % cols - (n - 1) / 2) * (wide + 16);
      const y = rows === 1 ? 28 : 21 + row * 88;
      return `<g transform="translate(${x} ${y}) scale(${wide / 400} ${scale})">
        <g class="mc-racks-arrival" style="animation-delay:${i * 55}ms">${use('unit', 0)}</g>
      </g>`;
    });

    return `<svg class="mc-racks" viewBox="0 0 600 220" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="${id}-sky" x2="0" y2="1">
          <stop stop-color="#091627"/><stop offset=".65" stop-color="#215469"/><stop offset="1" stop-color="#d79076"/>
        </linearGradient>
        <linearGradient id="${id}-ice" x2=".7" y2="1">
          <stop stop-color="#c3f9ea"/><stop offset=".5" stop-color="#588da1"/><stop offset="1" stop-color="#1e4055"/>
        </linearGradient>
        <linearGradient id="${id}-tank">
          <stop stop-color="#2595b4"/><stop offset=".25" stop-color="#92f8f0"/>
          <stop offset=".43" stop-color="#48d5e5"/><stop offset="1" stop-color="#207097"/>
        </linearGradient>
        <pattern id="${id}-stars" width="107" height="73" patternUnits="userSpaceOnUse">
          <path d="M9 14h2m35 13h1m38 23h2m-56 9h1M90 7h1" stroke="#d5faf5" stroke-width="1.5"/>
        </pattern>
        <pattern id="${id}-stripe" width="11" height="8" patternUnits="userSpaceOnUse" patternTransform="skewX(-32)">
          <rect width="6" height="8" fill="#ffb765"/>
        </pattern>
        <g id="${id}-post">
          <path fill="#122332" d="M0 0h86L34 54v97l36 39H0Z"/>
          <path fill="none" stroke="#486577" stroke-width="5" d="M73 0 23 51v100l36 38"/>
          <path d="M17 45v50L6 106v45" fill="none" stroke="#b77850" stroke-width="6"/>
          <path d="M33 63v50" stroke="#77e8e9" stroke-width="3"/>
          <path d="M43 20 28 35m8 113 12 13" stroke="#ffbb65" stroke-width="5"/>
        </g>
        <g id="${id}-jug">
          <path fill="#bff7f2" d="M6 3h8v4l4 4v21q0 3-3 3H5q-3 0-3-3V11l4-4Z"/>
          <path fill="#163f59" d="M13 9h1l2 3v5h-3Z"/>
          <path fill="url(#${id}-tank)" d="M3 13q5-2 9 0v5h5v14q0 2-2 2H5q-2 0-2-2Z"/>
          <path d="M3 20h14M3 30h14" stroke="#196e8a" stroke-width="1.4"/>
          <path d="M5 16v10" stroke="#effffa" stroke-width="1.5"/>
          <rect x="5" width="10" height="5" rx="1" fill="#ffbc67"/>
        </g>
        <!-- The small silhouette keeps the full bay inexpensive to paint. -->
        <path id="${id}-mini" d="M6 0h8v6l4 5v20H2V11l4-5Z" fill="#77e5ec"/>
        <g id="${id}-shelf">
          ${repeat(m, i => use('mini', slot(i)))}
          <g transform="translate(0 33)">${rails}</g>
        </g>
        <g id="${id}-unit">
          <rect width="400" height="160" rx="8" fill="#0b1c28" stroke="#6a8791" stroke-width="3"/>
          <path d="M7 156V6h386v150" fill="none" stroke="#e79956" stroke-width="8"/>
          <path d="M22 5h48m260 0h48" stroke="#ddf484" stroke-width="5"/>
          <g transform="translate(17 11) scale(${366 / width} ${pitch / 42})">
            ${repeat(k, i => use('shelf', 0, 42 * i))}
          </g>
          <path d="M3 157h394" stroke="#7196a0" stroke-width="5"/>
        </g>
      </defs>
      <path fill="url(#${id}-sky)" d="M0 0h600v180H0Z"/>
      <path fill="url(#${id}-stars)" d="M0 0h600v140H0Z"/>
      <circle cx="109" cy="58" r="34" fill="url(#${id}-ice)"/>
      <path fill="#21445d" opacity=".6" d="M86 34a34 34 0 1 0 47 0q6 30-11 34-36 9-36-34Z"/>
      <circle cx="110" cy="38" r="6" fill="#5d9baf"/><circle cx="96" cy="46" r="3" fill="#639caf"/>
      <path fill="#244256" d="M0 114 112 82l67 19 39-17 63 23 102-30 28 12 78-43 47 23 64-12v123H0Z"/>
      <path fill="#162d40" d="M0 78 97 123l41-10 51 12 56-16 105 19 134-29 116 14v74H0Z"/>
      <path d="M172 10v150M428 10v150" stroke="#102633" stroke-width="10"/>
      <path fill="#091921" d="M0 0h600v14H0ZM0 152h600v34H0Z"/>
      <path d="M0 16h600M0 158h600" stroke="#4b6c79" stroke-width="3"/>
      <path d="M82 9h78m72 0h136m72 0h78" stroke="#b6fff2" stroke-width="5"/>
      <path fill="#377789" opacity=".2" d="M82 12h78l60 139H22Zm150 0h136l70 139H162Zm208 0h78l60 139H380Z"/>
      ${use('post', 0)}<g transform="translate(600 0) scale(-1 1)">${use('post', 0)}</g>
      <path fill="#294453" d="M0 183h600v37H0Z"/>
      <path d="M0 200h600M93 183l-56 37m141-37-33 37m113-37-11 37m106 0-11-37m113 37-33-37m141 37-56-37" stroke="#102639" stroke-width="3"/>
      <path d="M0 188h600" stroke="#70929b" stroke-width="3"/>
      <path d="M48 211h76m352 0h76" stroke="#79d7d8" stroke-width="3"/>
      <g class="mc-racks-lift">
        <path d="M66 153v45m468-45v45" stroke="#0a1c28" stroke-width="24"/>
        <path d="M63 153v43m474-43v43" stroke="#708e99" stroke-width="6"/>
        <path d="M40 139h520v15l-10 9H50l-10-9Z" fill="#142735" stroke="#799ca3" stroke-width="3"/>
        <path d="M44 151h63m386 0h63" stroke="url(#${id}-stripe)" stroke-width="8"/>
        <g transform="translate(${300 - width * close / 2} 138) scale(${close})">
          ${repeat(m, i => use('jug', slot(i), -35))}
          <g transform="translate(0 4) scale(1 .6)">${rails}</g>
        </g>
      </g>
      <g class="mc-racks-stack">
        <g transform="translate(${300 - rackWidth / 2} 24) scale(${rackWidth / 400} 1)">${use('unit', 0)}</g>
      </g>
      <g class="mc-racks-fleet">
        ${rows === 2 ? `<path d="M20 99h560" stroke="#122432" stroke-width="9"/>
          <path d="M20 96h560" stroke="#81a2aa" stroke-width="2"/>` : ''}
        ${fleet}
      </g>
    </svg>`;
  }

  const api = { scene };
  if (root) root.VGRacks = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : null);
