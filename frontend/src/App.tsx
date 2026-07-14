import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

// Layout
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';

// Pages
import { LoginPage } from './components/pages/LoginPage';
import { DashboardPage } from './components/pages/DashboardPage';
import { CyberTwinPage } from './components/pages/CyberTwinPage';
import { CompliancePage } from './components/pages/CompliancePage';
import { AssetInventoryPage } from './components/pages/AssetInventoryPage';
import { SettingsPage } from './components/pages/SettingsPage';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [username, setUsername] = useState('Admin User');
  const [currentPage, setCurrentPage] = useState('dashboard');

  const handleLogin = (name: string) => {
    setUsername(name);
    setIsLoggedIn(true);
    setCurrentPage('dashboard');
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setCurrentPage('dashboard');
  };

  const handleNavigate = (page: string) => {
    setCurrentPage(page);
  };

  // If not logged in, show login page
  if (!isLoggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  // Render the active page content
  const renderPage = () => {
    switch (currentPage) {
      case 'dashboard':
        return <DashboardPage username={username} onNavigate={handleNavigate} />;
      case 'cybertwin':
        return <CyberTwinPage />;
      case 'compliance':
        return <CompliancePage />;
      case 'assets':
        return <AssetInventoryPage />;
      case 'settings':
        return <SettingsPage username={username} onLogout={handleLogout} />;
      default:
        return <DashboardPage username={username} onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="h-screen w-full flex cyber-grid relative overflow-hidden">
      <Sidebar activePage={currentPage} onNavigate={handleNavigate} onLogout={handleLogout} />

      <main className="flex-1 flex flex-col h-full relative z-10 overflow-y-auto custom-scrollbar">
        <Header activePage={currentPage} username={username} onLogout={handleLogout} />

        <div className="px-8 pb-8 flex flex-col gap-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {renderPage()}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}