import { Vector2d } from './math.js';

export class Integrator {
    constructor() {
        this.delta_residue = 0;
        this.G = 1.0;
    }

    integrate_step(planets, delta) {
        // Derivative of the potential energy
        let dUq = [];
        for (let i = 0; i < planets.length; ++i) {
            dUq.push(Vector2d.zero());
        }
        for (let i = 0; i < planets.length; ++i) {
            for (let j = i + 1; j < planets.length; ++j) {
                let dl = (this.G * planets[i].m * planets[j].m) / Math.pow(planets[j].q.sub(planets[i].q).length(), 3);
                let diff = planets[j].q.sub(planets[i].q);
                dUq[i] = dUq[i].sub(diff.mul(dl))
                dUq[j] = dUq[j].add(diff.mul(dl))
            }

            // Integrate the impulse
            planets[i].p = planets[i].p.sub(dUq[i].mul(delta));
        }

        // Derivative of the kinetic energy
        let dVp = [];
        for (let i = 0; i < planets.length; ++i) {
            dVp.push(Vector2d.zero());
            dVp[i] = dVp[i].add(planets[i].p.mul(1.0 / planets[i].m));

            // Integrate the position
            planets[i].q = planets[i].q.add(dVp[i].mul(delta));
        }
    }

    integrate(planets, delta) {
        this.delta_residue += delta;
        while (this.delta_residue > 0.001) {
            this.integrate_step(planets, 0.001);
            this.delta_residue -= 0.001;
        }
    }


}
