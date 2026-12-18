/**
 * Chart colours. Each colour does one job per chart: state, magnitude or urgency, never two at once.
 * This is the only place outside globals.css where hex values belong.
 */

/** State, plus a strong and a light blue for "the part that matters" and "the rest". */
export const STATE = { late: "#dc2626", soon: "#d97706", done: "#16a34a", quiet: "#d4d4d8", light: "#c9d8ee", strong: "#2456a0" } as const;

/** Urgency on the navy donut panel only. Lifted from the state hues, so each slice reads on navy. */
export const URGENCY = { late: "#ff6b5e", week: "#ffb547", month: "#6aa5f0", later: "#c9d8ee" } as const;

/** How much, light to dark. Only the last step takes white text. */
export const MAGNITUDE = ["#e3ebf6", "#c9d8ee", "#9bb5db", "#5b85c2", "#2456a0"] as const;

/** The same five steps in grey, for counts that are context and not work. */
export const CONTEXT = ["#f4f4f5", "#ebebed", "#d4d4d8", "#a1a1a6", "#71717a"] as const;
