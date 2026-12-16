import type { ImageKey } from "./images";

/**
 * Background films.
 *
 * hero-rwanda: a dawn-to-dusk sequence animated from six of the site's own
 * location-verified photographs (slow camera moves and dissolves, looped).
 * Each photograph keeps its own licence and credit; the film is an adaptation
 * of them, shared under the same terms (CC BY-SA where applicable).
 *
 * To replace it with real footage (e.g. ORELAXER's own drone film): drop new
 * files at the same paths and list the footage credit here instead of `shots`.
 */
const shots = [
  "hills-mist",
  "nyungwe-sunrise",
  "burera-islands",
  "volcanoes-ridge-view",
  "kivu-golden-canoe",
  "burera-sunset",
] as const satisfies readonly ImageKey[];

export const heroFilm = {
  key: "hero-rwanda",
  sources: {
    mp4: "/videos/hero-rwanda.mp4",
    mp4Small: "/videos/hero-rwanda-sm.mp4",
  },
  poster: "/videos/hero-rwanda-poster.jpg",
  width: 1600,
  height: 900,
  caption: "Rwanda, dawn to dusk",
  shots,
} as const;
