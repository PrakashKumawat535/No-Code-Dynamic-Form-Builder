/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Layers, 
  BarChart3, 
  FileText, 
  CheckCircle, 
  Eye, 
  Trash2, 
  BookOpen, 
  Copy, 
  Clock, 
  UserCheck, 
  LogOut, 
  FolderPlus, 
  CloudLightning,
  ExternalLink,
  Lock,
  Globe,
  Archive,
  RefreshCw,
  FileCheck
} from 'lucide-react';
import { Form, User } from '../types';

interface AdminDashboardProps {
  user: User;
  token: string;
  onLogout: () => void;
  onNavigateToBuilder: (formId?: string) => void;
  onNavigateToResponses: (formId: string) => void;
  onNavigateToAnalytics: (formId: string) => void;
}

interface DBStats {
  totalForms: number;
  totalResponses: number;
  totalViews: number;
  recentSubmissions: Array<{
    id: string;
    formId: string;
    formTitle: string;
    submittedAt: string;
    ipAddress: string;
    submitter: string;
  }>;
  featuredForms: Array<{
    id: string;
    title: string;
    status: 'draft' | 'published' | 'archived';
    views: number;
    submissions: number;
    conversionRate: number;
  }>;
}

export default function AdminDashboard({
  user,
  token,
  onLogout,
  onNavigateToBuilder,
  onNavigateToResponses,
  onNavigateToAnalytics
}: AdminDashboardProps) {
  const [stats, setStats] = useState<DBStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'forms' | 'activity'>('forms');
  const [allForms, setAllForms] = useState<Form[]>([]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      setError('');
      
      // Fetch dynamic statistics
      const statsRes = await fetch('/api/dashboard/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!statsRes.ok) throw new Error('Failed to download analytic summary parameters.');
      const statsData = await statsRes.json();
      setStats(statsData.stats);

      // Fetch absolute list of forms with themes
      const formsRes = await fetch('/api/forms', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!formsRes.ok) throw new Error('Failed to synchronize design sheets.');
      const formsData = await formsRes.json();
      setAllForms(formsData.forms);
    } catch (err: any) {
      setError(err.message || 'Synchronization exception.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [token]);

  const toggleStatus = async (form: Form) => {
    const nextStatus = form.status === 'published' ? 'draft' : 'published';
    try {
      const res = await fetch(`/api/forms/${form.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      if (res.ok) {
        fetchStats();
      }
    } catch (_) {}
  };

  const [formToDelete, setFormToDelete] = useState<Form | null>(null);
  const [deleteConfirmationText, setDeleteConfirmationText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  const requestDeleteForm = (form: Form) => {
    setFormToDelete(form);
    setDeleteConfirmationText('');
  };

  const handleFinalDelete = async () => {
    if (!formToDelete) return;
    try {
      setIsDeleting(true);
      const res = await fetch(`/api/forms/${formToDelete.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setFormToDelete(null);
        fetchStats();
      }
    } catch (_) {
    } finally {
      setIsDeleting(false);
    }
  };

  const duplicateForm = async (id: string) => {
    try {
      const res = await fetch(`/api/forms/${id}/duplicate`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        fetchStats();
      }
    } catch (_) {}
  };

  const openFormPublicly = (id: string) => {
    // Navigate in preview or open dynamic tab
    const url = `${window.location.origin}/?fill=${id}`;
    window.open(url, '_blank');
  };

  // Precalculated general conversion rate
  const generalConversionRate = stats && stats.totalViews > 0 
    ? Math.round((stats.totalResponses / stats.totalViews) * 100) 
    : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-650 selection:text-white pb-16">
      
      {/* SaaS Dashboard Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-18 flex items-center justify-between">
          <div className="flex items-center gap-7">
            <div className="flex items-center gap-2 cursor-pointer" onClick={fetchStats}>
              <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-md shadow-indigo-600/20">
                <Layers className="w-5.5 h-5.5" />
              </div>
              <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-indigo-700 to-indigo-600 bg-clip-text text-transparent">
                FormVibe Express
              </span>
            </div>
            <div className="hidden sm:flex items-center gap-1 bg-slate-100 border border-slate-200 rounded-full px-2.5 py-1 text-[10px] text-slate-500 font-bold uppercase tracking-wider">
              <Globe className="w-3.5 h-3.5 text-emerald-500 animate-pulse" />
              Environment Live
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right hidden md:block">
              <p className="text-xs font-bold text-slate-905">{user.name}</p>
              <p className="text-[10px] text-slate-500 font-medium uppercase tracking-wider">{user.role}</p>
            </div>
            <div className="h-9 w-px bg-slate-200 hidden md:block" />
            <button 
              onClick={onLogout}
              className="px-4 py-2.5 text-xs font-bold text-slate-650 hover:text-red-650 bg-slate-100 hover:bg-red-50 border border-slate-200 hover:border-red-200 rounded-xl cursor-pointer flex items-center gap-2 transition"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main dashboard space */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10">
        
        {/* Welcome Section */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight sm:text-3xl">Enterprise Central</h1>
            <p className="text-xs font-semibold text-slate-500 mt-1">Configure layout styling and download response analytics live.</p>
          </div>
          
          <div className="flex gap-3 w-full sm:w-auto">
            <button 
              onClick={fetchStats}
              className="p-3 bg-white hover:bg-slate-50 border border-slate-305 rounded-xl cursor-pointer active:scale-95 transition"
              title="Sync Stats"
            >
              <RefreshCw className={`w-4 h-4 text-slate-650 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button 
              onClick={() => onNavigateToBuilder()}
              className="flex-1 sm:flex-none px-5 py-3 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 rounded-xl shadow-md shadow-indigo-600/15 cursor-pointer flex items-center justify-center gap-2 transition"
            >
              <Plus className="w-4 h-4" />
              Construct Fresh Form
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-800 font-semibold flex items-center gap-2">
            <span>{error}</span>
          </div>
        )}

        {/* Dynamic SaaS analytic grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          
          {/* Total forms card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 border-l border-b border-indigo-50 bg-indigo-50/20 rounded-bl-xl text-indigo-500">
              <FileText className="w-5 h-5" />
            </div>
            <p className="text-[10px] text-slate-450 uppercase font-bold tracking-wider">Total Form Templates</p>
            <h3 className="text-3xl font-black text-slate-900 mt-3">{loading ? '...' : stats?.totalForms}</h3>
            <p className="text-[11px] text-slate-500 mt-2 font-medium">Templates active in database</p>
          </div>

          {/* Submissions card */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 border-l border-b border-cyan-50 bg-cyan-50/20 rounded-bl-xl text-cyan-500">
              <CheckCircle className="w-5 h-5" />
            </div>
            <p className="text-[10px] text-slate-450 uppercase font-bold tracking-wider">Collected Submissions</p>
            <h3 className="text-3xl font-black text-slate-900 mt-3">{loading ? '...' : stats?.totalResponses}</h3>
            <p className="text-[11px] text-emerald-600 mt-2 font-semibold flex items-center gap-1">
              <CloudLightning className="w-3.5 h-3.5" />
              +100% cloud-synced
            </p>
          </div>

          {/* Views count */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 border-l border-b border-pink-50 bg-pink-50/20 rounded-bl-xl text-pink-500">
              <Eye className="w-5 h-5" />
            </div>
            <p className="text-[10px] text-slate-450 uppercase font-bold tracking-wider">Aggregate Views</p>
            <h3 className="text-3xl font-black text-slate-900 mt-3">{loading ? '...' : stats?.totalViews}</h3>
            <p className="text-[11px] text-slate-500 mt-2 font-medium">Rendered via public links</p>
          </div>

          {/* Conversion rate */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 border-l border-b border-emerald-50 bg-emerald-50/20 rounded-bl-xl text-emerald-500">
              <BarChart3 className="w-5 h-5" />
            </div>
            <p className="text-[10px] text-slate-450 uppercase font-bold tracking-wider">Crossover Conversion Ratio</p>
            <h3 className="text-3xl font-black text-slate-900 mt-3">{loading ? '...' : `${generalConversionRate}%`}</h3>
            <p className="text-[11px] text-slate-500 mt-2 font-medium">Views to completed submissions</p>
          </div>

        </div>

        {/* Workspace tabs navigator */}
        <div className="border-b border-slate-200 mb-6 flex items-center justify-between">
          <div className="flex gap-6">
            <button 
              onClick={() => setActiveTab('forms')}
              className={`pb-4 text-xs font-extrabold uppercase tracking-wider relative cursor-pointer transition ${activeTab === 'forms' ? 'text-indigo-650' : 'text-slate-500 hover:text-slate-800'}`}
            >
              My Styled Forms
              {activeTab === 'forms' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />}
            </button>
            <button 
              onClick={() => setActiveTab('activity')}
              className={`pb-4 text-xs font-extrabold uppercase tracking-wider relative cursor-pointer transition ${activeTab === 'activity' ? 'text-indigo-650' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Live Submissions Feed
              {activeTab === 'activity' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600" />}
            </button>
          </div>
        </div>

        {/* TAB 1: Forms overview catalog */}
        {activeTab === 'forms' && (
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden text-left">
            {loading ? (
              <div className="p-16 text-center text-slate-500 flex flex-col items-center justify-center gap-3">
                <RefreshCw className="w-6 h-6 animate-spin text-slate-400" />
                <span className="text-xs font-bold uppercase tracking-wider">Synchronizing Form Catalog...</span>
              </div>
            ) : allForms.length === 0 ? (
              <div className="p-16 text-center text-slate-500">
                <BookOpen className="w-10 h-10 text-slate-300 mx-auto mb-4" />
                <h4 className="font-bold text-slate-900">No Custom Sheets</h4>
                <p className="text-xs text-slate-500 mt-1">Get started by building a fresh questionnaire.</p>
                <button 
                  onClick={() => onNavigateToBuilder()}
                  className="mt-5 px-5 py-2.5 text-xs font-bold text-white bg-indigo-650 rounded-xl cursor-pointer"
                >
                  Create Form
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                {/* Desktop View Table */}
                <table className="hidden md:table w-full text-slate-650 text-xs text-left">
                  <thead className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-extrabold uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="px-6 py-4.5">Forms & Identification</th>
                      <th className="px-6 py-4.5">Compliance Status</th>
                      <th className="px-6 py-4.5 text-center">Form Views</th>
                      <th className="px-6 py-4.5 text-center">Entries</th>
                      <th className="px-6 py-4.5 text-center">Conversion Ratio</th>
                      <th className="px-6 py-4.5 text-right">Administrative Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {allForms.map((form) => {
                      // Lookup responses count
                      const itemSubmissions = form.submissions || 0;
                      const itemViews = form.views || 0;
                      const itemConvRate = itemViews > 0 ? Math.round((itemSubmissions / itemViews) * 100) : 0;

                      return (
                        <tr key={form.id} className="hover:bg-slate-50/50 transition">
                          <td className="px-6 py-5">
                            <div>
                              <p className="font-bold text-slate-900 text-sm">{form.title}</p>
                              <p className="text-[11px] text-slate-450 mt-1 max-w-sm truncate">{form.description}</p>
                              <p className="text-[10px] font-mono text-slate-400 mt-1 uppercase">ID: {form.id}</p>
                            </div>
                          </td>
                          <td className="px-6 py-5">
                            <button 
                              onClick={() => toggleStatus(form)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border cursor-pointer select-none transition ${
                                form.status === 'published' 
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                                  : form.status === 'archived'
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : 'bg-slate-100 text-slate-700 border-slate-250'
                              }`}
                              title="Click to toggle Status"
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${form.status === 'published' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                              {form.status}
                            </button>
                          </td>
                          <td className="px-6 py-5 text-center font-bold text-slate-800">{itemViews}</td>
                          <td className="px-6 py-5 text-center">
                            <span className="font-bold text-slate-800">{itemSubmissions}</span>
                          </td>
                          <td className="px-6 py-5">
                            <div className="flex flex-col items-center gap-1">
                              <span className="font-bold text-slate-800">{itemConvRate}%</span>
                              <div className="w-16 bg-slate-200 h-1 rounded-full overflow-hidden">
                                <div className="bg-indigo-600 h-1" style={{ width: `${Math.min(itemConvRate, 100)}%` }} />
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-5 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                onClick={() => openFormPublicly(form.id)}
                                className="p-2 text-slate-500 hover:text-indigo-600 bg-slate-100 hover:bg-indigo-50 border border-slate-205 rounded-lg transition shrink-0"
                                title="Open Live Shared Form"
                              >
                                <ExternalLink className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => onNavigateToBuilder(form.id)}
                                className="px-3.5 py-2 hover:bg-slate-100 text-slate-700 font-bold border border-slate-205 rounded-lg transition"
                              >
                                Layout Editor
                              </button>
                              <button
                                onClick={() => onNavigateToAnalytics(form.id)}
                                className="p-2 text-indigo-600 hover:text-white bg-indigo-50 hover:bg-indigo-600 rounded-lg transition shrink-0"
                                title="Charts & Reports"
                              >
                                <BarChart3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => onNavigateToResponses(form.id)}
                                className="p-2 text-slate-650 hover:text-white bg-slate-100 hover:bg-slate-700 rounded-lg transition shrink-0"
                                title="Submission Details"
                              >
                                <FileText className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => duplicateForm(form.id)}
                                className="p-2 text-slate-500 hover:text-indigo-600 bg-slate-100/60 rounded-lg transition shrink-0"
                                title="Duplicate Form"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => requestDeleteForm(form)}
                                className={`p-2 rounded-lg transition shrink-0 ${
                                  form.userId === 'shared_demo' 
                                    ? 'opacity-20 grayscale pointer-events-none' 
                                    : 'text-slate-400 hover:text-red-650 hover:bg-red-50'
                                }`}
                                title={form.userId === 'shared_demo' ? "Global Template Immutable" : "Purge Record"}
                                disabled={form.userId === 'shared_demo'}
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {/* Mobile View Cards */}
                <div className="block md:hidden divide-y divide-slate-150">
                  {allForms.map((form) => {
                    const itemSubmissions = form.submissions || 0;
                    const itemViews = form.views || 0;
                    const itemConvRate = itemViews > 0 ? Math.round((itemSubmissions / itemViews) * 100) : 0;

                    return (
                      <div key={form.id} className="p-5 flex flex-col gap-4 text-left">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h4 className="font-extrabold text-slate-900 text-sm leading-snug">{form.title}</h4>
                            <button 
                              onClick={() => toggleStatus(form)}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider border cursor-pointer select-none transition shrink-0 ${
                                form.status === 'published' 
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200' 
                                  : form.status === 'archived'
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : 'bg-slate-100 text-slate-705 border-slate-250'
                              }`}
                            >
                              <span className={`w-1 h-1 rounded-full ${form.status === 'published' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'}`} />
                              {form.status}
                            </button>
                          </div>
                          {form.description && (
                            <p className="text-[11px] text-slate-505 mt-1 leading-snug">{form.description}</p>
                          )}
                          <p className="text-[9px] font-mono text-slate-400 mt-1 uppercase">ID: {form.id}</p>
                        </div>

                        {/* Stats mini badge cells */}
                        <div className="grid grid-cols-3 gap-2 bg-slate-50 border border-slate-150 rounded-xl p-3 text-center">
                          <div>
                            <p className="text-[9px] text-slate-400 uppercase font-black tracking-wide">Views</p>
                            <p className="font-black text-slate-800 text-sm mt-0.5">{itemViews}</p>
                          </div>
                          <div>
                            <p className="text-[9px] text-slate-440 uppercase font-black tracking-wide">Submits</p>
                            <p className="font-black text-slate-800 text-sm mt-0.5">{itemSubmissions}</p>
                          </div>
                          <div>
                            <p className="text-[9px] text-slate-440 uppercase font-black tracking-wide">Ratio</p>
                            <p className="font-black text-indigo-600 text-sm mt-0.5">{itemConvRate}%</p>
                          </div>
                        </div>

                        {/* Interactive touch action controls */}
                        <div className="flex gap-2">
                          <button
                            onClick={() => openFormPublicly(form.id)}
                            className="flex-1 min-h-[44px] px-3.5 bg-slate-100 hover:bg-slate-200 border border-slate-205 text-slate-700 font-extrabold rounded-xl transition flex items-center justify-center gap-1.5 text-xs cursor-pointer"
                          >
                            <ExternalLink className="w-3.5 h-3.5 text-slate-505" />
                            Open Live
                          </button>
                          <button
                            onClick={() => onNavigateToBuilder(form.id)}
                            className="flex-1 min-h-[44px] px-4 bg-indigo-650 hover:bg-indigo-700 text-white font-black rounded-xl transition flex items-center justify-center gap-1.5 text-xs shadow-sm shadow-indigo-600/10 cursor-pointer"
                          >
                            Layout Editor
                          </button>
                        </div>

                        <div className="flex gap-2">
                          <button
                            onClick={() => onNavigateToAnalytics(form.id)}
                            className="flex-1 min-h-[40px] px-2.5 bg-indigo-50/50 hover:bg-indigo-50 border border-indigo-100 hover:border-indigo-200 text-indigo-700 font-black rounded-xl transition flex items-center justify-center gap-1 text-[11px] cursor-pointer"
                          >
                            <BarChart3 className="w-3.5 h-3.5" />
                            Charts
                          </button>
                          <button
                            onClick={() => onNavigateToResponses(form.id)}
                            className="flex-1 min-h-[40px] px-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-slate-300 text-slate-700 font-black rounded-xl transition flex items-center justify-center gap-1 text-[11px] cursor-pointer"
                          >
                            <FileCheck className="w-3.5 h-3.5 text-slate-500" />
                            Responses
                          </button>
                          <button
                            onClick={() => duplicateForm(form.id)}
                            className="p-3 bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl transition text-slate-500 hover:text-slate-800 cursor-pointer"
                            title="Duplicate Form"
                          >
                            <Copy className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => requestDeleteForm(form)}
                            className={`p-3 rounded-xl transition cursor-pointer ${
                              form.userId === 'shared_demo'
                                ? 'bg-slate-50 border border-slate-100 opacity-20 filter grayscale pointer-events-none'
                                : 'bg-rose-50 border border-rose-100 hover:border-rose-200 text-rose-600'
                            }`}
                            disabled={form.userId === 'shared_demo'}
                            title={form.userId === 'shared_demo' ? "Global Template Immutable" : "Purge Form"}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Activity dashboard log */}
        {activeTab === 'activity' && (
          <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 text-left">
            <h3 className="text-base font-bold text-slate-900 mb-4 tracking-tight">Active Inbound Stream Logs</h3>
            {loading ? (
              <div className="p-8 text-center text-slate-500 uppercase tracking-widest text-[10px] font-bold">Inbound sync queue...</div>
            ) : !stats || stats.recentSubmissions.length === 0 ? (
              <div className="p-12 text-center text-slate-500 font-medium text-xs">
                <Clock className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                No inbound signals detected across existing sheets.
              </div>
            ) : (
              <div className="space-y-4">
                {stats.recentSubmissions.map((sub) => (
                  <div key={sub.id} className="p-4 bg-slate-50 border border-slate-150 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4">
                      <div className="p-2.5 bg-indigo-50 border border-indigo-200 text-indigo-600 rounded-xl mt-0.5 shrink-0">
                        <UserCheck className="w-4.5 h-4.5" />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-900">
                          {sub.submitter || 'Anonymous Submit'} <span className="text-slate-400 font-medium">filled out</span> {sub.formTitle}
                        </p>
                        <p className="text-[10px] text-slate-450 mt-1">
                          IP Client Terminal: <span className="font-mono text-slate-600 font-medium">{sub.ipAddress}</span>
                        </p>
                        <p className="text-[10px] font-mono text-slate-400 uppercase mt-0.5">Entry Token Ref: {sub.id}</p>
                      </div>
                    </div>
                    
                    <div className="text-right shrink-0">
                      <span className="text-[10px] font-bold text-slate-450 uppercase flex items-center justify-end gap-1.5">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(sub.submittedAt).toLocaleString()}
                      </span>
                      <button 
                        onClick={() => onNavigateToResponses(sub.formId)}
                        className="mt-2 text-[11px] font-bold text-indigo-600 hover:text-indigo-800 transition"
                      >
                        Examine Data Sheet &rarr;
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

      </main>

      {/* Safe custom Delete Confirmation Modal */}
      {formToDelete && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 text-left select-none font-sans animate-in fade-in duration-200">
          <div className="bg-white border border-slate-250 shadow-2xl rounded-2xl max-w-md w-full p-6 relative overflow-hidden animate-in zoom-in duration-150">
            <div className="flex items-start gap-4 mb-4">
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-600 rounded-xl shrink-0">
                <Trash2 className="w-6 h-6 animate-bounce" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 tracking-tight">Delete this Form?</h3>
                <p className="text-[10px] text-rose-650 font-extrabold uppercase tracking-wider mt-0.5">Sensitive Administrative Action</p>
              </div>
            </div>
            
            <div className="bg-slate-50 border border-slate-150 rounded-xl p-4 mb-4">
              <p className="text-xs text-slate-700 leading-relaxed">
                You are about to purge <strong className="text-slate-900 font-bold">"{formToDelete.title}"</strong> and all of its collected responses permanently. This action cannot be undone.
              </p>
            </div>

            <div className="space-y-2 mb-6">
              <label className="block text-xs font-bold text-slate-700">
                To confirm deletion, please type <span className="font-mono bg-rose-50 border border-rose-150 text-rose-700 px-1.5 py-0.5 rounded font-black text-[11px] uppercase">delete</span> below:
              </label>
              <input
                type="text"
                value={deleteConfirmationText}
                onChange={(e) => setDeleteConfirmationText(e.target.value)}
                placeholder="Type 'DELETE' here"
                className="w-full text-xs p-3 bg-white border border-slate-300 focus:border-rose-500 focus:ring-1 focus:ring-rose-500 focus:outline-none rounded-xl font-medium"
              />
            </div>

            <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setFormToDelete(null)}
                disabled={isDeleting}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 font-bold rounded-xl transition text-xs cursor-pointer select-none"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleFinalDelete}
                disabled={isDeleting || deleteConfirmationText !== 'DELETE'}
                className="px-4.5 py-2.5 font-extrabold text-xs text-white bg-rose-600 hover:bg-rose-700 active:scale-95 disabled:opacity-35 disabled:scale-100 disabled:cursor-not-allowed rounded-xl shadow-lg shadow-rose-500/10 cursor-pointer transition flex items-center gap-1.5"
              >
                {isDeleting ? 'Deleting...' : 'Delete Permanently'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
