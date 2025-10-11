import { Vector2dAdd, Vector2dMul, Vector2dSelfDot, Vector2dSub, Vector2dZero } from './math.js';

// simple symplectic integrator

export class Integrator {
    constructor() {
        this.delta_residue = 0;
        this.G = 1.0;
    }

    integrate_step(planets, delta) {
        // verlet-stroemer-scheme

        // half step
        for (let i = 0; i < planets.length; ++i) {
            // derivative of the kinetic energy
            let dVp = Vector2dMul(planets[i].p, 1.0 / planets[i].m);
            planets[i].q = Vector2dAdd(planets[i].q, Vector2dMul(dVp, delta/2));
        }

        // derivative of the potential energy
        let dUq = Array(planets.length).fill(Vector2dZero);
        for (let i = 0; i < dUq.length; ++i) {
            for (let j = i + 1; j < dUq.length ; ++j) {
                let dq = Vector2dSub(planets[j].q, planets[i].q);
                let qDot = Vector2dSelfDot(dq)
                let dl = (this.G * planets[i].m * planets[j].m) / (qDot * Math.sqrt(qDot));
                dUq[i] = Vector2dSub(dUq[i], Vector2dMul(dq, dl));
                dUq[j] = Vector2dAdd(dUq[j], Vector2dMul(dq, dl));
            }
            planets[i].p = Vector2dSub(planets[i].p, Vector2dMul(dUq[i], delta));
        }

        for (let i = 0; i < planets.length; ++i) {
            // derivative of the kinetic energy
            let dVp = Vector2dMul(planets[i].p, 1.0 / planets[i].m);
            planets[i].q = Vector2dAdd(planets[i].q, Vector2dMul(dVp, delta/2));
        }
    }

    integrate(planets, delta) {
        this.delta_residue += delta;
        while (this.delta_residue > 0.1) {
            this.integrate_step(planets, 0.1);
            this.delta_residue -= 0.1;
        }
    }


}
