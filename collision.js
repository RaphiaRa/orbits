import { Vector2dAdd, Vector2dLength, Vector2dSub } from "./math.js";

export class CollisionDetector {
    constructor() {
        this.collisions = [];
    }

    resolveCollisions(a, b) {
        let m = a.m + b.m;
        let p = Vector2dAdd(a.p, b.p);
        if (a.m > b.m) {
            a.p = p;
            a.m = m;
            b.release = true;
        } else {
            b.p = p;
            b.m = m;
            a.release = true;
        }
    }

    detectCollisions(planets) {
        // Slow but sufficient for now
        this.collisions = [];
        for (let i = 0; i < planets.length; i++) {
            for (let j = i + 1; j < planets.length; j++) {
                if (this.collide(planets[i], planets[j])) {
                    this.resolveCollisions(planets[i], planets[j]);
                }
            }
        }
    }

    collide(a, b) {
        if (a.release || b.release) {
            return false;
        }
        let r = Vector2dSub(a.q, b.q);
        let d = Vector2dLength(r);
        return d < a.ball.radius + b.ball.radius;
    }
}
