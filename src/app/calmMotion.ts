/** Whether the person asks for less motion. Such people get no flashes. */
export const calmMotion = (): MediaQueryList => matchMedia("(prefers-reduced-motion: reduce)");
