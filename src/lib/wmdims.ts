// Build-time lookup of Wikimedia Commons image sizes, so <img> gets width and height
// and the page does not jump (CLS) when lazy images load. Falls back silently when offline.
const cache = new Map<string, Promise<{ w: number; h: number } | null>>();

export function wmDims(name: string): Promise<{ w: number; h: number } | null> {
  if (!cache.has(name)) {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=size&titles=${encodeURIComponent('File:' + decodeURIComponent(name))}`;
    cache.set(name, (async () => {
      try {
        const ctl = new AbortController();
        const t = setTimeout(() => ctl.abort(), 8000);
        const r = await fetch(url, { signal: ctl.signal, headers: { 'User-Agent': 'pahadpariksha.in build (https://pahadpariksha.in/contact/)' } });
        clearTimeout(t);
        if (!r.ok) return null;
        const j: any = await r.json();
        const pg: any = Object.values(j?.query?.pages ?? {})[0];
        const ii = pg?.imageinfo?.[0];
        return ii?.width && ii?.height ? { w: ii.width, h: ii.height } : null;
      } catch {
        return null;
      }
    })());
  }
  return cache.get(name)!;
}
