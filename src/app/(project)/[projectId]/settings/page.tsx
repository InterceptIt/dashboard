'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { Key, Book, Code, Terminal, ExternalLink, Plus, Trash2, Eye, EyeOff, Cpu, AlertCircle, X, Copy, Check } from 'lucide-react';
import { Button, Badge, Input, Modal, Tooltip } from '@/components/core';
import { CodeBlock } from '@/components/shared';
import { useLLMProviders, type ModelConfig, type LLMProviderConfig } from '@/lib/hooks';
import { useProject } from '@/contexts/ProjectContext';
import { useQueryClient } from '@tanstack/react-query';
import { llmProvidersApi } from '@/lib/api/llm-providers';
import styles from './page.module.css';
import layoutStyles from '@/components/layout/ProjectLayout.module.css';

const quickStartPython = `from intercept import Intercept

# Initialize with your API key
intercept = Intercept(api_key="YOUR_API_KEY")

# Automatic instrumentation for popular frameworks
from intercept.integrations import openai, langchain, anthropic

# Or use the trace decorator
@intercept.trace("my-agent")
def my_agent_function():
    # Your LLM logic here
    pass`;

const quickStartNode = `import { Intercept } from '@intercept/sdk';

// Initialize with your API key
const intercept = new Intercept({ apiKey: 'YOUR_API_KEY' });

// Automatic instrumentation
import { withTracing } from '@intercept/sdk/openai';
const openai = withTracing(new OpenAI());

// Or use the trace wrapper
const myFunction = intercept.trace('my-agent', async () => {
  // Your LLM logic here
});`;

interface ApiKeyConfig {
  id: string;
  name: string;
  key: string;
  createdAt: string;
}

// Separate component for model base URL input to avoid hooks in map
function ModelBaseUrlInput({ provider, modelId, currentValue }: { provider: string; modelId: string; currentValue: string }) {
  const [value, setValue] = useState(currentValue || '');
  const queryClient = useQueryClient();

  // Update local state when prop changes
  useEffect(() => {
    setValue(currentValue || '');
  }, [currentValue]);

  const handleBlur = () => {
    const url = value.trim();
    if (url !== (currentValue || '')) {
      // Validate URL format if provided (empty string is allowed to clear)
      if (url && url !== '') {
        try {
          new URL(url); // Validate URL format
        } catch (e) {
          alert('Please enter a valid URL (e.g., http://localhost:3002 or https://api.example.com)');
          setValue(currentValue || '');
          return;
        }
      }
      
      // Send empty string if cleared, undefined if empty, or the URL if provided
      const baseUrlValue = url === '' ? '' : (url || undefined);
      llmProvidersApi.updateModel(provider, modelId, {
        baseUrl: baseUrlValue,
      }).then(() => {
        queryClient.invalidateQueries({ queryKey: ['llm-providers'] });
      }).catch((error) => {
        console.error('Failed to update model base URL:', error);
        alert(`Failed to save base URL: ${error.message || 'Unknown error'}`);
        // Revert on error
        setValue(currentValue || '');
        queryClient.invalidateQueries({ queryKey: ['llm-providers'] });
      });
    }
  };

  return (
    <Input
      type="text"
      placeholder="Base URL (optional, e.g., http://localhost:3002)"
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={handleBlur}
      style={{ 
        fontSize: '11px', 
        padding: '6px 10px',
        height: '28px',
        flex: 1,
        fontFamily: 'monospace'
      }}
    />
  );
}

// Separate component for provider API key input
function ProviderApiKeyInput({ provider, currentValue, onUpdate, isVisible }: { 
  provider: string; 
  currentValue: string; 
  onUpdate: (value: string) => void;
  isVisible: boolean;
}) {
  const [value, setValue] = useState(currentValue || '');

  // Update local state when prop changes
  useEffect(() => {
    setValue(currentValue || '');
  }, [currentValue]);

  const handleBlur = () => {
    if (value !== (currentValue || '')) {
      onUpdate(value);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleBlur();
    }
  };

  return (
    <Input
      type={isVisible ? 'text' : 'password'}
      placeholder={`Enter ${provider} API key`}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    />
  );
}

