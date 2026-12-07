/** Prefix a site path with the configured base, e.g. url('/now/') -> '/axel.krottler.com/now/'. */
export function url(path: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  return `${base}/${path.replace(/^\//, '')}`;
}
