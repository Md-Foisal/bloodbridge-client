// the district shapes of the region the site shows. they come in their own file, asked for
// after first paint, so the first script stays small. point this at another file for another region
export type Shapes = typeof import("./bd-districts");

export const loadShapes = (): Promise<Shapes> => import("./bd-districts");
