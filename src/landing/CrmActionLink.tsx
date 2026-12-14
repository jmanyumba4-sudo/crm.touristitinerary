import React from 'react';
import { Link } from 'react-router-dom';

interface CrmActionLinkProps {
  to: '/login' | '/login?tab=register';
  className?: string;
  onClick?: () => void;
  children: React.ReactNode;
}

const CRM_ORIGIN = 'https://crm-touristitinerary.vercel.app';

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
      <a href={`${CRM_ORIGIN}${to}`} className={className} onClick={onClick}>
        {children}
      </a>
    );
  }

  return (
    <Link to={to} className={className} onClick={onClick}>
      {children}
    </Link>
  );
};
