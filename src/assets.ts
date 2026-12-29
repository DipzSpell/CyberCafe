/** Paths under /public at build time, or null in dev, where any may turn up. */
declare const __PUBLIC_FILES__: string[] | null

/**
 * Covers, sound files and the wall photo are optional and dropped in by hand.
 * Asking first means a missing one costs nothing, instead of a 404 per visitor.
 */
export function hasAsset(path: string): boolean {
  return __PUBLIC_FILES__ === null || __PUBLIC_FILES__.includes(path)
}
