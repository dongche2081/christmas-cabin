import * as T from '../vendor/three.module.js';
import {
  TAU,
  v,
  random,
  mesh,
  box,
  group,
  sphere,
  metal,
  canvasMap,
  roundedBlock,
  orb,
} from './geometry.js';
const wrapCache = new Map();
function wrapping(palette, pattern) {
  const code = palette.join() + pattern;
  if (wrapCache.has(code)) return wrapCache.get(code);
  const rand = random(22 + pattern);
  const map = canvasMap(256, 256, (c, w, h) => {
    c.fillStyle = palette[0];
    c.fillRect(0, 0, w, h);
    if (pattern === 2) {
      for (let j = 0; j < 9; j++)
        for (let i = 0; i < 9; i++) {
          c.save();
          c.translate(i * 36 + (j % 2) * 18, j * 35);
          c.rotate((j * 7 + i) * 0.37);
          c.strokeStyle = palette[2] + 'a8';
          c.lineWidth = 1.0;
          for (let ray = 0; ray < 6; ray++) {
            c.rotate(TAU / 6);
            c.beginPath();
            c.moveTo(0, 0);
            c.lineTo(8, 0);
            c.moveTo(4, 0);
            c.lineTo(6, -3);
            c.moveTo(4, 0);
            c.lineTo(6, 3);
            c.stroke();
          }
          c.restore();
        }
    } else {
      c.fillStyle = pattern === 1 ? '#29131755' : '#16292369';
      for (let i = 0; i < 4; i++) {
        c.fillRect(i * 64 + 11, 0, 17, h);
        c.fillRect(0, i * 64 + 11, w, 17);
      }
      c.fillStyle = palette[2] + '5b';
      for (let i = 0; i < 8; i++) {
        c.fillRect(i * 32 + 3, 0, 1, h);
        c.fillRect(0, i * 32 + 3, w, 1);
        c.fillRect(i * 32 + 6, 0, 1, h);
        c.fillRect(0, i * 32 + 6, w, 1);
      }
    }
    for (let i = 0; i < 5400; i++) {
      c.fillStyle = i % 2 ? '#fff1c127' : '#2d171424';
      c.fillRect(rand() * w, rand() * h, 2, 1);
    }
  });
  map.wrapS = map.wrapT = T.RepeatWrapping;
  const mat = metal('#ffffff', 0.65, 0.12, { map });
  wrapCache.set(code, mat);
  return mat;
}
function bow(parent, metalMat, y, width) {
  for (const side of [-1, 1]) {
    const loop = new T.CatmullRomCurve3([
      v(0, y, 0),
      v(side * 0.12 * width, y + 0.145 * width, 0.012),
      v(side * 0.36 * width, y + 0.195 * width, 0.026),
      v(side * 0.42 * width, y + 0.1 * width, 0.013),
      v(side * 0.33 * width, y + 0.046 * width, -0.009),
      v(0, y, -0.014),
    ]);
    const tail = new T.CatmullRomCurve3([
      v(0, y, 0),
      v(side * 0.092 * width, y + 0.026, -0.092),
      v(side * 0.154 * width, y - 0.01, -0.2),
      v(side * 0.25 * width, y - 0.061, -0.27),
    ]);
    for (const curve of [loop, tail]) {
      const coords = [],
        idx = [],
        slices = 22;
      for (let j = 0; j <= slices; j++) {
        const t = j / slices,
          p = curve.getPointAt(t),
          w = 0.048 * width * (0.5 + 0.5 * Math.sin(Math.PI * t));
        const tilt = 0.48 * Math.sin(t * 10 + side);
        for (const [u, d] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ]) {
          coords.push(p.x, p.y + u * w * tilt + d * 0.012 * width, p.z + u * w);
        }
        if (j === 0) continue;
        const a = (j - 1) * 4,
          b = j * 4;
        for (const [c, d] of [
          [0, 1],
          [1, 3],
          [3, 2],
          [2, 0],
        ])
          idx.push(a + c, b + c, b + d, a + c, b + d, a + d);
      }
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(coords, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      mesh(parent, g, metalMat);
    }
  }
  sphere(parent, metalMat, [0, y - 0.013, 0], [0.072 * width, 0.049 * width, 0.063 * width]);
}
function cartonGeometry(w, h, d, r, bevel) {
  const g = roundedBlock(w, h, r, d, null, bevel),
    pos = g.attributes.position,
    norm = g.attributes.normal,
    uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i),
      z = pos.getZ(i);
    const nx = Math.abs(norm.getX(i)),
      ny = Math.abs(norm.getY(i)),
      nz = Math.abs(norm.getZ(i));
    if (nz >= nx && nz >= ny) uv.setXY(i, 0.5 + x / w, 0.5 + y / w);
    else if (ny >= nx) uv.setXY(i, 0.5 + x / w, z / w);
    else uv.setXY(i, z / w, 0.5 + y / w);
  }
  return g;
}
export function parcel(parent, position, size, turn, palette, pattern) {
  const [w, h, d] = size;
  const root = group(parent, position);
  const p = group(root);
  root.rotation.y = turn;
  const paper = wrapping(palette, pattern);
  const satin = metal(palette[1], 0.32, 0.47, { side: T.DoubleSide });
  const seam = metal(palette[0], 0.73, 0.15);
  mesh(p, cartonGeometry(w - 0.054, h * 0.84, d - 0.059, 0.035, 0.029), paper, [
    0,
    h * 0.425,
    -d / 2 + 0.03,
  ]);
  mesh(p, cartonGeometry(w - 0.035, h * 0.17, d - 0.034, 0.024, 0.026), paper, [
    0,
    h * 0.911,
    -d / 2 + 0.017,
  ]);
  box(p, seam, [0, h * 0.829, 0], [w + 0.002, 0.018, d + 0.004]);
  const ribbonW = w * 0.125;
  box(p, satin, [0, h / 2, 0], [ribbonW, h + 0.021, d + 0.025]);
  box(p, satin, [0, h / 2, 0], [w + 0.039, h + 0.022, ribbonW]);
  bow(p, satin, h + 0.075, w);
  const top=group(p);
  const parts=p.children.slice();
  top.add(parts[1],...parts.slice(5,-1));
  for(const band of parts.slice(3,5)){band.scale.y*=.84;band.position.y*=.84}
  box(top,satin,[0,h*.923,0],[ribbonW,h*.18,d+.026]);
  box(top,satin,[0,h*.923,0],[w+.04,h*.18,ribbonW]);
  box(p,metal('#35130d',.9,0),[0,h*.856,0],[w*.91,.008,d*.9]);
  root.userData.top=top;root.userData.height=h;
  root.updateWorldMatrix(true, true);
  const bottom = new T.Box3().setFromObject(p).min.y;
  p.position.y = root.position.y - bottom;
  return root;
}
