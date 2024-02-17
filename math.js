

export function Vector2d(x, y) {
    return { x: x, y: y };
}

export const Vector2dZero = Vector2d(0.0, 0.0);

export function Vector2dAdd(a, b) {
    return Vector2d(a.x + b.x, a.y + b.y);
}

export function Vector2dSub(a, b) {
    return Vector2d(a.x - b.x, a.y - b.y);
}

export function Vector2dMul(a, scalar) {
    return Vector2d(a.x * scalar, a.y * scalar);
}

export function Vector2dDot(a, b) {
    return a.x * b.x + a.y * b.y;
}

export function Vector2dSelfDot(a) {
    return a.x * a.x + a.y * a.y;
}

export function Vector2dLength(a) {
    return Math.sqrt(a.x * a.x + a.y * a.y);
}

export function Vector2dNormalize(a) {
    let length = Vector2dLength(a);
    return Vector2d(a.x / length, a.y / length);
}

export function Vector3d(x, y, z) {
    return { x: x, y: y, z: z };
}

export const Vector3dZero = Vector3d(0.0, 0.0, 0.0);

export function Vector3dAdd(a, b) {
    return Vector3d(a.x + b.x, a.y + b.y, a.z + b.z);
}

export function Vector3dSub(a, b) {
    return Vector3d(a.x - b.x, a.y - b.y, a.z - b.z);
}

export function Vector3dMul(a, scalar) {
    return Vector3d(a.x * scalar, a.y * scalar, a.z * scalar);
}

export function Vector3dDot(a, b) {
    return a.x * b.x + a.y * b.y + a.z * b.z;
}

export function Vector3dSelfDot(a) {
    return a.x * a.x + a.y * a.y + a.z * a.z;
}

export function Vector3dLength(a) {
    return Math.sqrt(a.x * a.x + a.y * a.y + a.z * a.z);
}

export function Vector3dNormalize(a) {
    let length = Vector3dLength(a);
    return Vector3d(a.x / length, a.y / length, a.z / length);
}

export function Vector3dCross(a, b) {
    return Vector3d(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
}
