import {
  Vector2d,
  Vector2dZero,
  Vector2dSub,
  Vector2dMul,
  Vector2dNormalize,
  Vector2dLength,
} from "./math.js";

import { Integrator } from "./integrator.js";
import { Body } from "./body.js";
import { CollisionDetector } from "./collision.js";

export class Simulation {
  constructor(renderer) {
    this.camera = renderer.getCamera();
    this.renderer = renderer;
    this.integration = new Integrator();
    this.collisionDetector = new CollisionDetector();
    this.lastTimeStamp = 0;
    this.bodies = [];
    this.mass = 1.0;

    this.leftMouseDown = null;
    this.rightMouseDown = null;
    this.lastMousePosWorld = null;

    this.touchBegin = null;
    this.lastTouch = null;
    this.doubleTouchBeginWorld = null;
  }

  setMass(mass) {
    this.mass = mass;
  }

  onMouseDown(e) {
    if (e.button === 0) {
      this.leftMouseDown = [e.offsetX, e.offsetY];
    } else if (e.button === 2) {
      this.rightMouseDown = [e.offsetX, e.offsetY];
      this.lastMousePosWorld = this.camera.canvasToWorldPoint(
        e.offsetX,
        e.offsetY,
      );
    }
  }

  onMouseUp(e) {
    if (e.button === 0) {
      let leftMouseUpWorld = this.camera.canvasToWorldPoint(
        e.offsetX,
        e.offsetY,
      );
      let leftMouseDownWorld = this.camera.canvasToWorldPoint(
        this.leftMouseDown[0],
        this.leftMouseDown[1],
      );
      let v = Vector2dSub(
        Vector2d(leftMouseUpWorld[0], leftMouseUpWorld[1]),
        Vector2d(leftMouseDownWorld[0], leftMouseDownWorld[1]),
      );
      let m = this.mass;
      v = Vector2dMul(v, 0.2);
      this.addBody(
        new Body(Vector2d(leftMouseDownWorld[0], leftMouseDownWorld[1]), v, m),
      );
      this.leftMouseDown = null;
    } else if (e.button === 2) {
      this.rightMouseDown = null;
    }
  }

  onMouseMove(e) {
    if (this.rightMouseDown) {
      let mousePosWorld = this.camera.canvasToWorldPoint(e.offsetX, e.offsetY);
      let delta = Vector2dSub(
        Vector2d(mousePosWorld[0], mousePosWorld[1]),
        Vector2d(this.lastMousePosWorld[0], this.lastMousePosWorld[1]),
      );
      this.camera.translate(delta.x, delta.y, 0);
    }
  }

  onRightMouseDown(e) {
    this.rightClicked = [e.offsetX, e.offsetY];
  }

  onRightMouseUp(e) {
    let rightClicked = [e.offsetX, e.offsetY];
    let v = Vector2dSub(
      Vector2d(rightClicked[0], rightClicked[1]),
      Vector2d(this.rightClicked[0], this.rightClicked[1]),
    );
    this.camera.translate(v.x, v.y, 0);
  }

  onScroll(e) {
    let pos = this.camera.canvasToWorldPoint(e.offsetX, e.offsetY);
    let cameraPos = Vector2d(this.camera.x, this.camera.y);
    let direction = Vector2dNormalize(
      Vector2dSub(Vector2d(pos[0], pos[1]), cameraPos),
    );
    if (e.deltaY > 0) {
      if (this.camera.z > 50) {
        this.camera.translate(-direction.x * 1, -direction.y * 1, 10);
        if (this.camera.z > 50) {
          this.camera.z = 50;
        }
      }
    } else {
      this.camera.translate(0, 0, -10);
    }
  }

  onTouchStart(e) {
    const bcr = e.target.getBoundingClientRect();
    if (e.touches.length === 1) {
      this.touchBegin = [e.touches[0].clientX - bcr.x, e.touches[0].clientY - bcr.y];
    } else if (e.touches.length === 2) {
      this.touchBegin = null; // reset single touch
      let first = this.camera.canvasToWorldPoint(
        e.touches[0].clientX - bcr.x,
        e.touches[0].clientY - bcr.y,
      );
      let second = this.camera.canvasToWorldPoint(
        e.touches[1].clientX - bcr.x,
        e.touches[1].clientY - bcr.y,
      );
      this.doubleTouchBeginWorld = [first, second];
    }
  }

