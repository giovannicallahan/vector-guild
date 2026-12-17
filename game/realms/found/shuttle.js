/* Foundations Q02. The surrounding simulation owns the current step, problem,
   answer checks and accessible description. This scene only illustrates the stock. */
(function (root) {
  'use strict';
  let serial = 0;

  function scene({ a, b, c } = {}) {
    if (![a, b, c].every(n => Number.isSafeInteger(n) && n > 0) || c >= a + b) return '';
    // Separate paint servers when the lab and mission share a page.
    const id = 'vg-shuttle-' + (++serial);
    const paint = name => 'url(#' + id + '-' + name + ')';
    // The illuminated shelf is 70 units tall when all packs are at the depot.
    const offset = missing => (70 * missing / (a + b)).toFixed(3) + 'px';
    const stars = Array.from({ length: 62 }, (_, i) =>
      `<circle cx="${(i * 137 + 17) % 600}" cy="${(i * i * 17 + 11) % 119}" r="${i % 6 === 0 ? 1.3 : .7}"/>`).join('');
    const wheel = x => `<g transform="translate(${x} 175)">
      <circle r="13" fill="#101821" stroke="#4a6273" stroke-width="2"/>
      <circle r="8" fill="#7898a0"/><circle r="5" fill="#253b48"/>
      <path class="vg-shuttle-spokes" stroke="#e1b06a" stroke-width="3" d="M-7 0H7M0-7V7"/>
    </g>`;

    return `<svg class="vg-shuttle-scene" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" width="100%" viewBox="0 0 600 220">
    <defs>
      <linearGradient id="${id}-sky" x2="0" y2="1">
        <stop stop-color="#091726"/><stop offset=".45" stop-color="#205167"/><stop offset=".7" stop-color="#94c3b0"/>
      </linearGradient>
      <linearGradient id="${id}-moon" x2=".45" y2="1">
        <stop stop-color="#ffe7bf"/><stop offset=".45" stop-color="#e19b78"/><stop offset="1" stop-color="#795674"/>
      </linearGradient>
      <linearGradient id="${id}-plume" x2="0" y2="1">
        <stop stop-color="#e7ffff"/><stop offset=".36" stop-color="#75dfed"/><stop offset="1" stop-color="#74d9eb" stop-opacity="0"/>
      </linearGradient>
      <pattern id="${id}-packs" x="235" y="88" width="22" height="14" patternUnits="userSpaceOnUse">
        <rect x="1" y="1" width="20" height="12" rx="1.5" fill="#cc7b42"/>
        <path fill="#f8b86d" d="M1 2H21V10H1Z"/><path fill="#7e5039" d="M4 2H6V13H4ZM16 2H18V13H16Z"/>
        <path stroke="#ffe8ad" stroke-width="3" d="M8 6H14"/>
      </pattern>
      <clipPath id="${id}-shelf"><rect x="235" y="88" width="132" height="70"/></clipPath>
    </defs>
    <path d="M0 0H600V220H0Z" fill="${paint('sky')}"/>
    <g fill="#f0ffff" opacity=".83">${stars}</g>
    <g transform="translate(489 59) rotate(-19)">
      <ellipse rx="74" ry="10" fill="none" stroke="#c88f76" stroke-width="4"/>
      <circle r="41" fill="${paint('moon')}"/>
      <path d="M-32-23Q0-14 32-23M-38-13Q0-5 38-13M-36 17Q0 24 36 17" fill="none" stroke="#f9c895" stroke-width="3" opacity=".5"/>
      <path d="M-74 0A74 10 0 0 0 74 0" stroke="#ffe5b4" stroke-width="4" fill="none"/>
      <path d="M-80 0A80 14 0 0 0 80 0" stroke="#fce0c3" fill="none"/>
    </g>
    <path fill="#4f7885" d="M0 93 58 120 101 99 120 104 192 59 239 84 300 78 385 105 438 81 501 110 570 69 600 83V151H0Z"/>
    <path fill="#305367" d="M0 94 58 120 101 99 82 123 192 59 149 111 194 91 251 105 388 115 438 81 426 106 521 119 570 69 555 100 600 83V158H0Z"/>
    <path fill="#1e3b4c" d="M0 115 42 127 110 118 163 133 223 102 359 127 404 108 471 134 532 111 568 113 600 101V166H0Z"/>
    <path fill="#142734" d="M0 146 168 132 316 156 465 139 600 143V220H0Z"/>
    <path fill="#2d4653" d="M0 198 215 150H382L600 178V197L275 208 0 216Z"/>
    <path fill="none" stroke="#4b6470" d="M62 215 219 158M188 211 248 164M434 202 350 162M584 195 399 160M0 206 600 184"/>
    <path fill="#50616b" stroke="#8eafac" stroke-width="2" d="M14 174 41 155H179L202 174Z"/>
    <path fill="#283c47" d="M23 166H194L186 160H34Z"/>
    <path fill="none" stroke="#c0e8d7" stroke-width="3" stroke-dasharray="9 9" d="M25 174H192"/>
    <ellipse class="vg-shuttle-shadow" cx="113" cy="166" rx="77" ry="5" fill="#0d1b25"/>

    <g class="vg-shuttle-ship">
      <path class="vg-shuttle-exhaust" fill="${paint('plume')}" d="M67 151H86L96 199H57ZM147 151H166L176 199H137Z"/>
      <path stroke="#85a0a7" stroke-width="4" fill="none" d="M88 145 74 165H64M144 146 160 165H170"/>
      <path fill="#1a2f40" d="M58 142H175L165 154H144V149H87V154H66Z"/>
      <path fill="#d07749" d="M52 126 33 98H51L84 125ZM73 120 87 102H101L98 123Z"/>
      <path fill="#475e68" d="M37 121H58V142H32Z"/>
      <path fill="#e5ede5" d="M44 116H134L147 110H161L179 124 198 132Q205 141 190 144L74 150 44 140Z"/>
      <path fill="#8ca5ab" d="M44 132H196L185 145 76 151 44 140Z"/>
      <path fill="#133544" d="M142 123 149 114H160L173 124ZM178 127H163L168 132H190Z"/>
      <path stroke="#8ad3d6" stroke-width="3" d="M151 117H160"/>
      <path fill="#26414c" d="M65 119H135V145H65Z"/>
      <path class="vg-shuttle-freight" fill="${paint('packs')}" d="M69 120H134V144H69Z"/>
      <path stroke="#d9e5e3" stroke-width="3" d="M67 118V146M136 118V146"/>
      <path fill="#d77a43" d="M48 126H59V138H48ZM149 136H181L170 141H149Z"/>
      <path stroke="#d8f583" stroke-width="3" d="M38 126V137M184 136H193"/>
    </g>

    <g>
      <path fill="#182c37" d="M204 86 227 58H370L397 81V165L373 179H222L204 166Z"/>
      <path stroke="#acc2c0" stroke-width="3" d="M243 61V31M257 55V16M250 28H264M346 63V31"/>
      <circle cx="257" cy="15" r="3" fill="#ffb069"/>
      <path fill="#a8c0bf" d="M324 27Q326 58 357 49Z"/>
      <path d="M332 33 350 24 349 44" fill="none" stroke="#b7c8c5" stroke-width="2"/>
      <circle cx="350" cy="24" r="3" fill="#ddf88b"/>
      <path fill="#738d97" d="M266 61 279 41H316L328 61Z"/>
      <path fill="#81d8d4" d="M280 46H314L318 53H275Z"/>
      <path stroke="#304350" stroke-width="3" d="M291 45V54M305 45V54"/>
      <path fill="#cddee0" d="M202 79 224 56H374L399 79Z"/>
      <path fill="#8ca6ae" d="M210 79 227 63H372L389 79Z"/>
      <path stroke="#435969" stroke-width="2" d="M252 63 243 79M277 63 273 79M321 63 325 79M349 63 358 79"/>
      <path fill="#819aa2" d="M209 83H230V165H209ZM372 83H393V165H372Z"/>
      <path fill="#e9a466" d="M213 95H225V139H213ZM377 95H389V139H377Z"/>
      <path fill="#14303c" d="M201 76H399V85H201Z"/>
      <path stroke="#c8ec99" stroke-width="3" d="M239 81H260M290 81H311M341 81H362"/>
      <rect x="235" y="88" width="132" height="70" fill="${paint('packs')}"/>
      <g clip-path="${paint('shelf')}">
        <g class="vg-shuttle-level" style="--vg-shuttle-morning:${offset(b)};--vg-shuttle-survey:${offset(c)}">
          <rect x="235" y="88" width="132" height="70" fill="#11232c"/>
          <path stroke="#334653" stroke-width="2" d="M235 103H367M235 117H367M235 131H367M235 145H367"/>
        </g>
      </g>
      <path fill="#6d8993" d="M199 161H403V171H199Z"/>
      <path stroke="#223743" stroke-width="5" stroke-dasharray="9 5" d="M230 166H373"/>
      <path fill="#344d58" d="M196 171H406V178H196Z"/>
    </g>

    <g class="vg-shuttle-rover">
      <ellipse cx="455" cy="188" rx="62" ry="4" fill="#0a1a24"/>
      <path class="vg-shuttle-delivery" d="M407 130H462V158H407Z" fill="${paint('packs')}"/>
      <path stroke="#cfd6c9" stroke-width="2.5" d="M465 141V111M458 116H472"/>
      <circle cx="465" cy="109" r="3" fill="#f6aa76"/>
      <path fill="#d3e4da" d="M401 153H462V132H489L512 155V169H399Z"/>
      <path fill="#164356" d="M469 136H487L500 150H469Z"/>
      <path stroke="#78cbc2" stroke-width="3" d="M472 139H485"/>
      <path fill="#b77149" d="M399 158H511V167H399Z"/>
      <path stroke="#88a7ac" stroke-width="4" d="M396 170H515"/>
      <path stroke="#efffa6" stroke-width="4" d="M502 158H512"/>
      ${wheel(416)}${wheel(452)}${wheel(490)}
    </g>
    <path fill="#425767" d="M5 204 18 193 34 199 39 206ZM148 210 165 205 182 211ZM566 215 579 205 595 208 600 217Z"/>
    </svg>`;
  }

  root.VGShuttle = { scene };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.VGShuttle;
})(typeof window !== 'undefined' ? window : globalThis);
