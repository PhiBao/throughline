export type SimulationFlag = "SIM_MEKO_DOWN" | "SIM_LLM_DOWN" | "SIM_QUOTA";

/** Simulation is a development tool only: it is always off in production. */
export function simulation(flag: SimulationFlag): boolean {
  if (process.env.NODE_ENV === "production") return false;
  return process.env[flag] === "1";
}
