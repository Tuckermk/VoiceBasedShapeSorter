// Shape generators for a shape-sorter game.
// Every shape is a 2D profile in the XY plane (fits inside the cube's
// -1..1 square cross-section) extruded along Z from -halfDepth to +halfDepth.
// Each returns { positions, normals, indices } (flat arrays, flat-shaded).

// ---------- helpers ----------

// Ear-clipping triangulation for a simple CCW polygon. Returns index triples.
function triangulate(pts) {
  const tris = [];
  const idx = pts.map((_, i) => i);
  const cross = (a, b, c) =>
    (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const inTri = (p, a, b, c) =>
    cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0;

  let guard = 0;
  while (idx.length > 3 && guard++ < 10000) {
    let clipped = false;
    for (let i = 0; i < idx.length; i++) {
      const i0 = idx[(i + idx.length - 1) % idx.length];
      const i1 = idx[i];
      const i2 = idx[(i + 1) % idx.length];
      const a = pts[i0], b = pts[i1], c = pts[i2];
      if (cross(a, b, c) <= 1e-9) continue; // reflex or degenerate
      let ear = true;
      for (const j of idx) {
        if (j === i0 || j === i1 || j === i2) continue;
        if (inTri(pts[j], a, b, c)) { ear = false; break; }
      }
      if (!ear) continue;
      tris.push([i0, i1, i2]);
      idx.splice(i, 1);
      clipped = true;
      break;
    }
    if (!clipped) break; // bad polygon
  }
  if (idx.length === 3) tris.push([idx[0], idx[1], idx[2]]);
  return tris;
}

// Extrude a CCW 2D outline along Z.
function extrude(profile, halfDepth = 1.0) {
  const positions = [], normals = [], indices = [];
  const d = halfDepth;
  const addVert = (x, y, z, nx, ny, nz) => {
    positions.push(x, y, z);
    normals.push(nx, ny, nz);
    return positions.length / 3 - 1;
  };

  // Front cap (+Z)
  const tris = triangulate(profile);
  let base = positions.length / 3;
  profile.forEach(([x, y]) => addVert(x, y, d, 0, 0, 1));
  tris.forEach(([a, b, c]) => indices.push(base + a, base + b, base + c));

  // Back cap (-Z), reversed winding
  base = positions.length / 3;
  profile.forEach(([x, y]) => addVert(x, y, -d, 0, 0, -1));
  tris.forEach(([a, b, c]) => indices.push(base + a, base + c, base + b));

  // Side walls
  for (let i = 0; i < profile.length; i++) {
    const [ax, ay] = profile[i];
    const [bx, by] = profile[(i + 1) % profile.length];
    const dx = bx - ax, dy = by - ay;
    const len = Math.hypot(dx, dy) || 1;
    const nx = dy / len, ny = -dx / len; // outward for CCW outline
    const a0 = addVert(ax, ay, -d, nx, ny, 0);
    const b0 = addVert(bx, by, -d, nx, ny, 0);
    const b1 = addVert(bx, by, d, nx, ny, 0);
    const a1 = addVert(ax, ay, d, nx, ny, 0);
    indices.push(a0, b0, b1, a0, b1, a1);
  }
  return { positions, normals, indices };
}

// ---------- shape profiles ----------

// Rectangle: 1 wide x 2 tall (half the cube's width, full height)
function createRectangle(halfDepth = 1.0, halfW = 0.5, halfH = 1.0) {
  return extrude(
    [[-halfW, -halfH], [halfW, -halfH], [halfW, halfH], [-halfW, halfH]],
    halfDepth
  );
}

// Cylinder: circle of radius 1 extruded along Z
function createCylinder(halfDepth = 1.0, radius = 1.0, segments = 48) {
  const pts = [];
  for (let i = 0; i < segments; i++) {
    const t = (i / segments) * Math.PI * 2;
    pts.push([radius * Math.cos(t), radius * Math.sin(t)]);
  }
  return extrude(pts, halfDepth);
}

// Orange slice: half-disc (semicircle) of radius 1, centered vertically
function createOrangeSlice(halfDepth = 1.0, radius = 1.0, segments = 32) {
  const pts = [];
  const yOff = -radius / 2; // centers the 'height = radius' shape
  // Flat edge along the bottom, then arc over the top (CCW)
  pts.push([-radius, yOff]);
  pts.push([radius, yOff]);
  for (let i = 1; i < segments; i++) {
    const t = (i / segments) * Math.PI; // 0 -> PI
    pts.push([radius * Math.cos(t), radius * Math.sin(t) + yOff]);
  }
  // Fix ordering: pts[1] is (r, yOff) = angle 0, arc continues to angle PI,
  // which is pts[0], so the outline closes itself.
  return extrude(pts, halfDepth);
}

// Arch: outer width 2, rectangular legs topped by a semicircle, with a
// semicircular opening (inner radius 0.5) cut out underneath.
function createArch(halfDepth = 1.0, outerR = 1.0, innerR = 0.5, segments = 32) {
  const pts = [];
  pts.push([-outerR, -1.0]);
  pts.push([-innerR, -1.0]);
  pts.push([-innerR, 0.0]);
  // inner arc, left to right over the top (clockwise)
  for (let i = 1; i < segments; i++) {
    const t = Math.PI - (i / segments) * Math.PI;
    pts.push([innerR * Math.cos(t), innerR * Math.sin(t)]);
  }
  pts.push([innerR, 0.0]);
  pts.push([innerR, -1.0]);
  pts.push([outerR, -1.0]);
  pts.push([outerR, 0.0]);
  // outer arc, right to left over the top (counter-clockwise)
  for (let i = 1; i <= segments; i++) {
    const t = (i / segments) * Math.PI;
    pts.push([outerR * Math.cos(t), outerR * Math.sin(t)]);
  }
  return extrude(pts, halfDepth);
}

// ---------- usage ----------
// const shape = createArch();
// gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(shape.positions), gl.STATIC_DRAW);
// normals -> new Float32Array(shape.normals)
// indices -> new Uint16Array(shape.indices), draw with
//   gl.drawElements(gl.TRIANGLES, shape.indices.length, gl.UNSIGNED_SHORT, 0);


// ---------- cube (for drawElements) ----------
// Same 24 vertices as the original positions array, plus normals and indices.
function createCube() {
  const positions = [
    // Front
    -1, -1,  1,   1, -1,  1,   1,  1,  1,  -1,  1,  1,
    // Back
    -1, -1, -1,  -1,  1, -1,   1,  1, -1,   1, -1, -1,
    // Top
    -1,  1, -1,  -1,  1,  1,   1,  1,  1,   1,  1, -1,
    // Bottom
    -1, -1, -1,   1, -1, -1,   1, -1,  1,  -1, -1,  1,
    // Right
     1, -1, -1,   1,  1, -1,   1,  1,  1,   1, -1,  1,
    // Left
    -1, -1, -1,  -1, -1,  1,  -1,  1,  1,  -1,  1, -1,
  ];

  // One normal per face, repeated for its 4 vertices
  const faceNormals = [
    [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0],
  ];
  const normals = faceNormals.flatMap((n) => [...n, ...n, ...n, ...n]);

  // Each face is 4 vertices drawn as 2 triangles: (0,1,2) and (0,2,3)
  const indices = [];
  for (let face = 0; face < 6; face++) {
    const o = face * 4;
    indices.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }

  return { positions, normals, indices };
}

export {createArch, createCube, createCylinder, createOrangeSlice, createRectangle}