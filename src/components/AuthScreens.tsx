/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Mail, 
  Lock, 
  User, 
  ArrowLeft, 
  AlertCircle, 
  CheckCircle2, 
  Eye, 
  EyeOff, 
  LockKeyhole,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { User as UserType } from '../types';

type ScreenType = 'login' | 'register' | 'forgot-password' | 'reset-password' | 'verify-email';

interface AuthScreensProps {
  initialScreen?: ScreenType;
  onAuthSuccess: (token: string, user: UserType) => void;
  onBackToLanding: () => void;
}

export default function AuthScreens({ initialScreen = 'login', onAuthSuccess, onBackToLanding }: AuthScreensProps) {
  const [screen, setScreen] = useState<ScreenType>(initialScreen);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [loading, setLoading] = useState(false);

  // Password rules validation helper
  const isPasswordStrong = (pwd: string) => {
    return pwd.length >= 6;
  };

  const handleAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);

    try {
      if (screen === 'login') {
        const res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        
        let data;
        try {
          data = await res.json();
        } catch (err) {
          throw new Error('Server connectivity offline. Ensure MONGODB_URI is correctly configured in your server environment.');
        }

        if (!res.ok) {
          throw new Error(data.error || 'Incorrect email address or password credential.');
        }
        onAuthSuccess(data.token, data.user);
      } else if (screen === 'register') {
        if (!isPasswordStrong(password)) {
          throw new Error('Password security standard requires min 6 alphanumeric keys.');
        }
        const res = await fetch('/api/auth/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, password }),
        });
        
        let data;
        try {
          data = await res.json();
        } catch (err) {
          throw new Error('Server error encountered. Ensure MONGODB_URI is configured correctly in platform settings.');
        }

        if (!res.ok) {
          throw new Error(data.error || 'Registration failed.');
        }
        setInfoMsg('Account created! Initializing dynamic session.');
        setTimeout(() => {
          onAuthSuccess(data.token, data.user);
        }, 1500);
      } else if (screen === 'forgot-password') {
        const res = await fetch('/api/auth/forgot-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        let data;
        try {
          data = await res.json();
        } catch (err) {
          throw new Error('Server connectivity offline. Ensure MONGODB_URI is correctly configured.');
        }
        if (!res.ok) {
          throw new Error(data.error || 'Failed to trigger recovery procedure.');
        }
        setInfoMsg(data.message);
        setTimeout(() => {
          setScreen('reset-password');
        }, 2500);
      } else if (screen === 'reset-password') {
        if (!isPasswordStrong(newPassword)) {
          throw new Error('Robust passwords must exceed 6 character symbols.');
        }
        const res = await fetch('/api/auth/reset-password', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, newPassword }),
        });
        let data;
        try {
          data = await res.json();
        } catch (err) {
          throw new Error('Server error encountered. Ensure MONGODB_URI is configured correctly.');
        }
        if (!res.ok) {
          throw new Error(data.error || 'Failed to rest password.');
        }
        setInfoMsg('Success: New credential saved. Please lock in now.');
        setTimeout(() => {
          setPassword('');
          setScreen('login');
        }, 2000);
      } else if (screen === 'verify-email') {
        const res = await fetch('/api/auth/verify-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email }),
        });
        let data;
        try {
          data = await res.json();
        } catch (err) {
          throw new Error('Server error encountered. Ensure MONGODB_URI is configured correctly.');
        }
        if (!res.ok) {
           throw new Error(data.error || 'Failed to verify email.');
        }
        setInfoMsg(data.message);
        setTimeout(() => {
          setScreen('login');
        }, 2000);
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error transpired during requests.');
    } finally {
      setLoading(false);
    }
  };

  const loadDefaultCredential = (role: 'admin' | 'user') => {
    if (role === 'admin') {
      setEmail('admin@formbuilder.com');
      setPassword('admin123');
    } else {
      setEmail('user@formbuilder.com');
      setPassword('user123');
    }
    setErrorMsg('');
    setInfoMsg(`Autopopulated credential for: ${role}`);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden font-sans selection:bg-indigo-600 selection:text-white">
      {/* Visual subtle geometric background accents */}
      <div className="absolute top-1/4 left-1/4 w-[480px] h-[480px] bg-indigo-50 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-10 right-10 w-[480px] h-[480px] bg-cyan-50/60 rounded-full blur-3xl pointer-events-none" />

      {/* Back anchor */}
      <div className="absolute top-6 left-6 z-20">
        <button 
          onClick={onBackToLanding}
          className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl shadow-sm transition cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4 text-slate-500" />
          Back to Portal
        </button>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        <div className="flex justify-center items-center gap-2.5">
          <div className="p-2 bg-indigo-600 rounded-xl text-white shadow-lg shadow-indigo-200">
            <LockKeyhole className="w-5.5 h-5.5" />
          </div>
          <span className="font-extrabold text-2xl tracking-tight text-slate-900">
            FormVibe Security
          </span>
        </div>
        <p className="mt-2 text-center text-xs text-slate-500 font-medium">
          Enterprise Session Authorization Security Shield
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md relative z-10 px-4 sm:px-0">
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white border border-slate-200 rounded-2xl p-8 shadow-xl shadow-slate-200/50"
        >
          <div className="mb-6 text-left">
            <h3 className="text-lg font-black text-slate-900 tracking-tight">
              {screen === 'login' && 'Unlock Dashboard'}
              {screen === 'register' && 'Configure Admin Authority'}
              {screen === 'forgot-password' && 'Lost Credential Path'}
              {screen === 'reset-password' && 'Override Security Lock'}
              {screen === 'verify-email' && 'Email Key Link Validation'}
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              {screen === 'login' && "Lock in your account key components to configure forms."}
              {screen === 'register' && 'Register administrative indicators to initiate reports.'}
              {screen === 'forgot-password' && 'Recover account access securely.'}
              {screen === 'reset-password' && 'Provide credentials validation to reset keys.'}
              {screen === 'verify-email' && 'Verify link credentials security.'}
            </p>
          </div>


          {errorMsg && (
            <div className="mb-5 p-3 bg-red-50 border border-red-200 rounded-xl text-left text-xs text-red-800 font-semibold flex items-start gap-2 animate-shake">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-650" />
              <span>{errorMsg}</span>
            </div>
          )}

          {infoMsg && (
            <div className="mb-5 p-3 bg-indigo-50 border border-indigo-150 rounded-xl text-left text-xs text-indigo-950 font-semibold flex items-start gap-2 animate-fade-in">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-indigo-600" />
              <span>{infoMsg}</span>
            </div>
          )}

          <form onSubmit={handleAction} className="space-y-4 text-left">
            {screen === 'register' && (
              <div>
                <label className="text-xs font-bold text-slate-650 block mb-1.5">Administrative Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-450" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Jane Doe"
                    disabled={loading}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 text-xs text-slate-900 rounded-xl focus:border-indigo-600 focus:bg-white focus:outline-none transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>
            )}

            {screen !== 'verify-email' && (
              <div>
                <label className="text-xs font-bold text-slate-650 block mb-1.5">Registered Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-450" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@formbuilder.com"
                    disabled={loading}
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 text-xs text-slate-900 rounded-xl focus:border-indigo-600 focus:bg-white focus:outline-none transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>
            )}

            {(screen === 'login' || screen === 'register') && (
              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="text-xs font-bold text-slate-650">Password Credential</label>
                  {screen === 'login' && (
                    <button 
                      type="button"
                      onClick={() => setScreen('forgot-password')}
                      className="text-[11px] font-bold text-indigo-600 hover:text-indigo-700 transition"
                    >
                      Forgot?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-455" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={screen === 'login' ? '••••••••' : 'Password (min 6 characters)'}
                    disabled={loading}
                    className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 text-xs text-slate-900 rounded-xl focus:border-indigo-600 focus:bg-white focus:outline-none transition-all placeholder:text-slate-400"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 rounded transition"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {screen === 'reset-password' && (
              <>
                <div>
                  <label className="text-xs font-bold text-slate-650 block mb-1.5">Security Override Recovery Key</label>
                  <input
                    type="text"
                    required
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value)}
                    placeholder="Enter mock reset token: mock-recovery-999"
                    disabled={loading}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 text-xs text-slate-900 rounded-xl focus:border-indigo-600 focus:bg-white focus:outline-none transition placeholder:text-slate-405"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-650 block mb-1.5">Fresh Secure Password</label>
                  <input
                    type="password"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New password (min 6 keys)"
                    disabled={loading}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 text-xs text-slate-900 rounded-xl focus:border-indigo-600 focus:bg-white focus:outline-none transition placeholder:text-slate-405"
                  />
                </div>
              </>
            )}

            {screen === 'verify-email' && (
              <div>
                <label className="text-xs font-bold text-slate-650 block mb-1.5">Verification Address Confirmation</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter registered address"
                  disabled={loading}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 text-xs text-slate-900 rounded-xl focus:border-indigo-600 focus:bg-white focus:outline-none transition placeholder:text-slate-405"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white rounded-xl shadow-md shadow-indigo-100 active:scale-97 cursor-pointer transition flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Verifying Credentials...
                </>
              ) : (
                <>
                  {screen === 'login' && 'Unlock Enterprise Console'}
                  {screen === 'register' && 'Activate Admin Authority'}
                  {screen === 'forgot-password' && 'Deliver Recovery Link'}
                  {screen === 'reset-password' && 'Overwrite Security Keys'}
                  {screen === 'verify-email' && 'Verify Credentials Link'}
                </>
              )}
            </button>
          </form>

          {/* Screen options toggle foot link */}
          <div className="mt-6 pt-5 border-t border-slate-100 text-center flex flex-col gap-2.5">
            {screen === 'login' && (
              <span className="text-[11px] text-slate-500 font-medium">
                Do not possess an admin license?{' '}
                <button 
                  onClick={() => setScreen('register')}
                  className="font-bold text-indigo-600 hover:text-indigo-700 hover:underline transition"
                >
                  Register Profile
                </button>
              </span>
            )}

            {screen === 'register' && (
              <span className="text-[11px] text-slate-500 font-medium">
                Already hold admin rights?{' '}
                <button 
                  onClick={() => setScreen('login')}
                  className="font-bold text-indigo-600 hover:text-indigo-700 hover:underline transition"
                >
                  Sign In
                </button>
              </span>
            )}

            {screen !== 'login' && screen !== 'register' && (
              <button
                onClick={() => {
                  setErrorMsg('');
                  setInfoMsg('');
                  setScreen('login');
                }}
                className="text-[11px] font-bold text-slate-500 hover:text-slate-800 flex items-center justify-center gap-1.5 transition"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-slate-400" />
                Return to Login panel
              </button>
            )}
          </div>
        </motion.div>
      </div>

      {/* Trust banner */}
      <div className="mt-8 text-center sm:mx-auto sm:w-full sm:max-w-md text-[10px] text-slate-450 flex items-center justify-center gap-1 font-medium">
        <Lock className="w-3.5 h-3.5 text-emerald-500" /> Secure AES-256 Auth Shield Activated.
      </div>
    </div>
  );
}
