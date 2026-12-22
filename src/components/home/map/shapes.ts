// the district shapes and upazila points of the region the site shows. they come in their own file, asked for
// after first paint, so the first script stays small. point this at another file for another region
export type Shapes = typeof import("./bd-shapes");

export const loadShapes = (): Promise<Shapes> => import("./bd-shapes");
