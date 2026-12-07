import { useCallback, useEffect, useState } from 'react';
import { fetchHealth } from './api/client';
import Header from './components/Layout/Header';
import HomePage from './components/Home/HomePage';
import GrammarChecker from './components/GrammarChecker/GrammarChecker';
import TextSummarizer from './components/TextSummarizer/TextSummarizer';
import TextSimilarity from './components/TextSimilarity/TextSimilarity';

function getInitialDarkMode() {
  try {
    const stored = localStorage.getItem('nlp-theme');
    if (stored === 'dark') return true;
    if (stored === 'light') return false;
    return window.matchMedia?.('(prefers-color-scheme: dark)')?.matches ?? false;
  } catch {
    return false;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [health, setHealth] = useState(null);
  const [darkMode, setDarkMode] = useState(getInitialDarkMode);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem('nlp-theme', darkMode ? 'dark' : 'light');
    } catch {
      // ignore storage restrictions
    }
  }, [darkMode]);

  const checkBackend = useCallback(async () => {
    try {
      const data = await fetchHealth();
      setHealth(data);
    } catch {
      setHealth({ status: 'offline' });
    }
  }, []);

  useEffect(() => {
    checkBackend();
  }, [checkBackend]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-200 dark:bg-slate-950 dark:text-slate-100">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        health={health}
        onRefreshHealth={checkBackend}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
      />

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {activeTab === 'home' ? (
          <HomePage onSelectTab={setActiveTab} health={health} />
        ) : null}
        {activeTab === 'grammar' ? <GrammarChecker /> : null}
        {activeTab === 'summarizer' ? <TextSummarizer /> : null}
        {activeTab === 'similarity' ? <TextSimilarity /> : null}
      </main>
    </div>
  );
}
