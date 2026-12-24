// Terrain : UN seul SVG (lac, socle en strates, dessus en cases). Le dessus est dessiné en coordonnées de
// grille dans un groupe par secteur (data-sector : la zone de carte d'un quartier), projeté par une matrice
// affine. Chaque case est un <g class="ow-tile"> de deux triangles (aplats low-poly).
import { P, f, pts, rng, HW, HH } from './iso.js';
import { N, CELLS, SECTOR_ORDER, BANDES_ILE, bandeCells, groundDetails, sectorOutline, routes, sectorAt, ileAgrandie } from './layout.js';

export const D = 74; // épaisseur visible du socle
const ILE0 = { r: 0, c: 0, h: N, w: N };
// emprise (px monde) autour d'une île { r, c, h, w } : marges à gauche, en haut, à droite, en bas de ses coins
function autour(g, [l, t, r, b]) {
  const T = P(g.c, g.r), L = P(g.c, g.r + g.h), B = P(g.c + g.w, g.r + g.h), Rt = P(g.c + g.w, g.r);
  return { x: L[0] - l, y: T[1] - t, w: Rt[0] + r - L[0] + l, h: B[1] + b - T[1] + t };
}
const M_TERRAIN = [176, 90, 176, 216], M_BOUNDS = [46, 150, 46, 106];
export const TERRAIN = autour(ILE0, M_TERRAIN); // { x: -560, y: -90, w: 1120, h: 690 }
/** Emprise utile pour le cadrage (île, arbres du fond, socle, un peu de lac). */
export const BOUNDS = autour(ILE0, M_BOUNDS); // { x: -430, y: -150, w: 860, h: 640 }
/** L'île, avec ces bandes gagnées : l'île agrandie au Bourg, sinon celle d'origine (les bandes du Hameau et du Village
 * n'en changent pas l'emprise). */
export const ileDe = (bandes = []) => ileAgrandie(bandes) || ILE0;
/** Emprise du terrain dessiné, et celle du cadrage, avec ces bandes gagnées. */
export const terrainBox = (bandes = []) => autour(ileDe(bandes), M_TERRAIN);
export const boundsFor = (bandes = []) => autour(ileDe(bandes), M_BOUNDS);

const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/** Contour d'un secteur en coordonnées écran (px monde). */
export function sectorPolygon(id) {
  return sectorOutline(id).map(([u, v]) => P(u, v));
}

// part : longueur de la face rapportée au bord de l'île (1 pour l'île ; le bout de falaise d'une bande est plus court,
// ses fissures, cailloux et racines le sont d'autant).
function strata(o, A, Bp, side, seed, part = 1) {
  const r = rng(seed), n = Math.max(8, Math.round(40 * part));
  const nb = (k) => Math.round(k * part);
  const top = (i) => lerp(A, Bp, i / n);
  const line = (d, amp, ph) => Array.from({ length: n + 1 }, (_, i) => { const [x, y] = top(i); return [x, y + d + Math.sin(i * 0.62 + ph) * amp + (r() - 0.5) * amp * 0.9]; });
  const b1 = line(6.5, 1.2, 1).map((p, i) => ((i % 5 === 2 || i % 7 === 4) ? [p[0], p[1] + 3.5 + r() * 4] : p));
  const bD = Array.from({ length: n + 1 }, (_, i) => { const [x, y] = top(i); return [x, y + D]; });
  const bounds = [b1, line(24, 2.2, 2), line(42, 2.6, 4), line(57, 2, 5), bD];
  const mats = ['earth', 'ochre', 'clay', 'rock'];
  for (let k = 0; k < 4; k++) o.push(`<polygon points="${pts(bounds[k].concat(bounds[k + 1].slice().reverse()))}" class="${mats[k]}-${side}"/>`);
  for (let k = 0; k < nb(9); k++) {
    const i = Math.floor(r() * (n - 6)), d = 30 + r() * 10, len = 3 + Math.floor(r() * 4);
    const seg = Array.from({ length: len }, (_, j) => { const [x, y] = top(i + j); return [x, y + d + (r() - 0.5) * 2]; });
    o.push(`<polyline points="${pts(seg)}" class="k-clay-${side}" stroke-width="1" opacity=".55"/>`);
  }
  for (let k = 0; k < nb(26); k++) {
    const [x, y] = top(r() * n), d = 46 + r() * 24, rx = 2 + r() * 3.4, ry = 1.4 + r() * 2;
    o.push(`<ellipse cx="${f(x)}" cy="${f(y + d + 1)}" rx="${f(rx)}" ry="${f(ry)}" class="rock-r"/><ellipse cx="${f(x - 0.5)}" cy="${f(y + d)}" rx="${f(rx * 0.85)}" ry="${f(ry * 0.8)}" class="rock-${side === 'l' ? 't' : 'l'}"/>`);
  }
  for (let k = 0; k < nb(7); k++) {
    const [x, y] = top(2 + r() * (n - 4));
    o.push(`<path d="M${f(x)},${f(y + 7)}q${f(-2 + r() * 4)},6 ${f(-1 + r() * 2)},${f(10 + r() * 8)}" class="k-earth-r" stroke-width=".9" opacity=".7"/>`);
  }
  o.push(`<polygon points="${pts(bD.map((p) => [p[0], p[1] - 7]).concat(bD.slice().reverse()))}" class="rock-r" opacity=".55"/>`);
  o.push(`<polyline points="${pts(bD.map((p) => [p[0], p[1] - 0.5]))}" class="ow-foam"/>`);
  return b1;
}

