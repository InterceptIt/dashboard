'use client';

import React from 'react';
import { useParams } from 'next/navigation';
import { ProjectDashboard } from '@/components/projects/ProjectDashboard';

export default function ProjectDashboardPage() {
  const params = useParams();
  const projectId = params.projectId as string;

  return <ProjectDashboard projectId={projectId} />;
}