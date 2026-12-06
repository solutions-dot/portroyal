/* Is the thing in front of the player? (owner, 6 December 2026: "says climb on the bus and I am not even facing it")
   The action and talk buttons were offered by distance alone, so "Climb on the bus" showed with the bus behind your back. A button now needs the thing to be
   in the half of the view that you are looking at, unless you are standing right beside it.

     inFront(px, pz, fx, fz, tx, tz, { half, near })
        px, pz: where the player stands. fx, fz: the way the player looks (any length; the camera's world direction on the ground).
        tx, tz: the thing. half: how far to either side of straight ahead it may be, in radians (default 1.05, 60 degrees: about the width of the screen on a
        phone held upright). near: within this many metres it counts whatever the player faces (default 0.8: a player standing at a table is not made to turn).
   Games call it from their findNear (each story-kit game has its own copy of that function; move it here when you touch it, rule 10). */
export function inFront(px, pz, fx, fz, tx, tz, { half = 1.05, near = 0.8 } = {}) {
  const dx = tx - px, dz = tz - pz, d = Math.hypot(dx, dz);
  if (d <= near) return true;
  const fl = Math.hypot(fx, fz);
  if (fl < 1e-6) return true;
  return (dx * fx + dz * fz) / (d * fl) >= Math.cos(half);
}
