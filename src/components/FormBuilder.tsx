/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  ArrowLeft, 
  Save, 
  Plus, 
  Trash2, 
  Settings, 
  Palette, 
  Eye, 
  Share2, 
  FileText, 
  ChevronUp, 
  ChevronDown, 
  Copy, 
  Check, 
  Info,
  Sliders,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Sparkles,
  RefreshCw,
  QrCode,
  Code
} from 'lucide-react';
import { Form, FormField, FieldType, FormTheme, DEFAULT_THEME, FieldOption } from '../types';

interface FormBuilderProps {
  formId?: string; // Edit existing mode, or undefined for create
  token: string;
  onBack: () => void;
}

export default function FormBuilder({ formId, token, onBack }: FormBuilderProps) {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [activeTab, setActiveTab] = useState<'fields' | 'theme' | 'share'>('fields');
  const [mobilePanel, setMobilePanel] = useState<'editor' | 'preview'>('editor');
  
  // Local states for Form Configuration
  const [title, setTitle] = useState('My Custom Dynamic Questionnaire');
  const [description, setDescription] = useState('Please supply the required parameters accurately below.');
  const [status, setStatus] = useState<'draft' | 'published' | 'archived'>('draft');
  const [fields, setFields] = useState<FormField[]>([]);
  const [theme, setTheme] = useState<FormTheme>({ ...DEFAULT_THEME });

  // Fields selection and editing
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);

  // Sharing widgets
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedEmbed, setCopiedEmbed] = useState(false);

  useEffect(() => {
    if (formId) {
      loadForm(formId);
    } else {
      // Create fresh default fields to aid cold start
      setFields([
        {
          id: 'fld-' + Math.random().toString(36).substr(2, 9),
          type: 'text',
          label: 'Your Name',
          placeholder: 'John Doe',
          validation: { required: true }
        },
        {
          id: 'fld-' + Math.random().toString(36).substr(2, 9),
          type: 'email',
          label: 'Email Address',
          placeholder: 'john@example.com',
          validation: { required: true }
        }
      ]);
    }
  }, [formId]);

  const loadForm = async (id: string) => {
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await fetch(`/api/forms/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to download form template parameters.');
      
      const form = data.form as Form;
      setTitle(form.title);
      setDescription(form.description);
      setStatus(form.status);
      setFields(form.fields);
      setTheme(form.theme || { ...DEFAULT_THEME });
      if (form.fields.length > 0) {
        setSelectedFieldId(form.fields[0].id);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Error parsing server data sheets.');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!title.trim()) {
      setErrorMsg('Form title cannot be left blank.');
      return;
    }

    try {
      setSaving(true);
      setErrorMsg('');
      setSuccessMsg('');

      const payload = {
        title,
        description,
        status,
        fields,
        theme
      };

      const url = formId ? `/api/forms/${formId}` : '/api/forms';
      const method = formId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failure saving form specifications.');

      setSuccessMsg('Success: Form configuration synchronized securely.');
      if (!formId) {
        // Form created - stay in editor or return
        setTimeout(() => {
          onBack();
        }, 1500);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Saving error.');
    } finally {
      setSaving(false);
    }
  };

  // Field Management Operations
  const addField = (type: FieldType) => {
    const freshId = 'fld-' + Math.random().toString(36).substr(2, 9);
    
    // Choose sensible default settings based on category type
    let placeholder = 'Enter values...';
    let options: FieldOption[] | undefined = undefined;
    let label = 'Untitled Field Key';

    if (type === 'email') {
      placeholder = 'jane@example.com';
      label = 'Email Address';
    } else if (type === 'phone') {
      placeholder = '+1 (555) 019-2834';
      label = 'Callback Phone Number';
    } else if (type === 'number') {
      placeholder = 'e.g. 5';
      label = 'Quantity Metric';
    } else if (type === 'textarea') {
      placeholder = 'Write comments here...';
      label = 'Description Feedback';
    } else if (['select', 'radio', 'checkbox', 'multiselect'].includes(type)) {
      label = 'Choose Choice Option';
      options = [
        { label: 'Option Alpha', value: 'alpha' },
        { label: 'Option Beta', value: 'beta' }
      ];
    } else if (type === 'rating') {
      label = 'Star Grade Rating';
    } else if (type === 'date') {
      label = 'Calendar Date';
    } else if (type === 'time') {
      label = 'Select Time';
    } else if (type === 'signature') {
      label = 'Authorized Capture Signature Approval';
    } else if (type === 'file') {
      label = 'Submit Files / Receipts';
    }

    const freshField: FormField = {
      id: freshId,
      type,
      label,
      placeholder,
      description: '',
      validation: { required: false },
      options
    };

    setFields([...fields, freshField]);
    setSelectedFieldId(freshId);
  };

  const deleteField = (id: string) => {
    const updated = fields.filter((f) => f.id !== id);
    setFields(updated);
    if (selectedFieldId === id) {
      setSelectedFieldId(updated.length > 0 ? updated[0].id : null);
    }
  };

  const updateFieldProperty = (id: string, propertyKey: keyof FormField, value: any) => {
    setFields(fields.map((f) => {
      if (f.id === id) {
        return { ...f, [propertyKey]: value };
      }
      return f;
    }));
  };

  const updateFieldValidation = (id: string, ruleKey: keyof FormField['validation'], value: any) => {
    setFields(fields.map((f) => {
      if (f.id === id) {
        return {
          ...f,
          validation: { ...f.validation, [ruleKey]: value }
        };
      }
      return f;
    }));
  };

  // Reordering controls
  const moveField = (index: number, direction: 'up' | 'down') => {
    if (direction === 'up' && index === 0) return;
    if (direction === 'down' && index === fields.length - 1) return;

    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    const items = [...fields];
    // Swap elements
    const temp = items[index];
    items[index] = items[targetIdx];
    items[targetIdx] = temp;

    setFields(items);
  };

  // Dynamic Options Editors
  const addOptionToField = (fieldId: string) => {
    setFields(fields.map((f) => {
      if (f.id === fieldId) {
        const currentOpts = f.options || [];
        const nextIdx = currentOpts.length + 1;
        return {
          ...f,
          options: [...currentOpts, { label: `Choice Option ${nextIdx}`, value: `choice-${nextIdx}` }]
        };
      }
      return f;
    }));
  };

  const updateOptionInField = (fieldId: string, optIndex: number, propertyKey: 'label' | 'value', value: string) => {
    setFields(fields.map((f) => {
      if (f.id === fieldId && f.options) {
        const items = [...f.options];
        items[optIndex] = { ...items[optIndex], [propertyKey]: value };
        return { ...f, options: items };
      }
      return f;
    }));
  };

  const removeOptionInField = (fieldId: string, optIndex: number) => {
    setFields(fields.map((f) => {
      if (f.id === fieldId && f.options) {
        return {
          ...f,
          options: f.options.filter((_, i) => i !== optIndex)
        };
      }
      return f;
    }));
  };

  const selectedField = fields.find((f) => f.id === selectedFieldId);

  // Generate public sharing endpoints
  const formShareUrl = formId 
    ? `${window.location.origin}/?fill=${formId}` 
    : 'Save first to activate links...';

  const iframeEmbedCode = formId
    ? `<iframe src="${formShareUrl}" width="100%" height="700" style="border:1px solid #e2e8f0;border-radius:16px;" allow="camera;microphone"></iframe>`
    : 'Save form first to generate code...';

  const qrCodeUrl = formId
    ? `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(formShareUrl)}`
    : null;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col h-screen overflow-hidden">
      
      {/* Editor Sub-header bar */}
      <header className="bg-white border-b border-slate-200 p-4 lg:px-6 lg:h-18 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack}
            className="p-2.5 hover:bg-slate-100 rounded-xl transition border border-slate-205 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-slate-700" />
          </button>
          <div className="text-left truncate max-w-[180px] sm:max-w-xs">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Visual Workspace</span>
            <h2 className="text-sm font-black text-slate-900 leading-tight truncate">{title || 'Dynamic Form Studio'}</h2>
          </div>
        </div>

        {/* Tab triggers */}
        <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-205 self-center max-w-full">
          <button
            onClick={() => setActiveTab('fields')}
            className={`px-3 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-bold rounded-lg transition flex items-center gap-1 sm:gap-1.5 cursor-pointer ${activeTab === 'fields' ? 'bg-white text-indigo-650 shadow-sm' : 'text-slate-650 hover:text-slate-900'}`}
          >
            <Sliders className="w-4 h-4" />
            <span>Fields</span>
          </button>
          <button
            onClick={() => setActiveTab('theme')}
            className={`px-3 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-bold rounded-lg transition flex items-center gap-1 sm:gap-1.5 cursor-pointer ${activeTab === 'theme' ? 'bg-white text-indigo-650 shadow-sm' : 'text-slate-650 hover:text-slate-900'}`}
          >
            <Palette className="w-4 h-4" />
            <span>Theme</span>
          </button>
          <button
            onClick={() => {
              if (!formId) {
                alert('Please save the form to configure distribution settings.');
                return;
              }
              setActiveTab('share');
            }}
            className={`px-3 py-1.5 sm:px-4 sm:py-2 text-[11px] sm:text-xs font-bold rounded-lg transition flex items-center gap-1 sm:gap-1.5 cursor-pointer ${
              !formId ? 'opacity-50 cursor-not-allowed' : ''
            } ${activeTab === 'share' ? 'bg-white text-indigo-650 shadow-sm' : 'text-slate-650 hover:text-slate-900'}`}
          >
            <Share2 className="w-4 h-4" />
            <span>Share</span>
          </button>
        </div>

        {/* Action button section */}
        <div className="flex items-center justify-between sm:justify-start gap-2 self-stretch lg:self-auto shrink-0">
          {formId && (
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as any)}
              className="flex-1 lg:flex-none px-2.5 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg text-slate-705 focus:outline-none min-h-[38px] cursor-pointer"
            >
              <option value="draft">Draft (Private)</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          )}
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex-1 lg:flex-none px-4 py-2.5 text-xs font-extrabold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl cursor-pointer shadow-md active:scale-95 transition flex items-center justify-center gap-1.5 min-h-[38px] whitespace-nowrap"
          >
            {saving ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5" />
            )}
            <span>Sync Form</span>
          </button>
        </div>
      </header>

      {/* Mobile view sub-navigator: switches between Config Sheets & Live preview rendering */}
      <div className="bg-slate-100 border-b border-slate-200 p-1.5 flex lg:hidden shrink-0">
        <button
          type="button"
          onClick={() => setMobilePanel('editor')}
          className={`flex-1 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition cursor-pointer ${mobilePanel === 'editor' ? 'bg-white text-indigo-650 shadow-sm font-black' : 'text-slate-505 font-bold hover:text-slate-800'}`}
        >
          ⚙️ Parameters
        </button>
        <button
          type="button"
          onClick={() => setMobilePanel('preview')}
          className={`flex-1 py-2 text-xs font-black uppercase tracking-wider rounded-lg transition cursor-pointer ${mobilePanel === 'preview' ? 'bg-white text-indigo-650 shadow-sm font-black' : 'text-slate-505 font-bold hover:text-slate-800'}`}
        >
          👁️ Live Preview
        </button>
      </div>

      {/* Main split workarea */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFT PANEL: Control parameters & tools sheets */}
        <div className={`w-full lg:w-96 border-r border-slate-200 bg-white flex flex-col overflow-y-auto ${mobilePanel === 'editor' ? 'flex' : 'hidden lg:flex'}`}>
          
          {errorMsg && (
            <div className="p-4 bg-red-50 border-b border-red-100 text-xs font-semibold text-red-800 flex items-center gap-2 text-left">
              <span>{errorMsg}</span>
            </div>
          )}
          
          {successMsg && (
            <div className="p-4 bg-emerald-50 border-b border-emerald-100 text-xs font-semibold text-emerald-800 flex items-center gap-2 text-left animate-fade-in">
              <span>{successMsg}</span>
            </div>
          )}

          {/* TAB CONTENT: Fields editor */}
          {activeTab === 'fields' && (
            <div className="p-6 text-left flex flex-col gap-6">
              
              {/* Core metadata editor */}
              <div>
                <span className="text-[10px] font-black uppercase text-indigo-500 tracking-wider">Form Descriptions</span>
                <div className="mt-3 space-y-3">
                  <input 
                    type="text" 
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter visual form title"
                    className="w-full p-3 text-xs border border-slate-250 rounded-xl focus:border-indigo-500 focus:outline-none font-bold placeholder:text-slate-400"
                  />
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide short explanation..."
                    rows={2}
                    className="w-full p-3 text-xs border border-slate-250 rounded-xl focus:border-indigo-500 focus:outline-none placeholder:text-slate-400"
                  />
                </div>
              </div>

              <div className="h-px bg-slate-150" />

              {/* Append new elements drawer */}
              <div>
                <span className="text-[10px] font-black uppercase text-slate-550 tracking-wider">Standard Templates Elements</span>
                <div className="mt-3.5 grid grid-cols-2 gap-2">
                  <button 
                    onClick={() => addField('text')}
                    className="p-2.5 bg-slate-50 border border-slate-205 hover:bg-indigo-50 hover:border-indigo-200 rounded-lg text-xs font-bold text-slate-700 text-left transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-indigo-500" />
                    Text Input
                  </button>
                  <button 
                    onClick={() => addField('textarea')}
                    className="p-2.5 bg-slate-50 border border-slate-205 hover:bg-indigo-50 hover:border-indigo-200 rounded-lg text-xs font-bold text-slate-700 text-left transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-indigo-500" />
                    Text Area
                  </button>
                  <button 
                    onClick={() => addField('select')}
                    className="p-2.5 bg-slate-50 border border-slate-205 hover:bg-cyan-50 hover:border-cyan-200 rounded-lg text-xs font-bold text-slate-705 text-left transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-cyan-500" />
                    Drop Down
                  </button>
                  <button 
                    onClick={() => addField('checkbox')}
                    className="p-2.5 bg-slate-50 border border-slate-205 hover:bg-cyan-50 hover:border-cyan-200 rounded-lg text-xs font-bold text-slate-705 text-left transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-cyan-500" />
                    Checkboxes
                  </button>
                  <button 
                    onClick={() => addField('radio')}
                    className="p-2.5 bg-slate-50 border border-slate-205 hover:bg-cyan-50 hover:border-cyan-200 rounded-lg text-xs font-bold text-slate-705 text-left transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-cyan-500" />
                    Radio Select
                  </button>
                  <button 
                    onClick={() => addField('rating')}
                    className="p-2.5 bg-slate-50 border border-slate-205 hover:bg-emerald-50 hover:border-emerald-200 rounded-lg text-xs font-bold text-slate-705 text-left transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-emerald-500" />
                    Star Rating
                  </button>
                  <button 
                    onClick={() => addField('date')}
                    className="p-2.5 bg-slate-50 border border-slate-205 hover:bg-indigo-50 hover:border-indigo-200 rounded-lg text-xs font-bold text-slate-705 text-left transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-indigo-500" />
                    Date Picker
                  </button>
                  <button 
                    onClick={() => addField('signature')}
                    className="p-2.5 bg-slate-50 border border-slate-205 hover:bg-pink-50 hover:border-pink-200 rounded-lg text-xs font-bold text-slate-705 text-left transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5 text-pink-500" />
                    Sign Canvas
                  </button>
                  <button 
                    onClick={() => addField('file')}
                    className="p-2.5 bg-slate-50 border border-slate-205 hover:bg-emerald-50 hover:border-emerald-200 rounded-lg text-xs font-bold text-slate-705 text-left transition flex items-center gap-1.5 cursor-pointer hover:font-bold"
                  >
                    <Plus className="w-3.5 h-3.5 text-emerald-500" />
                    File Upload
                  </button>
                </div>
              </div>

              <div className="h-px bg-slate-150" />

              {/* List of active fields */}
              <div>
                <span className="text-[10px] font-black uppercase text-slate-550 block mb-3.5">Active Layout Elements ({fields.length})</span>
                <div className="space-y-2">
                  {fields.map((f, index) => (
                    <div 
                      key={f.id}
                      onClick={() => setSelectedFieldId(f.id)}
                      className={`p-3.5 border rounded-xl cursor-pointer transition text-left flex items-center justify-between gap-3 ${selectedFieldId === f.id ? 'border-indigo-500 bg-indigo-50/20' : 'border-slate-205 hover:bg-slate-50'}`}
                    >
                      <div className="truncate">
                        <p className="text-xs font-bold text-slate-900 truncate">{f.label}</p>
                        <span className="text-[10px] font-mono text-slate-450 uppercase">{f.type}</span>
                      </div>
                      
                      <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                        <button 
                          onClick={() => moveField(index, 'up')}
                          disabled={index === 0}
                          className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
                        >
                          <ChevronUp className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => moveField(index, 'down')}
                          disabled={index === fields.length - 1}
                          className="p-1 hover:bg-slate-200 rounded text-slate-400 hover:text-slate-700 disabled:opacity-20 cursor-pointer"
                        >
                          <ChevronDown className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => deleteField(f.id)}
                          className="p-1 hover:bg-red-50 rounded text-slate-350 hover:text-red-650 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Detailed options config of selected element */}
              {selectedField && (
                <div className="mt-4 p-5 bg-slate-50 border border-slate-200 rounded-2xl flex flex-col gap-4 text-left">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase text-indigo-500 tracking-wider">Field Properties</span>
                    <span className="text-[9px] font-mono bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded font-black max-w-28 truncate">{selectedField.type}</span>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block mb-1">Human Field Label</label>
                      <input 
                        type="text"
                        value={selectedField.label}
                        onChange={(e) => updateFieldProperty(selectedField.id, 'label', e.target.value)}
                        className="w-full p-2.5 text-xs bg-white border border-slate-250 rounded-lg focus:outline-none"
                      />
                    </div>

                    {!['rating', 'signature', 'date', 'time', 'checkbox'].includes(selectedField.type) && (
                      <div>
                        <label className="text-[10px] text-slate-400 font-bold block mb-1">Input Placeholder</label>
                        <input 
                          type="text"
                          value={selectedField.placeholder || ''}
                          onChange={(e) => updateFieldProperty(selectedField.id, 'placeholder', e.target.value)}
                          className="w-full p-2.5 text-xs bg-white border border-slate-250 rounded-lg focus:outline-none"
                        />
                      </div>
                    )}

                    <div>
                      <label className="text-[10px] text-slate-400 font-bold block mb-1">Helper Sub-description</label>
                      <input 
                        type="text"
                        value={selectedField.description || ''}
                        onChange={(e) => updateFieldProperty(selectedField.id, 'description', e.target.value)}
                        placeholder="Subtext helping user fill element"
                        className="w-full p-2.5 text-xs bg-white border border-slate-250 rounded-lg focus:outline-none"
                      />
                    </div>

                    {/* Checkbox Options config block */}
                    {['select', 'radio', 'checkbox', 'multiselect'].includes(selectedField.type) && (
                      <div className="pt-2 border-t border-slate-200/60">
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-[10px] text-slate-400 font-bold">Choices/Options List</label>
                          <button 
                            onClick={() => addOptionToField(selectedField.id)}
                            className="text-[10px] font-extrabold text-indigo-600 hover:text-indigo-800 flex items-center gap-0.5 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" /> Append option
                          </button>
                        </div>
                        <div className="space-y-1.5 Max-h-48 overflow-y-auto pr-1">
                          {selectedField.options?.map((opt, oIdx) => (
                            <div key={oIdx} className="flex gap-1.5 items-center">
                              <input 
                                type="text"
                                value={opt.label}
                                onChange={(e) => updateOptionInField(selectedField.id, oIdx, 'label', e.target.value)}
                                placeholder="Human Option Label"
                                className="flex-1 p-2 bg-white border border-slate-250 text-xs rounded"
                              />
                              <input 
                                type="text"
                                value={opt.value}
                                onChange={(e) => updateOptionInField(selectedField.id, oIdx, 'value', e.target.value)}
                                placeholder="Value mapping"
                                className="w-14 p-2 bg-white border border-slate-250 text-[10px] font-mono rounded"
                              />
                              <button 
                                onClick={() => removeOptionInField(selectedField.id, oIdx)}
                                className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-650 rounded"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="pt-2 border-t border-slate-205/60 flex items-center justify-between">
                      <span className="text-[10px] text-slate-450 font-bold block">Validation: Require filling</span>
                      <input 
                        type="checkbox"
                        checked={selectedField.validation.required}
                        onChange={(e) => updateFieldValidation(selectedField.id, 'required', e.target.checked)}
                        className="w-4 h-4 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB CONTENT: Brand visual property configs */}
          {activeTab === 'theme' && (
            <div className="p-6 text-left flex flex-col gap-6">
              
              <div className="bg-slate-50 border border-slate-200/80 p-4.5 rounded-2xl flex items-start gap-2.5">
                <Palette className="w-5 h-5 text-indigo-550 mt-0.5 shrink-0" />
                <p className="text-[11px] leading-relaxed text-slate-650 font-medium font-medium">Styles change dynamically on the Preview sheet instantly upon adjustment.</p>
              </div>

              {/* Font choosing */}
              <div>
                <label className="text-[10px] text-slate-400 font-extrabold uppercase block mb-2">Corporate Typography Pairing</label>
                <select
                  value={theme.fontFamily}
                  onChange={(e) => setTheme({ ...theme, fontFamily: e.target.value as any })}
                  className="w-full p-3 bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 focus:outline-none"
                >
                  <option value="Inter">Inter (Swiss Modern Default)</option>
                  <option value="Poppins">Poppins (Warm Friendly Display)</option>
                  <option value="Playfair Display">Playfair Display (Serif Elegance)</option>
                  <option value="JetBrains Mono">JetBrains Mono (Technical/Brutalist)</option>
                </select>
              </div>

              {/* Color hex overrides */}
              <div className="space-y-3.5">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">Hex Colors Overrides</span>
                
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-semibold text-slate-700">Primary Color Link</span>
                  <div className="flex gap-2">
                    <input 
                      type="color" 
                      value={theme.primaryColor}
                      onChange={(e) => setTheme({ ...theme, primaryColor: e.target.value })}
                      className="w-7 h-7 rounded border border-slate-205 cursor-pointer overflow-hidden p-0"
                    />
                    <input 
                      type="text" 
                      value={theme.primaryColor}
                      onChange={(e) => setTheme({ ...theme, primaryColor: e.target.value })}
                      className="w-20 p-1.5 border border-slate-250 text-xs font-mono rounded"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-semibold text-slate-700">Canvas background</span>
                  <div className="flex gap-2">
                    <input 
                      type="color" 
                      value={theme.backgroundColor}
                      onChange={(e) => setTheme({ ...theme, backgroundColor: e.target.value })}
                      className="w-7 h-7 rounded border border-slate-205 cursor-pointer overflow-hidden p-0"
                    />
                    <input 
                      type="text" 
                      value={theme.backgroundColor}
                      onChange={(e) => setTheme({ ...theme, backgroundColor: e.target.value })}
                      className="w-20 p-1.5 border border-slate-250 text-xs font-mono rounded"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-semibold text-slate-700">Primary Text Keys</span>
                  <div className="flex gap-2">
                    <input 
                      type="color" 
                      value={theme.textColor}
                      onChange={(e) => setTheme({ ...theme, textColor: e.target.value })}
                      className="w-7 h-7 rounded border border-slate-205 cursor-pointer overflow-hidden p-0"
                    />
                    <input 
                      type="text" 
                      value={theme.textColor}
                      onChange={(e) => setTheme({ ...theme, textColor: e.target.value })}
                      className="w-20 p-1.5 border border-slate-250 text-xs font-mono rounded"
                    />
                  </div>
                </div>
              </div>

              <div className="h-px bg-slate-150" />

              {/* Layout Customizer properties */}
              <div>
                <label className="text-[10px] text-slate-400 font-extrabold uppercase block mb-2">Backdrop Overlay Style</label>
                <div className="h-9 bg-slate-100 rounded-xl flex overflow-hidden p-0.5 border border-slate-205">
                  {['plain', 'gradient', 'glassmorphism'].map((tStyle) => (
                    <button
                      key={tStyle}
                      onClick={() => setTheme({ ...theme, backgroundStyle: tStyle as any })}
                      className={`flex-1 text-[10px] font-bold rounded-lg uppercase tracking-wider transition cursor-pointer ${theme.backgroundStyle === tStyle ? 'bg-white text-indigo-650 shadow-sm' : 'text-slate-500 hover:text-slate-750'}`}
                    >
                      {tStyle}
                    </button>
                  ))}
                </div>
              </div>

              {/* Borders, Buttons alignment and Spacing */}
              <div>
                <label className="text-[10px] text-slate-400 font-extrabold uppercase block mb-2">Internal Element Density</label>
                <div className="h-9 bg-slate-100 rounded-xl flex overflow-hidden p-0.5 border border-slate-255">
                  {['compact', 'comfortable', 'loose'].map((den) => (
                    <button
                      key={den}
                      onClick={() => setTheme({ ...theme, spacing: den as any })}
                      className={`flex-1 text-[10px] font-bold rounded-lg uppercase tracking-wider transition cursor-pointer ${theme.spacing === den ? 'bg-white text-indigo-650 shadow-sm' : 'text-slate-500 hover:text-slate-755'}`}
                    >
                      {den}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-extrabold uppercase block mb-2">Field Alignment</label>
                <div className="flex gap-1.5">
                  {(['left', 'center', 'right'] as const).map((align) => (
                    <button
                      key={align}
                      onClick={() => setTheme({ ...theme, fieldAlignment: align })}
                      className={`flex-1 py-2.5 border rounded-lg flex items-center justify-center transition cursor-pointer ${theme.fieldAlignment === align ? 'border-indigo-600 bg-indigo-50 text-indigo-750' : 'border-slate-250 text-slate-450 hover:bg-slate-50'}`}
                    >
                      {align === 'left' && <AlignLeft className="w-4 h-4" />}
                      {align === 'center' && <AlignCenter className="w-4 h-4" />}
                      {align === 'right' && <AlignRight className="w-4 h-4" />}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-extrabold uppercase block mb-2">Corner Rounding Curves (Borders)</label>
                <div className="h-9 bg-slate-100 rounded-xl flex overflow-hidden p-0.5 border border-slate-205">
                  {['none', 'md', 'lg', 'full'].map((cor) => (
                    <button
                      key={cor}
                      onClick={() => setTheme({ ...theme, borderRadius: cor as any })}
                      className={`flex-1 text-[10px] font-bold rounded-lg uppercase tracking-wider transition cursor-pointer ${theme.borderRadius === cor ? 'bg-white text-indigo-650 shadow-sm' : 'text-slate-500'}`}
                    >
                      {cor}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-extrabold uppercase block mb-2">Maximum Width bounds</label>
                <div className="h-9 bg-slate-100 rounded-xl flex overflow-hidden p-0.5 border border-slate-205">
                  {['sm', 'md', 'lg', 'xl'].map((wid) => (
                    <button
                      key={wid}
                      onClick={() => setTheme({ ...theme, formWidth: wid as any })}
                      className={`flex-1 text-[10px] font-bold rounded-lg uppercase tracking-wider transition cursor-pointer ${theme.formWidth === wid ? 'bg-white text-indigo-650 shadow-sm' : 'text-slate-550'}`}
                    >
                      {wid}
                    </button>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* TAB CONTENT: Distribution panel options */}
          {activeTab === 'share' && (
            <div className="p-6 text-left flex flex-col gap-6">
              
              {formId && (
                <div className="bg-emerald-50 text-emerald-800 p-4 border border-emerald-250 rounded-2xl flex items-start gap-2.5">
                  <Check className="w-5 h-5 text-emerald-600 mt-0.5 shrink-0" />
                  <div>
                    <h4 className="text-xs font-black uppercase text-emerald-900 leading-tight">Live Link Active</h4>
                    <p className="text-[11px] font-medium text-emerald-800 mt-1">This form is ready to capture secure file attachment responses.</p>
                  </div>
                </div>
              )}

              {/* Link copying widget */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">Direct Public Link URL</span>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    readOnly 
                    value={formShareUrl}
                    className="flex-1 p-3 text-xs bg-slate-100 border border-slate-300 rounded-lg focus:outline-none"
                  />
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(formShareUrl);
                      setCopiedLink(true);
                      setTimeout(() => setCopiedLink(false), 2000);
                    }}
                    className="p-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-white font-bold transition flex items-center justify-center cursor-pointer shrink-0"
                  >
                    {copiedLink ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="h-px bg-slate-150" />

              {/* Iframe copy paste widget */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">Iframe embed HTML snippet</span>
                <span className="text-[10px] text-slate-450 font-medium leading-relaxed mb-1">Paste this snippet directly into any WordPress, Webflow, Shopify, or Custom HTML page templates.</span>
                <div className="flex gap-2">
                  <textarea 
                    readOnly 
                    rows={3}
                    value={iframeEmbedCode}
                    className="flex-1 p-3 text-[10px] font-mono bg-slate-100 border border-slate-300 rounded-lg focus:outline-none leading-relaxed"
                  />
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(iframeEmbedCode);
                      setCopiedEmbed(true);
                      setTimeout(() => setCopiedEmbed(false), 2000);
                    }}
                    className="p-3 bg-slate-800 hover:bg-slate-905 rounded-lg text-white font-bold transition flex items-center justify-center cursor-pointer shrink-0"
                  >
                    {copiedEmbed ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Public QR Code render image API */}
              {qrCodeUrl && (
                <div className="pt-2 border-t border-slate-200 text-center flex flex-col items-center">
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider mb-2.5 block text-left w-full">Responsive QR Access Node Code</span>
                  <div className="p-3.5 bg-white border border-slate-205 rounded-2xl w-fit shadow-md">
                    <img 
                      src={qrCodeUrl} 
                      referrerPolicy="no-referrer"
                      alt="Form QR Code" 
                      className="w-40 h-40 object-contain mx-auto"
                    />
                  </div>
                  <p className="text-[10px] text-slate-500 mt-2.5 leading-relaxed font-semibold">Print this QR code on physical product packaging, flyers, or banners for localized inputs.</p>
                </div>
              )}

            </div>
          )}

        </div>

        {/* RIGHT PANEL: LIVE interactive responsive visual preview canvas */}
        <div className={`flex-grow bg-slate-100 flex flex-col h-full overflow-y-auto ${mobilePanel === 'preview' ? 'flex' : 'hidden lg:flex'}`}>
          
          <div className="p-3.5 bg-slate-200/60 border-b border-slate-250 flex items-center justify-between text-slate-550 text-[10px] font-black uppercase tracking-widest shrink-0">
            <span>Visual Live-Rendering Sandbox Canvas</span>
            <div className="flex items-center gap-1.5 text-[8px] tracking-wider text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full font-bold">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
              Dynamic Live Sync
            </div>
          </div>

          <div className="flex-grow p-8 flex justify-center items-start min-h-screen">
            
            {/* Dynamic visual preview frame */}
            <div 
              style={{
                backgroundColor: theme.backgroundColor,
                color: theme.textColor,
                fontFamily: theme.fontFamily === 'Inter' ? '"Inter", sans-serif' : theme.fontFamily === 'Poppins' ? '"Poppins", sans-serif' : theme.fontFamily === 'Playfair Display' ? '"Playfair Display", serif' : '"JetBrains Mono", monospace'
              }}
              className={`w-full text-left transition duration-300 p-8 shadow-xl border border-slate-200 ${
                theme.formWidth === 'sm' ? 'max-w-[480px]' : theme.formWidth === 'md' ? 'max-w-[640px]' : theme.formWidth === 'lg' ? 'max-w-[800px]' : 'max-w-[1024px]'
              } ${
                theme.borderRadius === 'none' ? 'rounded-none' : theme.borderRadius === 'md' ? 'rounded-xl' : theme.borderRadius === 'lg' ? 'rounded-2xl' : 'rounded-[32px]'
              } ${
                theme.backgroundStyle === 'gradient' 
                  ? 'bg-gradient-to-br from-white via-slate-50 to-indigo-50/5' 
                  : theme.backgroundStyle === 'glassmorphism'
                  ? 'bg-white/80 backdrop-blur-md border-white/20'
                  : ''
              }`}
            >
              <h2 className="text-2xl sm:text-3xl font-black tracking-tight leading-tight mb-2">{title || 'Dynamic Title Override'}</h2>
              <p className="text-sm font-medium opacity-75 mb-8 leading-relaxed max-w-xl">{description || 'Please provide information.'}</p>

              <div className={`space-y-${theme.spacing === 'compact' ? '4' : theme.spacing === 'comfortable' ? '6' : '9'}`}>
                
                {fields.length === 0 ? (
                  <div className="p-12 text-center rounded-xl bg-slate-200/50 border border-dashed border-slate-300/80 text-xs font-bold uppercase tracking-wider text-slate-500">
                    Your dynamic components list is empty. Click elements on the left side-sheet to append them!
                  </div>
                ) : (
                  fields.map((fld) => (
                    <div 
                      key={fld.id} 
                      className={`block text-${theme.fieldAlignment}`}
                    >
                      <label style={{ color: theme.textColor }} className="text-xs sm:text-sm font-extrabold tracking-wide block mb-2 leading-none">
                        {fld.label}
                        {fld.validation.required && <span className="text-red-500 ml-1 font-bold">*</span>}
                      </label>

                      {fld.description && (
                        <p className="text-[11px] opacity-60 mb-2 leading-relaxed">{fld.description}</p>
                      )}

                      {/* Text / standard inputs preview */}
                      {['text', 'email', 'phone', 'number', 'password', 'url'].includes(fld.type) && (
                        <input 
                          type={fld.type}
                          disabled
                          placeholder={fld.placeholder}
                          className="w-full text-xs p-3.5 bg-white border border-slate-300 pointer-events-none opacity-90 rounded-xl"
                        />
                      )}

                      {/* Text area preview */}
                      {fld.type === 'textarea' && (
                        <textarea 
                          rows={3}
                          disabled
                          placeholder={fld.placeholder}
                          className="w-full text-xs p-3.5 bg-white border border-slate-300 pointer-events-none opacity-90 rounded-xl"
                        />
                      )}

                      {/* Select Option Dropdown list */}
                      {fld.type === 'select' && (
                        <select 
                          disabled
                          className="w-full text-xs p-3.5 bg-white border border-slate-300 pointer-events-none opacity-90 rounded-xl"
                        >
                          {fld.options && fld.options.length > 0 ? (
                            fld.options.map((opt, oIdx) => (
                              <option key={oIdx} value={opt.value}>{opt.label}</option>
                            ))
                          ) : (
                            <option>No options added yet...</option>
                          )}
                        </select>
                      )}

                      {/* Checkbox selector option list */}
                      {fld.type === 'checkbox' && (
                        <div className="space-y-2 mt-1">
                          {fld.options && fld.options.length > 0 ? (
                            fld.options.map((opt, oIdx) => (
                              <label key={oIdx} className="flex gap-2.5 items-center cursor-pointer select-none">
                                <input 
                                  type="checkbox" 
                                  disabled 
                                  className="w-4 h-4 border-slate-350 cursor-not-allowed text-indigo-600 rounded"
                                />
                                <span className="text-xs font-semibold">{opt.label}</span>
                              </label>
                            ))
                          ) : (
                            <span className="text-xs text-slate-400">No Checkbox options...</span>
                          )}
                        </div>
                      )}

                      {/* Radio selector list option */}
                      {fld.type === 'radio' && (
                        <div className="space-y-2 mt-1">
                          {fld.options && fld.options.length > 0 ? (
                            fld.options.map((opt, oIdx) => (
                              <label key={oIdx} className="flex gap-2.5 items-center cursor-pointer select-none">
                                <input 
                                  type="radio" 
                                  disabled 
                                  className="w-4 h-4 border-slate-350 cursor-not-allowed text-indigo-650"
                                />
                                <span className="text-xs font-semibold">{opt.label}</span>
                              </label>
                            ))
                          ) : (
                            <span className="text-xs text-slate-400">No Radio parameters...</span>
                          )}
                        </div>
                      )}

                      {/* Star rating preview */}
                      {fld.type === 'rating' && (
                        <div className="flex gap-2 mt-2 items-center">
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                            <div 
                              key={num}
                              className="w-8 h-8 rounded-lg bg-white border border-slate-205 flex items-center justify-center font-bold text-xs text-slate-500 cursor-not-allowed hover:bg-slate-50"
                            >
                              {num}
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Calendars date selector preview */}
                      {fld.type === 'date' && (
                        <input 
                          type="date"
                          disabled
                          className="w-full text-xs p-3.5 bg-white border border-slate-300 pointer-events-none opacity-90 rounded-xl"
                        />
                      )}

                      {/* Drawings signature preview */}
                      {fld.type === 'signature' && (
                        <div className="mt-1.5 h-20 bg-white border-2 border-dashed border-slate-300 rounded-xl flex items-center justify-center text-[11px] font-mono text-slate-450 italic">
                          Clicking draw on live signature widget...
                        </div>
                      )}

                      {/* File uploads attachment preview */}
                      {fld.type === 'file' && (
                        <div className="mt-1.5 p-4 bg-white border border-dashed border-slate-305 rounded-xl text-center text-xs text-slate-500 flex flex-col items-center justify-center gap-1.5">
                          <Plus className="w-5 h-5 text-indigo-500" />
                          <span>Attach PDF or high resolution receipt assets...</span>
                        </div>
                      )}

                    </div>
                  ))
                )}

                {/* Styled submit button preview */}
                <div className="pt-4 flex justify-start">
                  <button
                    disabled
                    style={{
                      background: theme.buttonStyle === 'filled' ? theme.primaryColor : 'transparent',
                      color: theme.buttonStyle === 'filled' ? '#ffffff' : theme.textColor,
                      borderColor: theme.buttonStyle === 'outline' ? theme.primaryColor : 'transparent',
                      borderWidth: theme.buttonStyle === 'outline' ? '2px' : '0px'
                    }}
                    className={`px-8 py-3.5 text-xs font-extrabold uppercase tracking-widest cursor-not-allowed opacity-90 shadow-md ${
                      theme.borderRadius === 'none' ? 'rounded-none' : theme.borderRadius === 'md' ? 'rounded-lg' : theme.borderRadius === 'lg' ? 'rounded-xl' : 'rounded-full'
                    }`}
                  >
                    Submit Entry
                  </button>
                </div>

              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
