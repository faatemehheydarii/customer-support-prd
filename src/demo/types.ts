// Scripted demo scenarios for the presentation (Ava, Dec 14). A scenario is a list of steps; every screen is drawn from
// (scenario, step) alone, so the presenter can jump, go back or reload the device frame and land on the same moment.
export type Product = "khaneh" | "jooya";

export type Step = {
  id: string;
  /** Short label for the presenter's progress bar. */
  label: string;
  /** How long the step stays before the player moves on, in ms. */
  dur: number;
};

export type Scenario = {
  id: string;
  product: Product;
  title: string;
  /** One short line shown beside the device in the presenter. */
  caption: string;
  /** Which device suits it best (presenter default). */
  device: Device;
  steps: Step[];
};

export type Device = "mobile" | "tablet" | "desktop";

/** Messages between the presenter page and the app inside the device frame (same origin). */
export type ToApp = { ns: "demo"; type: "set"; scenario: string; step: number };
export type ToPresenter = { ns: "demo"; type: "advance" } | { ns: "demo"; type: "ready" };
