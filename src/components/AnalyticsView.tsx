/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  BarChart3, 
  Download, 
  Calendar, 
  Eye, 
  FileCheck, 
  Percent, 
  RefreshCw, 
  Clock,
  Printer,
  FileSpreadsheet,
  Terminal,
  Grid,
  ChevronDown,
  ChevronUp,
  X,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { Form, FormResponse, FormAnalytics } from '../types';

interface AnalyticsViewProps {
  formId: string;
  token: string;
  onBack: () => void;
}

export default function AnalyticsView({ formId, token, onBack }: AnalyticsViewProps) {
  const [form, setForm] = useState<Form | null>(null);
  const [analytics, setAnalytics] = useState<FormAnalytics | null>(null);
  const [responses, setResponses] = useState<FormResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  // Modal overlay or expansion state for individual answers details
  const [selectedResponse, setSelectedResponse] = useState<FormResponse | null>(null);
  const [showPrintNotice, setShowPrintNotice] = useState(false);

  const fetchAnalyticsAndData = async () => {
    try {
      setLoading(true);
      setErrorMsg('');

      // Get Form Meta
      const formRes = await fetch(`/api/forms/${formId}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!formRes.ok) throw new Error('Failed to resolve form specifications.');
      const formData = await formRes.json();
      setForm(formData.form);

      // Get Analytics Aggregation Sheets
      const analyticsRes = await fetch(`/api/forms/${formId}/analytics`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!analyticsRes.ok) throw new Error('Failed to download calculated analytics.');
      const analyticsData = await analyticsRes.json();
      setAnalytics(analyticsData.analytics);

      // Get Full Raw Responses
      const responsesRes = await fetch(`/api/forms/${formId}/responses`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (!responsesRes.ok) throw new Error('Failed to synchronize collected responses tabular data.');
      const responsesData = await responsesRes.json();
      setResponses(responsesData.responses);

    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalyticsAndData();
  }, [formId]);

  // CSV Generator on-the-fly
  const handleExportCSV = () => {
    if (!form || responses.length === 0) return;

    // Define columns and wrap them all in double quotes to prevent comma breaks
    const headers = ['"Response ID"', '"Submitted At Date"', '"Client IP Terminal"'];
    form.fields.forEach((f) => {
      headers.push('"' + f.label.replace(/"/g, '""') + '"');
    });

    const csvRows = [headers.join(',')];

    responses.forEach((resp) => {
      const row = [
        `"${resp.id}"`,
        `"${new Date(resp.submittedAt).toISOString()}"`,
        `"${resp.ipAddress}"`
      ];

      form.fields.forEach((f) => {
        const answers = resp.submittedData || (resp as any).answers;
        let val = answers ? answers[f.id] : undefined;
        let cellVal = '';
        if (val === undefined || val === null) {
          cellVal = '';
        } else if (Array.isArray(val)) {
          cellVal = val.join('; '); // split options by semi-colon
        } else {
          cellVal = String(val);
        }
        // Escape quotes by doubling them and wrapping the entire value in quotes
        row.push('"' + cellVal.replace(/"/g, '""') + '"');
      });

      csvRows.push(row.join(','));
    });

    // Excel and other spreadsheets require the UTF-8 Byte Order Mark (BOM) to render correctly with non-ascii characters
    const BOM = '\uFEFF';
    const blob = new Blob([BOM + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `responses-${form.title.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // JSON exporter on-the-fly
  const handleExportJSON = () => {
    if (!form || responses.length === 0) return;
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify({ form, responses }, null, 2));
    const link = document.createElement('a');
    link.href = dataStr;
    link.setAttribute('download', `analytics-export-${formId}-${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Advanced Excel (.xls) compiled workbook on-the-fly with styled layout, metadata, analytics and individual answers
  const handleExportExcel = () => {
    if (!form || !analytics) return;

    let html = `
      <html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" xmlns="http://www.w3.org/TR/REC-html40">
      <head>
        <meta http-equiv="content-type" content="application/vnd.ms-excel; charset=UTF-8">
        <style>
          body { font-family: 'Segoe UI', system-ui, -apple-system, sans-serif; }
          table { border-collapse: collapse; margin-bottom: 24px; width: 100%; }
          th { background-color: #4F46E5; color: #FFFFFF; font-weight: bold; padding: 10px; border: 1px solid #CBD5E1; text-align: left; }
          td { padding: 8px; border: 1px solid #E2E8F0; color: #334155; vertical-align: top; }
          .title-cell { font-size: 18px; font-weight: bold; color: #1E293B; padding-bottom: 8px; }
          .meta-label { font-weight: bold; color: #475569; width: 150px; background-color: #F8FAFC; }
          .section-banner { font-size: 14px; font-weight: bold; color: #1E1B4B; background-color: #EEF2F6; padding: 12px; border-left: 4px solid #4F46E5; margin-top: 20px; margin-bottom: 12px; }
          .stat-num { font-size: 16px; font-weight: bold; color: #4F46E5; }
          .badge { background-color: #E0E7FF; color: #3730A3; padding: 2px 6px; border-radius: 4px; font-size: 11px; font-weight: bold; }
        </style>
      </head>
      <body>
        <table>
          <tr>
            <td colspan="4" class="title-cell">${form.title} - Analytics & Submissions Report</td>
          </tr>
          <tr>
            <td class="meta-label">Total Views:</td>
            <td class="stat-num">${analytics.views}</td>
            <td class="meta-label">Conversion Rate:</td>
            <td class="stat-num">${analytics.conversionRate}%</td>
          </tr>
          <tr>
            <td class="meta-label">Total Submissions:</td>
            <td class="stat-num">${analytics.submissions}</td>
            <td class="meta-label">Generated On:</td>
            <td>${new Date().toLocaleString()}</td>
          </tr>
        </table>

        <div class="section-banner">AGGREGATED FIELD ANALYSIS</div>
        <table>
          <thead>
            <tr>
              <th style="width: 200px;">Field Label</th>
              <th style="width: 120px;">Field Type</th>
              <th style="width: 100px;">Total Answers</th>
              <th>Response Metrics / Common Answers</th>
            </tr>
          </thead>
          <tbody>
    `;

    form.fields.forEach((f) => {
      const analysis = analytics.fieldAnalysis[f.id];
      let metricsStr = '';
      if (analysis) {
        if (analysis.averageRating !== undefined) {
          metricsStr = `Average Rating: ${analysis.averageRating} / 5`;
        } else if (analysis.commonAnswers && analysis.commonAnswers.length > 0) {
          metricsStr = analysis.commonAnswers
            .map((ans) => `${ans.value} (${ans.count} counts)` )
            .join(' | ');
        } else {
          metricsStr = 'Text responses ledger';
        }
      } else {
        metricsStr = 'No replies captured yet';
      }

      html += `
        <tr>
          <td style="font-weight: bold; color: #0F172A;">${f.label}</td>
          <td><span class="badge">${f.type.toUpperCase()}</span></td>
          <td>${analysis?.totalAnswers || 0}</td>
          <td>${metricsStr}</td>
        </tr>
      `;
    });

    html += `
          </tbody>
        </table>

        <div class="section-banner">RAW SUBMISSION RECORDS (${responses.length})</div>
        <table>
          <thead>
            <tr>
              <th>Response ID</th>
              <th>Submission Date</th>
              <th>Client IP Address</th>
    `;

    form.fields.forEach((f) => {
      html += `<th>${f.label}</th>`;
    });

    html += `
            </tr>
          </thead>
          <tbody>
    `;

    responses.forEach((resp) => {
      html += `
        <tr>
          <td style="font-family: monospace; color: #64748B; font-size: 11px;">${resp.id}</td>
          <td style="font-size: 11px;">${new Date(resp.submittedAt).toLocaleString()}</td>
          <td style="font-family: monospace; font-size: 11px;">${resp.ipAddress}</td>
      `;

      form.fields.forEach((f) => {
        const answers = resp.submittedData || (resp as any).answers;
        let val = answers ? answers[f.id] : undefined;
        let displayVal = '';
        if (val === undefined || val === null) {
          displayVal = '';
        } else if (Array.isArray(val)) {
          displayVal = val.join(', ');
        } else if (typeof val === 'string' && val.startsWith('data:image')) {
          displayVal = '[Drawn Signature Image]';
        } else {
          displayVal = String(val);
        }
        html += `<td>${displayVal}</td>`;
      });

      html += `</tr>`;
    });

    html += `
          </tbody>
        </table>
      </body>
      </html>
    `;

    const blob = new Blob(['\uFEFF' + html], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `analytics-report-${form.title.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}.xls`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    const isInsideIframe = window.self !== window.top;
    if (isInsideIframe) {
      setShowPrintNotice(true);
    }
    try {
      window.print();
    } catch (e) {
      setShowPrintNotice(true);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 text-slate-805 flex flex-col justify-center items-center gap-4">
        <RefreshCw className="w-6 h-6 animate-spin text-indigo-600" />
        <span className="text-xs uppercase font-extrabold tracking-widest text-slate-450">Compiling Report Matrices...</span>
      </div>
    );
  }

  if (errorMsg || !form || !analytics) {
    return (
      <div className="min-h-screen bg-white text-slate-705 flex flex-col justify-center p-8 items-center text-center">
        <p className="text-sm font-bold text-red-700">Analytics Error</p>
        <p className="text-xs text-slate-500 mt-2">{errorMsg || 'Failed to sync statistical properties.'}</p>
        <button 
          onClick={onBack}
          className="mt-6 px-4.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-xs font-bold border rounded-xl cursor-pointer flex items-center gap-1.5"
        >
          <ArrowLeft className="w-4 h-4" /> Go back
        </button>
      </div>
    );
  }

  // Draw custom high fidelity SVG trends charting elements
  const maxSubValue = Math.max(...analytics.trends.map((t) => t.submissions), 4);
  const maxViewValue = Math.max(...analytics.trends.map((t) => t.views), 6);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-905 font-sans selection:bg-indigo-650 selection:text-white pb-20 print:bg-white print:p-0">
      
      {/* Header bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 print:hidden shrink-0 py-3 sm:py-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[72px] sm:h-18 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button 
              onClick={onBack}
              className="p-2.5 hover:bg-slate-100 rounded-xl transition border border-slate-205 cursor-pointer shrink-0"
            >
              <ArrowLeft className="w-4 h-4 text-slate-700" />
            </button>
            <div className="text-left truncate">
              <span className="text-[9px] sm:text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Historical Reports</span>
              <h2 className="text-xs sm:text-sm font-black text-slate-905 truncate max-w-[170px] xs:max-w-xs sm:max-w-sm">{form.title}</h2>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap sm:flex-nowrap justify-between sm:justify-end">
            <button
              onClick={handlePrint}
              className="flex-1 sm:flex-none p-2 sm:p-2.5 hover:bg-slate-100 text-slate-650 border border-slate-205 rounded-xl cursor-pointer transition flex items-center justify-center gap-1.5 font-bold text-[11px] sm:text-xs whitespace-nowrap"
              title="Print standard report or save to PDF"
            >
              <Printer className="w-3.5 h-3.5 text-slate-500" /> 
              <span>Print / PDF</span>
            </button>
            <button
              onClick={handleExportJSON}
              disabled={responses.length === 0}
              className="flex-1 sm:flex-none px-3 py-2 sm:px-4 sm:py-2.5 hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-xl cursor-pointer transition flex items-center justify-center gap-1 font-bold text-[11px] sm:text-xs disabled:opacity-30 disabled:cursor-not-allowed"
              title="Download raw data as JSON"
            >
              <span>JSON</span>
            </button>
            <button
              onClick={handleExportCSV}
              disabled={responses.length === 0}
              className="flex-1 sm:flex-none px-3 py-2 sm:px-4 sm:py-2.5 hover:bg-slate-100 text-emerald-705 border border-emerald-300 bg-emerald-50/20 rounded-xl cursor-pointer transition flex items-center justify-center gap-1.5 font-bold text-[11px] sm:text-xs disabled:opacity-30 disabled:cursor-not-allowed"
              title="Download responses as CSV"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 shrink-0 text-emerald-600" /> 
              <span>CSV</span>
            </button>
            <button
              onClick={handleExportExcel}
              disabled={responses.length === 0}
              className="flex-shrink-0 flex-1 sm:flex-none px-3.5 py-2 sm:px-4.5 sm:py-2.5 font-extrabold text-[11px] sm:text-xs text-white bg-indigo-600 hover:bg-indigo-700 active:scale-95 rounded-xl shadow-md cursor-pointer transition flex items-center justify-center gap-1.5 disabled:opacity-30 disabled:cursor-not-allowed"
              title="Download fully formatted Excel Workbook report"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 shrink-0 text-indigo-200" /> 
              <span>Export Excel</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Stats panel */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 print:pt-4 space-y-8">
        
        {/* Aggregated totals block */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          
          <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 font-bold text-indigo-550 border-l border-b border-indigo-50 bg-indigo-50/10 rounded-bl-xl">
              <Eye className="w-5 h-5" />
            </div>
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Form Views count</p>
            <h3 className="text-3xl font-black text-slate-900 mt-2">{analytics.views}</h3>
            <p className="text-[10px] text-slate-450 mt-1 font-medium italic">Count of direct link renders</p>
          </div>

          <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 font-bold text-cyan-550 border-l border-b border-cyan-50 bg-cyan-50/10 rounded-bl-xl">
              <FileCheck className="w-5 h-5" />
            </div>
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Completed submissions</p>
            <h3 className="text-3xl font-black text-slate-900 mt-2">{analytics.submissions}</h3>
            <p className="text-[10px] text-slate-450 mt-1 font-medium italic">Distinct completed records saved</p>
          </div>

          <div className="bg-white border border-slate-200/80 p-6 rounded-2xl shadow-sm text-left relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 font-bold text-emerald-555 border-l border-b border-emerald-50 bg-emerald-50/10 rounded-bl-xl">
              <Percent className="w-5 h-5" />
            </div>
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-wider">Performance Conversion rate</p>
            <h3 className="text-3xl font-black text-slate-900 mt-2">{analytics.conversionRate}%</h3>
            <p className="text-[10px] text-slate-450 mt-1 font-medium italic">Percentage of views to actions</p>
          </div>

        </div>

        {/* Dynamic hand-designed SVG Trend Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Trends line chart SVG */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm text-left lg:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider">Form Performance History</h4>
                <p className="text-[11px] text-slate-500 mt-0.5">Views (Grey) vs Submissions (Indigo) spread across latest 10 calendar days</p>
              </div>
              <span className="text-[10px] font-bold text-slate-400 uppercase flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-400" /> Auto aggregated Daily
              </span>
            </div>

            {/* Custom SVG line-bar graph */}
            <div className="w-full overflow-x-auto select-none pb-2">
              <div className="min-w-[640px] lg:min-w-0">
                <svg className="w-full h-64 overflow-visible" viewBox="0 0 1000 300">
                  {/* Horizontal reference rules */}
                  {[0, 0.25, 0.5, 0.75, 1].map((p, rIdx) => (
                    <line 
                      key={rIdx}
                      x1="40" 
                      y1={250 - p * 200} 
                      x2="960" 
                      y2={250 - p * 200} 
                      stroke="#E2E8F0" 
                      strokeWidth="1" 
                      strokeDasharray="4"
                    />
                  ))}

                  {/* Submissions Trend bars & views curves */}
                  {analytics.trends.map((pt, index) => {
                    const x = 50 + (index / 9) * 900;
                    const barH = maxSubValue > 0 ? (pt.submissions / maxSubValue) * 180 : 0;
                    const viewY = maxViewValue > 0 ? 250 - (pt.views / maxViewValue) * 180 : 250;

                    return (
                      <g key={index}>
                        {/* Submissions Indigo bar indicator */}
                        <rect 
                          x={x - 12} 
                          y={250 - barH} 
                          width="24" 
                          height={barH} 
                          fill="#4F46E5" 
                          rx="4" 
                          opacity="0.85"
                          className="hover:opacity-100 transition duration-150 cursor-pointer"
                        />
                        
                        {/* Views Dot and indicator line connecting to next */}
                        <circle 
                          cx={x} 
                          cy={viewY} 
                          r="5.5" 
                          fill="#06B6D4" 
                          stroke="#ffffff" 
                          strokeWidth="1.5" 
                        />

                        {/* Day Label */}
                        <text 
                          x={x} 
                          y="275" 
                          textAnchor="middle" 
                          fill="#64748B" 
                          className="text-[11px] font-semibold"
                        >
                          {pt.date.split('-')[2]}
                        </text>
                      </g>
                    );
                  })}

                  {/* Connect views dot paths */}
                  {analytics.trends.length > 1 && (
                    <path 
                      d={analytics.trends.map((pt, i) => {
                        const x = 50 + (i / 9) * 900;
                        const viewY = maxViewValue > 0 ? 250 - (pt.views / maxViewValue) * 180 : 250;
                        return `${i === 0 ? 'M' : 'L'} ${x} ${viewY}`;
                      }).join(' ')} 
                      fill="none" 
                      stroke="#06B6D4" 
                      strokeWidth="2" 
                      strokeDasharray="3 3"
                      opacity="0.5"
                    />
                  )}
                </svg>
              </div>
            </div>
          </div>

          {/* Option breakdown counts horizontal bars */}
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm text-left flex flex-col justify-between">
            <div>
              <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider mb-4">Choice Option Metrics</h4>
              <p className="text-[11px] text-slate-500 mb-6">Breakdown of selections for dropdowns and checkboxes questions in current submissions</p>
              
              <div className="space-y-6 max-h-60 overflow-y-auto pr-1">
                {Object.entries(analytics.fieldAnalysis).map(([fldId, ana]: [string, any]) => {
                  const fldMeta = form.fields.find((f) => f.id === fldId);
                  if (!fldMeta || !['select', 'radio', 'checkbox', 'multiselect'].includes(fldMeta.type) || !ana.commonAnswers) return null;

                  return (
                    <div key={fldId} className="border-b border-slate-100 pb-4.5 last:border-none">
                      <span className="text-xs font-bold text-slate-900 block mb-3 leading-tight">{fldMeta.label}</span>
                      <div className="space-y-3">
                        {ana.commonAnswers.slice(0, 4).map((ans: any, aIdx: number) => {
                          const totalAnswersCount = ana.totalAnswers || 1;
                          const ratioPct = Math.round((ans.count / totalAnswersCount) * 100);
                          return (
                            <div key={aIdx} className="space-y-1">
                              <div className="flex justify-between items-center text-[11px] font-semibold text-slate-650 gap-2">
                                <span className="truncate max-w-[130px] xs:max-w-[200px] sm:max-w-none" title={ans.value}>{ans.value}</span>
                                <span className="shrink-0">{ans.count} ({ratioPct}%)</span>
                              </div>
                              <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                <div className="bg-indigo-600 h-2 rounded-full" style={{ width: `${ratioPct}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="text-[10px] text-slate-400 uppercase tracking-widest text-center mt-4">
              Real-time Analytics synchronized.
            </div>
          </div>

        </div>

        {/* Tabular detail list of all individual responses */}
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm text-left overflow-hidden">
          <div className="p-6 border-b border-slate-150 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-sm font-black text-slate-905 uppercase tracking-wider">Submissions Registry</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">Chronological record of completed surveys. Click inspect on any row to read rich responses and view attached documents.</p>
            </div>
            
            <div className="flex items-center gap-3 self-start sm:self-center">
              <span className="text-xs font-semibold text-slate-450">
                Inbound count: <span className="text-indigo-650 font-extrabold">{responses.length} entries</span>
              </span>
              {responses.length > 0 && (
                <button
                  onClick={handleExportCSV}
                  className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-lg cursor-pointer transition flex items-center gap-1.5 font-bold text-xs select-none"
                  title="Download CSV"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" /> Download CSV
                </button>
              )}
            </div>
          </div>

          {responses.length === 0 ? (
            <div className="p-16 text-center text-slate-550 font-medium text-xs">
              Waiting for first submission capture... Set form to published and share links.
            </div>
          ) : (
            <div className="overflow-x-auto">
              {/* Desktop View Table */}
              <table className="hidden md:table w-full text-xs text-slate-650 text-left">
                <thead className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-450 select-none">
                  <tr>
                    <th className="px-6 py-4">Submitter metadata</th>
                    <th className="px-6 py-4">Submission Date</th>
                    <th className="px-6 py-4">Terminal IP Code</th>
                    <th className="px-6 py-4 text-right">Data inspection</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-120">
                  {responses.map((resp) => {
                    // Find name/company and email fields dynamically from active form definition
                    const nameField = form?.fields.find((f) => 
                      f.type === 'text' && 
                      (f.label.toLowerCase().includes('name') || 
                       f.label.toLowerCase().includes('naam') || 
                       f.label.toLowerCase().includes('user') ||
                       f.label.toLowerCase().includes('company'))
                    );
                    const emailField = form?.fields.find((f) => 
                      f.type === 'email' || 
                      (f.type === 'text' && f.label.toLowerCase().includes('email'))
                    );

                    let answers = resp.submittedData || (resp as any).answers;
                    let titleAnswer = answers && nameField ? answers[nameField.id] : undefined;
                    if (!titleAnswer && answers) {
                      titleAnswer = answers['field-name'] || answers['field-company'] || 
                        Object.values(answers).find((v) => typeof v === 'string' && v.length > 0 && !v.startsWith('data:')) || 
                        'Identified Guest';
                    }

                    let emailAnswer = answers && emailField ? answers[emailField.id] : undefined;
                    if (!emailAnswer && answers) {
                      emailAnswer = answers['field-email'] || 
                        Object.values(answers).find((v) => typeof v === 'string' && v.includes('@')) || 
                        'anonymous-entry@firme.net';
                    }

                    return (
                      <tr key={resp.id} className="hover:bg-slate-50 transition-all">
                        <td className="px-6 py-4.5">
                          <div>
                            <p className="font-bold text-slate-900">{titleAnswer}</p>
                            <span className="text-[10px] text-slate-400 font-medium">{emailAnswer}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4.5 font-bold text-slate-700 flex items-center gap-1 mt-1.5 border-none">
                          <Calendar className="w-4 h-4 text-slate-400" />
                          {new Date(resp.submittedAt).toLocaleString()}
                        </td>
                        <td className="px-6 py-4.5 font-mono text-xs text-slate-500">{resp.ipAddress}</td>
                        <td className="px-6 py-4.5 text-right">
                          <button
                            onClick={() => setSelectedResponse(resp)}
                            className="px-4 py-2 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-indigo-650 font-black rounded-lg transition cursor-pointer"
                          >
                            Inspect answers &rarr;
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {/* Mobile View Cards */}
              <div className="block md:hidden divide-y divide-slate-150">
                  {responses.map((resp) => {
                  const answers = resp.submittedData || (resp as any).answers;
                  const nameField = form?.fields.find((f) => 
                    f.type === 'text' && 
                    (f.label.toLowerCase().includes('name') || 
                     f.label.toLowerCase().includes('naam') || 
                     f.label.toLowerCase().includes('user') ||
                     f.label.toLowerCase().includes('company'))
                  );
                  const emailField = form?.fields.find((f) => 
                    f.type === 'email' || 
                    (f.type === 'text' && f.label.toLowerCase().includes('email'))
                  );

                  let titleAnswer = answers && nameField ? answers[nameField.id] : undefined;
                  if (!titleAnswer && answers) {
                    titleAnswer = answers['field-name'] || answers['field-company'] || 
                      Object.values(answers).find((v) => typeof v === 'string' && v.length > 0 && !v.startsWith('data:')) || 
                      'Identified Guest';
                  }

                  let emailAnswer = answers && emailField ? answers[emailField.id] : undefined;
                  if (!emailAnswer && answers) {
                    emailAnswer = answers['field-email'] || 
                      Object.values(answers).find((v) => typeof v === 'string' && v.includes('@')) || 
                      'anonymous-entry@firme.net';
                  }

                  return (
                    <div key={resp.id} className="p-5 flex flex-col gap-3 text-left">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-extrabold text-slate-900 text-sm leading-snug">{titleAnswer}</p>
                          <p className="text-[10px] text-slate-400 font-medium">{emailAnswer}</p>
                        </div>
                        <span className="text-[9px] font-mono text-slate-400 bg-slate-100 border border-slate-150 px-2 py-0.5 rounded uppercase">
                          Ref: {resp.id.slice(0, 8)}
                        </span>
                      </div>

                      <div className="space-y-1 bg-slate-50 border border-slate-150 rounded-xl p-3">
                        <div className="flex items-center gap-1.5 text-[10px] font-semibold text-slate-600">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          <span>{new Date(resp.submittedAt).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500">
                          <span className="font-sans font-semibold text-slate-405">IP Address:</span>
                          <span>{resp.ipAddress}</span>
                        </div>
                      </div>

                      <button
                        onClick={() => setSelectedResponse(resp)}
                        className="w-full min-h-[44px] px-4 py-2.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-100 hover:border-indigo-200 text-indigo-700 font-black rounded-xl transition flex items-center justify-center gap-1.5 text-xs cursor-pointer"
                      >
                        Inspect answers &rarr;
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

        </div>

      </main>

      {/* INSPECT POPUP: Overlaid drawer display of individual submit details */}
      {selectedResponse && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 text-left font-sans select-text print:hidden">
          <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Display header */}
            <div className="p-5 border-b border-slate-200 flex items-center justify-between bg-slate-50">
              <div className="truncate pr-2">
                <span className="text-[10px] bg-indigo-100 text-indigo-805 font-extrabold uppercase px-2 py-0.5 rounded tracking-wide font-mono inline-block max-w-full truncate">
                  Registry: {selectedResponse.id}
                </span>
                <p className="text-[11px] sm:text-xs text-slate-450 font-bold mt-1.5 flex items-center gap-1 leading-none text-slate-500">
                  <Clock className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Logged on {new Date(selectedResponse.submittedAt).toLocaleString()}</span>
                </p>
              </div>
              <button 
                onClick={() => setSelectedResponse(null)}
                className="p-1.5 hover:bg-slate-200 rounded-lg cursor-pointer shrink-0"
              >
                <X className="w-5 h-5 text-slate-650" />
              </button>
            </div>

            {/* Answers details loop */}
            <div className="p-4 sm:p-6 overflow-y-auto space-y-5 text-xs text-slate-650">
              
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 leading-relaxed font-semibold text-slate-500 text-[10px] overflow-hidden">
                <p className="truncate">Client Device: <span className="text-slate-800 font-mono italic">{selectedResponse.userAgent || 'Mozilla Web Host'}</span></p>
                <p>Network IP Terminal Node: <span className="text-slate-805 font-mono">{selectedResponse.ipAddress}</span></p>
              </div>

                  {form.fields.map((fld) => {
                const answers = selectedResponse.submittedData || (selectedResponse as any).answers;
                const answer = answers ? answers[fld.id] : undefined;

                return (
                  <div key={fld.id} className="border-b border-slate-100 pb-3 last:border-none">
                    <span className="text-[10px] text-slate-450 uppercase font-bold tracking-wider block mb-1.5 leading-snug">{fld.label}</span>
                    
                    {answer === undefined || answer === null || answer === '' ? (
                      <span className="text-slate-400 font-medium italic text-xs leading-none">Not provided</span>
                    ) : fld.type === 'signature' && typeof answer === 'string' ? (
                      /* Display drawn signature graphic */
                      <div className="mt-1.5 p-2 bg-slate-50 border border-slate-200 rounded-xl w-fit max-w-full overflow-hidden">
                        <img 
                          src={answer} 
                          referrerPolicy="no-referrer"
                          alt="Captured Approval Signature" 
                          className="h-14 max-w-full object-contain"
                        />
                      </div>
                    ) : fld.type === 'file' && typeof answer === 'string' ? (
                      /* Dynamic uploads anchor links */
                      <a 
                        href={answer} 
                        target="_blank" 
                        rel="noreferrer"
                        className="mt-1.5 inline-flex items-center gap-2 px-3.5 py-2 hover:bg-indigo-50 border border-slate-205 text-indigo-650 font-bold rounded-xl transition max-w-full overflow-hidden truncate"
                      >
                        <Download className="w-4 h-4 shrink-0" /> 
                        <span className="truncate">Download Attached Asset</span>
                      </a>
                    ) : (
                      <p className="text-sm font-bold text-slate-900 leading-relaxed whitespace-pre-wrap break-words">
                        {Array.isArray(answer) ? answer.join(', ') : String(answer)}
                      </p>
                    )}
                  </div>
                );
              })}

            </div>

            {/* Footer triggers */}
            <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-end gap-2">
              <button
                onClick={() => setSelectedResponse(null)}
                className="w-full sm:w-auto px-5 py-2.5 bg-slate-900 hover:bg-black text-xs font-semibold text-white rounded-xl transition cursor-pointer text-center"
              >
                Close inspect sheet
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Sandboxed iframe print instructions modal */}
      {showPrintNotice && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 text-left font-sans select-none print:hidden">
          <div className="bg-white border border-slate-200 shadow-2xl rounded-2xl max-w-md w-full relative overflow-hidden animate-in zoom-in duration-150">
            <div className="p-6">
              <div className="flex items-start gap-4 mb-4">
                <div className="p-3 bg-amber-50 border border-amber-200 text-amber-600 rounded-xl shrink-0">
                  <Printer className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900 tracking-tight">Printing inside Workspace Preview</h3>
                  <p className="text-[10px] text-amber-600 font-extrabold uppercase tracking-wider mt-0.5">Iframe Browser Directive</p>
                </div>
              </div>

              <div className="space-y-3 text-xs text-slate-600 leading-relaxed font-medium">
                <p>
                  Because the application is running inside a <strong className="text-slate-950">sandboxed iframe preview</strong>, direct access to your local printing dialog might be restricted by browser security policy.
                </p>
                <div className="bg-slate-50 border border-slate-150 p-3 rounded-xl space-y-1 text-[11px]">
                  <p className="font-bold text-slate-800">To print successfully:</p>
                  <p className="flex items-center gap-1.5">&#8594; Click the <strong>Open in New Tab &nearr;</strong> button in the top-right corner of the editor.</p>
                  <p className="flex items-center gap-1.5">&#8594; Click <strong>Print Reports</strong> on the new tab. The system print and PDF export dialogs will open normally!</p>
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border-t border-slate-200 px-6 py-4 flex justify-end">
              <button
                onClick={() => setShowPrintNotice(false)}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white rounded-xl transition cursor-pointer"
              >
                Got it, thank you!
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
