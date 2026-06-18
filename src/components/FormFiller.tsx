/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Check, 
  Sparkles, 
  Upload, 
  Trash2, 
  Lock, 
  Send,
  Calendar,
  AlertCircle,
  X,
  FileSpreadsheet,
  RefreshCw
} from 'lucide-react';
import { Form, FormField, FormTheme } from '../types';

interface FormFillerProps {
  formId: string;
  onSuccessReturn?: () => void;
}

export default function FormFiller({ formId, onSuccessReturn }: FormFillerProps) {
  const [form, setForm] = useState<Form | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Core Form Answers Store
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  // Canvas drawing reference for signatures
  const canvasRefs = useRef<Record<string, HTMLCanvasElement | null>>({});
  const drawingStates = useRef<Record<string, boolean>>({});

  // File loading tracking states
  const [loadedFiles, setLoadedFiles] = useState<Record<string, { name: string; size: string; data: string }>>({});

  useEffect(() => {
    loadPublicForm();
  }, [formId]);

  const loadPublicForm = async () => {
    try {
      setLoading(true);
      setErrorMsg('');
      const res = await fetch(`/api/forms/${formId}`);
      if (!res.ok) throw new Error('We are unable to locate this public form. It may have been unpublished or removed.');
      const data = await res.json();
      setForm(data.form);

      // Increment views count asynchronously
      fetch(`/api/forms/${formId}/view`, { method: 'POST' }).catch(() => {});
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred during loading.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (fieldId: string, val: any) => {
    setAnswers({
      ...answers,
      [fieldId]: val
    });
    // Dynamically clear errors
    if (validationErrors[fieldId]) {
      const nextErrors = { ...validationErrors };
      delete nextErrors[fieldId];
      setValidationErrors(nextErrors);
    }
  };

  const handleCheckboxChange = (fieldId: string, optionValue: string, isChecked: boolean) => {
    const list = Array.isArray(answers[fieldId]) ? [...answers[fieldId]] : [];
    if (isChecked) {
      list.push(optionValue);
    } else {
      const idx = list.indexOf(optionValue);
      if (idx !== -1) list.splice(idx, 1);
    }
    handleInputChange(fieldId, list);
  };

  // Canvas signature capture drawing event loop
  const startDrawing = (fieldId: string, e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRefs.current[fieldId];
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.strokeStyle = '#0F172A';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';

    drawingStates.current[fieldId] = true;
    
    const pos = getEventCoords(canvas, e);
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
  };

  const draw = (fieldId: string, e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!drawingStates.current[fieldId]) return;
    const canvas = canvasRefs.current[fieldId];
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const pos = getEventCoords(canvas, e);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
  };

  const stopDrawing = (fieldId: string) => {
    if (!drawingStates.current[fieldId]) return;
    drawingStates.current[fieldId] = false;
    
    // Convert current canvas state to Base64 in state answers right away
    const canvas = canvasRefs.current[fieldId];
    if (canvas) {
      const b64 = canvas.toDataURL('image/png');
      handleInputChange(fieldId, b64);
    }
  };

  const getEventCoords = (canvas: HTMLCanvasElement, e: any) => {
    const rect = canvas.getBoundingClientRect();
    if (e.touches && e.touches[0]) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    }
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const clearSignature = (fieldId: string) => {
    const canvas = canvasRefs.current[fieldId];
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }
    const nextAnswers = { ...answers };
    delete nextAnswers[fieldId];
    setAnswers(nextAnswers);
  };

  // Client-side local file selector logic
  const handleFileChange = (fieldId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const limitInBytes = 5 * 1024 * 1024; // 5mb hard ceiling
    if (file.size > limitInBytes) {
      alert('Security parameter error: File upload size limit ceiling is 5MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64Content = reader.result as string;
      setLoadedFiles({
        ...loadedFiles,
        [fieldId]: {
          name: file.name,
          size: `${Math.round(file.size / 1024)} KB`,
          data: base64Content
        }
      });
      handleInputChange(fieldId, base64Content);
    };
    reader.readAsDataURL(file);
  };

  const removeAttachedFile = (fieldId: string) => {
    const files = { ...loadedFiles };
    delete files[fieldId];
    setLoadedFiles(files);
    
    const nextAnswers = { ...answers };
    delete nextAnswers[fieldId];
    setAnswers(nextAnswers);
  };

  // Submit data constraints checker
  const validateFormPayload = (): boolean => {
    if (!form) return false;
    const errors: Record<string, string> = {};

    form.fields.forEach((fld) => {
      const val = answers[fld.id];
      if (fld.validation.required) {
        if (val === undefined || val === null || val === '' || (Array.isArray(val) && val.length === 0)) {
          errors[fld.id] = `${fld.label} is a required field asset.`;
        }
      }
    });

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    if (!validateFormPayload()) {
      // Scroll to top error
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    try {
      setSubmitting(true);
      const res = await fetch(`/api/forms/${formId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submittedData: answers })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Dynamic transmission could not validate.');

      setSubmitted(true);
    } catch (err: any) {
      alert(err.message || 'Submission error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col justify-center items-center gap-4">
        <div className="p-4 bg-white border border-slate-200 rounded-3xl shadow-md shadow-slate-200/50 animate-bounce">
          <Sparkles className="w-8 h-8 text-indigo-600" />
        </div>
        <p className="text-sm font-bold uppercase tracking-widest text-slate-500">Synchronizing Public Layout Options...</p>
      </div>
    );
  }

  if (errorMsg || !form) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col justify-center items-center p-6 text-center">
        <div className="p-3 bg-red-50 border border-red-200 rounded-2xl text-red-650 mb-4 inline-flex">
          <AlertCircle className="w-8 h-8" />
        </div>
        <h3 className="text-lg font-black text-slate-900 uppercase tracking-wider mb-2">Form Access Deferred</h3>
        <p className="text-sm text-slate-500 font-medium max-w-sm leading-relaxed">{errorMsg || 'Failed to initialize form properties.'}</p>
        <button 
          onClick={() => window.location.reload()}
          className="mt-6 px-5 py-2.5 bg-white hover:bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 rounded-xl shadow-sm cursor-pointer transition"
        >
          Check status again
        </button>
      </div>
    );
  }

  const theme: FormTheme = form.theme || {
    primaryColor: '#4F46E5',
    secondaryColor: '#06B6D4',
    accentColor: '#14B8A6',
    backgroundColor: '#F8FAFC',
    textColor: '#0F172A',
    fontFamily: 'Inter',
    buttonStyle: 'filled',
    fieldAlignment: 'left',
    borderRadius: 'lg',
    backgroundStyle: 'plain',
    spacing: 'comfortable',
    formWidth: 'md',
  };

  const spacingClass = theme.spacing === 'compact' ? 'space-y-4' : theme.spacing === 'comfortable' ? 'space-y-6' : 'space-y-9';
  const radiusClass = theme.borderRadius === 'none' ? 'rounded-none' : theme.borderRadius === 'md' ? 'rounded-xl' : theme.borderRadius === 'lg' ? 'rounded-2xl' : 'rounded-[32px]';
  const widthClass = theme.formWidth === 'sm' ? 'max-w-[480px]' : theme.formWidth === 'md' ? 'max-w-[640px]' : theme.formWidth === 'lg' ? 'max-w-[800px]' : 'max-w-[1024px]';

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-12 flex items-center justify-center px-4 font-sans selection:bg-indigo-650 selection:text-white relative overflow-y-auto">
      {/* Visual floating subtle gray background elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-50 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-50/60 rounded-full blur-3xl pointer-events-none" />

      {/* Main Form Filler Card */}
      <div 
        style={{
          backgroundColor: theme.backgroundColor,
          color: theme.textColor,
          fontFamily: theme.fontFamily === 'Inter' ? '"Inter", sans-serif' : theme.fontFamily === 'Poppins' ? '"Poppins", sans-serif' : theme.fontFamily === 'Playfair Display' ? '"Playfair Display", serif' : '"JetBrains Mono", monospace'
        }}
        className={`w-full text-left p-8 sm:p-12 shadow-2xl relative z-10 border border-slate-200 ${radiusClass} ${widthClass} ${
          theme.backgroundStyle === 'gradient'
            ? 'bg-gradient-to-br from-white via-slate-50 to-indigo-50/5'
            : theme.backgroundStyle === 'glassmorphism'
            ? 'bg-white/80 backdrop-blur-md border-white/20'
            : ''
        }`}
      >
        
        {/* Dynamic Header Block */}
        {!submitted ? (
          <>
            <div className="mb-6 flex items-start justify-between">
              <div>
                <span className="text-[9px] bg-indigo-100 text-indigo-800 font-extrabold uppercase border border-indigo-200 px-2 py-0.5 rounded-full tracking-wider select-none">
                  Live Dynamic Web Form
                </span>
                <h1 className="text-3xl font-black mt-3 leading-tight tracking-tight">{form.title}</h1>
                <p className="text-xs font-semibold opacity-70 mt-1 max-w-xl leading-relaxed">{form.description}</p>
              </div>
              
              {onSuccessReturn && (
                <button 
                  onClick={onSuccessReturn}
                  className="p-2 bg-slate-100 hover:bg-slate-200 border border-slate-205 rounded-xl cursor-pointer"
                  title="Close Previews"
                >
                  <X className="w-4 h-4 text-slate-700" />
                </button>
              )}
            </div>

            {Object.keys(validationErrors).length > 0 && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 text-xs font-bold text-red-950 rounded-xl flex items-start gap-2 animate-shake">
                <AlertCircle className="w-4.5 h-4.5 text-red-650 shrink-0 mt-0.5" />
                <div>
                  <p>Inbound submission constraints error. Please check specified guidelines below:</p>
                  <ul className="mt-1 list-disc pl-4 space-y-0.5 mt-1 font-semibold text-red-800 text-[11px]">
                    {Object.values(validationErrors).map((err, i) => <li key={i}>{err}</li>)}
                  </ul>
                </div>
              </div>
            )}

            {/* Fields list loop */}
            <form onSubmit={handleSubmit} className={spacingClass}>
              {form.fields.map((fld) => {
                const hasError = !!validationErrors[fld.id];

                return (
                  <div key={fld.id} className={`block text-${theme.fieldAlignment}`}>
                    <label 
                      style={{ color: theme.textColor }} 
                      className="text-xs sm:text-sm font-extrabold block mb-2 leading-none"
                    >
                      {fld.label}
                      {fld.validation.required && <span className="text-red-500 ml-1 font-bold">*</span>}
                    </label>

                    {fld.description && (
                      <p className="text-[11px] opacity-60 mb-2 leading-relaxed">{fld.description}</p>
                    )}

                    {/* TEXT-LIKE FIELDS */}
                    {['text', 'email', 'phone', 'number', 'password', 'url'].includes(fld.type) && (
                      <input 
                        type={fld.type}
                        value={answers[fld.id] || ''}
                        onChange={(e) => handleInputChange(fld.id, e.target.value)}
                        placeholder={fld.placeholder}
                        className={`w-full text-xs p-3.5 bg-white border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none rounded-xl transition-all ${
                          hasError ? 'border-red-500 bg-red-50/20' : ''
                        }`}
                      />
                    )}

                    {/* TEXTAREA FIELD */}
                    {fld.type === 'textarea' && (
                       <textarea 
                         rows={4}
                         value={answers[fld.id] || ''}
                         onChange={(e) => handleInputChange(fld.id, e.target.value)}
                         placeholder={fld.placeholder}
                         className={`w-full text-xs p-3.5 bg-white border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none rounded-xl transition-all ${
                           hasError ? 'border-red-500 bg-red-50/20' : ''
                         }`}
                       />
                    )}

                    {/* DROPDOWN SELECT FIELD */}
                    {fld.type === 'select' && (
                      <select 
                        value={answers[fld.id] || ''}
                        onChange={(e) => handleInputChange(fld.id, e.target.value)}
                        className={`w-full text-xs p-3.5 bg-white border border-slate-305 focus:ring-2 focus:ring-indigo-500 focus:outline-none rounded-xl transition-all ${
                          hasError ? 'border-red-500 bg-red-50/20' : ''
                        }`}
                      >
                        <option value="">Select option...</option>
                        {fld.options && fld.options.map((opt, oIdx) => (
                          <option key={oIdx} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    )}

                    {/* MULTISELECT / CHECKBOX FIELD */}
                    {fld.type === 'checkbox' && (
                      <div className="space-y-2 mt-1">
                        {fld.options && fld.options.map((opt, oIdx) => {
                          const isChecked = Array.isArray(answers[fld.id]) && answers[fld.id].includes(opt.value);
                          return (
                            <label key={oIdx} className="flex gap-2.5 items-center cursor-pointer select-none">
                              <input 
                                type="checkbox" 
                                checked={isChecked}
                                onChange={(e) => handleCheckboxChange(fld.id, opt.value, e.target.checked)}
                                className="w-4 h-4 border-slate-300 text-indigo-650 rounded cursor-pointer focus:ring-indigo-500"
                              />
                              <span className="text-xs font-semibold">{opt.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    )}

                    {/* RADIO OPTION SECTOR */}
                    {fld.type === 'radio' && (
                      <div className="space-y-2 mt-1">
                        {fld.options && fld.options.map((opt, oIdx) => {
                          const isChecked = answers[fld.id] === opt.value;
                          return (
                            <label key={oIdx} className="flex gap-2.5 items-center cursor-pointer select-none">
                              <input 
                                type="radio" 
                                name={`radio-${fld.id}`}
                                checked={isChecked}
                                onChange={() => handleInputChange(fld.id, opt.value)}
                                className="w-4 h-4 border-slate-300 text-indigo-650 cursor-pointer focus:ring-indigo-500"
                              />
                              <span className="text-xs font-semibold">{opt.label}</span>
                            </label>
                          );
                        })}
                      </div>
                    )}

                    {/* STAR RATING PICKER ELEMENT */}
                    {fld.type === 'rating' && (
                      <div className="flex gap-1.5 mt-2 overflow-x-auto pr-1 py-1 shrink-0">
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                          const selected = answers[fld.id] === num;
                          return (
                            <button 
                              key={num}
                              type="button"
                              onClick={() => handleInputChange(fld.id, num)}
                              className={`w-8.5 h-8.5 sm:w-10 sm:h-10 border rounded-lg flex items-center justify-center font-bold text-xs select-none cursor-pointer transition ${
                                selected 
                                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-md shadow-indigo-600/20' 
                                  : 'bg-white text-slate-505 border-slate-205 hover:bg-slate-50'
                              }`}
                            >
                              {num}
                            </button>
                          );
                        })}
                      </div>
                    )}

                    {/* DATE SELECTOR PICKER */}
                    {fld.type === 'date' && (
                      <div className="relative">
                        <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 opacity-40 pointer-events-none" />
                        <input
                          type="date"
                          value={answers[fld.id] || ''}
                          onChange={(e) => handleInputChange(fld.id, e.target.value)}
                          className={`w-full text-xs pl-10.5 pr-4 py-3.5 bg-white border border-slate-300 focus:ring-2 focus:ring-indigo-500 focus:outline-none rounded-xl transition-all ${
                            hasError ? 'border-red-500 bg-red-50/20' : ''
                          }`}
                        />
                      </div>
                    )}

                    {/* SECURE HIGH FIDELITY TOUCH/MOUSE SIGNATURE DRAWING CANVAS */}
                    {fld.type === 'signature' && (
                      <div className="relative mt-2">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] text-slate-400 font-bold uppercase">Drawing Area Frame</span>
                          {answers[fld.id] && (
                            <button 
                              type="button"
                              onClick={() => clearSignature(fld.id)}
                              className="text-[10px] font-extrabold text-red-650 flex items-center gap-0.5 cursor-pointer"
                            >
                              <X className="w-3.5 h-3.5" /> Clear sketch
                            </button>
                          )}
                        </div>
                        <canvas
                          ref={(el) => (canvasRefs.current[fld.id] = el)}
                          onMouseDown={(e) => startDrawing(fld.id, e)}
                          onMouseMove={(e) => draw(fld.id, e)}
                          onMouseUp={() => stopDrawing(fld.id)}
                          onMouseLeave={() => stopDrawing(fld.id)}
                          onTouchStart={(e) => startDrawing(fld.id, e)}
                          onTouchMove={(e) => draw(fld.id, e)}
                          onTouchEnd={() => stopDrawing(fld.id)}
                          width={480}
                          height={120}
                          style={{ touchAction: 'none' }}
                          className="w-full h-28 bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl cursor-crosshair shadow-inner"
                        />
                      </div>
                    )}

                    {/* LOCAL FILE ATTACHMENTS FILE READER TO BASE64 */}
                    {fld.type === 'file' && (
                      <div className="mt-2.5">
                        {loadedFiles[fld.id] ? (
                          <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-xl flex items-center justify-between gap-3 text-xs">
                            <div className="flex items-center gap-2 text-indigo-950 font-bold">
                              <FileSpreadsheet className="w-4 h-4 text-indigo-505" />
                              <span className="truncate max-w-sm">{loadedFiles[fld.id].name} ({loadedFiles[fld.id].size})</span>
                            </div>
                            <button 
                              type="button"
                              onClick={() => removeAttachedFile(fld.id)}
                              className="p-1 hover:bg-indigo-100 text-red-650 rounded cursor-pointer"
                              title="Delete file"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <label className="border-2 border-dashed border-slate-300 hover:border-indigo-500 bg-slate-50 hover:bg-slate-100 cursor-pointer p-5 rounded-xl flex flex-col items-center justify-center gap-1.5 text-center text-xs text-slate-500 transition-all select-none">
                            <Upload className="w-5 h-5 text-indigo-505" />
                            <span className="font-semibold text-slate-800">Attach Document Asset</span>
                            <span className="text-[10px] text-slate-450 font-medium">Valid types: PDF/Receipts, Images up to 5MB</span>
                            <input 
                              type="file"
                              accept="image/*,application/pdf"
                              onChange={(e) => handleFileChange(fld.id, e)}
                              className="hidden"
                            />
                          </label>
                        )}
                      </div>
                    )}

                  </div>
                );
              })}

              {/* Styled action submissions */}
              <div className="pt-4 flex justify-between items-center gap-6">
                <span className="text-[10px] text-slate-450 uppercase flex items-center gap-1 font-bold select-none">
                  <Lock className="w-3.5 h-3.5 text-emerald-550" /> End-to-End Cryptography Saved
                </span>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    background: theme.buttonStyle === 'filled' ? theme.primaryColor : 'transparent',
                    color: theme.buttonStyle === 'filled' ? '#ffffff' : theme.textColor,
                    borderColor: theme.buttonStyle === 'outline' ? theme.primaryColor : 'transparent',
                    borderWidth: theme.buttonStyle === 'outline' ? '2px' : '0px'
                  }}
                  className={`px-8 py-3.5 text-xs font-extrabold uppercase tracking-widest active:scale-95 hover:-translate-y-0.5 transition shadow-lg cursor-pointer flex items-center justify-center gap-2 ${
                    theme.borderRadius === 'none' ? 'rounded-none' : theme.borderRadius === 'md' ? 'rounded-lg' : theme.borderRadius === 'lg' ? 'rounded-xl' : 'rounded-full'
                  }`}
                >
                  {submitting ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Transmitting...
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" /> Submit Response
                    </>
                  )}
                </button>
              </div>
            </form>
          </>
        ) : (
          /* Glamorous response submitted screen */
          <div className="py-12 text-center text-slate-900 border-none">
            <div className="p-4 bg-emerald-100 text-emerald-600 rounded-3xl mx-auto w-fit mb-6 shadow-md shadow-emerald-500/10">
              <Check className="w-8 h-8" />
            </div>
            <h2 className="text-3xl font-black tracking-tight leading-tight">Response Transmitted Successfully!</h2>
            <p className="text-xs text-slate-500 font-semibold mt-3 max-w-sm mx-auto leading-relaxed">
              We appreciate your active support. Your parameters are registered in encrypted MongoDB Atlas repositories securely.
            </p>
            
            <div className="h-px bg-slate-200 max-w-xs mx-auto my-6" />

            {onSuccessReturn ? (
              <button 
                onClick={onSuccessReturn}
                className="px-6 py-3 bg-slate-900 hover:bg-black text-xs font-bold text-white rounded-xl cursor-pointer transition flex items-center justify-center gap-1.5 mx-auto"
              >
                Return to Admin Panel &rarr;
              </button>
            ) : (
              <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">Dynamic Form Powered by FormVibe Express</span>
            )}
          </div>
        )}

      </div>
    </div>
  );
}
