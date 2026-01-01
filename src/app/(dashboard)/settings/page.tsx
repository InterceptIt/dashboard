'use client';

import React from 'react';
import Link from 'next/link';
import { Key, Book, Code, Terminal, ExternalLink, Copy, Check, Eye, EyeOff, Plus, Trash2, Info } from 'lucide-react';
import { Button, Badge } from '@/components/core';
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

export default function SettingsPage() {
  const [activeTab, setActiveTab] = React.useState<'api-keys' | 'sdk-guide'>('api-keys');
  const [language, setLanguage] = React.useState<'python' | 'node'>('python');

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <h1 className={styles.title}>Settings</h1>
        <p className={styles.subtitle}>Manage your API keys and view SDK documentation</p>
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
              <h2 className={styles.sectionTitle}>API Keys</h2>
              <Button variant="primary" size="sm" icon={<Plus size={16} />}>
                Create New Key
              </Button>
            </div>
            <p className={styles.sectionDescription}>
              Use API keys to authenticate your SDK requests. Keep your keys secure and never share them publicly.
            </p>

            <div className={styles.emptyState}>
              <Key size={48} />
              <h3>No API keys yet</h3>
              <p>Create your first API key to start integrating with the Intercept SDK.</p>
              <Button variant="primary" icon={<Plus size={16} />}>
                Create API Key
              </Button>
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
              Get started with the Intercept SDK in your application. Follow these steps to begin capturing traces.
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