// bande d'herbe du rebord, découpée par secteur pour suivre sa couleur
function lipStrip(A, Bp, b1, t0, t1) {
  const n = b1.length - 1;
  const i0 = Math.round(t0 * n), i1 = Math.round(t1 * n);
  const top = Array.from({ length: i1 - i0 + 1 }, (_, k) => lerp(A, Bp, (i0 + k) / n));
  const bottom = b1.slice(i0, i1 + 1).reverse();
  return `<polygon points="${pts(top.concat(bottom))}" class="lip-SIDE"/>`;
}

// une case de sol : deux triangles, le second d'un des trois tons d'herbe (n entre 0 et 1)
function tileSVG(r, c, n) {
  const flip = (r + c) % 2 === 0;
  const a = flip ? `${c},${r} ${c + 1},${r} ${c + 1},${r + 1}` : `${c},${r} ${c + 1},${r} ${c},${r + 1}`;
  const b = flip ? `${c},${r} ${c + 1},${r + 1} ${c},${r + 1}` : `${c + 1},${r} ${c + 1},${r + 1} ${c},${r + 1}`;
  const tb = n < 0.33 ? 'grassl' : n < 0.66 ? 'grass' : 'grassd';
  return `<g class="ow-tile" data-cell="${r}-${c}"><polygon points="${a}" class="grass-t"/><polygon points="${b}" class="${tb}-t"/></g>`;
}
const GRID = `<g transform="matrix(${HW},${HH},${-HW},${HH},0,0)" stroke-width=".02">`;

// détail debout (touffe d'herbe ou fleur) en coordonnées écran
function detailSVG(d) {
  const [x, y] = P(d.u, d.v);
  if (d.flower) {
    const c = ['fl1', 'fl2', 'fl3'][d.tone];
    return `<path d="M${f(x)},${f(y)}v-3" class="k-leafd-l" stroke-width=".7"/><circle cx="${f(x)}" cy="${f(y - 3.4)}" r="1.5" class="${c}-t"/>`;
  }
  return `<path d="M${f(x - 2)},${f(y)}l-.8,-3.2M${f(x)},${f(y)}l0,-4.2M${f(x + 2)},${f(y)}l.9,-3.2" class="k-grassd-r" stroke-width=".9"/>`;
}

