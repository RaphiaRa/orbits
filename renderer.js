export class Ball {
    constructor(x, y, radius, color) {
        this.x = x;
        this.y = y;
        this.radius = radius; 
        this.color = color;
    }
}

export class Renderer {
    constructor(context) {
        this.context = context;
        this.balls = [];

        this.context.req
    }

    addBall(ball) {
        this.balls.push(ball);
    }

    removeBall(ball) {
        this.balls.splice(this.balls.indexOf(ball), 1);
    }


    render() {
        //this.context.clearRect(0, 0, this.context.canvas.width, this.context.canvas.height);
        this.context.fillStyle = 'rgba(255, 255, 255, 0.01)';
        this.context.fillRect(0, 0, this.context.canvas.width, this.context.canvas.height);
        for (let ball of this.balls) {
            this.context.beginPath();
            this.context.arc(ball.x, ball.y, ball.radius, 0, 2 * Math.PI);
            this.context.fillStyle = ball.color;
            this.context.fill();
        }
    }    
}
