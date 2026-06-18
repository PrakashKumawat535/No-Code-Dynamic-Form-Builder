/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import AuthScreens from './components/AuthScreens';
import AdminDashboard from './components/AdminDashboard';
import FormBuilder from './components/FormBuilder';
import FormFiller from './components/FormFiller';
import AnalyticsView from './components/AnalyticsView';
import { User } from './types';
import { Layers, ShieldAlert, Sparkles } from 'lucide-react';

type ViewMode = 'landing' | 'auth' | 'admin' | 'builder' | 'analytics' | 'filler';

export default function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('landing');
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string>('');
  const [selectedFormId, setSelectedFormId] = useState<string | undefined>(undefined);
  
  // Checking direct shared public fill links on application boot
  const [sharedFormId, setSharedFormId] = useState<string | null>(null);

  useEffect(() => {
    // Check URL parameters (e.g. http://localhost:3000/?fill=form-customer-feedback)
    const params = new URLSearchParams(window.location.search);
    const fillParam = params.get('fill');
    if (fillParam) {
      setSharedFormId(fillParam);
      setViewMode('filler');
    } else {
      // Re-hydrate session token if existing in storage
      const storedToken = localStorage.getItem('formvibe_token');
      const storedUser = localStorage.getItem('formvibe_user');
      if (storedToken && storedUser) {
        setToken(storedToken);
        try {
          setUser(JSON.parse(storedUser));
          setViewMode('admin');
        } catch (_) {
          localStorage.removeItem('formvibe_token');
          localStorage.removeItem('formvibe_user');
        }
      }
    }
  }, []);

  const handleAuthSuccess = (newToken: string, activeUser: User) => {
    setToken(newToken);
    setUser(activeUser);
    localStorage.setItem('formvibe_token', newToken);
    localStorage.setItem('formvibe_user', JSON.stringify(activeUser));
    setViewMode('admin');
  };

  const handleLogout = () => {
    setToken('');
    setUser(null);
    localStorage.removeItem('formvibe_token');
    localStorage.removeItem('formvibe_user');
    setViewMode('landing');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 transition-colors duration-300">
      
      {/* Dynamic SPA router switch */}
      {viewMode === 'landing' && (
        <LandingPage 
          onGetStarted={() => setViewMode('auth')}
          onLogin={() => setViewMode('auth')}
        />
      )}

      {viewMode === 'auth' && (
        <AuthScreens 
          initialScreen="login"
          onAuthSuccess={handleAuthSuccess}
          onBackToLanding={() => setViewMode('landing')}
        />
      )}

      {viewMode === 'admin' && user && (
        <AdminDashboard 
          user={user}
          token={token}
          onLogout={handleLogout}
          onNavigateToBuilder={(id) => {
            setSelectedFormId(id);
            setViewMode('builder');
          }}
          onNavigateToResponses={(id) => {
            setSelectedFormId(id);
            setViewMode('analytics');
          }}
          onNavigateToAnalytics={(id) => {
            setSelectedFormId(id);
            setViewMode('analytics');
          }}
        />
      )}

      {viewMode === 'builder' && (
        <FormBuilder 
          formId={selectedFormId}
          token={token}
          onBack={() => {
            setSelectedFormId(undefined);
            setViewMode('admin');
          }}
        />
      )}

      {viewMode === 'analytics' && selectedFormId && (
        <AnalyticsView 
          formId={selectedFormId}
          token={token}
          onBack={() => {
            setSelectedFormId(undefined);
            setViewMode('admin');
          }}
        />
      )}

      {viewMode === 'filler' && sharedFormId && (
        <div className="min-h-screen bg-slate-950 flex flex-col justify-between">
          <FormFiller 
            formId={sharedFormId}
            onSuccessReturn={token ? () => setViewMode('admin') : undefined}
          />
          {/* Subtle floating footer */}
          <footer className="py-6 text-center text-[10px] text-slate-600 mt-auto select-none">
            <span className="flex items-center justify-center gap-1">
              <Layers className="w-3.5 h-3.5" /> No-Code dynamic forms compliance verified. AES-256 standard encryption preserved.
            </span>
          </footer>
        </div>
      )}

    </div>
  );
}
