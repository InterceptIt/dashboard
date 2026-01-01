'use client';

import React from 'react';
import { CheckCircle, Circle, ArrowRight, ArrowLeft, Copy, Check, Terminal, Code, Database, Zap } from 'lucide-react';
import { Button, Badge } from '@/components/core';
import { CodeBlock } from '@/components/shared';
import styles from './page.module.css';

interface Step {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const steps: Step[] = [
  {
    id: 'install',
    title: 'Install SDK',
    description: 'Add the Intercept SDK to your project',
    icon: <Terminal size={20} />,
  },
  {
    id: 'configure',
    title: 'Configure',
    description: 'Set up your API key and project settings',
    icon: <Code size={20} />,
  },
  {
    id: 'instrument',
    title: 'Instrument',
    description: 'Add tracing to your LLM calls',
    icon: <Database size={20} />,
  },
  {
    id: 'verify',
    title: 'Verify',
    description: 'Confirm traces are being captured',
    icon: <Zap size={20} />,
  },
];

const installCode = {
  python: `# Install with pip
pip install intercept-sdk

# Or with poetry
poetry add intercept-sdk`,
  node: `# Install with npm
npm install @intercept/sdk

# Or with yarn
yarn add @intercept/sdk`,
};

const configCode = {
  python: `from intercept import Intercept

# Initialize the client
intercept = Intercept(
    api_key="int_YOUR_PROJECT_ID_YOUR_SECRET",
    environment="production"
)`,
  node: `import { Intercept } from '@intercept/sdk';

// Initialize the client
const intercept = new Intercept({
  apiKey: 'int_YOUR_PROJECT_ID_YOUR_SECRET',
  environment: 'production',
});`,
};

const instrumentCode = {
  python: `from openai import OpenAI
from intercept import trace

client = OpenAI()

@trace("chat-completion")
def get_response(prompt: str):
    response = client.chat.completions.create(
        model="gpt-4-turbo",
        messages=[{"role": "user", "content": prompt}]
    )
    return response.choices[0].message.content

# Your traces will automatically appear in the dashboard!
result = get_response("Hello, world!")`,
  node: `import OpenAI from 'openai';
import { trace } from '@intercept/sdk';

const openai = new OpenAI();

const getResponse = trace('chat-completion', async (prompt: string) => {
  const response = await openai.chat.completions.create({
    model: 'gpt-4-turbo',
    messages: [{ role: 'user', content: prompt }],
  });
  return response.choices[0].message.content;
});

// Your traces will automatically appear in the dashboard!
await getResponse('Hello, world!');`,
};

export default function SetupWizardPage() {
  const [currentStep, setCurrentStep] = React.useState(0);
  const [language, setLanguage] = React.useState<'python' | 'node'>('python');
  const [completedSteps, setCompletedSteps] = React.useState<Set<number>>(new Set());
  const [apiKeyCopied, setApiKeyCopied] = React.useState(false);

  const handleNext = () => {
    setCompletedSteps((prev) => {
      const next = new Set(prev);
      next.add(currentStep);
      return next;
    });
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const copyApiKey = async () => {
    await navigator.clipboard.writeText('int_YOUR_PROJECT_ID_YOUR_SECRET');
    setApiKeyCopied(true);
    setTimeout(() => setApiKeyCopied(false), 2000);
  };

  const isStepComplete = (index: number) => completedSteps.has(index);

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Header */}
        <div className={styles.header}>
          <h1 className={styles.title}>Setup Wizard</h1>
          <p className={styles.subtitle}>Get started with Intercept in just a few minutes</p>
        </div>

        {/* Progress Steps */}
        <div className={styles.progress}>
          {steps.map((step, index) => (
            <div
              key={step.id}
              className={`${styles.progressStep} ${index === currentStep ? styles.active : ''} ${isStepComplete(index) ? styles.completed : ''}`}
              onClick={() => setCurrentStep(index)}
            >
              <div className={styles.progressIcon}>
                {isStepComplete(index) ? (
                  <CheckCircle size={24} />
                ) : (
                  <span className={styles.stepNumber}>{index + 1}</span>
                )}
              </div>
              <span className={styles.progressLabel}>{step.title}</span>
            </div>
          ))}
        </div>

        {/* Step Content */}
        <div className={styles.content}>
          <div className={styles.stepHeader}>
            <div className={styles.stepIcon}>{steps[currentStep].icon}</div>
            <div>
              <h2 className={styles.stepTitle}>{steps[currentStep].title}</h2>
              <p className={styles.stepDescription}>{steps[currentStep].description}</p>
            </div>
          </div>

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

          {/* Step-specific Content */}
          {currentStep === 0 && (
            <div className={styles.stepContent}>
              <CodeBlock
                content={installCode[language]}
                language="text"
                title="Installation"
              />
            </div>
          )}

          {currentStep === 1 && (
            <div className={styles.stepContent}>
              <div className={styles.apiKeySection}>
                <h4 className={styles.subTitle}>Your API Key</h4>
                <div className={styles.apiKeyBox}>
                  <code className={styles.apiKey}>int_YOUR_PROJECT_ID_YOUR_SECRET</code>
                  <button className={styles.copyBtn} onClick={copyApiKey}>
                    {apiKeyCopied ? <Check size={16} /> : <Copy size={16} />}
                  </button>
                </div>
                <p className={styles.hint}>
                  Replace with your actual API key from Settings → API Keys
                </p>
              </div>
              <CodeBlock
                content={configCode[language]}
                language="text"
                title="Configuration"
              />
            </div>
          )}

          {currentStep === 2 && (
            <div className={styles.stepContent}>
              <CodeBlock
                content={instrumentCode[language]}
                language="text"
                title="Instrumentation Example"
              />
              <div className={styles.features}>
                <h4 className={styles.subTitle}>What gets captured</h4>
                <ul className={styles.featureList}>
                  <li>✅ Model name and provider</li>
                  <li>✅ Token counts (prompt + completion)</li>
                  <li>✅ Latency and duration</li>
                  <li>✅ Cost calculation</li>
                  <li>✅ Input/output content</li>
                  <li>✅ Error tracking</li>
                </ul>
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className={styles.stepContent}>
              <div className={styles.verifySection}>
                <div className={styles.verifyIcon}>
                  <Zap size={48} />
                </div>
                <h3 className={styles.verifyTitle}>Ready to verify!</h3>
                <p className={styles.verifyText}>
                  Run your instrumented code and check the Traces page to see your first trace appear.
                </p>
                <div className={styles.verifyActions}>
                  <Button variant="primary" onClick={() => window.location.href = '/traces'}>
                    View Traces
                  </Button>
                  <Badge variant="success" size="md" dot>
                    API Connected
                  </Badge>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className={styles.navigation}>
            <Button
              variant="ghost"
              icon={<ArrowLeft size={16} />}
              onClick={handlePrevious}
              disabled={currentStep === 0}
            >
              Previous
            </Button>
            <Button
              variant="primary"
              onClick={handleNext}
              disabled={currentStep === steps.length - 1}
            >
              {currentStep === steps.length - 1 ? 'Complete' : 'Next'}
              {currentStep < steps.length - 1 && <ArrowRight size={16} />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

