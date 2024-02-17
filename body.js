import { Vector2dMul } from './math.js';
import { Ball, BallType } from './renderer.js';

function volumeToRadius(v) {
    return Math.cbrt((v * 3) / (4 * Math.PI));
}

export class Body {
    constructor(q, v, m) {
        this.q_ = q;
        this.p_ = Vector2dMul(v, m);
        this.m_ = m;
        this.release_ = false;
        if (m >= 1e4) {
            this.ball = new Ball(q.x, q.y, volumeToRadius(m), BallType.Star);
        } else {
            this.ball = new Ball(q.x, q.y, volumeToRadius(m), BallType.Planet);
        }
    }

    set q(q) {
        this.q_ = q;
        this.ball.x = q.x;
        this.ball.y = q.y;
    }

    get q() {
        return this.q_;
    }

    set p(p) {
        this.p_ = p;
    }

    get p() {
        return this.p_;
    }

    set m(m) {
        this.m_ = m;
        this.ball.radius = volumeToRadius(m);
        if (m >= 1e4) {
            this.ball.type = BallType.Star;
        }
    }

    get m() {
        return this.m_;
    }

    set release(release) {
        this.release_ = release;
    }

    get release() {
        return this.release_;
    }

    set type(type) {
        this.ball.type = type;
    }

    get type() {
        return this.ball.type;
    }
}