function sectorGround(id, details) {
  const R = rng(id.length * 31 + 7);
  const g = [];
  g.push(GRID);
  for (const [r, c] of CELLS[id]) g.push(tileSVG(r, c, R()));
  // sols particuliers
  if (id === 'place') {
    g.push('<circle cx="6" cy="6" r="1.15" class="pathe-t" stroke="none"/><circle cx="6" cy="6" r="1.02" class="cobble-t" stroke="none"/>');
    for (let k = 0; k < 14; k++) { const t = (k / 14) * Math.PI * 2; g.push(`<ellipse cx="${f(6 + Math.cos(t) * 0.8)}" cy="${f(6 + Math.sin(t) * 0.8)}" rx=".11" ry=".08" class="pathe-t" stroke="none"/>`); }
  }
  if (id === 'atelier') g.push('<rect x="8.6" y="8.55" width="2.8" height="1.9" rx=".35" class="path-t" stroke="none" opacity=".75"/><rect x="8.75" y="6.6" width="1.5" height="1.2" rx=".3" class="path-t" stroke="none" opacity=".6"/>');
  if (id === 'mairie') g.push('<rect x="7.8" y="3.1" width="2.6" height=".9" rx=".2" class="cobble-t" stroke="none"/><path d="M8.45,3.1V4M9.1,3.1V4M9.75,3.1V4M7.8,3.55H10.4" class="k-pathe-t" stroke-width=".04"/>');
  if (id === 'ecole') g.push('<ellipse cx="2.9" cy="5.3" rx=".9" ry=".45" class="grassl-t" stroke="none"/><ellipse cx="0.9" cy="2.4" rx=".5" ry=".4" class="grassd-t" stroke="none" opacity=".7"/>');
  g.push('</g>');
  // détails debout (herbes, fleurs) en coordonnées écran
  for (const d of details.filter((x) => x.sector === id && !x.bande)) g.push(detailSVG(d));
  return g.join('');
}

/**
 * Routes (lot D), en grille, d'un seul trait : tous les bords d'abord, puis toute la chaussée, pour qu'aucun raccord ne
 * se voie. segs : [{ seg: [[u0, v0], [u1, v1]], carre }] ; un bout carré est un raccord (bord de l'île, sous une bande).
 */
function routesSVG(segs) {
  const d = (s) => `M${s.seg[0][0]},${s.seg[0][1]}L${s.seg[1][0]},${s.seg[1][1]}`;
  const trait = (cls, w) => segs.map((s) => `<path d="${d(s)}" class="${cls}" stroke-width="${w}" stroke-linecap="${s.carre ? 'butt' : 'round'}"/>`).join('');
  return `${trait('k-pathe-t', 0.9)}${trait('k-path-t', 0.72)}`;
}
// prolonge un segment de t (grille) au-delà de sa fin (t > 0) ou en deçà de son début (t < 0)
function allonge([[u0, v0], [u1, v1]], t) {
  const l = Math.hypot(u1 - u0, v1 - v0), du = (u1 - u0) / l, dv = (v1 - v0) / l;
  return t > 0 ? [[u0, v0], [u1 + du * t, v1 + dv * t]] : [[u0 + du * t, v0 + dv * t], [u1, v1]];
}

/**
 * Bande gagnée sur la forêt (lot F), dans un groupe à part que le moment « la forêt recule » fait monter : son bout de
 * falaise (la face +u, seule visible ; les autres regardent le fond), son sol et ses touffes. Dessinée avant le socle et
 * le sol de l'île, qui en cachent le pied.
 */
function bandeSVG(id, details) {
  const b = BANDES_ILE[id];
  const o = [];
  if (b.ile) socle(o, b, true);
  else if (b.r + b.h <= 0) {
    // bande du fond : sa face +u
    const A = P(b.c + b.w, b.r), Bp = P(b.c + b.w, b.r + b.h);
    const b1 = strata(o, A, Bp, 'r', 11, b.h / N);
    o.push(lipStrip(A, Bp, b1, 0, 1).replace('SIDE', 'r'));
  } else {
    // bande du côté des Champs : sa face +v
    const A = P(b.c, b.r + b.h), Bp = P(b.c + b.w, b.r + b.h);
    const b1 = strata(o, A, Bp, 'l', 12, b.w / N);
    o.push(lipStrip(A, Bp, b1, 0, 1).replace('SIDE', 'l'));
  }
  const R = rng(b.c * 7 + b.r * 13 + 5);
  o.push(GRID);
  for (const [r, c] of bandeCells([id])) o.push(tileSVG(r, c, R()));
  // la route qui la traverse part de sous l'île (le sol de l'île, dessiné après, en cache le début et son bout rond)
  // (sur l'île agrandie, le boulevard n'en part pas : il fait le tour, ses bouts sont ronds)
  const avecBandes = b.ile ? Object.keys(BANDES_ILE) : [id];
  o.push(routesSVG((routes(avecBandes).bandes[id] || []).map((s, i) => ({ seg: !b.ile || i < 4 ? allonge(s, -0.4) : s, carre: false }))));
  o.push('</g>');
  for (const d of details.filter((x) => x.bande === id)) o.push(detailSVG(d));
  if (b.ile) o.push(aretes(b));
  return `<g class="ow-ground ow-bande" data-bande="${id}">${o.join('')}</g>`;
}

