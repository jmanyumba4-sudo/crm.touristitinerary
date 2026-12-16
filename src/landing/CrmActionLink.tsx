import React from 'react';
import { Link } from 'react-router-dom';
import { warmGasBackend } from '../lib/api';
import { preloadCrmCoreBundles, preloadLoginBundle } from '../lib/preloadCrm';

interface CrmActionLinkProps {
  to: '/login' | '/login?tab=register';
  className?: string;
  onClick?: () => void;
  children: React.ReactNode;
}

const CRM_ORIGIN = 'https://crm-touristitinerary.vercel.app';
let prefetchedRemote = false;

function warmCrmRoute(): void {
  warmGasBackend();
  preloadLoginBundle();
  preloadCrmCoreBundles();
  if (typeof window !== 'undefined' && window.location.hostname === 'touristitinerary.vercel.app' && !prefetchedRemote) {
    prefetchedRemote = true;
    try {
      const link = document.createElement('link');
      link.rel = 'prefetch';
      link.as = 'document';
      link.href = `${CRM_ORIGIN}/login`;
      document.head.appendChild(link);
    } catch {
      // Ignore
    }
  }
}

export const CrmActionLink: React.FC<CrmActionLinkProps> = ({
  to,
  className,
  onClick,
  children,
}) => {
  const isLiveLandingHost =
    typeof window !== 'undefined' && window.location.hostname === 'touristitinerary.vercel.app';

  if (isLiveLandingHost) {
    return (
      <a
        href={`${CRM_ORIGIN}${to}`}
        className={className}
        onMouseEnter={warmCrmRoute}
        onFocus={warmCrmRoute}
        onTouchStart={warmCrmRoute}
        onClick={onClick}
      >
        {children}
      </a>
    );
  }

  return (
    <Link
      to={to}
      className={className}
      onMouseEnter={warmCrmRoute}
      onFocus={warmCrmRoute}
      onTouchStart={warmCrmRoute}
      onClick={onClick}
    >
      {children}
    </Link>
  );
};
