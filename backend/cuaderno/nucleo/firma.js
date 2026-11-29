// Firmas con clave (HMAC-SHA256) y texto en base64 «de dirección», escritos en JavaScript puro.
// Están aquí, y no se le piden a Google, para que el programa de la hoja y el servidor de pruebas
// calculen exactamente lo mismo. Las pruebas los comparan con los de Node.

const K256 = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

// Texto → lista de bytes en UTF-8 (Apps Script no tiene TextEncoder).
export function bytesDeTexto(texto) {
  const s = String(texto), out = [];
  for (let i = 0; i < s.length; i++) {
    let c = s.charCodeAt(i);
    if (c >= 0xd800 && c < 0xdc00 && i + 1 < s.length) {
      const d = s.charCodeAt(i + 1);
      if (d >= 0xdc00 && d < 0xe000) { c = 0x10000 + ((c - 0xd800) << 10) + (d - 0xdc00); i++; }
    }
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return out;
}

// Lista de bytes en UTF-8 → texto. Devuelve null si los bytes no son UTF-8 bien formado.
export function textoDeBytes(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    let c, n;
    if (b < 0x80) { c = b; n = 0; }
    else if (b >= 0xc2 && b < 0xe0) { c = b & 31; n = 1; }
    else if (b >= 0xe0 && b < 0xf0) { c = b & 15; n = 2; }
    else if (b >= 0xf0 && b < 0xf5) { c = b & 7; n = 3; }
    else return null;
    for (let k = 0; k < n; k++) {
      const x = bytes[++i];
      if (x === undefined || (x & 0xc0) !== 0x80) return null;
      c = (c << 6) | (x & 63);
    }
    if (c >= 0x10000) { c -= 0x10000; s += String.fromCharCode(0xd800 + (c >> 10), 0xdc00 + (c & 0x3ff)); }
    else s += String.fromCharCode(c);
  }
  return s;
}

export function sha256(bytes) {
  const h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const m = bytes.slice();
  const bits = bytes.length * 8;
  m.push(0x80);
  while (m.length % 64 !== 56) m.push(0);
  const alto = Math.floor(bits / 0x100000000), bajo = bits >>> 0;
  m.push((alto >>> 24) & 255, (alto >>> 16) & 255, (alto >>> 8) & 255, alto & 255);
  m.push((bajo >>> 24) & 255, (bajo >>> 16) & 255, (bajo >>> 8) & 255, bajo & 255);
  const w = new Array(64);
  for (let p = 0; p < m.length; p += 64) {
    for (let i = 0; i < 16; i++) w[i] = ((m[p + 4 * i] << 24) | (m[p + 4 * i + 1] << 16) | (m[p + 4 * i + 2] << 8) | m[p + 4 * i + 3]) >>> 0;
    for (let i = 16; i < 64; i++) {
      const x = w[i - 15], y = w[i - 2];
      const s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3);
      const s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], hh = h[7];
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + K256[i] + w[i]) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h[0] = (h[0] + a) >>> 0; h[1] = (h[1] + b) >>> 0; h[2] = (h[2] + c) >>> 0; h[3] = (h[3] + d) >>> 0;
    h[4] = (h[4] + e) >>> 0; h[5] = (h[5] + f) >>> 0; h[6] = (h[6] + g) >>> 0; h[7] = (h[7] + hh) >>> 0;
  }
  const out = [];
  for (let i = 0; i < 8; i++) out.push((h[i] >>> 24) & 255, (h[i] >>> 16) & 255, (h[i] >>> 8) & 255, h[i] & 255);
  return out;
}

export function hmacSha256(claveBytes, mensajeBytes) {
  let clave = claveBytes.length > 64 ? sha256(claveBytes) : claveBytes.slice();
  while (clave.length < 64) clave.push(0);
  const dentro = [], fuera = [];
  for (let i = 0; i < 64; i++) { dentro.push(clave[i] ^ 0x36); fuera.push(clave[i] ^ 0x5c); }
  return sha256(fuera.concat(sha256(dentro.concat(mensajeBytes))));
}

const ALFABETO_64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

export function base64url(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i], b = bytes[i + 1], c = bytes[i + 2];
    s += ALFABETO_64[a >> 2] + ALFABETO_64[((a & 3) << 4) | ((b || 0) >> 4)];
    if (i + 1 < bytes.length) s += ALFABETO_64[((b & 15) << 2) | ((c || 0) >> 6)];
    if (i + 2 < bytes.length) s += ALFABETO_64[c & 63];
  }
  return s;
}

// Devuelve null si el texto no es base64 «de dirección».
export function bytesDeBase64url(texto) {
  if (typeof texto !== "string" || !/^[A-Za-z0-9_-]*$/.test(texto) || texto.length % 4 === 1) return null;
  const out = [];
  let acumulado = 0, bits = 0;
  for (let i = 0; i < texto.length; i++) {
    acumulado = (acumulado << 6) | ALFABETO_64.indexOf(texto[i]);
    bits += 6;
    if (bits >= 8) { bits -= 8; out.push((acumulado >> bits) & 255); }
  }
  return out;
}

// Firma de un texto con una clave de texto, lista para viajar.
export function firmar(clave, mensaje) {
  return base64url(hmacSha256(bytesDeTexto(clave), bytesDeTexto(mensaje)));
}

// Compara dos textos mirando siempre todas las letras, para no dar pistas por el tiempo que tarda.
export function textosIguales(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  let distinto = a.length ^ b.length;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) distinto |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return distinto === 0;
}
