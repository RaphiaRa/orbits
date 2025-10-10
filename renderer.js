import Icosphere from "./icosphere.js";

// vertex shader program
const vsPlanetSource = `
    attribute vec4 aVertexPosition;
    attribute vec4 aVertexColor;

    uniform mat4 uModelViewMatrix;
    uniform mat4 uProjectionMatrix;

    varying highp vec3 vNormal;
    varying highp vec4 vFragPos;
    varying highp vec4 vColor;

    void main() {
        gl_Position = uProjectionMatrix * uModelViewMatrix * aVertexPosition;
        vFragPos = uModelViewMatrix * aVertexPosition;
        vNormal = mat3(uModelViewMatrix) * aVertexPosition.xyz;
        vColor = aVertexColor;
    }
  `;

// fragment shader program
const fsPlanetSource = `
    #define MAX_LIGHTS 4
    uniform highp mat4 uLights;
    uniform int uNumLights;
    uniform highp vec4 uColor;

    varying highp vec4 vFragPos;
    varying highp vec3 vNormal;

    void main() {
        highp vec3 normal = normalize(vNormal);
        highp vec3 color = uColor.rgb;
        for (int i = 0; i < MAX_LIGHTS; i++) {
            if (i >= uNumLights) break;
            highp vec3 lightDir = normalize(uLights[i].xyz - vFragPos.xyz);
            highp float diff = max(dot(normal, lightDir), 0.0);
            color += diff * uLights[i].w * uColor.rgb;
        }
        gl_FragColor = vec4(color, 1.0);
    }
  `;

// star vertex shader program
const vsStarSource = `
    attribute vec4 aVertexPosition;
    attribute vec4 aVertexColor;

    uniform mat4 uModelViewMatrix;
    uniform mat4 uProjectionMatrix;
    uniform highp float uTime;

    varying highp vec4 vPos;
    varying highp vec4 vFragPos;
    varying highp float vTime;
    varying highp float vNoise;

    highp float random (highp vec4 fragPos) {
        highp float x = dot(fragPos, vec4(12.9898, 78.233, 151.7182, 12.9898));
        return fract(sin(x) * 43758.5453);
    }

    void main() {
        gl_Position = uProjectionMatrix * uModelViewMatrix * aVertexPosition;
        vFragPos = uModelViewMatrix * aVertexPosition;
        vPos = aVertexColor;
        vTime = uTime;
        vNoise = random(aVertexPosition);
    }
  `;

// star fragment shader program
const fsStarSource = `
    varying highp vec4 vPos;
    varying highp float vTime;
    varying highp float vNoise;

    void main() {
        const highp vec3 center = vec3(1.0/3.0, 1.0/3.0, 1.0/3.0);
        highp float dist = distance(vPos.xyz, center);
        highp float green = 0.3 + 0.5 * sin(1.5*abs(sin(5.0 * vNoise + vTime/400.0)) * dist);
        gl_FragColor = vec4(0.8, green, 0.2, 0.85);
    }
    `;

function loadShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    alert(
      `An error occurred compiling the shaders: ${gl.getShaderInfoLog(shader)}`,
    );
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

function initShaderProgram(gl, vsSource, fsSource) {
  const vertexShader = loadShader(gl, gl.VERTEX_SHADER, vsSource);
  const fragmentShader = loadShader(gl, gl.FRAGMENT_SHADER, fsSource);
  const shaderProgram = gl.createProgram();
  gl.attachShader(shaderProgram, vertexShader);
  gl.attachShader(shaderProgram, fragmentShader);
  gl.linkProgram(shaderProgram);
  if (!gl.getProgramParameter(shaderProgram, gl.LINK_STATUS)) {
    alert(
      `Unable to initialize the shader program: ${gl.getProgramInfoLog(
        shaderProgram,
      )}`,
    );
    return null;
  }
  return shaderProgram;
}