  onTouchEnd(e) {
    if (this.touchBegin) {
      let lastTouchWorld = this.camera.canvasToWorldPoint(
        this.lastTouch[0],
        this.lastTouch[1],
      );
      let touchBeginWorld = this.camera.canvasToWorldPoint(
        this.touchBegin[0],
        this.touchBegin[1],
      );
      let v = Vector2dSub(
        Vector2d(lastTouchWorld[0], lastTouchWorld[1]),
        Vector2d(touchBeginWorld[0], touchBeginWorld[1]),
      );
      let m = this.mass;
      v = Vector2dMul(v, 0.2);
      this.addBody(
        new Body(Vector2d(touchBeginWorld[0], touchBeginWorld[1]), v, m),
      );
      this.touchBegin = null;
    }
  }

  onTouchMove(e) {
    const bcr = e.target.getBoundingClientRect();
    if (e.touches.length === 1) {
      this.lastTouch = [e.touches[0].clientX - bcr.x, e.touches[0].clientY - bcr.y];
    } else if (e.touches.length === 2) {
      let firstTouchWorld = this.camera.canvasToWorldPoint(
        e.touches[0].clientX - bcr.x,
        e.touches[0].clientY - bcr.y,
      );
      let secondTouchWorld = this.camera.canvasToWorldPoint(
        e.touches[1].clientX - bcr.x,
        e.touches[1].clientY - bcr.y,
      );
      let firstTouchBeginWorld = this.doubleTouchBeginWorld[0];
      let secondTouchBeginWorld = this.doubleTouchBeginWorld[1];
      let v = Vector2dSub(
        Vector2d(firstTouchWorld[0], firstTouchWorld[1]),
        Vector2d(firstTouchBeginWorld[0], firstTouchBeginWorld[1]),
      );
      let dist1 = Vector2dLength(
        Vector2dSub(
          Vector2d(secondTouchBeginWorld[0], secondTouchBeginWorld[1]),
          Vector2d(firstTouchBeginWorld[0], firstTouchBeginWorld[1]),
        ),
      );
      let dist2 = Vector2dLength(
        Vector2dSub(
          Vector2d(secondTouchWorld[0], secondTouchWorld[1]),
          Vector2d(firstTouchWorld[0], firstTouchWorld[1]),
        ),
      );
      let scale = dist2 / dist1;
      let z = -(1.0 - scale) * 10;
      this.camera.translate(v.x, v.y, z);
    }
  }

  onKeyDown(e) {
    if (e.key === "ArrowUp") {
      this.camera.translate(0, 10, 0);
    } else if (e.key === "ArrowDown") {
      this.camera.translate(0, -10, 0);
    } else if (e.key === "ArrowLeft") {
      this.camera.translate(-10, 0, 0);
    } else if (e.key === "ArrowRight") {
      this.camera.translate(10, 0, 0);
    } else if (e.key === ",") {
      this.camera.translate(0, 0, 10);
    } else if (e.key === ".") {
      this.camera.translate(0, 0, -10);
    }
  }

  addBody(body) {
    this.bodies.push(body);
    this.renderer.addBall(body.ball);
  }

  removeBody(body) {
    this.bodies.splice(this.bodies.indexOf(body), 1);
    this.renderer.removeBall(body.ball);
  }

  cleanupBodies() {
    for (let body of this.bodies) {
      if (body.release) {
        this.removeBody(body);
      }
    }
  }

  update(delta) {
    this.collisionDetector.detectCollisions(this.bodies);
    this.cleanupBodies();
    this.integration.integrate(this.bodies, delta);
  }

  step(timeStamp) {
    let delta = (timeStamp - this.lastTimeStamp) / 2;
    this.lastTimeStamp = timeStamp;

    this.update(delta / 50);

    this.renderer.render(delta);
    window.requestAnimationFrame(this.step.bind(this));
  }

  start() {
    this.addBody(new Body(Vector2d(400.0, 50.0), Vector2d(4.8, 0.3), 1000));
    this.addBody(new Body(Vector2d(400.0, 300.0), Vector2dZero, 10000.0));
    window.requestAnimationFrame(this.step.bind(this));
  }
}
