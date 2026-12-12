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
}

const BrandingContext = createContext<BrandingContextValue>({
  branding: DEFAULT_BRANDING,
  refreshBranding: async () => {},
});

export const BrandingProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [branding, setBranding] = useState<AgencyBranding>(DEFAULT_BRANDING);

  const applyThemeColors = (b: AgencyBranding) => {
    document.documentElement.style.setProperty('--brand-primary', b.primary_color || '#0f766e');
    document.documentElement.style.setProperty('--brand-secondary', b.secondary_color || '#0f172a');
  };

  const refreshBranding = useCallback(async () => {
    try {
      if (user) {
        const res = await apiRequest<{ branding: AgencyBranding }>('/api/branding');
        if (res.branding) {
          setBranding(res.branding);
          applyThemeColors(res.branding);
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
    <BrandingContext.Provider value={{ branding, refreshBranding }}>
      {children}
    </BrandingContext.Provider>
  );
};

export function useBranding() {
  return useContext(BrandingContext);
}
