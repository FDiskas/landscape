import type { WaterModel } from "./waterModel";

export interface Catchment {
  size: number;
  valleySize: number;
  spanKm: number;
  datum: number;
  offset: number;
  seed: number;
  coastal: boolean;
  tidalRange: number;
  water: Pick<WaterModel, "discharge" | "meander" | "gradient" | "sediment" | "swell" | "chop">;
}

export interface WaterFields {
  /** Bed and surface in km ASL, in the same wrapped coordinates as the terrain. */
  heights: Float32Array;
  /** East/north velocity in m/s, river fraction and log drainage. */
  flow: Float32Array;
  /** Two layers. Signed distance (m), swell delay (s), shore normal.
   * Suspended sediment, wind-wave delay (s), wet fraction and mean depth (m). */
  coast: Float32Array;
  minima: Float32Array;
  peak: number;
}

/** Self-contained worker entry. The browser bundle embeds it so static builds need no worker URL. */
export function routeWater(probe: Float32Array, basin: Catchment): WaterFields {
  const { size, datum, offset, spanKm, seed, water } = basin;
  const n = size / 4;
  const count = n * n;
  const pixel = spanKm * 1000 / size;
  const cell = pixel * 4;
  const minima = new Float32Array(basin.valleySize ** 2).fill(Infinity);
  const block = size / basin.valleySize;
  const unit = (v: number) => Math.min(1, Math.max(0, v));
  const grid = () => new Float32Array(count);
  const height = grid(), spill = grid(), area = grid(), level = grid();
  const next = new Int32Array(count).fill(-1);
  const order = new Int32Array(count);
  const heights = new Float32Array(size * size * 2);
  const flow = new Float32Array(size * size);
  const layer = 4 * count;
  const coast = new Float32Array(layer * 2);
  const wrapped = (i: number) => (i + size / 2) & (size - 1);
  const index = (x: number, y: number) => wrapped(y) * size + wrapped(x);
  const neighbours = [-1, 1, -n, n, -n-1, -n+1, n-1, n+1];

  // Unwrap the probe around the tangent origin. Snap each drainage node to
  // the lowest of its 16 terrain samples, retaining the sub-cell position.
  const px = grid(), py = grid();
  height.fill(Infinity);
  let highest = -Infinity;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = index(x, y);
      const packed = ((wrapped(y) >> 1) * (size >> 1) + (wrapped(x) >> 1)) * 4;
      const h = probe[packed + (x & 1) + 2 * (y & 1)]!;
      highest = Math.max(highest, h);
      heights[2*i] = h;
      heights[2*i+1] = datum;
      const k = (y >> 2) * n + (x >> 2);
      if (h < height[k]!) {
        height[k] = h;
        px[k] = x;
        py[k] = y;
      }
    }
  }

  // No catchment or coast is present on a deep sea tile.
  if (highest < datum + offset - .045 && highest < datum) {
    for (let i = 1; i < heights.length; i += 2) heights[i] = datum + offset;
    for (let i = 0; i < layer; i += 4) {
      coast[i] = 100000;
      coast[layer+i+2] = 1;
      coast[layer+i+3] = 1000*(datum+offset-highest);
    }
    minima.fill(datum + offset);
    return { heights, flow, coast, peak: datum + offset, minima };
  }

  const minFlow = 34;
  const channelDepth = (q: number) => Math.min(14, 2.45 + .62 * Math.pow(q, .39));
  const incision = .001 * channelDepth(minFlow);

  // Two neighbouring coarse cells can contain minima on opposite sides
  // of a divide. Charge the intervening saddle to the route as well.
  function saddle(x: number, y: number, u: number, v: number) {
    const steps = Math.ceil(Math.max(Math.abs(x-u), Math.abs(y-v)));
    let top = -Infinity;
    for (let k=1; k<steps; k++) {
      const px = Math.round(x+(u-x)*k/steps), py = Math.round(y+(v-y)*k/steps);
      top = Math.max(top, heights[2*index(px,py)]!);
    }
    return top;
  }
  function sill(i: number, j: number) {
    // A channel can incise the first bed depth of loose alluvium.
    // Higher relief is a divide and must first fill to its spill level.
    const top = saddle(px[i]!, py[i]!, px[j]!, py[j]!);
    return top <= Math.max(height[i]!, height[j]!) + incision ? -Infinity : top;
  }

  // Priority flood from the tile outlets. The spill elevation of a closed
  // basin is its lowest reachable saddle. Pop order breaks ties on flats.
  const heap = new Int32Array(count);
  const position = new Int32Array(count).fill(-1);
  let length = 0;
  function enqueue(i: number, downstream: number, elevation: number) {
    next[i] = downstream;
    spill[i] = elevation;
    let at = position[i] === -1 ? length++ : position[i]!;
    while (at > 0) {
      const parent = (at - 1) >> 1;
      if (spill[heap[parent]!]! <= spill[i]!) break;
      heap[at] = heap[parent]!;
      position[heap[at]!] = at;
      at = parent;
    }
    heap[at] = i;
    position[i] = at;
  }

  function pop() {
    const first = heap[0]!;
    const last = heap[--length]!;
    let at = 0;
    while (at * 2 + 1 < length) {
      let child = at * 2 + 1;
      if (child + 1 < length && spill[heap[child+1]!]! < spill[heap[child]!]!) child++;
      if (spill[last]! <= spill[heap[child]!]!) break;
      heap[at] = heap[child]!;
      position[heap[at]!] = at;
      at = child;
    }
    heap[at] = last;
    position[last] = at;
    position[first] = -2;
    return first;
  }

  for (let i = 0; i < count; i++) {
    area[i] = cell * cell / 1e6;
    if (i < n || i >= count-n || i%n === 0 || i%n === n-1 || height[i]! <= datum) {
      enqueue(i, i, Math.max(height[i]!, datum));
    }
  }
  for (let k = 0; k < count; k++) {
    const i = pop();
    order[k] = i;
    for (const d of neighbours) {
      const j = i + d;
      if (j < 0 || j >= count || position[j] === -2 || Math.abs(j%n - i%n) > 1) continue;
      const base = Math.max(spill[i]!, height[j]!);
      if (position[j] !== -1 && spill[j]! <= base) continue;
      const elevation = Math.max(base, sill(i,j));
      if (position[j] === -1 || elevation < spill[j]!) enqueue(j, i, elevation);
    }
  }
  // Prefer the steepest descent, preserving the flood parent where the
  // basin is level. Accumulation is then a single reverse topological pass.
  const main = new Int32Array(count).fill(-1);
  for (let k = count - 1; k >= 0; k--) {
    const i = order[k]!;
    if (next[i] === i) continue;
    let best = 0;
    for (let m = 0; m < 8; m++) {
      const j = i + neighbours[m]!;
      const slope = (spill[i]! - spill[j]!) * (m < 4 ? 1 : .7071);
      if (slope > best && sill(i,j) <= spill[i]!) { best = slope; next[i] = j; }
    }
    const j = next[i]!;
    area[j] = area[j]! + area[i]!;
    if (main[j] === -1 || area[main[j]!]! < area[i]!) main[j] = i;
  }

  // Accumulation in km² drives both the hydraulic section and lateral
  // erosion. A filled pool stays flat all the way to its spill point.
  const radius = grid(), depth = grid(), speed = grid();
  const cx = grid(), cy = grid();
  const discharge = (i: number) => area[i]! * water.discharge;
  const lake = (i: number) => spill[i]! - height[i]! > .001;

  // A priority flood finds an outlet, but its spill height can drown a
  // whole floodplain. Large rivers cut through low sills. Carry the lowest
  // reachable stage downstream, then give each connected flat one level.
  const pool = spill.slice();
  for (let k = count - 1; k >= 0; k--) {
    const i = order[k]!, j = next[i]!;
    if (i === j || discharge(i) < minFlow) continue;
    const depthKm = .001 * channelDepth(discharge(i));
    const cut = Math.min(1.5 * depthKm, Math.max(0, spill[i]! - height[i]! - depthKm));
    const target = Math.min(pool[i]!, spill[i]! - cut);
    pool[i] = Math.max(datum, target);
    pool[j] = Math.min(pool[j]!, pool[i]!);
  }
  for (const i of order) {
    const j = next[i]!;
    if (spill[i] === spill[j]) pool[i] = pool[j]!;
  }

  // The coarse cells find a basin's spill level along the lines between their lowest points. Its true rim can be lower
  // somewhere in between. Water would then stop at the edge of a cell, as a pond with square corners, so it drains
  // down to that rim, but not below the water that it flows into.
  const drained = new Uint8Array(count);
  const isSameBasin = (i: number, j: number) => lake(j) && spill[j] === spill[i];
  for (const start of order) {
    if (drained[start] || !lake(start) || height[start]! <= datum) continue;
    drained[start] = 1;
    const basinCells = [start];
    let rim = Infinity, receiving = datum;
    for (let k = 0; k < basinCells.length; k++) {
      const i = basinCells[k]!;
      const x = (i%n)*4, y = Math.floor(i/n)*4;
      const outlet = next[i]!;
      if (!isSameBasin(i, outlet)) receiving = Math.max(receiving, pool[outlet]!);
      for (const d of neighbours) {
        const j = i + d;
        if (j < 0 || j >= count || Math.abs(j%n - i%n) > 1) continue;
        if (isSameBasin(i, j)) {
          if (drained[j]) continue;
          drained[j] = 1;
          basinCells.push(j);
          continue;
        }
        const dx = j%n - i%n, dy = Math.floor(j/n) - Math.floor(i/n);
        if (dx !== 0 && dy !== 0) continue;
        for (let t = 0; t < 4; t++) {
          const u = x + (dx > 0 ? 3 : dx < 0 ? 0 : t), v = y + (dy > 0 ? 3 : dy < 0 ? 0 : t);
          rim = Math.min(rim, Math.max(heights[2*index(u,v)]!, heights[2*index(u+dx,v+dy)]!));
        }
      }
    }
    const surface = Math.max(receiving, rim);
    for (const i of basinCells) pool[i] = Math.min(pool[i]!, surface);
  }

  for (const i of order) {
    const j = next[i]!;
    const u = main[i] === -1 ? i : main[i]!;
    const q = discharge(i);
    const slope = (pool[i]! - pool[j]!) * 1000 / cell;
    const gradient = slope * water.gradient;
    const r = Math.pow(q, .39);
    radius[i] = Math.min(10, (1.03 + .21 * r) / (1 + Math.min(.38, gradient)));
    depth[i] = channelDepth(q);
    const baseFlow = Math.min(1.75, .24 + .21 * r);
    const impounded = pool[i]! > height[i]! + .001;
    speed[i] = impounded ? .12 * baseFlow : Math.min(8.5, baseFlow + 6.4 * Math.sqrt(gradient * depth[i]!));
    const cut = Math.min(.022, depth[i]! * .00053 * (.65 + water.gradient));
    const downstream = i === j ? datum : level[j]!;
    level[i] = Math.max(downstream, lake(i) ? pool[i]! : Math.min(pool[i]!, spill[i]! - cut));
    const dx = px[j]! - px[u]!, dy = py[j]! - py[u]!;
    const bend = Math.sin(px[i]! * .041 + py[i]! * .028 + seed) + .47 * Math.cos(py[i]! * .071 - px[i]! * .052);
    const drift = water.meander * bend * Math.min(3.6, radius[i]!) / ((1 + slope * 120) * Math.max(1, Math.hypot(dx, dy)));
    const x = .5 * px[i]! + .25 * (px[u]! + px[j]!) - dy * drift;
    const y = .5 * py[i]! + .25 * (py[u]! + py[j]!) + dx * drift;
    // Refuse to swing a bend through a spur above its valley.
    const move = unit(1 - (heights[2*index(Math.round(x), Math.round(y))]! - spill[i]!) / (.013 + Math.min(.065, slope*.3)));
    cx[i] = px[i]! + move * (x - px[i]!);
    cy[i] = py[i]! + move * (y - py[i]!);
  }

  // Turn smaller branches into the receiving channel before the join.
  for (const i of order) {
    const j = next[i]!, v = next[j]!;
    if (j === v || main[j] === i || discharge(i) < minFlow) continue;
    const dx = cx[v]! - cx[j]!, dy = cy[v]! - cy[j]!;
    const reach = 2.2 / Math.max(1, Math.hypot(dx, dy));
    const x = .65*cx[i]! + .35*cx[j]! - reach*dx;
    const y = .65*cy[i]! + .35*cy[j]! - reach*dy;
    if (heights[2*index(Math.round(x), Math.round(y))]! < spill[i]! + .008) {
      cx[i] = x;
      cy[i] = y;
    }
  }

  // Accept bends from outlet to source. Keep a safe inlet from each
  // original tributary so even a rejected bend can reach the next node.
  for (const i of order) {
    const j = next[i]!;
    if (i === j || discharge(i) < minFlow) continue;
    let fits = saddle(cx[i]!,cy[i]!,cx[j]!,cy[j]!) <= spill[i]! + incision;
    for (const step of neighbours) {
      const u = i + step;
      if (next[u] !== i || discharge(u) < minFlow) continue;
      if (saddle(px[u]!,py[u]!,cx[i]!,cy[i]!) > spill[u]! + incision) fits = false;
    }
    if (!fits) {
      cx[i] = px[i]!;
      cy[i] = py[i]!;
    }
  }

  const nearest = new Float32Array(size * size).fill(Infinity);
  const flowIndex = (x: number, y: number) => 4 * ((wrapped(y) >> 1) * (size >> 1) + (wrapped(x) >> 1));
  for (let y = 0; y < size; y += 2) {
    for (let x = 0; x < size; x += 2) {
      const i = (y >> 2) * n + (x >> 2);
      flow[flowIndex(x, y)+3] = unit(Math.log2(1 + area[i]! * 350) / 16);
    }
  }

  function carve(i: number) {
    const j = next[i]!;
    if (j === i || discharge(i) < minFlow) return;
    const u = main[i] === -1 ? i : main[i]!;
    const v = next[j]!;
    const x0 = cx[i]!, y0 = cy[i]!, dx = cx[j]! - x0, dy = cy[j]! - y0;
    const len = Math.max(.01, Math.hypot(dx, dy));
    const tx = dx / len, ty = dy / len;
    const upstream = Math.max(.01, Math.hypot(x0-cx[u]!, y0-cy[u]!));
    const downstream = Math.max(.01, Math.hypot(cx[v]!-cx[j]!, cy[v]!-cy[j]!));
    const turnIn = ((cx[u]!-x0)*ty - (cy[u]!-y0)*tx) / upstream;
    const turnOut = ((cx[v]!-cx[j]!)*ty - (cy[v]!-cy[j]!)*tx) / downstream;
    const grade = (level[i]! - level[j]!) * 1000 / (pixel * len);
    const delta = Number(height[j]! <= datum && basin.coastal);
    const tide = delta * basin.tidalRange;
    const load = water.sediment * unit(1.2 - grade * 8) / (1 + tide*.19);
    const floodplain = unit(1 - grade * 15);
    const backwater = floodplain * unit((radius[i]! - 3) / 2) * unit((spill[i]! - pool[i]!) / (.0015 * depth[i]!));
    const width = radius[i]! * (1 + load * .55 + delta * load + tide*.13) * (1 + .88 * backwater);
    const maxWidth = 1.34 * width * (.64 + .39 * floodplain);
    const reach = Math.ceil(maxWidth * 2.65);
    const minX = Math.max(0, Math.floor(Math.min(x0, cx[j]!) - reach));
    const maxX = Math.min(size - 1, Math.ceil(Math.max(x0, cx[j]!) + reach));
    const minY = Math.max(0, Math.floor(Math.min(y0, cy[j]!) - reach));
    const maxY = Math.min(size - 1, Math.ceil(Math.max(y0, cy[j]!) + reach));
    const nextSpeed = main[j] === i && next[j] !== j ? speed[j]! : speed[i]!;
    const barStrength = floodplain * unit(.4 + load) * (basin.coastal ? .21 : 1);
    const bedLoad = unit(load * (.78+water.discharge*.4));
    for (let y = minY; y <= maxY; y++) {
      for (let x = minX; x <= maxX; x++) {
        const along = (x-x0)*tx + (y-y0)*ty;
        const t = unit(along / len);
        const side = (x-x0)*ty - (y-y0)*tx;
        const p = index(x,y);
        const reachSquared = (along-t*len)**2 + side*side;
        // Most overlapping segments cannot win even at their widest point.
        if (reachSquared >= (maxWidth * Math.min(2.65, nearest[p]!))**2) continue;
        const gravel = Math.sin(.56*x + .37*y + seed) + .47*Math.sin(.82*x - .63*y);
        const bar = Math.sin(.19*x + .26*y + seed) + .52*Math.sin(.43*x - .21*y);
        const roughness = .038*Math.sin(x*.71+y*.92+seed)+.033*Math.sin(y*1.6-x*1.02);
        const localWidth = width * (1 + roughness + (.12*bar + .053*gravel)*(basin.coastal ? .53 : 1)) * (.64 + .39*floodplain);
        const dist = Math.sqrt(reachSquared) / localWidth;
        if (dist >= 2.65 || dist >= nearest[p]!) continue;
        const source = ((wrapped(y) >> 1) * (size >> 1) + (wrapped(x) >> 1)) * 4;
        const h = probe[source + (x & 1) + 2 * (y & 1)]!;
        // Project onto the reach. The same elevation extends under both
        // dry banks so cubic filtering cannot pull the water down at shore.
        const stage = level[i]! + (level[j]! - level[i]!) * t;
        const cross = side/localWidth;
        const bend = turnIn + (turnOut-turnIn)*t;
        const inner = unit(.5 + 1.65*bend*cross);
        const shoal = unit(.12 + .61*bar + .31*gravel);
        // Long, shallow gravel tongues accrete on the inside of a turn.
        // Leave the thalweg deep and push the fast thread towards the cut bank.
        const deposit = barStrength * bedLoad * unit((inner-.31)*2.9)
          * unit((dist-.28)*3.2) * unit(.73+bar*.45+gravel*.32);
        const pointBar = barStrength * unit(2*inner-1) * unit(dist*1.79) * (.63+.87*shoal);
        const island = barStrength*bedLoad*unit((bar-.6)*2.5)*unit(2.2-Math.abs(cross+.16*gravel)*5);
        const oxbow = water.meander * unit((load-.45)*3) * unit((bar-.42)*2) * unit(1-Math.abs(dist-1.72)*3);
        const scour = (1 + .26*gravel - .26*bar) * (.39 + .82*floodplain);
        const floor = (Math.pow(dist, 2.85 - inner*1.84) - 1)*scour;
        const bed = (floor + pointBar + island*1.64 + deposit) * depth[i]!;
        const barTop = .32 + .44*shoal + .18*gravel;
        const rise = (dist-1) * (1.1+11*(1-inner)) + unit((dist-1.2)*3)*3 - oxbow*14;
        const section = stage + .001 * (dist < 1 ? Math.min(barTop,bed) : rise);
        const fade = unit((dist-1.25)/1.4);
        const bank = Math.max(stage+.00012, Math.min(h,section));
        let carved = dist < 1 || oxbow > .35 ? section : bank + (Math.max(h,stage+.00012)-bank)*fade*fade;
        if (h < datum || (lake(i) && h < pool[i]!)) carved = Math.min(h, carved);
        nearest[p] = dist;
        heights[2*p] = carved;
        heights[2*p+1] = h < datum ? datum : stage;

        // One velocity cell covers four bed samples. Retain the fastest
        // part of the channel instead of the last corner visited.
        const f = flowIndex(x,y);
        const current = speed[i]! + t*(nextSpeed-speed[i]!);
        const velocity = current * (.19 + .84 * unit(1-dist*dist)) * (1-.7*island) * (1-.75*deposit) / Math.max(.64,localWidth/width);
        // The receiving ocean starts mixing at the banks as soon as the
        // flow leaves the valley. Do not extend a circular cap out to sea.
        const offshore = delta * Math.max(0, along-len) / width;
        const fresh = unit(1.76-dist) * (1-delta*t*.21) * unit(1-offshore*1.6);
        if (fresh < flow[f+2]! || (fresh === flow[f+2]! && velocity*velocity < flow[f]!**2+flow[f+1]!**2)) continue;
        flow[f] = tx * velocity;
        flow[f+1] = ty * velocity;
        flow[f+2] = fresh;
        flow[f+3] = Math.max(flow[f+3]!, unit(1-.24*dist) * (.58+.42*load));
      }
    }
    if (!delta) return;
    // A widening sediment fan and submerged continuation of the thalweg.
    const reachM = 330 + width * 104 + tide*45;
    const reachPx = Math.floor(reachM / pixel);
    for (let y = Math.max(0,Math.floor(cy[j]!)-reachPx); y < Math.min(size,cy[j]!+reachPx); y++) {
      for (let x = Math.max(0,Math.floor(cx[j]!)-reachPx); x < Math.min(size,cx[j]!+reachPx); x++) {
        const p = index(x,y)*2;
        if (heights[p]! >= datum) continue;
        const a = (x-cx[j]!)*tx + (y-cy[j]!)*ty;
        if (a <= 0) continue;
        // A buoyant jet carries a concentrated core beyond the mouth.
        // Tidal entrainment widens the shear layers as momentum decays.
        const fraction = a/reachPx;
        const bend = .11*a*Math.sin(fraction*6 + seed + .08*cx[j]!);
        const across = (x-cx[j]!)*ty - (y-cy[j]!)*tx - bend;
        const cross = across / (width*.81+a*(.16+.03*tide));
        const core = Math.exp(-1.23*cross*cross);
        const plume = .94*unit(1-fraction*fraction)**2 * core;
        // Each bed texel needs its own deposit, even when four texels
        // share a single velocity sample.
        const deposit = load*unit(1.2-tide*.3)*Math.exp(-((Math.abs(cross)-.91)**2)*7);
        const fan = deposit*.004*unit(1-a/reachPx);
        heights[p] = Math.min(heights[p]!, datum - plume * depth[i]! * .001 + fan);
        const f = flowIndex(x,y);
        if (plume <= flow[f+2]!) continue;
        const outflow = Math.max(speed[i]!, Math.sqrt(depth[i]!)*.57);
        const spread = .24*cross + .11*Math.sin(fraction*6 + seed + .08*cx[j]!);
        flow[f] = (tx+ty*spread)*plume*outflow;
        flow[f+1] = (ty-tx*spread)*plume*outflow;
        flow[f+2] = plume;
        flow[f+3] = Math.max(flow[f+3]!, plume * (.58 + .42*load));
      }
    }
  }
  if (water.discharge > 0) {
    // All cells in a contributing depression share the spill level,
    // including the quiet arms away from the through-flow.
    const filled = new Uint8Array(count);
    const reached: number[] = [];
    function fill(i: number) {
      filled[i] = 1;
      reached.push(i);
      const x = (i%n)*4, y = Math.floor(i/n)*4;
      for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) {
        const p = 2*index(x+a,y+b);
        heights[p+1] = pool[i]!;
      }
    }
    for (const i of order) {
      if (!lake(i) || height[i]! <= datum) continue;
      const j = next[i]!;
      if (discharge(j) >= minFlow || filled[j]) fill(i);
    }
    // Some arms of a basin drain to its sill by a path of their own, which carries too little water to count.
    // Left dry they end the lake in a wall of water, so it spreads to every cell with the same spill level.
    for (let k = 0; k < reached.length; k++) {
      const i = reached[k]!;
      for (const d of neighbours) {
        const j = i + d;
        if (j < 0 || j >= count || Math.abs(j%n - i%n) > 1 || filled[j]) continue;
        if (!lake(j) || spill[j] !== spill[i] || height[j]! <= datum) continue;
        pool[j] = pool[i]!;
        fill(j);
      }
    }
    for (const i of order) carve(i);
  }

  // Filter the longitudinal profile across segment joins. Preserve the
  // cross-section exactly and anchor lake/sea outlets at the datum.
  const stages = new Float32Array(size * size);
  for (let i=0; i<stages.length; i++) stages[i] = heights[2*i+1]!;
  for (let i=0; i<stages.length; i++) {
    if (nearest[i]! > 1.65 || stages[i]! <= datum) continue;
    let sum = 0, weight = 0;
    for (let dy=-1; dy<=1; dy++) for (let dx=-1; dx<=1; dx++) {
      const j = ((i + dy*size) & (size*size-size)) + ((i + dx) & (size-1));
      if (nearest[j]! > 1.65) continue;
      const w = (dx === 0 ? 2 : 1) * (dy === 0 ? 2 : 1);
      sum += w * stages[j]!;
      weight += w;
    }
    const change = (sum / weight - stages[i]!) * unit((1.65-nearest[i]!)*2.5);
    heights[2*i] = heights[2*i]! + change;
    heights[2*i+1] = stages[i]! + change;
  }

  // Smooth subcell direction changes and mix tributaries into the plume.
  // Never transport momentum through a dry gap.
  const sourceFlow = flow.slice();
  const stride = size*2;
  for (let k = stride+4; k < flow.length-stride-4; k+=4) {
    if (sourceFlow[k+2] === 0) continue;
    const weight = 3 + Number(sourceFlow[k-2]! > 0) + Number(sourceFlow[k+6]! > 0)
      + Number(sourceFlow[k-stride+2]! > 0) + Number(sourceFlow[k+stride+2]! > 0);
    for (let d=0; d<3; d++) {
      const i = k+d;
      flow[i] = (3*sourceFlow[i]! + sourceFlow[i-4]! + sourceFlow[i+4]! +
        sourceFlow[i-stride]! + sourceFlow[i+stride]!) / weight;
    }
  }

  // The coarse grid supplies open-water fetch, signed distance and a
  // travel-time integral. Land blocks propagation in every sweep.
  const distance = grid(), wet = new Uint8Array(count);
  function front(train: WaterModel["swell"]) {
    const angle = train.direction * Math.PI / 180;
    const deepSpeed = Math.sqrt(9.81 * train.wavelength / (2*Math.PI));
    const sx = Math.sin(angle), sy = Math.cos(angle);
    const arrival = grid();
    const incident = (i: number) => cell * (sx * (i%n) + sy * Math.floor(i/n)) / deepSpeed;
    return { arrival, incident, cost: grid(), deepSpeed };
  }
  const swell = front(water.swell);
  const chop = front(water.chop);
  let peak = datum;
  for (let i = 0; i < size * size; i++) {
    // A coastal DEM flattens the last metre above and below sea level
    // over hundreds of metres. Resolve a strand and a submerged shelf
    // there without changing which side of the waterline a sample is on.
    if (basin.coastal && heights[2*i+1] === Math.fround(datum)) {
      const relief = (heights[2*i]! - datum)*1000;
      const slope = relief < 0 ? 2.8 : 4.3;
      heights[2*i] = datum + .001*relief*(1 + slope*unit(1-Math.abs(relief)/38)/(1+Math.abs(relief)*.32));
    }
    // A rising lake backs up the low reaches but cannot lift a river
    // perched far upstream out of its channel.
    heights[2*i+1] = Math.max(datum + offset, heights[2*i+1]! + Math.min(offset, 0));
    const surface = Math.max(heights[2*i]!, heights[2*i+1]!);
    peak = Math.max(peak, surface);
    const tile = Math.floor(i / (size * block)) * basin.valleySize + Math.floor((i % size) / block);
    minima[tile] = Math.min(minima[tile]!, surface);
  }
  for (let i = 0; i < count; i++) {
    const x = (i%n)*4, y = Math.floor(i/n)*4;
    let d = 0, covered = 0;
    for (let b = 0; b < 4; b++) for (let a = 0; a < 4; a++) {
      const k = index(x+a,y+b)*2;
      const local = (heights[k+1]! - heights[k]!) * 1000;
      if (local > 0) { covered++; d += local; }
    }
    d /= Math.max(covered, 1);
    const f = flowIndex(x,y);
    const p = layer + ((wrapped(y)>>2)*n + (wrapped(x)>>2))*4;
    const resuspension = unit(Math.hypot(flow[f]!, flow[f+1]!)/4) + .28*unit(1-d/12);
    coast[p] = water.sediment * (flow[f+3]! * flow[f+2]! + resuspension*.52);
    coast[p+2] = covered/16;
    coast[p+3] = d;
    wet[i] = Number(covered >= 5);
    distance[i] = 100000;
    const speed = Math.sqrt(9.81*Math.max(.35,d));
    swell.cost[i] = cell / Math.min(swell.deepSpeed, speed);
    chop.cost[i] = cell / Math.min(chop.deepSpeed, speed);
    const offshore = wet[i] && (d > 45 || i < n || i >= count-n || i%n === 0 || i%n === n-1);
    swell.arrival[i] = offshore ? swell.incident(i) : 1e8;
    chop.arrival[i] = offshore ? chop.incident(i) : 1e8;
  }
  const sweepSteps = [1,n,n-1,n+1];
  for (let pass = 0; pass < 6; pass++) {
    const sign = pass%2 ? -1 : 1;
    for (let k = 0; k < count; k++) {
      const i = sign > 0 ? k : count-1-k;
      for (const step of sweepSteps) {
        const j = i - step*sign;
        if (j < 0 || j >= count || Math.abs(i%n-j%n)>1) continue;
        const scale = step===1 || step===n ? 1 : Math.SQRT2;
        if (wet[i] !== wet[j]) {
          distance[i] = Math.min(distance[i]!, cell*.5*scale);
          continue;
        }
        distance[i] = Math.min(distance[i]!,distance[j]! + cell*scale);
        if (wet[i]) {
          if (scale > 1 && (!wet[i-sign*n] || !wet[j+sign*n])) continue;
          const swellTime = .5*(swell.cost[i]!+swell.cost[j]!)*scale;
          const chopTime = .5*(chop.cost[i]!+chop.cost[j]!)*scale;
          swell.arrival[i] = Math.min(swell.arrival[i]!,swell.arrival[j]! + swellTime);
          chop.arrival[i] = Math.min(chop.arrival[i]!,chop.arrival[j]! + chopTime);
        }
      }
    }
  }
  const signed = (i: number) => wet[i] ? distance[i]! : -distance[i]!;
  for (let i = 0; i < count; i++) {
    const x = (i%n)*4, y = Math.floor(i/n)*4;
    const p = ((wrapped(y)>>2)*n + (wrapped(x)>>2))*4;
    const dx = x===0 || x===size-4 ? 0 : signed(i-1)-signed(i+1);
    const dy = y===0 || y===size-4 ? 0 : signed(i-n)-signed(i+n);
    const norm = Math.max(1,Math.hypot(dx,dy));
    coast[p] = signed(i);
    // Extrapolate delay one cell onto land so bilinear sampling never
    // interpolates a shallow front with an instantaneous arrival on shore.
    let near = i;
    if (!wet[i]) {
      for (const step of neighbours) {
        const j = i + step;
        if (wet[j] && swell.arrival[j]! < swell.arrival[near]!) near = j;
      }
    }
    coast[p+1] = swell.arrival[near]! < 1e7 ? Math.max(0,swell.arrival[near]!-swell.incident(near)) : 0;
    coast[layer+p+1] = chop.arrival[near]! < 1e7 ? Math.max(0,chop.arrival[near]!-chop.incident(near)) : 0;
    coast[p+2] = dx/norm;
    coast[p+3] = dy/norm;
  }
  return { heights, flow, coast, peak, minima };
}

export function startWaterBake(probe: Float32Array, basin: Catchment) {
  const script = `onmessage = ({ data }) => {
    const fields = (${routeWater.toString()})(data.probe, data.basin);
    postMessage(fields, [fields.heights.buffer, fields.flow.buffer, fields.coast.buffer, fields.minima.buffer]);
  }`;
  const url = URL.createObjectURL(new Blob([script], { type: "text/javascript" }));
  const worker = new Worker(url);
  URL.revokeObjectURL(url);
  const fields = new Promise<WaterFields>((resolve, reject) => {
    worker.onmessage = event => resolve(event.data);
    worker.onerror = event => reject(new Error(event.message || "Unable to bake water"));
    worker.postMessage({ probe, basin });
  }).finally(() => worker.terminate());
  return { fields, cancel: () => worker.terminate() };
}