// Separate component for provider base URL input
function ProviderBaseUrlInput({ providerId, currentValue }: { providerId: string; currentValue: string }) {
  const [value, setValue] = useState(currentValue || '');
  const queryClient = useQueryClient();

  // Update local state when prop changes
  useEffect(() => {
    setValue(currentValue || '');
  }, [currentValue]);

  const handleBlur = () => {
    const url = value.trim();
    if (url !== (currentValue || '')) {
      // Validate URL format if provided (empty string is allowed to clear)
      if (url && url !== '') {
        try {
          new URL(url); // Validate URL format
        } catch (e) {
          alert('Please enter a valid URL (e.g., http://localhost:3002 or https://api.example.com)');
          setValue(currentValue || '');
          return;
        }
      }
      
      // Send empty string if cleared, undefined if empty, or the URL if provided
      const baseUrlValue = url === '' ? '' : (url || undefined);
      llmProvidersApi.updateProvider(providerId, {
        baseUrl: baseUrlValue,
      }).then(() => {
        queryClient.invalidateQueries({ queryKey: ['llm-providers'] });
      }).catch((error) => {
        console.error('Failed to update provider base URL:', error);
        alert(`Failed to save base URL: ${error.message || 'Unknown error'}`);
        // Revert on error
        setValue(currentValue || '');
        queryClient.invalidateQueries({ queryKey: ['llm-providers'] });
      });
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleBlur();
    }
  };

  return (
    <Input
      type="text"
      placeholder={`Base URL (e.g., http://localhost:3002 for mock)`}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    />
  );
}

