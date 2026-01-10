'use client';

import React, { useMemo, useState } from 'react';
import { Coins, Activity, Zap, TrendingDown, BarChart3, Building2 } from 'lucide-react';
import { MetricCard, CostTrendChart, CostBreakdownChart } from '@/components/data-display';
import { Select, MultiSelect } from '@/components/core';
import { useCostSummary, useDailyCosts, useModelUsage } from '@/lib/hooks';
import { useProject } from '@/contexts/ProjectContext';
import { formatCurrency, formatCompact } from '@/lib/utils';
import styles from './page.module.css';

const timeRangeOptions = [
  { value: '7', label: 'Last 7 days' },
  { value: '14', label: 'Last 14 days' },
  { value: '30', label: 'Last 30 days' },
  { value: '90', label: 'Last 90 days' },
];

function getDateRange(days: number) {
  const now = new Date();
  const start = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  return {
    start_time: start.toISOString(),
    end_time: now.toISOString(),
  };
}

export default function MultiProjectAnalyticsPage() {
  const { projects } = useProject();
  const [timeRange, setTimeRange] = useState('30');
  const [selectedProjectIds, setSelectedProjectIds] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'combined' | 'comparison'>('combined');
  
  const days = parseInt(timeRange, 10);
  const dateRange = useMemo(() => getDateRange(days), [days]);

  // Auto-select all projects initially
  React.useEffect(() => {
    if (projects.length > 0 && selectedProjectIds.length === 0) {
      setSelectedProjectIds(projects.map(p => p.project_id));
    }
  }, [projects, selectedProjectIds.length]);

  // Project options for multi-select
  const projectOptions = projects.map(p => ({
    value: p.project_id,
    label: p.display_name,
  }));

  const viewModeOptions = [
    { value: 'combined', label: 'Combined View' },
    { value: 'comparison', label: 'Project Comparison' },
  ];

  // Fetch data for each selected project
  const projectData = selectedProjectIds.map(projectId => {
    const project = projects.find(p => p.project_id === projectId);
    const params = { project_id: projectId, ...dateRange };
    
    const { data: costSummary, isLoading: costLoading } = useCostSummary(params);
    const { data: dailyCosts, isLoading: dailyLoading } = useDailyCosts(params);
    const { data: modelUsage, isLoading: modelsLoading } = useModelUsage(params);

    return {
      project,
      projectId,
      costSummary,
      dailyCosts,
      modelUsage,
      isLoading: costLoading || dailyLoading || modelsLoading,
    };
  });

  // Combined metrics across all selected projects
  const combinedMetrics = useMemo(() => {
    const validData = projectData.filter(d => d.costSummary && !d.isLoading);
    
    if (validData.length === 0) {
      return {
        totalCost: 0,
        totalTokens: 0,
        totalCalls: 0,
        avgCostPerTrace: 0,
      };
    }

    const totalCost = validData.reduce((sum, d) => sum + (d.costSummary?.total_cost || 0), 0);
    const totalTokens = validData.reduce((sum, d) => sum + (d.costSummary?.total_tokens || 0), 0);
    const totalCalls = validData.reduce((sum, d) => sum + (d.costSummary?.llm_span_count || 0), 0);
    const avgCostPerTrace = totalCalls > 0 ? totalCost / totalCalls : 0;

    return {
      totalCost,
      totalTokens,
      totalCalls,
      avgCostPerTrace,
    };
  }, [projectData]);

  // Combined daily costs for trend chart
  const combinedDailyCosts = useMemo(() => {
    const validData = projectData.filter(d => d.dailyCosts && !d.isLoading);
    
    if (validData.length === 0) return [];

    // Create a map of dates to combined costs
    const dateMap = new Map<string, number>();
    
    validData.forEach(({ dailyCosts }) => {
      dailyCosts?.forEach(day => {
        const existing = dateMap.get(day.date) || 0;
        dateMap.set(day.date, existing + day.total_cost);
      });
    });

    return Array.from(dateMap.entries())
      .map(([date, total_cost]) => ({ date, total_cost }))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [projectData]);

  // Combined model usage
  const combinedModelUsage = useMemo(() => {
    const validData = projectData.filter(d => d.modelUsage && !d.isLoading);
    
    if (validData.length === 0) return [];

    // Combine model usage across projects
    const modelMap = new Map<string, any>();
    
    validData.forEach(({ modelUsage }) => {
      modelUsage?.forEach(model => {
        const existing = modelMap.get(model.model);
        if (existing) {
          existing.total_cost += model.total_cost;
          existing.total_tokens += model.total_tokens;
          existing.total_spans = (existing.total_spans || 0) + (model.total_spans || 0);
        } else {
          modelMap.set(model.model, { ...model });
        }
      });
    });

    return Array.from(modelMap.values())
      .sort((a, b) => b.total_cost - a.total_cost);
  }, [projectData]);

  const isLoading = projectData.some(d => d.isLoading);

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Multi-Project Analytics</h1>
          <p className={styles.subtitle}>Compare and analyze data across multiple projects</p>
        </div>
        <div className={styles.headerActions}>
          <Select
            value={timeRange}
            onValueChange={setTimeRange}
            options={timeRangeOptions}
          />
        </div>
      </div>

      {/* Controls */}
      <div className={styles.controls}>
        <div className={styles.controlGroup}>
          <label className={styles.controlLabel}>Projects</label>
          <MultiSelect
            value={selectedProjectIds}
            onValueChange={setSelectedProjectIds}
            options={projectOptions}
            placeholder="Select projects..."
            className={styles.projectSelect}
          />
        </div>
        <div className={styles.controlGroup}>
          <label className={styles.controlLabel}>View Mode</label>
          <Select
            value={viewMode}
            onValueChange={(value) => setViewMode(value as 'combined' | 'comparison')}
            options={viewModeOptions}
          />
        </div>
      </div>

      {selectedProjectIds.length === 0 ? (
        <div className={styles.emptyState}>
          <Building2 size={48} />
          <h3>No Projects Selected</h3>
          <p>Select one or more projects to view analytics</p>
        </div>
      ) : viewMode === 'combined' ? (
        <>
          {/* Combined Metrics */}
          <div className={styles.metricsGrid}>
            <MetricCard
              title="Total Spend"
              value={formatCurrency(combinedMetrics.totalCost)}
              icon={<Coins size={16} />}
              loading={isLoading}
              subtitle={`Across ${selectedProjectIds.length} project${selectedProjectIds.length !== 1 ? 's' : ''}`}
            />
            <MetricCard
              title="Total Tokens"
              value={formatCompact(combinedMetrics.totalTokens)}
              icon={<Activity size={16} />}
              loading={isLoading}
            />
            <MetricCard
              title="LLM Calls"
              value={formatCompact(combinedMetrics.totalCalls)}
              icon={<Zap size={16} />}
              loading={isLoading}
            />
            <MetricCard
              title="Avg Cost/Call"
              value={formatCurrency(combinedMetrics.avgCostPerTrace)}
              icon={<TrendingDown size={16} />}
              variant="success"
              loading={isLoading}
            />
          </div>

          {/* Combined Charts */}
          <div className={styles.chartsGrid}>
            {/* Combined Cost Trend */}
            <div className={styles.chartCard}>
              <div className={styles.chartHeader}>
                <h3 className={styles.chartTitle}>Combined Cost Trend</h3>
                <span className={styles.chartSubtitle}>Daily spend across all selected projects</span>
              </div>
              <div className={styles.chartBody}>
                {isLoading ? (
                  <div className={styles.chartLoading}>Loading chart data...</div>
                ) : combinedDailyCosts.length > 0 ? (
                  <CostTrendChart data={combinedDailyCosts} height={280} />
                ) : (
                  <div className={styles.chartEmpty}>
                    <Coins size={32} />
                    <p>No cost data available</p>
                  </div>
                )}
              </div>
            </div>

            {/* Combined Model Usage */}
            <div className={styles.chartCard}>
              <div className={styles.chartHeader}>
                <h3 className={styles.chartTitle}>Combined Model Usage</h3>
                <span className={styles.chartSubtitle}>Cost by model across all projects</span>
              </div>
              <div className={styles.chartBody}>
                {isLoading ? (
                  <div className={styles.chartLoading}>Loading models...</div>
                ) : combinedModelUsage.length > 0 ? (
                  <CostBreakdownChart data={combinedModelUsage} height={280} />
                ) : (
                  <div className={styles.chartEmpty}>
                    <Activity size={32} />
                    <p>No model usage data available</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      ) : (
        /* Project Comparison View */
        <div className={styles.comparisonView}>
          <h3 className={styles.sectionTitle}>Project Comparison</h3>
          
          {/* Comparison Table */}
          <div className={styles.comparisonTable}>
            <table className={styles.table}>
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Total Cost</th>
                  <th>Tokens</th>
                  <th>LLM Calls</th>
                  <th>Avg Cost/Call</th>
                  <th>Top Model</th>
                </tr>
              </thead>
              <tbody>
                {projectData.map(({ project, costSummary, modelUsage, isLoading: loading }) => {
                  const topModel = modelUsage?.length > 0 
                    ? modelUsage.reduce((max, model) => 
                        model.total_cost > max.total_cost ? model : max
                      )
                    : null;

                  return (
                    <tr key={project?.project_id}>
                      <td className={styles.projectCell}>
                        <div className={styles.projectInfo}>
                          <span className={styles.projectName}>{project?.display_name}</span>
                          <span className={styles.projectId}>{project?.name}</span>
                        </div>
                      </td>
                      <td className={styles.costCell}>
                        {loading ? '...' : formatCurrency(costSummary?.total_cost || 0)}
                      </td>
                      <td>
                        {loading ? '...' : formatCompact(costSummary?.total_tokens || 0)}
                      </td>
                      <td>
                        {loading ? '...' : formatCompact(costSummary?.llm_span_count || 0)}
                      </td>
                      <td>
                        {loading ? '...' : formatCurrency(
                          (costSummary?.llm_span_count || 0) > 0 
                            ? (costSummary?.total_cost || 0) / (costSummary?.llm_span_count || 1)
                            : 0
                        )}
                      </td>
                      <td className={styles.modelCell}>
                        {loading ? '...' : topModel ? (
                          <div className={styles.topModel}>
                            <span className={styles.modelName}>{topModel.model}</span>
                            <span className={styles.modelCost}>
                              {formatCurrency(topModel.total_cost)}
                            </span>
                          </div>
                        ) : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Individual Project Charts */}
          <div className={styles.projectCharts}>
            {projectData.map(({ project, dailyCosts, isLoading: loading }) => (
              <div key={project?.project_id} className={styles.projectChart}>
                <div className={styles.projectChartHeader}>
                  <h4 className={styles.projectChartTitle}>{project?.display_name}</h4>
                </div>
                <div className={styles.projectChartBody}>
                  {loading ? (
                    <div className={styles.chartLoading}>Loading...</div>
                  ) : dailyCosts && dailyCosts.length > 0 ? (
                    <CostTrendChart data={dailyCosts} height={200} />
                  ) : (
                    <div className={styles.chartEmpty}>
                      <BarChart3 size={24} />
                      <p>No data</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}