import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest } from '../lib/api';
import { useAuth } from './AuthContext';
import type { AgencyBranding } from '../types';

const DEFAULT_BRANDING: AgencyBranding = {
  id: 1,
  agency_name: 'Super Travel Agency',
  tagline: 'Founder: Tafazzul Aman • Travel CRM & Quotation System',
  phone: '+91-9800000000',
  whatsapp: '+91-9800000000',
  email: 'bookings@example-travel.in',
  address: 'Siliguri / Gangtok',
  website: '',
  gst_or_reg_no: '',
  primary_color: '#0f766e',
  secondary_color: '#0f172a',
  logo_data_url: '',
  pdf_footer_text: 'Thank you for travelling with us.',
  default_inclusions: '',
  default_exclusions: '',
  terms_and_conditions: '',
  booking_instructions: '',
};

const CACHED_BRANDING_KEY = 'sta_cached_branding_v1';

interface BrandingContextValue {
  branding: AgencyBranding;
  refreshBranding: () => Promise<void>;
  setDefaultPdfTemplate: (templateId: string) => void;
}

const BrandingContext = createContext<BrandingContextValue>({
  branding: DEFAULT_BRANDING,
  refreshBranding: async () => {},
  setDefaultPdfTemplate: () => {},
});

function getSavedTplOverride(companyId?: string): string | undefined {
  if (!companyId || typeof localStorage === 'undefined') return undefined;
  try {
    return localStorage.getItem(`st_default_pdf_tpl_${companyId}`) || undefined;
  } catch {
    return undefined;
  }
}

function readCachedBranding(): AgencyBranding {
  if (typeof localStorage === 'undefined') return DEFAULT_BRANDING;
  try {
    const raw = localStorage.getItem(CACHED_BRANDING_KEY);
    if (!raw) return DEFAULT_BRANDING;
    return { ...DEFAULT_BRANDING, ...(JSON.parse(raw) as Partial<AgencyBranding>) };
  } catch {
    return DEFAULT_BRANDING;
  }
}

function writeCachedBranding(b: AgencyBranding): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(CACHED_BRANDING_KEY, JSON.stringify(b));
  } catch {
    // Ignore storage quota errors
  }
}

export const BrandingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [branding, setBranding] = useState<AgencyBranding>(() => readCachedBranding());

  const applyThemeColors = (b: AgencyBranding) => {
    if (typeof document === 'undefined') return;
    document.documentElement.style.setProperty('--brand-primary', b.primary_color || '#0f766e');
    document.documentElement.style.setProperty('--brand-secondary', b.secondary_color || '#0f172a');
  };

  useEffect(() => {
    applyThemeColors(branding);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onSync = (e: Event) => {
      const detail = (e as CustomEvent<Partial<AgencyBranding>>).detail;
      if (!detail) return;
      setBranding((prev) => {
        const merged = { ...prev, ...detail };
        applyThemeColors(merged);
        return merged;
      });
    };
    window.addEventListener('sta:branding-sync', onSync);
    return () => window.removeEventListener('sta:branding-sync', onSync);
  }, []);

  const setDefaultPdfTemplate = useCallback(
    (templateId: string) => {
      if (user?.company_id && typeof localStorage !== 'undefined') {
        try {
          localStorage.setItem(`st_default_pdf_tpl_${user.company_id}`, templateId);
        } catch {
          // Ignore
        }
      }
      setBranding((prev) => {
        const next = { ...prev, default_pdf_template: templateId };
        writeCachedBranding(next);
        return next;
      });
    },
    [user?.company_id]
  );

  const refreshBranding = useCallback(async () => {
    if (!user) return;
    try {
      const tplOverride = getSavedTplOverride(user.company_id);
      const res = await apiRequest<{ branding: AgencyBranding }>('/api/branding', {
        timeoutMs: 6000,
      });
      if (res.branding) {
        const merged = {
          ...res.branding,
          default_pdf_template:
            tplOverride || res.branding.default_pdf_template || 'classic-teal',
        };
        setBranding(merged);
        writeCachedBranding(merged);
        applyThemeColors(merged);
      }
    } catch {
      // Keep cached/default branding silently
    }
  }, [user]);

  useEffect(() => {
    refreshBranding();
  }, [refreshBranding]);

  return (
    <BrandingContext.Provider value={{ branding, refreshBranding, setDefaultPdfTemplate }}>
      {children}
    </BrandingContext.Provider>
  );
};

export function useBranding() {
  return useContext(BrandingContext);
}
