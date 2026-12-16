import { useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { AuthUser } from '../types';

const RESERVED_TOP_PATHS = new Set([
  'login',
  'contact',
  'founder',
  'how-it-works',
  'crm-benefits',
  'agency-onboarding',
  'privacy-policy',
  'terms-and-conditions',
  'destinations',
  'features',
  'images',
  'assets',
  'api',
  'crm-states',
]);

export function toAgencySlug(companyName?: string): string {
  const cleaned = String(companyName || '')
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!cleaned) return 'agency';
  return RESERVED_TOP_PATHS.has(cleaned) ? `${cleaned}-crm` : cleaned;
}

export function getCrmBasePath(
  user?: Pick<AuthUser, 'company_name' | 'company_slug'> | null,
  activeSlug?: string
): string {
  const slug =
    activeSlug && !RESERVED_TOP_PATHS.has(activeSlug.toLowerCase())
      ? activeSlug
      : user?.company_slug || toAgencySlug(user?.company_name);
  return `/${slug}`;
}

export function buildCrmPath(basePath: string, subPath = ''): string {
  const cleanSub = subPath.replace(/^\/+/, '');
  return cleanSub ? `${basePath}/${cleanSub}` : basePath;
}

export function useCrmPath() {
  const { agencySlug } = useParams<{ agencySlug?: string }>();
  const { user } = useAuth();
  const basePath = getCrmBasePath(user, agencySlug);
  return {
    basePath,
    crmPath: (subPath = '') => buildCrmPath(basePath, subPath),
  };
}