export class Camera {
  constructor(ctx) {
    this.projectionMatrix = mat4.create();
    this.viewMatrix = mat4.create();
    this.ctx = ctx;
    mat4.perspective(
      this.projectionMatrix,
      (45 * Math.PI) / 180,
      this.ctx.canvas.clientWidth / this.ctx.canvas.clientHeight,
      0.1,
      10000.0,
    );
    mat4.translate(this.viewMatrix, this.viewMatrix, [-400, -300, -200]);
  }

  // Convert canvas coordinates to world coordinates at z = 0
  canvasToWorldPoint(x, y) {
    // canvas to clip space
    let clipX = (2 * x) / this.ctx.canvas.clientWidth - 1;
    let clipY = 1 - (2 * y) / this.ctx.canvas.clientHeight;

    // clip space to view space
    let invViewProjection = mat4.create();
    mat4.invert(invViewProjection, this.projectionMatrix);
    let world = vec4.fromValues(clipX, clipY, 0, 1);
    vec4.transformMat4(world, world, invViewProjection);
    let direction = vec3.fromValues(
      world[0] / world[3],
      world[1] / world[3],
      world[2] / world[3],
    );
    let r = this.viewMatrix[14] / direction[2];
    let intersection = vec3.create();
    vec3.scaleAndAdd(intersection, vec3.fromValues(0, 0, 0), direction, r);
    return [
      intersection[0] - this.viewMatrix[12],
      intersection[1] - this.viewMatrix[13],
    ];
  }

  translate(x, y, z) {
    mat4.translate(this.viewMatrix, this.viewMatrix, [-x, -y, -z]);
  }

  get projectionViewMatrix() {
    let pv = mat4.create();
    mat4.multiply(pv, this.projectionMatrix, this.viewMatrix);
    return pv;
  }

  get x() {
    return -this.viewMatrix[12];
  }

  get y() {
    return -this.viewMatrix[13];
  }

  get z() {
    return -this.viewMatrix[14];
  }
}

export const BallType = {
  Star: 0,
  Planet: 1,
};

export class Ball {
  constructor(x, y, radius, type) {
    this.x = x;
    this.y = y;
    this.radius = radius;
    this.type = type;
    let r = Math.random() * 0.3 + 0.25;
    let g = Math.random() * 0.3 + 0.25;
    let b = Math.random() * 0.3 + 0.25;
    this.color = [r, g, b, 1.0];
  }
}

export class Renderer {
  constructor(context) {
    this.ctx = context;
    this.planets = [];
    this.stars = [];
    this.vaos = [];
    this.camera = new Camera(context);
    this.time = 0.0;

    this.planetShader = initShaderProgram(
      this.ctx,
      vsPlanetSource,
      fsPlanetSource,
    );
    this.starShader = initShaderProgram(this.ctx, vsStarSource, fsStarSource);

    this.ctx.enable(this.ctx.DEPTH_TEST);

    this.addVaoFromMesh(new Icosphere(3).attributes);
    this.addVaoFromMesh(new Icosphere(2).attributes);
    this.addVaoFromMesh(new Icosphere(1).attributes);
    this.addVaoFromMesh(new Icosphere(0).attributes);
  }

  addVaoFromMesh(mesh) {
    const vaoBuffer = this.ctx.createBuffer();
    this.ctx.bindBuffer(this.ctx.ARRAY_BUFFER, vaoBuffer);
    this.ctx.bufferData(
      this.ctx.ARRAY_BUFFER,
      new Float32Array(mesh),
      this.ctx.STATIC_DRAW,
    );

    const vao = this.ctx.createVertexArray();
    this.ctx.bindVertexArray(vao);
    this.ctx.vertexAttribPointer(0, 3, this.ctx.FLOAT, false, 4 * 6, 0);
    this.ctx.enableVertexAttribArray(0);
    this.ctx.vertexAttribPointer(1, 3, this.ctx.FLOAT, false, 4 * 6, 4 * 3);
    this.ctx.enableVertexAttribArray(1);
    this.vaos.push({ data: vao, buffer: vaoBuffer, length: mesh.length / 6 });

    this.ctx.bindVertexArray(null);
    this.ctx.bindBuffer(this.ctx.ARRAY_BUFFER, null);
  }

