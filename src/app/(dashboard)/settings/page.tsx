'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Key, Book, Code, Terminal, ExternalLink, Plus, Trash2, Eye, EyeOff, Settings2, Cpu, AlertCircle } from 'lucide-react';
import { Button, Badge, Input } from '@/components/core';
import { CodeBlock } from '@/components/shared';
import styles from './page.module.css';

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

interface LLMProviderConfig {
  provider: string;
  displayName: string;
  apiKey: string;
  enabled: boolean;
  models: string[];
}

const DEFAULT_PROVIDERS: LLMProviderConfig[] = [
  {
    provider: 'openai',
    displayName: 'OpenAI',
    apiKey: '',
    enabled: false,
    models: ['gpt-4-turbo', 'gpt-4', 'gpt-3.5-turbo'],
  },
  {
    provider: 'anthropic',
    displayName: 'Anthropic',
    apiKey: '',
    enabled: false,
    models: ['claude-3-opus-20240229', 'claude-3-sonnet-20240229', 'claude-3-haiku-20240307'],
  },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<'api-keys' | 'llm-providers' | 'sdk-guide'>('api-keys');
  const [language, setLanguage] = useState<'python' | 'node'>('python');
  
  // API Keys state
  const [apiKeys, setApiKeys] = useState<ApiKeyConfig[]>([]);
  const [showNewKeyForm, setShowNewKeyForm] = useState(false);
  const [newKeyName, setNewKeyName] = useState('');
  const [visibleKeys, setVisibleKeys] = useState<Set<string>>(new Set());
  
  // LLM Providers state
  const [providers, setProviders] = useState<LLMProviderConfig[]>(DEFAULT_PROVIDERS);
  const [visibleProviderKeys, setVisibleProviderKeys] = useState<Set<string>>(new Set());

  // Load saved config from localStorage
  useEffect(() => {
    const savedApiKeys = localStorage.getItem('intercept_api_keys');
    if (savedApiKeys) {
      try {
        setApiKeys(JSON.parse(savedApiKeys));
      } catch (e) {}
    }
    
    const savedProviders = localStorage.getItem('intercept_llm_providers');
    if (savedProviders) {
      try {
        setProviders(JSON.parse(savedProviders));
      } catch (e) {}
    }
  }, []);

  // Save API keys
  const saveApiKeys = (keys: ApiKeyConfig[]) => {
    setApiKeys(keys);
    localStorage.setItem('intercept_api_keys', JSON.stringify(keys));
  };

  // Save providers
  const saveProviders = (provs: LLMProviderConfig[]) => {
    setProviders(provs);
    localStorage.setItem('intercept_llm_providers', JSON.stringify(provs));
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

  const updateProviderKey = (provider: string, apiKey: string) => {
    const updated = providers.map(p => 
      p.provider === provider ? { ...p, apiKey, enabled: apiKey.length > 0 } : p
    );
    saveProviders(updated);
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

  const maskKey = (key: string) => {
    if (key.length <= 8) return '••••••••';
    return key.slice(0, 4) + '••••••••' + key.slice(-4);
  };

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Settings</h1>
        <p className={styles.subtitle}>Manage API keys, LLM providers, and view SDK documentation</p>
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
              Use these API keys to authenticate your SDK requests to the Intercept server.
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
            </div>
            <p className={styles.sectionDescription}>
              Configure API keys for LLM providers to use the Playground feature. These keys are stored locally in your browser.
            </p>

            <div className={styles.providersList}>
              {providers.map((provider) => (
                <div key={provider.provider} className={styles.providerCard}>
                  <div className={styles.providerHeader}>
                    <div className={styles.providerInfo}>
                      <h3 className={styles.providerName}>{provider.displayName}</h3>
                      <Badge variant={provider.enabled ? 'success' : 'outline'} size="sm">
                        {provider.enabled ? 'Configured' : 'Not configured'}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className={styles.providerKeyInput}>
                    <Input
                      type={visibleProviderKeys.has(provider.provider) ? 'text' : 'password'}
                      placeholder={`Enter ${provider.displayName} API key`}
                      value={provider.apiKey}
                      onChange={(e) => updateProviderKey(provider.provider, e.target.value)}
                    />
                    <button 
                      className={styles.iconBtn}
                      onClick={() => toggleProviderKeyVisibility(provider.provider)}
                    >
                      {visibleProviderKeys.has(provider.provider) ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  <div className={styles.providerModels}>
                    <span className={styles.modelsLabel}>Available models:</span>
                    <div className={styles.modelTags}>
                      {provider.models.map((model) => (
                        <Badge key={model} variant="outline" size="sm">{model}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className={styles.infoBox}>
              <AlertCircle size={16} />
              <p>
                <strong>Security:</strong> API keys are stored in your browser's localStorage and are never sent to the Intercept server. 
                They are only used client-side for Playground requests.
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
ANTHROPIC_API_KEY=sk-ant-...`}
                language="bash"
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
    </div>
  );
}
