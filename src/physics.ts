import R from "@dimforge/rapier3d-compat";
import { V, T } from "./core.js";
export { R };
let ready: Promise<void>;
export function init() {
  return (ready ??= R.init().catch((error) => {
    ready = undefined;
    throw error;
  }));
}
export class Physics {
  w = new R.World(V(0, -9.81, 0));
  events = new R.EventQueue(true);
  acc = 0;
  items: { m: T.Object3D; b: R.RigidBody; last: T.Vector3 }[] = [];
  constructor() {
    this.w.integrationParameters.lengthUnit = 0.15;
    this.w.timestep = 1 / 60;
  }
  wall(x, y, z, w, h, d, angle = 0) {
    return this.w.createCollider(
      R.ColliderDesc.cuboid(w / 2, h / 2, d / 2)
        .setTranslation(x, y, z)
        .setRotation(new T.Quaternion().setFromAxisAngle(V(0, 1), angle))
        .setFriction(0.24),
    );
  }
  body(
    m,
    x,
    y,
    z,
    shape: R.ColliderDesc,
    mass = 0.03,
    friction = 0.24,
    bounce = 0.48,
  ) {
    let b = this.w.createRigidBody(
      R.RigidBodyDesc.dynamic()
        .setTranslation(x, y, z)
        .setCanSleep(true)
        .setCcdEnabled(true)
        .setAngularDamping(2),
    );
    this.w.createCollider(
      shape
        .setMass(mass)
        .setRestitution(bounce)
        .setFriction(friction)
        .setActiveEvents(R.ActiveEvents.COLLISION_EVENTS),
      b,
    );
    m.position.set(x, y, z);
    this.items.push({ m, b, last: V(x, y, z) });
    return b;
  }
  step(
    dt,
    run = () => {},
    collision = (a: number, b: number) => {},
    after = () => {},
  ) {
    this.acc += Math.min(0.1, dt);
    while (this.acc >= 1 / 60) {
      for (let i of this.items)
        if (i.b.isEnabled()) i.last.copy(i.b.translation());
      run();
      this.w.step(this.events);
      this.events.drainCollisionEvents((a, b, on) => {
        if (on) collision(a, b);
      });
      after();
      this.acc -= 1 / 60;
    }
    for (let { m, b, last } of this.items) {
      if (!b.isEnabled()) continue;
      m.position.copy(last).lerp(b.translation(), this.acc * 60);
      m.quaternion.copy(b.rotation());
    }
  }
  dispose() {
    this.events.free();
    this.w.free();
  }
}