/**
 * Socle d'une île { r, c, h, w } (ses deux faces visibles), échelle et barque sous la route avant. bourg : l'île
 * agrandie, dont la bande d'herbe du rebord suit le quartier de chaque case du bord ; sinon, les lèvres de l'île
 * d'origine, par quartier, rendues pour les groupes de secteur.
 */
function socle(o, g, bourg = false) {
  const L = P(g.c, g.r + g.h), B = P(g.c + g.w, g.r + g.h), Rt = P(g.c + g.w, g.r);
  const b1L = strata(o, L, B, 'l', bourg ? 15 : 5, g.w / N);
  const b1R = strata(o, B, Rt, 'r', bourg ? 16 : 6, g.h / N);
  // échelle et barque sous la route avant (u = 6) ; le quai lui-même est un bâtiment (vieux quai à rebâtir, models.js)
  const lt = lerp(L, B, (6 - g.c) / g.w);
  let rungs = '';
  for (let d = 8; d < D - 2; d += 7) rungs += `M${f(lt[0] - 4)},${f(lt[1] + d - 2)}l8,4`;
  o.push(`<path d="M${f(lt[0] - 4)},${f(lt[1] - 1)}v${D}M${f(lt[0] + 4)},${f(lt[1] + 3)}v${D}${rungs}" class="k-woodd-l" stroke-width="1.3"/>`);
  const [bx, by] = P(7.05, g.r + g.h + 0.55, -D);
  o.push(`<path d="M${f(bx - 22)},${f(by - 6)}Q${f(bx)},${f(by + 9)} ${f(bx + 22)},${f(by + 5)}L${f(bx + 18)},${f(by - 3)}Q${f(bx)},${f(by - 13)} ${f(bx - 22)},${f(by - 6)}Z" class="woodb-l"/>`);
  o.push(`<path d="M${f(bx - 17)},${f(by - 5.5)}Q${f(bx)},${f(by + 3)} ${f(bx + 17)},${f(by + 1)}Q${f(bx)},${f(by - 9)} ${f(bx - 17)},${f(by - 5.5)}Z" class="woodd-t"/>`);
  if (!bourg) {
    return {
      champs: [lipStrip(L, B, b1L, 0, 6 / 12).replace('SIDE', 'l')],
      atelier: [lipStrip(L, B, b1L, 6 / 12, 1).replace('SIDE', 'l'), lipStrip(B, Rt, b1R, 0, 6 / 12).replace('SIDE', 'r')],
      mairie: [lipStrip(B, Rt, b1R, 6 / 12, 1).replace('SIDE', 'r')],
    };
  }
  // lèvres de l'île agrandie : un morceau par suite de cases du même quartier le long de chaque bord
  const lip = (A, Bp, b1, side, n, quartier) => {
    let k0 = 0;
    for (let k = 1; k <= n; k++) {
      if (k < n && quartier(k) === quartier(k0)) continue;
      o.push(`<g data-sector="${quartier(k0)}">${lipStrip(A, Bp, b1, k0 / n, k / n).replace('SIDE', side)}</g>`);
      k0 = k;
    }
  };
  lip(L, B, b1L, 'l', g.w, (k) => sectorAt(g.r + g.h - 1, g.c + k));
  lip(B, Rt, b1R, 'r', g.h, (k) => sectorAt(g.r + g.h - 1 - k, g.c + g.w - 1));
  return {};
}

// liserés clairs des arêtes d'une île { r, c, h, w } : le fond (gauche et droite) et l'avant
function aretes(g) {
  const L = P(g.c, g.r + g.h), B = P(g.c + g.w, g.r + g.h), Rt = P(g.c + g.w, g.r), T = P(g.c, g.r);
  const path = (list) => `M${pts(list).replace(/ /g, 'L')}`;
  return `<path d="${path([L, T, Rt])}" class="ow-edge"/><path d="${path([L, B, Rt])}" class="ow-edge ow-edge-front"/>`;
}

