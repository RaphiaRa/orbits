export class Vector2d {
    constructor(x, y) {
        this.x = x;
        this.y = y;
    }

    static zero() {
        return new Vector2d(0.0, 0.0);
    }

    add(other) {
        return new Vector2d(this.x + other.x, this.y + other.y);
    }

    sub(other) {
        return new Vector2d(this.x - other.x, this.y - other.y);
    }

    mul(scalar) {
        return new Vector2d(this.x * scalar, this.y * scalar);
    }

    dot(other) {
        return this.x * other.x + this.y * other.y;
    }

    length() {
        return Math.sqrt(this.x * this.x + this.y * this.y);
    }
}


