export type Cluster<T> = { key: string; x: number; y: number; items: T[] };

/**
 * Groups pins whose labels would overlap (FR-63: clustered when zoomed out). `project` gives the
 * pixel position at the current zoom, so panning never regroups the same pins.
 * The API sends at most 500 pins, so a simple greedy pass is enough.
 */
export function clusterPins<T extends { id: string }>(
  pins: T[],
  project: (pin: T) => { x: number; y: number },
  gap: { x: number; y: number },
): Cluster<T>[] {
  const clusters: Cluster<T>[] = [];
  // Fixed order: the API's order depends on the visible box.
  for (const pin of [...pins].sort((a, b) => a.id.localeCompare(b.id))) {
    const { x, y } = project(pin);
    const near = clusters.find((c) => Math.abs(c.x - x) < gap.x && Math.abs(c.y - y) < gap.y);
    if (near) near.items.push(pin);
    else clusters.push({ key: pin.id, x, y, items: [pin] });
  }
  return clusters;
}