/**
 * SVG du terrain. Les groupes de secteur portent data-sector ; chaque bande gagnée (lot F), data-bande. Au Bourg, l'île
 * agrandie (une seule bande, data-bande="bourg") porte le socle, le rivage et les arêtes ; l'île d'origine n'est plus que
 * son sol, au milieu, sans socle ni lèvres.
 */
export function terrainSVG(bandes = []) {
  bandes = bandes.filter((id) => Object.hasOwn(BANDES_ILE, id));
  const grande = ileAgrandie(bandes);
  const g = ileDe(bandes), box = terrainBox(bandes);
  const R = rng(42);
  const o = [];
  const L = P(g.c, g.r + g.h), B = P(g.c + g.w, g.r + g.h), Rt = P(g.c + g.w, g.r), T = P(g.c, g.r);
  const Lb = [L[0], L[1] + D], Bb = [B[0], B[1] + D], Rb = [Rt[0], Rt[1] + D];

  // ---- lac (même densité de rides sur un terrain plus grand ; aucune sur l'île ni son socle)
  const cx = (L[0] + Rt[0]) / 2, cy = (T[1] + Bb[1]) / 2 + 1, ax = (Rt[0] - L[0]) / 2 + 86, ay = (Bb[1] - T[1]) / 2 + 61;
  const n = Math.round((70 * box.w * box.h) / (TERRAIN.w * TERRAIN.h));
  for (let i = 0; i < n; i++) {
    const x = box.x + R() * box.w, y = box.y + R() * box.h;
    if (Math.abs(x - cx) / ax + Math.abs(y - cy) / ay < 1.06) continue;
    const w = 6 + R() * 18;
    o.push(`<path d="M${f(x - w)},${f(y)}q${f(w)},-2.6 ${f(2 * w)},0" class="ow-ripple"/>`);
  }
  const sk = D * 0.78;
  o.push(`<polygon points="${pts([Rb, [Rb[0] + sk, Rb[1]], [Bb[0] + sk, Bb[1]], Bb])}" class="ow-lakeshadow"/>`);
  o.push(`<polygon points="${pts([[Lb[0] - 18, Lb[1] + 1], [Bb[0], Bb[1] + 14], [Rb[0] + 18, Rb[1] + 1], Rb, Bb, Lb])}" class="ow-shallow"/>`);
  const rd = D * 0.38;
  o.push(`<polygon points="${pts([Lb, Bb, Rb, [Rb[0], Rb[1] + rd], [Bb[0], Bb[1] + rd], [Lb[0], Lb[1] + rd]])}" class="ow-reflect"/>`);

  // ---- bandes gagnées, avant le socle de l'île : il cache le pied de leur falaise. Au Bourg, l'île agrandie seule.
  const details = groundDetails(9, bandes);
  for (const id of grande ? ['bourg'] : bandes) o.push(bandeSVG(id, details));

  // ---- socle de l'île d'origine (deux faces visibles) ; la bande d'herbe du rebord suit le secteur
  const lips = grande ? {} : socle(o, ILE0);

  // ---- dessus, un groupe par secteur
  for (const id of SECTOR_ORDER) {
    o.push(`<g class="ow-ground" data-sector="${id}">${(lips[id] || []).join('')}${sectorGround(id, details)}</g>`);
  }
  // routes de l'île, par-dessus le sol de tous les secteurs ; celle qui continue sur une bande déborde un peu du bord,
  // pour couvrir le liseré de la dernière case
  o.push(`<g class="ow-routes">${GRID}${routesSVG(routes(bandes).ile.map((x) => ({ seg: x.suite ? allonge(x.seg, 0.05) : x.seg, carre: x.suite })))}</g></g>`);
  if (!grande) o.push(aretesOrigine(bandes));
  return `<svg class="ow-terrain" viewBox="${box.x} ${box.y} ${box.w} ${box.h}" width="${box.w}" height="${box.h}" aria-hidden="true" focusable="false">${o.join('')}</svg>`;
}

