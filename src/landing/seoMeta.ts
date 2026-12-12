export const SITE_BASE_URL = 'https://touristitinerary.vercel.app';

export function setPageSeoMeta(opts: {
  title: string;
  description: string;
  keywords: string;
}): void {
  document.title = opts.title;

  const ensureMeta = (attrName: 'name' | 'property', key: string, content: string) => {
    let el = document.querySelector(`meta[${attrName}="${key}"]`) as HTMLMetaElement | null;
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attrName, key);
      document.head.appendChild(el);
    }
    el.content = content;
  };

  ensureMeta('name', 'description', opts.description);
  ensureMeta('name', 'keywords', opts.keywords);

  const rawPath = typeof window !== 'undefined' ? window.location.pathname || '/' : '/';
  const canonicalUrl = `${SITE_BASE_URL}${rawPath === '/' ? '/' : rawPath}`;
  let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
  if (!canonical) {
    canonical = document.createElement('link');
    canonical.rel = 'canonical';
    document.head.appendChild(canonical);
  }
  canonical.href = canonicalUrl;
  ensureMeta('property', 'og:url', canonicalUrl);
  ensureMeta('property', 'og:title', opts.title);
  ensureMeta('property', 'og:description', opts.description);
}