  getCamera() {
    return this.camera;
  }

  addBall(ball) {
    if (ball.type === BallType.Star) {
      this.stars.push(ball);
    } else if (ball.type === BallType.Planet) {
      this.planets.push(ball);
    }
  }

  removeBall(ball) {
    if (ball.type === BallType.Star) {
      this.stars.splice(this.stars.indexOf(ball), 1);
    } else if (ball.type === BallType.Planet) {
      this.planets.splice(this.planets.indexOf(ball), 1);
    }
  }

  render(delta) {
    this.time += delta;
    this.ctx.clearColor(0.0, 0.0, 0.0, 1.0);
    this.ctx.clear(this.ctx.COLOR_BUFFER_BIT);

    let projectionViewMatrix = this.camera.projectionViewMatrix;
    let vaoIdx = Math.floor(this.camera.z / 400);
    vaoIdx = Math.min(this.vaos.length - 1, vaoIdx);
    let vao = this.vaos[vaoIdx];
    this.ctx.bindVertexArray(vao.data);

    this.ctx.useProgram(this.starShader);
    let lights = [];

    for (let ball of this.stars) {
      const modelViewMatrix = mat4.create();
      mat4.translate(modelViewMatrix, modelViewMatrix, [ball.x, ball.y, 0]);
      mat4.scale(modelViewMatrix, modelViewMatrix, [
        ball.radius,
        ball.radius,
        ball.radius,
      ]);
      this.ctx.uniformMatrix4fv(
        this.ctx.getUniformLocation(this.starShader, "uProjectionMatrix"),
        false,
        projectionViewMatrix,
      );
      this.ctx.uniformMatrix4fv(
        this.ctx.getUniformLocation(this.starShader, "uModelViewMatrix"),
        false,
        modelViewMatrix,
      );
      this.ctx.uniform1f(
        this.ctx.getUniformLocation(this.starShader, "uTime"),
        this.time,
      );
      this.ctx.drawArrays(this.ctx.TRIANGLES, 0, vao.length);
      if (lights.length < 4) lights.push([ball.x, ball.y, 0, 1.0]);
    }
    this.ctx.useProgram(this.planetShader);
    for (let i = this.planets.length - 1; i >= 0; i--) {
      // some planets became stars
      let ball = this.planets[i];
      if (ball.type === BallType.Star) {
        this.stars.push(ball);
        this.planets.splice(i, 1);
        continue;
      }

      const modelViewMatrix = mat4.create();
      mat4.translate(modelViewMatrix, modelViewMatrix, [ball.x, ball.y, 0]);
      mat4.scale(modelViewMatrix, modelViewMatrix, [
        ball.radius,
        ball.radius,
        ball.radius,
      ]);
      this.ctx.uniformMatrix4fv(
        this.ctx.getUniformLocation(this.planetShader, "uProjectionMatrix"),
        false,
        projectionViewMatrix,
      );
      this.ctx.uniformMatrix4fv(
        this.ctx.getUniformLocation(this.planetShader, "uModelViewMatrix"),
        false,
        modelViewMatrix,
      );
      this.ctx.uniform4fv(
        this.ctx.getUniformLocation(this.planetShader, "uColor"),
        ball.color,
      );

      let lightMatrix = mat4.create();
      for (let i = 0; i < lights.length; i++) {
        lightMatrix[i * 4] = lights[i][0];
        lightMatrix[i * 4 + 1] = lights[i][1];
        lightMatrix[i * 4 + 2] = lights[i][2];
        lightMatrix[i * 4 + 3] = lights[i][3];
      }
      this.ctx.uniformMatrix4fv(
        this.ctx.getUniformLocation(this.planetShader, "uLights"),
        false,
        lightMatrix,
      );
      this.ctx.uniform1i(
        this.ctx.getUniformLocation(this.planetShader, "uNumLights"),
        lights.length,
      );
      this.ctx.drawArrays(this.ctx.TRIANGLES, 0, vao.length);
    }
    this.ctx.bindVertexArray(null);
  }
}
