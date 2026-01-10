'use client';

import React from 'react';
import { ProjectLayout } from '@/components/layout/ProjectLayout';

export default function ProjectRouteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProjectLayout>{children}</ProjectLayout>;
}