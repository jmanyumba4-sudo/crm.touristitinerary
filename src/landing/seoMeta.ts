export const SITE_BASE_URL = 'https://touristitinerary.vercel.app';
export const SITE_BRAND_NAME = 'touristitinerary.vercel.app';

function clampAtWordBoundary(raw: string, maxLen: number): string {
  const clean = raw.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen).trim();
  const lastSpace = sliced.lastIndexOf(' ');
  return (lastSpace > maxLen * 0.6 ? sliced.slice(0, lastSpace) : sliced).replace(/[-,|—:]+$/, '').trim();
}

export function setPageSeoMeta(opts: {
  title: string;
  description: string;
  keywords: string;
}): void {
  const cleanTitle = clampAtWordBoundary(opts.title, 54);
  const cleanDescription = clampAtWordBoundary(opts.description, 152);

  document.title = cleanTitle;

  const ensureMeta = (attrName: 'name' | 'property', key: string, content: string) => {
    let el = document.querySelector(`meta[${attrName}="${key}"]`) as HTMLMetaElement | null;
    if (!el) {
      el = document.createElement('meta');
      el.setAttribute(attrName, key);
      document.head.appendChild(el);
    }
    el.content = content;
  };

  ensureMeta('name', 'description', cleanDescription);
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
  ensureMeta('property', 'og:site_name', SITE_BRAND_NAME);
  ensureMeta('property', 'og:url', canonicalUrl);
  ensureMeta('property', 'og:title', cleanTitle);
  ensureMeta('property', 'og:description', cleanDescription);
  ensureMeta('name', 'twitter:title', cleanTitle);
  ensureMeta('name', 'twitter:description', cleanDescription);
}
