/**
 * Solid letters. They live on a sheet that is bent along the front edge of the tray:
 * x runs along the rim, y goes up. So a letter can stand on another one, push it or
 * tip over, but never slip behind the word.
 */
import { Box, MouseJoint, Vec2, World } from 'planck';

const K = 4; // the engine likes objects of about a metre
const STEP = 1 / 60;
const TIDY_AFTER = 10; // seconds after the last touch the word puts itself right again
const TIDY = 0.9; // seconds one letter takes for it
const SHOW = 3.6; // seconds a letter shows itself
const smooth = (a, b, t) => {
  const k = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
const EDGE = 1.2; // radians; from here on the sheet leaves the rim and runs straight out

export function createBodies({ radius, tray, onLand, onLost, onFall }) {
  let world = null;
  let ground = null;
  let items = [];
  let joint = null;
  let held = null;
  let touched = false;
  let left = 0;
  let quiet = 0; // seconds since somebody let go of a letter
  let tidying = 0; // letters still on their way home
  let show = null; // the letter that goes up by itself: { it, t }
  const bend = EDGE * radius;
  const [edgeX, edgeZ] = [Math.sin(EDGE) * radius, Math.cos(EDGE) * radius];
  const reach = bend + Math.sqrt(tray * tray - edgeZ * edgeZ) - edgeX;

  /* Sheet to room */
  const place = (mesh, x, y, roll) => {
    const { mid } = mesh.userData;
    const a = Math.max(-EDGE, Math.min(EDGE, x / radius));
    const out = Math.abs(x) > bend ? x - Math.sign(x) * bend : 0;
    const turn = a * 0.75;
    const dx = mid.x * Math.cos(roll) - mid.y * Math.sin(roll);
    const dy = mid.x * Math.sin(roll) + mid.y * Math.cos(roll);
    mesh.position.set(Math.sin(a) * radius + out - dx * Math.cos(turn), y - dy, Math.cos(a) * radius + dx * Math.sin(turn));
    mesh.rotation.set(0, turn, roll);
  };

  /* Room to sheet: where a line of sight meets the bent sheet */
  const toSheet = (from, dir) => {
    const a = dir.x * dir.x + dir.z * dir.z;
    const b = from.x * dir.x + from.z * dir.z;
    const c = from.x * from.x + from.z * from.z - radius * radius;
    const root = b * b - a * c;
    if (root > 0) {
      const t = (-b - Math.sqrt(root)) / a;
      const angle = Math.atan2(from.x + dir.x * t, from.z + dir.z * t);
      if (Math.abs(angle) <= EDGE) return { x: angle * radius, y: from.y + dir.y * t };
    }
    const t = (edgeZ - from.z) / dir.z;
    const x = from.x + dir.x * t;
    return { x: Math.sign(x) * (bend + Math.max(0, Math.abs(x) - edgeX)), y: from.y + dir.y * t };
  };

  const release = () => {
    if (joint) world.destroyJoint(joint);
    if (held) {
      const v = held.body.getLinearVelocity();
      const fast = v.length() / (7 * K);
      if (fast > 1) held.body.setLinearVelocity(Vec2(v.x / fast, v.y / fast));
      held.body.setAngularVelocity(0);
    }
    joint = null;
    held = null;
  };

  const isHome = (it) => {
    const { home, mid } = it.mesh.userData;
    const roll = Math.atan2(Math.sin(it.roll), Math.cos(it.roll));
    return Math.abs(it.x - home) < 0.015 && Math.abs(it.y - mid.y) < 0.015 && Math.abs(roll) < 0.02;
  };

  /* Every letter that lies about lifts off, straightens up and lands in its own place */
  const tidyUp = () => {
    items.filter((it) => !isHome(it)).forEach((it, i) => {
      const roll = Math.atan2(Math.sin(it.roll), Math.cos(it.roll)); // the short way round
      it.body.setActive(false);
      it.trip = { x: it.x, y: it.y, roll, t: -i * 0.09 };
      tidying += 1;
    });
    if (!tidying) touched = false;
  };
  const stopTidying = () => {
    items.forEach((it) => {
      if (!it.trip) return;
      it.trip = null;
      wake(it);
    });
    tidying = 0;
  };

  const stopShow = () => {
    if (!show) return;
    const { it } = show;
    show = null;
    wake(it);
  };

  const wake = (it) => {
    it.dealt = true;
    it.body.setTransform(Vec2(it.x * K, it.y * K), it.roll);
    it.body.setLinearVelocity(Vec2(0, 0));
    it.body.setAngularVelocity(0);
    it.body.setActive(true);
  };

  return {
    /* A new word: everybody at home, or falling onto the table one after the other */
    set(meshes, delay, rise) {
      release();
      show = null;
      touched = false;
      tidying = 0;
      world = new World({ gravity: Vec2(0, -11 * K), allowSleep: true });
      ground = world.createBody();
      ground.createFixture(new Box(reach * K, 0.25 * K, Vec2(0, -0.25 * K), 0), { friction: 0.9 });
      items = meshes.map((mesh, i) => {
        const { home, mid, half } = mesh.userData;
        const body = world.createBody({ type: 'dynamic', angularDamping: 2.5, linearDamping: 0.1, active: false });
        body.createFixture(new Box(half.x * K, half.y * K), { density: 1, friction: 0.85, restitution: 0.12 });
        const it = { mesh, body, x: home, y: mid.y, roll: 0, vy: 0, wait: 0, gone: 0, dealt: false };
        if (delay == null) wake(it);
        else {
          it.wait = delay + i * (rise ? 0.08 : 0.055);
          if (rise) it.flip = 0; // in the opening they stand up one after the other
          else {
            it.y += 1 + i * 0.03;
            it.roll = (Math.random() - 0.5) * 0.9;
          }
        }
        mesh.visible = it.wait <= 0;
        place(mesh, it.x, it.y, it.roll);
        return it;
      });
    },
    grab(mesh, from, dir) {
      const it = items.find((o) => o.mesh === mesh);
      if (!it || it.gone || it.wait > 0) return false;
      stopShow();
      stopTidying();
      if (!it.dealt) wake(it);
      touched = true;
      const p = toSheet(from, dir);
      const at = Vec2(p.x * K, p.y * K);
      it.body.setAwake(true);
      joint = world.createJoint(new MouseJoint({ maxForce: 420 * it.body.getMass(), frequencyHz: 7, dampingRatio: 0.95 }, ground, it.body, at));
      held = it;
      return true;
    },
    drag(from, dir) {
      if (!joint) return;
      const p = toSheet(from, dir);
      joint.setTarget(Vec2(p.x * K, p.y * K));
    },
    release,
    get holding() {
      return Boolean(held);
    },
    get showing() {
      if (!show) return null;
      return { mesh: show.it.mesh, show: Math.min(1, show.t * 3, (SHOW - show.t) * 3) };
    },
    /* Lift one letter, wave it about, put it back. Not once somebody has built something. */
    demo() {
      if (touched || show || !items.length || items.some((it) => !it.dealt || it.gone)) return false;
      const it = items[Math.floor(items.length * (0.25 + Math.random() * 0.5))];
      it.body.setActive(false);
      show = { it, t: 0 };
      return true;
    },
    step(dt) {
      if (!world) return;
      left = Math.min(left + dt, STEP * 4);
      const turns = Math.floor(left / STEP);
      left -= turns * STEP;
      for (let n = 0; n < turns; n += 1) {
        if (held) {
          // In the hand a letter swings a little, but wants to stand upright
          const { body } = held;
          const a = Math.atan2(Math.sin(body.getAngle()), Math.cos(body.getAngle()));
          const lean = Math.max(-0.4, Math.min(0.4, (-body.getLinearVelocity().x / K) * 0.07));
          body.setAngularVelocity((lean - a) * 11);
        }
        world.step(STEP);
        quiet = held ? 0 : quiet + STEP;
        if (touched && !tidying && quiet > TIDY_AFTER && items.every((it) => it.dealt && !it.gone && it.y > -0.1)) tidyUp();
        if (show) {
          show.t += STEP;
          const { it, t } = show;
          const { home, mid, half } = it.mesh.userData;
          const up = smooth(0.35, 1.1, t) * (1 - smooth(2.75, 3.3, t));
          const side = smooth(0.8, 1.6, t) * (1 - smooth(2.1, 2.8, t));
          it.y = mid.y + up * half.y * 1.5;
          it.x = home + side * half.x * 1.3;
          it.roll = -0.42 * side + Math.sin(t * 5) * 0.05 * side;
          if (t >= SHOW) stopShow();
        }
        items.forEach((it) => {
          if (show?.it === it) return;
          if (it.trip) {
            const { trip } = it;
            const { home, mid } = it.mesh.userData;
            trip.t += STEP;
            const k = smooth(0, TIDY, trip.t);
            it.x = trip.x + (home - trip.x) * k;
            it.y = trip.y + (mid.y - trip.y) * k + Math.sin(k * Math.PI) * 0.3;
            it.roll = trip.roll * (1 - k);
            if (trip.t < TIDY) return;
            it.trip = null;
            it.vy = 0;
            wake(it);
            onLand?.(0.35);
            tidying -= 1;
            if (!tidying) touched = false; // the word is whole again
            return;
          }
          if (it.gone > 0) {
            it.gone -= STEP;
            if (it.gone > 0) return;
            // Back from the floor: falls in again above its own place
            it.gone = 0;
            it.y = it.mesh.userData.mid.y + 2.2;
            it.x = it.mesh.userData.home;
            it.roll = 0;
            it.mesh.visible = true;
            wake(it);
          } else if (!it.dealt) {
            it.wait -= STEP;
            if (it.wait > 0) return;
            it.mesh.visible = true;
            if (it.flip !== undefined) {
              it.flip = Math.min(1, it.flip + STEP / 0.55);
              if (it.flip < 1) return;
              it.flip = undefined;
              wake(it);
              return;
            }
            it.vy -= 11 * STEP;
            it.y += it.vy * STEP;
            const floor = it.mesh.userData.mid.y;
            if (it.y <= floor) {
              it.y = floor;
              const speed = -it.vy;
              if (speed > 0.9) onLand?.(Math.min(1, speed / 6));
              it.vy = speed > 1.2 ? speed * 0.32 : 0;
              it.roll *= 0.45;
              if (!it.vy) {
                it.roll = 0;
                wake(it);
              }
            }
          } else {
            const p = it.body.getPosition();
            const vy = it.body.getLinearVelocity().y / K;
            if (touched && it.vy < -0.9 && vy > it.vy * 0.4 && held !== it) onLand?.(Math.min(1, -it.vy / 6));
            it.vy = vy;
            it.x = p.x / K;
            it.y = p.y / K;
            it.roll = it.body.getAngle();
            if (it.y < -0.3 && !it.falling && held !== it) {
              it.falling = true;
              onFall?.();
            }
            if (it.y < -4 && held !== it) {
              it.falling = false;
              it.gone = 2.4;
              it.vy = 0;
              it.mesh.visible = false;
              it.body.setActive(false);
              onLost?.();
            }
          }
        });
      }
      items.forEach((it) => {
        place(it.mesh, it.x, it.y, it.roll);
        if (it.flip === undefined) return;
        const k = it.flip - 1;
        it.mesh.rotation.x = -(1 - (1 + 2.4 * k ** 3 + 1.4 * k * k)) * 1.5;
      });
    }
  };
}
