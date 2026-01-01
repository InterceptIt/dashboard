import type { Metadata } from 'next';
import { QueryProvider } from '@/components/providers';
import { TooltipProvider } from '@/components/core';
import './globals.css';

export const metadata: Metadata = {
  title: 'Intercept Dashboard',
  description: 'AI Observability & Tracing Platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          <TooltipProvider>
            {children}
          </TooltipProvider>
        </QueryProvider>
      </body>
    </html>
  );
}