// liserés clairs des arêtes de l'île d'origine. Une bande gagnée : le liseré du fond en fait le tour, et l'arête du haut
// de sa falaise est une arête avant (celle du Hameau, au bout côté Mairie ; celle du Village, au bout côté avant).
function aretesOrigine(bandes) {
  const L = P(0, N), B = P(N, N), Rt = P(N, 0), T = P(0, 0);
  const path = (list) => `M${pts(list).replace(/ /g, 'L')}`;
  const fond = [[L]], avant = [];
  if (bandes.includes('village')) {
    const b = BANDES_ILE.village, v1 = b.r + b.h;
    fond.at(-1).push(P(0, v1));
    avant.push([P(0, v1), P(b.c, v1)]);
    fond.push([P(b.c, v1), P(b.c, b.r), P(0, b.r)]);
  }
  fond.at(-1).push(T);
  if (bandes.includes('hameau')) {
    const b = BANDES_ILE.hameau, u1 = b.c + b.w, v0 = b.r + b.h;
    fond.at(-1).push(P(b.c, v0), P(b.c, b.r), P(u1, b.r));
    avant.push([P(u1, b.r), P(u1, v0)]);
    fond.push([P(u1, v0)]);
  }
  fond.at(-1).push(Rt);
  return [...avant.map((s) => `<path d="${path(s)}" class="ow-edge ow-edge-front"/>`), ...fond.map((s) => `<path d="${path(s)}" class="ow-edge"/>`),
    `<path d="${path([L, B, Rt])}" class="ow-edge ow-edge-front"/>`].join('');
}

/** Vecteur écran (px) d'un pas d'une case le long de la normale sortante d'un bord. */
export function edgeNormal(edge) {
  const [x, y] = P(edge.n[0], edge.n[1]);
  return [x, y];
}

/**
 * Front de givre d'un Avis, au pied du bord visé (sur le lac). Dessiné collé au rivage ; world.js le recule le long
 * de la normale selon le temps qui reste. Trois tons : banquise (dessus), tranche des glaçons, liseré d'encre de givre.
 */
export function frontSVG(edge, seed = 3) {
  const R = rng(seed);
  const drop = edge.face ? D : 0;
  const at = (t, off) => {
    const u = edge.a[0] + (edge.b[0] - edge.a[0]) * t + edge.n[0] * off;
    const v = edge.a[1] + (edge.b[1] - edge.a[1]) * t + edge.n[1] * off;
    const [x, y] = P(u, v);
    return [x, y + drop];
  };
  const n = 16;
  const inner = [], outer = [], teeth = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    inner.push(at(t, i % 2 ? 0.34 : 0.14 + R() * 0.06));
    outer.push(at(t, 0.95 + Math.sin(i * 1.3) * 0.08));
  }
  for (let i = 1; i < n; i += 2) {
    const tip = inner[i - 1], mid = inner[i], nxt = inner[i + 1];
    const base = at(i / n, 0.58);
    teeth.push(`<polygon points="${pts([tip, mid, base])}" class="ow-front-l"/><polygon points="${pts([mid, nxt, base])}" class="ow-front-r"/>`);
  }
  const band = pts(inner.concat(outer.slice().reverse()));
  let flakes = '';
  for (const t of [0.22, 0.5, 0.78]) {
    const [x, y] = at(t, 0.68);
    flakes += `<g class="ow-front-flake" transform="translate(${f(x)} ${f(y)})"><path d="M0,-5.5V5.5M-4.8,-2.75L4.8,2.75M-4.8,2.75L4.8,-2.75M-1.6,-4.4L0,-3 1.6,-4.4M-1.6,4.4L0,3 1.6,4.4"/></g>`;
  }
  let floes = '';
  for (const [t, off, s] of [[0.12, 1.35, 1], [0.4, 1.55, 0.8], [0.66, 1.3, 1.1], [0.9, 1.6, 0.7]]) {
    const [x, y] = at(t, off);
    floes += `<polygon points="${pts([[x - 9 * s, y], [x - 2 * s, y - 4 * s], [x + 9 * s, y - 1 * s], [x + 3 * s, y + 4 * s]])}" class="ow-front-floe"/>`;
  }
  return `${floes}<polygon points="${band}" class="ow-front-band"/>${teeth.join('')}<polyline points="${pts(inner)}" class="ow-front-crest"/>${flakes}`;
}

/** Losange d'une case en coordonnées écran (pour vagues de couleur et anneaux). */
export function cellDiamond(r, c, inset = 0) {
  return [P(c + inset, r + inset), P(c + 1 - inset, r + inset), P(c + 1 - inset, r + 1 - inset), P(c + inset, r + 1 - inset)];
}