export default function ProjectSettingsPage() {
  const params = useParams();
  const projectId = params.projectId as string;
  const [activeTab, setActiveTab] = useState<'api-keys' | 'llm-providers' | 'sdk-guide'>('api-keys');
  const [language, setLanguage] = useState<'python' | 'node'>('python');
  const { currentProject, isLoading: projectLoading } = useProject();
  const queryClient = useQueryClient();
  
  // API Keys state
  const [apiKeys, setApiKeys] = useState<ApiKeyConfig[]>([]);
  const [showNewKeyForm, setShowNewKeyForm] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());
  const [copiedProjectKey, setCopiedProjectKey] = useState(false);
  const [apiBaseUrl, setApiBaseUrl] = useState<string>('');
  const [copiedBaseUrl, setCopiedBaseUrl] = useState(false);
  
  // Get project API key
  const projectApiKey = typeof currentProject?.api_keys?.[0] === 'object' 
    ? currentProject.api_keys[0].key 
    : currentProject?.api_keys?.[0];
  
  // Load API base URL from localStorage
  useEffect(() => {
    const stored = localStorage.getItem('intercept_api_base_url');
    const defaultUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
    setApiBaseUrl(stored || defaultUrl);
  }, []);
  
  // LLM Providers
  const {
    providers,
    updateProviderApiKey,
    addModelToProvider,
    removeModelFromProvider,
  } = useLLMProviders();
  
  const [visibleProviderKeys, setVisibleProviderKeys] = useState<Set<string>>(new Set());
  const [showAddModel, setShowAddModel] = useState<string | null>(null);
  const [showAddProvider, setShowAddProvider] = useState(false);
  const [newModel, setNewModel] = useState<Partial<ModelConfig>>({
    id: '',
    displayName: '',
    inputCostPer1k: 0,
    outputCostPer1k: 0,
    maxTokens: 4096,
    baseUrl: '',
  });
  const [newProvider, setNewProvider] = useState<Partial<LLMProviderConfig>>({
    provider: '',
    displayName: '',
    apiKey: '',
    enabled: false,
    models: [],
    baseUrl: '',
  });

  // Load saved API keys from localStorage
  useEffect(() => {
    const savedApiKeys = localStorage.getItem('intercept_api_keys');
    if (savedApiKeys) {
      try {
        setApiKeys(JSON.parse(savedApiKeys));
      } catch (e) {}
    }
  }, []);

  // Save API keys
  const saveApiKeys = (keys: ApiKeyConfig[]) => {
    setApiKeys(keys);
    localStorage.setItem('intercept_api_keys', JSON.stringify(keys));
  };

  const createApiKey = () => {
    if (!newKeyName.trim()) return;
    
    const newKey: ApiKeyConfig = {
      id: crypto.randomUUID(),
      name: newKeyName.trim(),
      key: `int_${crypto.randomUUID().replace(/-/g, '')}_${Date.now().toString(36)}`,
      createdAt: new Date().toISOString(),
    };
    
    saveApiKeys([...apiKeys, newKey]);
    setNewKeyName('');
    setShowNewKeyForm(false);
  };

  const deleteApiKey = (id: string) => {
    saveApiKeys(apiKeys.filter(k => k.id !== id));
  };

  const toggleKeyVisibility = (id: string) => {
    const newVisible = new Set(visibleKeys);
    if (newVisible.has(id)) {
      newVisible.delete(id);
    } else {
      newVisible.add(id);
    }
    setVisibleKeys(newVisible);
  };

  const toggleProviderKeyVisibility = (provider: string) => {
    const newVisible = new Set(visibleProviderKeys);
    if (newVisible.has(provider)) {
      newVisible.delete(provider);
    } else {
      newVisible.add(provider);
    }
    setVisibleProviderKeys(newVisible);
  };

  const handleAddModel = () => {
    if (!showAddModel || !newModel.id || !newModel.displayName) return;
    
    addModelToProvider(showAddModel, {
      id: newModel.id,
      displayName: newModel.displayName,
      inputCostPer1k: newModel.inputCostPer1k || 0,
      outputCostPer1k: newModel.outputCostPer1k || 0,
      maxTokens: newModel.maxTokens || 4096,
      baseUrl: newModel.baseUrl || undefined,
      isCustom: true,
    });
    
    setShowAddModel(null);
    setNewModel({
      id: '',
      displayName: '',
      inputCostPer1k: 0,
      outputCostPer1k: 0,
      maxTokens: 4096,
      baseUrl: '',
    });
  };

  const maskKey = (key: string) => {
    if (key.length <= 8) return '••••••••';
    return key.slice(0, 4) + '••••••••' + key.slice(-4);
  };

  if (projectLoading) {
    return (
      <div className={styles.page}>
        <div className={layoutStyles.loading}>
          <div className={layoutStyles.loadingSpinner}></div>
          <p>Loading settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Settings</h1>
          <p className={styles.subtitle}>Manage API keys, LLM providers, and view SDK documentation</p>
        </div>
      </div>

      {/* Tabs */}
      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'api-keys' ? styles.active : ''}`}
          onClick={() => setActiveTab('api-keys')}
        >
          <Key size={16} />
          <span>API Keys</span>
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'llm-providers' ? styles.active : ''}`}
          onClick={() => setActiveTab('llm-providers')}
        >
          <Cpu size={16} />
          <span>LLM Providers</span>
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'sdk-guide' ? styles.active : ''}`}
          onClick={() => setActiveTab('sdk-guide')}
        >
          <Book size={16} />
          <span>SDK Guide</span>
        </button>
      </div>

      {/* API Keys Tab */}
      {activeTab === 'api-keys' && (
        <div className={styles.content}>
          {/* Project API Key Section */}
          {projectApiKey && typeof projectApiKey === 'string' && (
            <div className={styles.section}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Project API Key</h2>
              </div>
              <p className={styles.sectionDescription}>
                Your project's API key for authenticating SDK requests. This key is automatically generated when you create a project.
              </p>
              <div className={styles.keyItem}>
                <div className={styles.keyInfo}>
                  <span className={styles.keyName}>Project API Key</span>
                  <span className={styles.keyDate}>
                    {currentProject?.name || 'Current Project'}
                  </span>
                </div>
                <div className={styles.keyValue}>
                  <code>{visibleKeys.has('project') ? projectApiKey : maskKey(projectApiKey)}</code>
                  <button 
                    className={styles.iconBtn}
                    onClick={() => toggleKeyVisibility('project')}
                  >
                    {visibleKeys.has('project') ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                  <Tooltip content={copiedProjectKey ? 'Copied!' : 'Copy API Key'}>
                    <button 
                      className={styles.iconBtn}
                      onClick={async () => {
                        await navigator.clipboard.writeText(projectApiKey);
                        setCopiedProjectKey(true);
                        setTimeout(() => setCopiedProjectKey(false), 2000);
                      }}
                    >
                      {copiedProjectKey ? <Check size={16} /> : <Copy size={16} />}
                    </button>
                  </Tooltip>
                </div>
              </div>
            </div>
          )}

          {/* API Base URL Section */}
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>API Base URL</h2>
            </div>
            <p className={styles.sectionDescription}>
              Configure the base URL for API requests. Use this to point to mock servers or different environments.
            </p>
            <div className={styles.keyItem}>
              <div className={styles.keyInfo}>
                <span className={styles.keyName}>API Base URL</span>
                <span className={styles.keyDate}>
                  Used for all API requests
                </span>
              </div>
              <div className={styles.keyValue} style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
                <Input
                  value={apiBaseUrl}
                  onChange={(e) => setApiBaseUrl(e.target.value)}
                  onBlur={(e) => {
                    const newUrl = e.target.value.trim();
                    if (newUrl) {
                      localStorage.setItem('intercept_api_base_url', newUrl);
                      setApiBaseUrl(newUrl);
                    } else {
                      localStorage.removeItem('intercept_api_base_url');
                      const defaultUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
                      setApiBaseUrl(defaultUrl);
                    }
                    // Reload page to apply new base URL
                    setTimeout(() => window.location.reload(), 500);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.currentTarget.blur();
                    }
                  }}
                  placeholder="http://localhost:8080"
                  style={{ flex: 1, fontFamily: 'monospace' }}
                />
                <Tooltip content={copiedBaseUrl ? 'Copied!' : 'Copy URL'}>
                  <button 
                    className={styles.iconBtn}
                    onClick={async () => {
                      await navigator.clipboard.writeText(apiBaseUrl);
                      setCopiedBaseUrl(true);
                      setTimeout(() => setCopiedBaseUrl(false), 2000);
                    }}
                  >
                    {copiedBaseUrl ? <Check size={16} /> : <Copy size={16} />}
                  </button>
                </Tooltip>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const defaultUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
                    setApiBaseUrl(defaultUrl);
                    localStorage.setItem('intercept_api_base_url', defaultUrl);
                    setTimeout(() => window.location.reload(), 500);
                  }}
                >
                  Reset
                </Button>
              </div>
            </div>
          </div>

          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Intercept API Keys</h2>
              <Button 
                variant="primary" 
                size="sm" 
                icon={<Plus size={16} />}
                onClick={() => setShowNewKeyForm(true)}
              >
                Create New Key
              </Button>
            </div>
            <p className={styles.sectionDescription}>
              Create additional API keys for different environments or integrations.
            </p>

            {showNewKeyForm && (
              <div className={styles.newKeyForm}>
                <Input
                  placeholder="Key name (e.g., Production, Development)"
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                />
                <div className={styles.newKeyActions}>
                  <Button variant="ghost" size="sm" onClick={() => setShowNewKeyForm(false)}>
                    Cancel
                  </Button>
                  <Button variant="primary" size="sm" onClick={createApiKey} disabled={!newKeyName.trim()}>
                    Create
                  </Button>
                </div>
              </div>
            )}

            {apiKeys.length === 0 && !showNewKeyForm ? (
              <div className={styles.emptyState}>
                <Key size={48} />
                <h3>No API keys yet</h3>
                <p>Create your first API key to start integrating with the Intercept SDK.</p>
                <Button variant="primary" icon={<Plus size={16} />} onClick={() => setShowNewKeyForm(true)}>
                  Create API Key
                </Button>
              </div>
            ) : (
              <div className={styles.keysList}>
                {apiKeys.map((apiKey) => (
                  <div key={apiKey.id} className={styles.keyItem}>
                    <div className={styles.keyInfo}>
                      <span className={styles.keyName}>{apiKey.name}</span>
                      <span className={styles.keyDate}>
                        Created {new Date(apiKey.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className={styles.keyValue}>
                      <code>{visibleKeys.has(apiKey.id) ? apiKey.key : maskKey(apiKey.key)}</code>
                      <button 
                        className={styles.iconBtn}
                        onClick={() => toggleKeyVisibility(apiKey.id)}
                      >
                        {visibleKeys.has(apiKey.id) ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                      <button 
                        className={styles.iconBtn}
                        onClick={() => navigator.clipboard.writeText(apiKey.key)}
                      >
                        <Code size={16} />
                      </button>
                      <button 
                        className={`${styles.iconBtn} ${styles.danger}`}
                        onClick={() => deleteApiKey(apiKey.id)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className={styles.infoBox}>
              <AlertCircle size={16} />
              <p>
                <strong>Note:</strong> For the playground to work, you also need to configure LLM provider API keys in the "LLM Providers" tab.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* LLM Providers Tab */}
      {activeTab === 'llm-providers' && (
        <div className={styles.content}>
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>LLM Provider Configuration</h2>
              <Button
                variant="secondary"
                size="sm"
                icon={<Plus size={14} />}
                onClick={() => setShowAddProvider(true)}
              >
                Add Provider
              </Button>
            </div>
            <p className={styles.sectionDescription}>
              Configure API keys for LLM providers to use the Playground feature. Only providers with configured API keys will appear in the Playground.
            </p>

            <div className={styles.providersList}>
              {providers.map((provider) => (
                <div key={provider.provider} className={`${styles.providerCard} ${provider.enabled ? styles.enabled : ''}`}>
                  <div className={styles.providerHeader}>
                    <div className={styles.providerInfo}>
                      <h3 className={styles.providerName}>{provider.displayName}</h3>
                      <Badge variant={provider.enabled ? 'success' : 'outline'} size="sm">
                        {provider.enabled ? 'Configured' : 'Not configured'}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className={styles.providerKeyInput}>
                    <ProviderApiKeyInput
                      provider={provider.displayName}
                      currentValue={provider.apiKey || ''}
                      onUpdate={(value) => updateProviderApiKey(provider.provider, value)}
                      isVisible={visibleProviderKeys.has(provider.provider)}
                    />
                    <button 
                      className={styles.iconBtn}
                      onClick={() => toggleProviderKeyVisibility(provider.provider)}
                    >
                      {visibleProviderKeys.has(provider.provider) ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  {/* Base URL Configuration for Provider */}
                  <div className={styles.providerKeyInput} style={{ marginTop: '12px' }}>
                    <ProviderBaseUrlInput
                      providerId={provider.provider}
                      currentValue={provider.baseUrl || ''}
                    />
                    <Tooltip content="Optional: Override default API base URL for this provider">
                      <AlertCircle size={16} style={{ color: 'var(--ink-secondary)', marginLeft: '8px', cursor: 'help' }} />
                    </Tooltip>
                  </div>

                  <div className={styles.providerModels}>
                    <div className={styles.modelsHeader}>
                      <span className={styles.modelsLabel}>Models ({provider.models.length})</span>
                      <Button
                        variant="ghost"
                        size="sm"
                        icon={<Plus size={14} />}
                        onClick={() => setShowAddModel(provider.provider)}
                      >
                        Add Model
                      </Button>
                    </div>
                    <div className={styles.modelTags}>
                      {provider.models.map((model) => {
                        return (
                          <div key={model.id} className={`${styles.modelTag} ${model.isCustom ? styles.custom : ''}`} style={{ position: 'relative', padding: '10px 12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                              <span style={{ fontWeight: 500 }}>{model.displayName}</span>
                              {model.isCustom && (
                                <button
                                  className={styles.removeModelBtn}
                                  onClick={() => removeModelFromProvider(provider.provider, model.id)}
                                >
                                  <X size={12} />
                                </button>
                              )}
                            </div>
                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', width: '100%' }}>
                              <ModelBaseUrlInput
                                provider={provider.provider}
                                modelId={model.id}
                                currentValue={model.baseUrl || ''}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Add Provider Modal */}
            <Modal
              open={showAddProvider}
              onOpenChange={(open) => {
                if (!open) {
                  setShowAddProvider(false);
                  setNewProvider({
                    provider: '',
                    displayName: '',
                    apiKey: '',
                    enabled: false,
                    models: [],
                    baseUrl: '',
                  });
                }
              }}
              title="Add New LLM Provider"
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>
                    Provider ID (unique identifier, e.g., "custom-provider")
                  </label>
                  <Input
                    placeholder="custom-provider"
                    value={newProvider.provider || ''}
                    onChange={(e) => setNewProvider({ ...newProvider, provider: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>
                    Display Name
                  </label>
                  <Input
                    placeholder="Custom Provider"
                    value={newProvider.displayName || ''}
                    onChange={(e) => setNewProvider({ ...newProvider, displayName: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>
                    API Key
                  </label>
                  <Input
                    type="password"
                    placeholder="Enter API key"
                    value={newProvider.apiKey || ''}
                    onChange={(e) => setNewProvider({ ...newProvider, apiKey: e.target.value })}
                  />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500 }}>
                    Base URL (optional)
                  </label>
                  <Input
                    placeholder="https://api.example.com"
                    value={newProvider.baseUrl || ''}
                    onChange={(e) => setNewProvider({ ...newProvider, baseUrl: e.target.value })}
                  />
                </div>
                <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', marginTop: '8px' }}>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      setShowAddProvider(false);
                      setNewProvider({
                        provider: '',
                        displayName: '',
                        apiKey: '',
                        enabled: false,
                        models: [],
                        baseUrl: '',
                      });
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="primary"
                    onClick={async () => {
                      if (!newProvider.provider || !newProvider.displayName) {
                        alert('Please fill in provider ID and display name');
                        return;
                      }
                      try {
                        await llmProvidersApi.createProvider({
                          provider: newProvider.provider,
                          displayName: newProvider.displayName,
                          apiKey: newProvider.apiKey || '',
                          enabled: !!(newProvider.apiKey && newProvider.apiKey.length > 0),
                          models: [],
                          baseUrl: newProvider.baseUrl,
                        });
                        queryClient.invalidateQueries({ queryKey: ['llm-providers'] });
                        setShowAddProvider(false);
                        setNewProvider({
                          provider: '',
                          displayName: '',
                          apiKey: '',
                          enabled: false,
                          models: [],
                          baseUrl: '',
                        });
                      } catch (error: any) {
                        alert(error.message || 'Failed to create provider');
                      }
                    }}
                    disabled={!newProvider.provider || !newProvider.displayName}
                  >
                    Create Provider
                  </Button>
                </div>
              </div>
            </Modal>

            <div className={styles.infoBox}>
              <AlertCircle size={16} />
              <p>
                <strong>Configuration:</strong> API keys and base URLs are stored in the project settings. 
                Base URLs allow you to use mock servers (e.g., http://localhost:3002 for OpenAI) or custom endpoints.
              </p>
            </div>

            <div className={styles.envVarsSection}>
              <h3 className={styles.envVarsTitle}>Server-side Configuration</h3>
              <p className={styles.envVarsDescription}>
                For production use, configure API keys as environment variables on the server:
              </p>
              <CodeBlock
                content={`# Add to server/.env
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
GOOGLE_AI_API_KEY=...
MISTRAL_API_KEY=...`}
                language="text"
                title="Environment Variables"
              />
            </div>
          </div>
        </div>
      )}

      {/* SDK Guide Tab */}
      {activeTab === 'sdk-guide' && (
        <div className={styles.content}>
          <div className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>SDK Integration Guide</h2>
              <Link href="/setup" className={styles.setupLink}>
                <Button variant="secondary" size="sm" icon={<Terminal size={16} />}>
                  Setup Wizard
                </Button>
              </Link>
            </div>
            <p className={styles.sectionDescription}>
              Get started with the Intercept SDK in your application.
            </p>

            {/* Language Toggle */}
            <div className={styles.languageToggle}>
              <button
                className={`${styles.languageBtn} ${language === 'python' ? styles.active : ''}`}
                onClick={() => setLanguage('python')}
              >
                Python
              </button>
              <button
                className={`${styles.languageBtn} ${language === 'node' ? styles.active : ''}`}
                onClick={() => setLanguage('node')}
              >
                Node.js
              </button>
            </div>

            {/* Quick Start */}
            <div className={styles.guideSection}>
              <h3 className={styles.guideSectionTitle}>Quick Start</h3>
              <CodeBlock
                content={language === 'python' ? quickStartPython : quickStartNode}
                language="text"
                title="Quick Start Code"
              />
            </div>

            {/* Features */}
            <div className={styles.guideSection}>
              <h3 className={styles.guideSectionTitle}>Features</h3>
              <div className={styles.featureGrid}>
                <div className={styles.featureCard}>
                  <div className={styles.featureIcon}>
                    <Code size={20} />
                  </div>
                  <h4 className={styles.featureTitle}>Automatic Instrumentation</h4>
                  <p className={styles.featureDescription}>
                    Works with OpenAI, Anthropic, LangChain, and more out of the box.
                  </p>
                </div>
                <div className={styles.featureCard}>
                  <div className={styles.featureIcon}>
                    <Terminal size={20} />
                  </div>
                  <h4 className={styles.featureTitle}>Decorator/Wrapper API</h4>
                  <p className={styles.featureDescription}>
                    Simple decorators and wrappers for custom tracing needs.
                  </p>
                </div>
              </div>
            </div>

            {/* Documentation Links */}
            <div className={styles.guideSection}>
              <h3 className={styles.guideSectionTitle}>Documentation</h3>
              <div className={styles.docLinks}>
                <a href="#" className={styles.docLink}>
                  <span>Full API Reference</span>
                  <ExternalLink size={14} />
                </a>
                <a href="#" className={styles.docLink}>
                  <span>Framework Integrations</span>
                  <ExternalLink size={14} />
                </a>
                <a href="#" className={styles.docLink}>
                  <span>Examples & Tutorials</span>
                  <ExternalLink size={14} />
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Model Modal */}
      <Modal
        open={!!showAddModel}
        onOpenChange={(open) => !open && setShowAddModel(null)}
        title={`Add Model to ${providers.find(p => p.provider === showAddModel)?.displayName || ''}`}
      >
        <div className={styles.addModelForm}>
          <div className={styles.formField}>
            <label>Model ID</label>
            <Input
              placeholder="e.g., gpt-4-turbo-preview"
              value={newModel.id || ''}
              onChange={(e) => setNewModel(prev => ({ ...prev, id: e.target.value }))}
            />
            <span className={styles.fieldHint}>The exact model identifier used in API calls</span>
          </div>
          <div className={styles.formField}>
            <label>Display Name</label>
            <Input
              placeholder="e.g., GPT-4 Turbo Preview"
              value={newModel.displayName || ''}
              onChange={(e) => setNewModel(prev => ({ ...prev, displayName: e.target.value }))}
            />
          </div>
          <div className={styles.formRow}>
            <div className={styles.formField}>
              <label>Input Cost (per 1K tokens)</label>
              <Input
                type="number"
                step="0.0001"
                placeholder="0.01"
                value={newModel.inputCostPer1k || ''}
                onChange={(e) => setNewModel(prev => ({ ...prev, inputCostPer1k: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div className={styles.formField}>
              <label>Output Cost (per 1K tokens)</label>
              <Input
                type="number"
                step="0.0001"
                placeholder="0.03"
                value={newModel.outputCostPer1k || ''}
                onChange={(e) => setNewModel(prev => ({ ...prev, outputCostPer1k: parseFloat(e.target.value) || 0 }))}
              />
            </div>
          </div>
          <div className={styles.formField}>
            <label>Max Tokens</label>
            <Input
              type="number"
              placeholder="4096"
              value={newModel.maxTokens || ''}
              onChange={(e) => setNewModel(prev => ({ ...prev, maxTokens: parseInt(e.target.value) || 4096 }))}
            />
          </div>
          <div className={styles.formField}>
            <label>Base URL (Optional)</label>
            <Input
              type="text"
              placeholder="http://localhost:3002 (for mock servers or custom endpoints)"
              value={newModel.baseUrl || ''}
              onChange={(e) => setNewModel(prev => ({ ...prev, baseUrl: e.target.value }))}
            />
            <span className={styles.fieldHint}>Override the provider's base URL for this specific model</span>
          </div>
          <div className={styles.formActions}>
            <Button variant="ghost" onClick={() => setShowAddModel(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleAddModel}
              disabled={!newModel.id || !newModel.displayName}
            >
              Add Model
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
