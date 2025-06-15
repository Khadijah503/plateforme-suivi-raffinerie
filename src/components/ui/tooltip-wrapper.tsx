
import React from 'react';
import { TooltipProvider } from '@/components/ui/tooltip';

interface TooltipWrapperProps {
  children: React.ReactNode;
}

export function TooltipWrapper({ children }: TooltipWrapperProps) {
  // Only render TooltipProvider if React is properly loaded
  if (typeof React === 'undefined' || !React.useState) {
    return <>{children}</>;
  }

  return (
    <TooltipProvider>
      {children}
    </TooltipProvider>
  );
}
