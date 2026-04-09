import { useState } from 'react';
import './index.css';
import RoutesTab from './adapters/ui/RoutesTab';
import CompareTab from './adapters/ui/CompareTab';
import BankingTab from './adapters/ui/BankingTab';
import PoolingTab from './adapters/ui/PoolingTab';

type TabKey = 'routes' | 'compare' | 'banking' | 'pooling';

const tabs: { key: TabKey; label: string; icon: string }[] = [
  { key: 'routes', label: 'Routes', icon: '🚢' },
  { key: 'compare', label: 'Compare', icon: '📊' },
  { key: 'banking', label: 'Banking', icon: '🏦' },
  { key: 'pooling', label: 'Pooling', icon: '🤝' },
];

function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('routes');

  return (
    <div className="min-h-screen bg-maritime-900">
      {/* Header */}
      <header className="bg-maritime-800/80 backdrop-blur-sm border-b border-maritime-700/50 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-400 flex items-center justify-center text-white font-bold text-lg">
              F
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">FuelEU Maritime</h1>
              <p className="text-xs text-gray-400">Compliance Dashboard — Regulation (EU) 2023/1805</p>
            </div>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="max-w-7xl mx-auto px-4">
        <nav className="flex gap-1 mt-6" role="tablist">
          {tabs.map(tab => (
            <button
              key={tab.key}
              role="tab"
              aria-selected={activeTab === tab.key}
              className={`tab-button ${activeTab === tab.key ? 'tab-button-active' : 'tab-button-inactive'}`}
              onClick={() => setActiveTab(tab.key)}
            >
              <span className="mr-2">{tab.icon}</span>
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'routes' && <RoutesTab />}
        {activeTab === 'compare' && <CompareTab />}
        {activeTab === 'banking' && <BankingTab />}
        {activeTab === 'pooling' && <PoolingTab />}
      </main>

      {/* Footer */}
      <footer className="max-w-7xl mx-auto px-4 py-6 text-center text-xs text-gray-600 border-t border-maritime-700/30">
        FuelEU Maritime Compliance Platform • Target Intensity: 89.3368 gCO₂e/MJ (2025)
      </footer>
    </div>
  );
}

export default App;
