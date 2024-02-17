import { Planet } from "./planet.js";

export class CollisionDetector {
    constructor() {
        this.collisions = [];
    }

    resolveCollisions(a, b) {
            let m = a.m + b.m;
            let q = a.m > b.m ? a.q : b.q;
            let p = a.p.add(b.p);
            a.q = q;
            a.p = p;
            a.m = m;
            b.release = true;
    }

    detectCollisions(planets) {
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
        let r = a.q.sub(b.q);
        let d = r.length();
        return d < a.ball.radius + b.ball.radius;
    }
}
