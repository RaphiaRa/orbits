import * as math from "./math.js";

function polarToCartesian(theta, phi) {
  let x = Math.sin(theta) * Math.cos(phi);
  let y = Math.cos(theta) * Math.cos(phi);
  let z = Math.sin(phi);
  return [x, y, z];
}

function normalizeVertex(v) {
  let vec = math.Vector3d(v[0], v[1], v[2]);
  let n = math.Vector3dNormalize(vec);
  return [n.x, n.y, n.z];
}

function getNormal(v0, v1, v2) {
  let vec0 = math.Vector3d(v0[0], v0[1], v0[2]);
  let vec1 = math.Vector3d(v1[0], v1[1], v1[2]);
  let vec2 = math.Vector3d(v2[0], v2[1], v2[2]);
  let n = math.Vector3dNormalize(
    math.Vector3dCross(
      math.Vector3dSub(vec1, vec0),
      math.Vector3dSub(vec2, vec0),
    ),
  );
  return [n.x, n.y, n.z];
}

class Icosphere {
  constructor(subdivisions) {
    this.vertices = [];
    this.normals = [];
    this.attributes = [];
    this.subdivisions = subdivisions;
    this.setupVertices();
    this.setupNormals();
    this.setupAttributes();
  }

  setupVertices() {
    // we create a simple icosphere made of 
    // a single vertice at the north and south pole
    // as well as 5 longitudinal vertices 
    // on 2 latitude levels
    let vertices = [];
    const top = polarToCartesian(0, Math.PI / 2);
    const bottom = polarToCartesian(0, -Math.PI / 2);
    const points = 5;
    const step = (2 * Math.PI) / points;
    const offset = step / 2;
    const latitudes = [Math.atan(1 / 2), -Math.atan(1 / 2)];
    for (let k = 0; k < points; k++) {
      let k0 = k;
      let k1 = (k0 + 1) % points;
      let uv0 = polarToCartesian(k0 * step, latitudes[0]);
      let uv1 = polarToCartesian(k1 * step, latitudes[0]);
      let lv0 = polarToCartesian(offset + k0 * step, latitudes[1]);
      let lv1 = polarToCartesian(offset + k1 * step, latitudes[1]);
      this.vertices.push(top, uv0, uv1);
      this.vertices.push(uv0, lv0, uv1);
      this.vertices.push(uv1, lv0, lv1);
      this.vertices.push(lv0, bottom, lv1);
    }

    for (let i = 0; i < this.subdivisions; i++) {
      this.subdivide(vertices);
    }

    // normalize the vertices
    for (let i = 0; i < this.vertices.length; i++) {
      let v = this.vertices[i];
      let n = normalizeVertex(v);
      this.vertices[i] = n;
    }
  }

  subdivide() {
    let newVertices = [];
    // we iterate over all triangles and
    // subdivide each triangles along it's edges
    // to create 4 new triangles (replacing the original one)
    for (let i = 0; i < this.vertices.length; i += 3) {
      let v0 = this.vertices[i + 0];
      let v1 = this.vertices[i + 1];
      let v2 = this.vertices[i + 2];

      let v01 = [0, 0, 0];
      let v12 = [0, 0, 0];
      let v20 = [0, 0, 0];

      for (let j = 0; j < 3; j++) {
        v01[j] = (v0[j] + v1[j]) / 2;
        v12[j] = (v1[j] + v2[j]) / 2;
        v20[j] = (v2[j] + v0[j]) / 2;
      }

      //adapt original triangle
      this.vertices[i + 0] = v0;
      this.vertices[i + 1] = v01;
      this.vertices[i + 2] = v20;

      //new triangles
      newVertices.push(v01, v1, v12);
      newVertices.push(v20, v12, v2);
      newVertices.push(v01, v12, v20);
    }
    this.vertices = this.vertices.concat(newVertices);
  }

  setupNormals() {
    for (let i = 0; i < this.vertices.length; i += 3) {
      let v0 = this.vertices[i + 0];
      let v1 = this.vertices[i + 1];
      let v2 = this.vertices[i + 2];
      let n = getNormal(v0, v1, v2);
      this.normals.push(n[0], n[1], n[2]);
    }
  }

  setupAttributes() {
    // create attributes from vertices and normals
    for (let i = 0; i < this.vertices.length; i += 3) {
      let v0 = this.vertices[i + 0];
      let v1 = this.vertices[i + 1];
      let v2 = this.vertices[i + 2];
      this.attributes.push(v0[0], v0[1], v0[2], 1.0, 0.0, 0.0);
      this.attributes.push(v1[0], v1[1], v1[2], 0.0, 1.0, 0.0);
      this.attributes.push(v2[0], v2[1], v2[2], 0.0, 0.0, 1.0);
    }
  }
}

export default Icosphere;
