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
  return localStorage.getItem(`st_default_pdf_tpl_${companyId}`) || undefined;
}

export const BrandingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [branding, setBranding] = useState<AgencyBranding>(DEFAULT_BRANDING);

  const applyThemeColors = (b: AgencyBranding) => {
    document.documentElement.style.setProperty('--brand-primary', b.primary_color || '#0f766e');
    document.documentElement.style.setProperty('--brand-secondary', b.secondary_color || '#0f172a');
  };

  const setDefaultPdfTemplate = useCallback(
    (templateId: string) => {
      if (user?.company_id && typeof localStorage !== 'undefined') {
        localStorage.setItem(`st_default_pdf_tpl_${user.company_id}`, templateId);
      }
      setBranding((prev) => ({ ...prev, default_pdf_template: templateId }));
    },
    [user?.company_id]
  );

  const refreshBranding = useCallback(async () => {
    try {
      const tplOverride = getSavedTplOverride(user?.company_id);
      if (user) {
        const res = await apiRequest<{ branding: AgencyBranding }>('/api/branding');
        if (res.branding) {
          const merged = {
            ...res.branding,
            default_pdf_template:
              tplOverride || res.branding.default_pdf_template || 'classic-teal',
          };
          setBranding(merged);
          applyThemeColors(merged);
        }
      } else {
        const res = await apiRequest<{ branding: Partial<AgencyBranding> }>('/api/branding/public');
        if (res.branding) {
          const merged = { ...DEFAULT_BRANDING, ...res.branding };
          setBranding(merged);
          applyThemeColors(merged);
        }
      }
    } catch {
      // Keep defaults on transient error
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
