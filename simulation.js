import { Vector2d } from './math.js';
import { Integrator } from './integrator.js';
import { Planet } from './planet.js';
import { CollisionDetector } from './collision.js';

export class Simulation {
    constructor(renderer) {
        this.renderer = renderer;
        this.integration = new Integrator();
        this.collisionDetector = new CollisionDetector();
        this.lastTimeStamp = 0;
        this.planets = [];
    }

    addPlanet(planet) {
        this.planets.push(planet);
        this.renderer.addBall(planet.ball);
    }

    removePlanet(planet) {
        this.planets.splice(this.planets.indexOf(planet), 1);
        this.renderer.removeBall(planet.ball);
    }

    cleanupPlanets() {
        for (let planet of this.planets) {
            if (planet.release) {
                this.removePlanet(planet);
            }
        }
    }

    update(delta) {
        this.integration.integrate(this.planets, delta);
        this.collisionDetector.detectCollisions(this.planets);
        this.cleanupPlanets();
    }

    step(timeStamp) {
        let delta = timeStamp - this.lastTimeStamp;
        this.lastTimeStamp = timeStamp;
        

        this.update(delta/100);
        
        this.renderer.render();
        window.requestAnimationFrame(this.step.bind(this));         
    }

    start() {
        this.addPlanet(new Planet(new Vector2d(400.0, 100.0),  new Vector2d(4.5, 0.0), 2.0));
        this.addPlanet(new Planet(new Vector2d(410.0, 110.0),  new Vector2d(4.4, 0.2), 1.0));
        this.addPlanet(new Planet(new Vector2d(400.0, 50.0),  new Vector2d(4.8, 0.3), 3.0));
        this.addPlanet(new Planet(new Vector2d(400.0, 120.0),  new Vector2d(4.0, 0.0), 1.5));
        this.addPlanet(new Planet(new Vector2d(400.0, 130.0),  new Vector2d(4.3, 0.0), 1.2));
        this.addPlanet(new Planet(new Vector2d(420.0, 130.0),  new Vector2d(-4.3, 0.0), 0.2));
        this.addPlanet(new Planet(new Vector2d(370.0, 130.0),  new Vector2d(-3.3, 0.0), 1.2));

        this.addPlanet(new Planet(new Vector2d(400.0, 300.0), Vector2d.zero(), 10000.0));

        this.addPlanet(new Planet(new Vector2d(1200.0, 0.0), new Vector2d(-0.3, 0.1), 10.0));
        window.requestAnimationFrame(this.step.bind(this));
    }
}
