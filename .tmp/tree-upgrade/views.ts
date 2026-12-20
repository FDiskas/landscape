export interface ViewDef {
  readonly id: string;
  readonly hash: string;
  readonly crownsModes: readonly ("solid" | "volume")[];
  readonly benchmark?: boolean;
}

export const VIEWS: readonly ViewDef[] = [
  {
    // User-supplied dense forested fjord slope test view
    id: "user-forest",
    hash: "#landscape=fjord&seed=67919&relief=1.03&erosion=2.5&water=0&ripples=0.34&greenery=1&forest=2&flowers=1&snow=2&crowns=solid&lighting=noon&bearing=78&elevation=25.5&clouds=0.11&cloudStorminess=0.12&fog=0&cloudMode=auto&cloudHeight=3300&haze=1.65&fogHeight=0.36&exposure=0&contrast=0.12&saturation=1.05&warmth=0&bloom=1&grain=0.3&vignette=0.35&c.x=1.6675&c.z=1.7489&c.altitude=0.0236&c.yaw=1.2399&c.pitch=-0.3295&c.fov=52&c.lat=33.3953&c.lon=59.9764",
    crownsModes: ["solid", "volume"],
    benchmark: true,
  },
  {
    // Close-up forest edge right next to dense spruce, larch, and broadleaf trunks/crowns + understory floor
    id: "veg-edge",
    hash: "#landscape=meadows&seed=7&lighting=morning&forest=1.6&c.x=0.505&c.z=-3.16&c.altitude=0.0055&c.yaw=0.15&c.pitch=0.07&c.fov=54&c.lat=47.42&c.lon=12.84",
    crownsModes: ["solid", "volume"],
    benchmark: true,
  },
  {
    // User-specified Meadows seed 7 shore grove + broadleaf + forest floor view
    id: "meadows-shore",
    hash: "#landscape=meadows&seed=7&lighting=morning&c.x=0.45&c.z=-3.35&c.altitude=0.012&c.yaw=0.4832&c.pitch=0.0&c.fov=60&c.lat=47.42&c.lon=12.84",
    crownsModes: ["solid", "volume"],
    benchmark: true,
  },
  {
    // User-specified Fjord seed 51147 steep flank stands + distant woods view
    id: "fjord-wall",
    hash: "#landscape=fjord&seed=51147&lighting=golden&c.x=-0.8481&c.z=-8.9194&c.altitude=0.01&c.yaw=-0.7&c.pitch=0.04&c.fov=52&c.lat=62.10&c.lon=7.09",
    crownsModes: ["solid", "volume"],
    benchmark: true,
  },
  {
    // Low golden sun directly behind close spruce/larch crowns (sky holes, translucency, volume extinction)
    id: "backlit-woods",
    hash: "#landscape=meadows&seed=7&lighting=golden&bearing=10&elevation=7&forest=1.6&clouds=0.22&c.x=0.505&c.z=-3.16&c.altitude=0.0055&c.yaw=0.15&c.pitch=0.09&c.fov=54&c.lat=47.42&c.lon=12.84",
    crownsModes: ["solid", "volume"],
  },
  {
    // Top-down aerial debug view (checks tiling/grid repetition and plantBounds ceiling artifacts)
    id: "aerial-check",
    hash: "#landscape=meadows&seed=7&lighting=morning&clouds=0&fog=0&c.x=0.45&c.z=-3.35&c.altitude=3&c.pitch=-1.39&c.yaw=0&c.fov=60&c.lat=47.42&c.lon=12.84",
    crownsModes: ["solid", "volume"],
  },
  {
    // Hyper-arid Namib desert (Sossusvlei): verifies zero phantom trees
    id: "biome-arid",
    hash: "#landscape=alpine&seed=7&lighting=morning&c.x=0&c.z=-2.5&c.altitude=0.14&c.yaw=0.1&c.pitch=-0.03&c.fov=55&c.lat=-24.73&c.lon=15.29",
    crownsModes: ["solid"],
  },
  {
    // Acceptance: Landing (Swiss Alps golden hour, lake + forested slopes)
    id: "landing",
    hash: "#landscape=alpine&seed=10202&relief=1.2&erosion=1&water=0&snow=1.18&greenery=1&forest=0.95&flowers=0.6&ripples=0.14&haze=0.78&fogHeight=0.14&cloudMode=auto&cloudStorminess=0.1&cloudHeight=2000&contrast=0.08&saturation=1.02&warmth=0.04&bloom=0.55&grain=0.14&vignette=0.25&lighting=golden&bearing=34&elevation=11&clouds=0.34&fog=0.08&exposure=-0.04&c.x=1.299&c.z=0.75&c.altitude=0.34&c.yaw=-2.3562&c.pitch=-0.015&c.fov=56&c.lat=46.58&c.lon=7.96",
    crownsModes: ["solid"],
    benchmark: true,
  },
  {
    // Acceptance: Alpine morning (distant wooded slopes + glacial lake)
    id: "alpine",
    hash: "#landscape=alpine&seed=10202&lighting=morning&c.x=0.6&c.z=-6.5&c.altitude=0.45&c.yaw=0&c.pitch=-0.19&c.fov=60&c.lat=46.58&c.lon=7.96",
    crownsModes: ["solid"],
    benchmark: true,
  },
  {
    // Acceptance: Dolomites sunset
    id: "dolomites",
    hash: "#landscape=dolomites&seed=29681&relief=1.25&erosion=1&water=0&snow=1&greenery=0.9&forest=0.85&flowers=0.4&ripples=0.12&haze=0.82&fogHeight=0.18&cloudMode=auto&cloudStorminess=0.12&cloudHeight=2200&contrast=0.08&saturation=0.9&warmth=-0.03&bloom=0.45&grain=0.14&vignette=0.28&lighting=sunset&bearing=-32&elevation=4&clouds=0.24&fog=0.22&exposure=0&c.x=0&c.z=-1.5&c.altitude=0.2&c.yaw=-0.7854&c.pitch=0.01&c.fov=50&c.lat=46.54&c.lon=12.14",
    crownsModes: ["solid"],
  },
  {
    // Acceptance: Highlands storm
    id: "highlands",
    hash: "#landscape=highlands&seed=66773&relief=1.35&erosion=1.1&water=0&snow=0.7&greenery=1&forest=0.8&flowers=0.3&ripples=0.32&haze=0.82&fogHeight=0.2&cloudMode=auto&cloudStorminess=0.82&cloudHeight=2000&contrast=0.1&saturation=0.94&warmth=-0.04&bloom=0.4&grain=0.18&vignette=0.32&lighting=storm&bearing=40&elevation=14&clouds=0.74&fog=0.2&exposure=0&c.x=1.5&c.z=0&c.altitude=0.18&c.yaw=1.1781&c.pitch=0.015&c.fov=52&c.lat=56.68&c.lon=-5.0",
    crownsModes: ["solid"],
  },
  {
    // Orbital check (altitude >= 30 km, zero regression)
    id: "orbital",
    hash: "#landscape=alpine&seed=7&lighting=morning&c.x=0&c.z=0&c.altitude=35&c.yaw=0&c.pitch=-1.2&c.fov=45&c.lat=46.58&c.lon=7.96",
    crownsModes: ["solid"],
    benchmark: true,
  },
];

export function withCrowns(hash: string, crowns: "solid" | "volume"): string {
  const params = new URLSearchParams(hash.replace(/^#/, ""));
  params.set("crowns", crowns);
  return `#${params.toString()}`;
}
