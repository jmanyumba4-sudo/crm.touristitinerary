import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Clock,
  Eye,
  EyeOff,
  HardDrive,
  KeyRound,
  Lock,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  ShieldCheck,
  User,
} from 'lucide-react';
import { ApiError, apiRequest, warmGasBackend } from '../lib/api';
import { getCrmBasePath, toAgencySlug } from '../lib/agencySlug';
import { validateGenuineEmailClient } from '../lib/emailValidation';
import { validateEmailOnlineClient } from '../lib/liveEmailCheck';
import { validateGenuinePhoneClient } from '../lib/phoneValidation';
import { preloadAllCrmBundles } from '../lib/preloadCrm';
import { useAuth } from '../context/AuthContext';
import { useBranding } from '../context/BrandingContext';
import { useToast } from '../context/ToastContext';

type AuthMode =
  | 'login'
  | 'login_verify_otp'
  | 'register_company'
  | 'verify_otp'
  | 'pending_approval'
  | 'forgot_password';

interface PendingOtpState {
  companyId: string;
  companyName: string;
  email: string;
  phone: string;
  emailSent: boolean;
  phoneSent?: boolean;
}

interface PendingLoginAuthState {
  email: string;
  companyName: string;
}

export const LoginPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') === 'register' ? 'register_company' : 'login';

  const { needsSetup, login, verifyLoginOtp, setupAdmin } = useAuth();
  const { branding } = useBranding();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState<AuthMode>(initialTab);

  useEffect(() => {
    warmGasBackend();
    const timer = window.setTimeout(() => {
      preloadAllCrmBundles();
    }, 40);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (searchParams.get('tab') === 'register' && mode === 'login') {
      setMode('register_company');
    }
  }, [searchParams]); // eslint-disable-line react-hooks/exhaustive-deps

  // Login / Initial Setup fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Company Registration fields
  const [companyName, setCompanyName] = useState('');
  const [ownerName, setOwnerName] = useState('');
  const [companyTagline, setCompanyTagline] = useState('');
  const [companyAddress, setCompanyAddress] = useState('');
  const [cityState, setCityState] = useState('');
  const [driveFolderUrl, setDriveFolderUrl] = useState('');
  const [whatsapp, setWhatsapp] = useState('');

  // OTP Verification & Pending Approval fields
  const [pendingOtp, setPendingOtp] = useState<PendingOtpState | null>(null);
  const [pendingLoginAuth, setPendingLoginAuth] = useState<PendingLoginAuthState | null>(null);
  const [loginOtpCode, setLoginOtpCode] = useState('');
  const [pendingCompanyName, setPendingCompanyName] = useState('');
  const [emailOtp, setEmailOtp] = useState('');
  const [phoneOtp, setPhoneOtp] = useState('');

  // Forgot Password fields
  const [forgotStep, setForgotStep] = useState<'request' | 'reset'>('request');
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleLoginOrSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const emailErr = validateGenuineEmailClient(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }
    setSubmitting(true);
    try {
      const onlineEmailErr = await validateEmailOnlineClient(email);
      if (onlineEmailErr) {
        setError(onlineEmailErr);
        setSubmitting(false);
        return;
      }
      if (needsSetup) {
        if (phone.trim()) {
          const phoneErr = validateGenuinePhoneClient(phone, 'Mobile number');
          if (phoneErr) {
            setError(phoneErr);
            setSubmitting(false);
            return;
          }
        }
        if (password !== confirmPassword) {
          setError('Passwords do not match.');
          setSubmitting(false);
          return;
        }
        const createdAdmin = await setupAdmin({ fullName, email, phone, password });
        showToast('Agency Admin account created! Welcome to Super Travel Agency CRM.');
        navigate(getCrmBasePath(createdAdmin), { replace: true });
      } else {
        const result = await login(email, password);
        if (result.status === 'requires_email_auth') {
          setPendingLoginAuth({
            email: result.email,
            companyName: result.companyName,
          });
          setLoginOtpCode('');
          setMode('login_verify_otp');
          showToast(`Authentication code sent to ${result.email}. Verify email to sign in.`);
        } else {
          const loggedInUser = result.user;
          showToast(`Welcome to ${loggedInUser.company_name || 'Super Travel Agency'} CRM!`);
          navigate(getCrmBasePath(loggedInUser), { replace: true });
        }
      }
    } catch (err) {
      if (err instanceof ApiError && err.status === 403 && err.data.pendingAdminApproval) {
        setPendingCompanyName(String(err.data.companyName || 'Your Business'));
        setMode('pending_approval');
      } else if (
        err instanceof ApiError &&
        err.status === 403 &&
        err.data.needsOtpVerification &&
        err.data.companyId
      ) {
        setPendingOtp({
          companyId: String(err.data.companyId),
          companyName: String(err.data.companyName || ''),
          email: String(err.data.email || email),
          phone: String(err.data.phone || ''),
          emailSent: false,
        });
        setMode('verify_otp');
        setError('Your company registration requires Email OTP verification first.');
      } else {
        setError(err instanceof Error ? err.message : 'Authentication failed.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegisterCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const emailErr = validateGenuineEmailClient(email);
    if (emailErr) {
      setError(emailErr);
      return;
    }
    const phoneErr = validateGenuinePhoneClient(phone, 'Mobile number');
    if (phoneErr) {
      setError(phoneErr);
      return;
    }
    if (whatsapp.trim()) {
      const waErr = validateGenuinePhoneClient(whatsapp, 'WhatsApp number');
      if (waErr) {
        setError(waErr);
        return;
      }
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      const onlineEmailErr = await validateEmailOnlineClient(email);
      if (onlineEmailErr) {
        setError(onlineEmailErr);
        setSubmitting(false);
        return;
      }
      const res = await apiRequest<PendingOtpState>('/api/auth/register-company', {
        method: 'POST',
        body: JSON.stringify({
          companyName,
          ownerName,
          tagline: companyTagline,
          email,
          phone,
          whatsapp: whatsapp || phone,
          address: companyAddress,
          cityState,
          driveFolderUrl,
          password,
        }),
      });
      setPendingOtp(res);
      setEmailOtp('');
      setPhoneOtp('');
      setMode('verify_otp');
      showToast(
        res.phoneSent
          ? 'Verification OTPs sent to your email & mobile!'
          : 'Verification OTP sent to your email inbox!'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Company registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyLoginOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingLoginAuth) return;
    setError('');
    setSubmitting(true);
    try {
      const loggedInUser = await verifyLoginOtp(pendingLoginAuth.email, loginOtpCode.trim());
      showToast(`Email verified! Welcome to ${loggedInUser.company_name || 'Super Travel Agency'} CRM!`);
      navigate(getCrmBasePath(loggedInUser), { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Email authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendLoginOtp = async () => {
    if (!pendingLoginAuth) return;
    setError('');
    setSubmitting(true);
    try {
      await apiRequest('/api/auth/resend-login-otp', {
        method: 'POST',
        body: JSON.stringify({ email: pendingLoginAuth.email }),
      });
      showToast(`Fresh 6-digit login code sent to ${pendingLoginAuth.email}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend login authentication code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingOtp) return;
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest<{ pendingAdminApproval?: boolean; companyName?: string }>(
        '/api/auth/verify-company-otp',
        {
          method: 'POST',
          body: JSON.stringify({
            companyId: pendingOtp.companyId,
            emailOtp: emailOtp.trim(),
            ...(pendingOtp.phoneSent || phoneOtp.trim() ? { phoneOtp: phoneOtp.trim() } : {}),
          }),
        }
      );
      if (res.pendingAdminApproval) {
        setPendingCompanyName(res.companyName || pendingOtp.companyName);
        setMode('pending_approval');
        showToast('OTP Verified! Waiting for Super Admin approval.');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'OTP verification failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (!pendingOtp) return;
    setError('');
    setSubmitting(true);
    try {
      const res = await apiRequest<PendingOtpState>('/api/auth/resend-company-otp', {
        method: 'POST',
        body: JSON.stringify({ companyId: pendingOtp.companyId }),
      });
      setPendingOtp(res);
      showToast('Fresh OTP codes generated.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend OTP.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleOpenForgotPassword = () => {
    setError('');
    setForgotStep('request');
    setResetCode('');
    setNewPassword('');
    setConfirmNewPassword('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setMode('forgot_password');
  };

  const handleForgotPasswordRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetEmail = email.trim().toLowerCase();
    const emailErr = validateGenuineEmailClient(targetEmail);
    if (emailErr) {
      setError(emailErr);
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const onlineEmailErr = await validateEmailOnlineClient(targetEmail);
      if (onlineEmailErr) {
        setError(onlineEmailErr);
        setSubmitting(false);
        return;
      }
      await apiRequest<{ success: boolean; emailSent: boolean }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: targetEmail }),
      });
      setEmail(targetEmail);
      setForgotStep('reset');
      showToast('6-digit reset code sent to your email.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send reset code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendResetCode = async () => {
    const targetEmail = email.trim().toLowerCase();
    if (!targetEmail) return;
    setError('');
    setSubmitting(true);
    try {
      const onlineEmailErr = await validateEmailOnlineClient(targetEmail);
      if (onlineEmailErr) {
        setError(onlineEmailErr);
        setSubmitting(false);
        return;
      }
      await apiRequest<{ success: boolean; emailSent: boolean }>('/api/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: targetEmail }),
      });
      showToast('Fresh 6-digit reset code sent to your email.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not resend reset code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetEmail = email.trim().toLowerCase();
    if (!resetCode.trim() || resetCode.trim().length < 6) {
      setError('Please enter the 6-digit verification code sent to your email.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('New passwords do not match.');
      return;
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setError('Password must be at least 8 characters and include letters and numbers.');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      await apiRequest<{ success: boolean; message?: string }>('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({
          email: targetEmail,
          code: resetCode.trim(),
          newPassword,
        }),
      });
      setPassword('');
      setResetCode('');
      setNewPassword('');
      setConfirmNewPassword('');
      setShowPassword(false);
      setShowConfirmPassword(false);
      setForgotStep('request');
      setMode('login');
      showToast('Password updated successfully! Please sign in with your new password.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not reset password.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-slate-950 via-teal-950 to-slate-900 p-4">
      <div className="w-full max-w-lg mb-3">
        {typeof window !== 'undefined' && window.location.hostname === 'crm-touristitinerary.vercel.app' ? (
          <a
            href="https://touristitinerary.vercel.app/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-300 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Super Travel Website
          </a>
        ) : (
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-300 hover:text-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to Super Travel Website
          </Link>
        )}
      </div>

      <div className="w-full max-w-lg rounded-2xl bg-white p-7 sm:p-8 shadow-2xl border border-slate-200">
        {/* Platform Portal Header */}
        <div className="text-center mb-5">
          <img
            src={branding.logo_data_url || '/images/tourist-itinerary-logo.png'}
            alt="Tourist Itinerary"
            className="mx-auto mb-3 h-16 w-auto max-w-[240px] object-contain"
          />
          <h1 className="text-2xl font-bold text-slate-900">Super Travel Agency</h1>
          <p className="text-xs font-semibold text-teal-700 mt-0.5">Founder: Tafazzul Aman</p>
          <p className="mt-1 text-xs text-slate-500">
            {needsSetup
              ? 'First-Time CRM Setup: Create Your Agency Admin Account'
              : 'CRM Portal Login & Business Listing Registration'}
          </p>
        </div>

        {/* Mode Tabs */}
        {!needsSetup && (mode === 'login' || mode === 'register_company') && (
          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`rounded-lg py-2 text-xs font-bold transition-colors ${
                mode === 'login' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register_company');
                setError('');
              }}
              className={`rounded-lg py-2 text-xs font-bold transition-colors ${
                mode === 'register_company'
                  ? 'bg-white text-teal-800 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Register Business
            </button>
          </div>
        )}

        {needsSetup && (
          <div className="mb-5 rounded-xl bg-teal-50 border border-teal-200 p-3.5 text-xs text-teal-900 flex gap-2.5">
            <ShieldCheck className="w-4 h-4 text-teal-700 shrink-0 mt-0.5" />
            <span>
              Set up the primary Super Admin account for <strong>Super Travel Agency</strong>.
              Password must be at least 8 characters with letters and numbers.
            </span>
          </div>
        )}

        {error && (
          <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {/* SCREEN 1: Login or First-Time Platform Setup */}
        {(needsSetup || mode === 'login') && (
          <form onSubmit={handleLoginOrSetup} className="space-y-4">
            {needsSetup && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Admin Full Name</label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Tafazzul Aman"
                      className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:border-teal-600"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Phone (Optional)</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:border-teal-600"
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@youragency.in"
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:border-teal-600"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-sm font-medium text-slate-700">Password</label>
                {!needsSetup && (
                  <button
                    type="button"
                    onClick={handleOpenForgotPassword}
                    className="text-xs font-semibold text-teal-700 hover:text-teal-900 hover:underline"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete={needsSetup ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-xl border border-slate-300 pl-10 pr-10 py-2.5 text-sm focus:border-teal-600"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {needsSetup && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Confirm Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full rounded-xl border border-slate-300 pl-10 pr-10 py-2.5 text-sm focus:border-teal-600"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl py-2.5 px-4 text-sm font-semibold text-white shadow-sm transition-opacity disabled:opacity-60"
              style={{ backgroundColor: branding.primary_color || '#0f766e' }}
            >
              {submitting
                ? 'Please wait...'
                : needsSetup
                  ? 'Create Super Admin & Enter'
                  : 'Login to Super Travel Agency'}
            </button>
          </form>
        )}

        {/* SCREEN 2: Business Registration */}
        {!needsSetup && mode === 'register_company' && (
          <form onSubmit={handleRegisterCompany} className="space-y-3.5">
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600">
              Submit your company details below. Only your company listing is saved on our platform
              — your clients and quotations stay in your own Google Drive / workspace.
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Company Name *</label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Himalayan Voyages"
                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm"
                  />
                </div>
                <p className="mt-1 text-[11px] font-medium text-teal-700 truncate">
                  CRM URL: crm-touristitinerary.vercel.app/{toAgencySlug(companyName || 'your-agency')}
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Owner Name *</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    required
                    value={ownerName}
                    onChange={(e) => setOwnerName(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Original Gmail / Business Email *
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="yourname@gmail.com"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
                <p className="mt-1 text-[10px] text-slate-500">
                  Temporary/disposable mails blocked. OTP sent via supportitinerary@gmail.com.
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98XXXXXXXX"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">WhatsApp (Optional)</label>
                <input
                  type="tel"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  placeholder="Same as mobile"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">City & State *</label>
                <input
                  required
                  value={cityState}
                  onChange={(e) => setCityState(e.target.value)}
                  placeholder="e.g. Gangtok, Sikkim"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Office Address *</label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  required
                  value={companyAddress}
                  onChange={(e) => setCompanyAddress(e.target.value)}
                  placeholder="Full office address"
                  className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Google Drive Folder Link (Attach Your Storage — Optional now, editable later)
              </label>
              <div className="relative">
                <HardDrive className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                <input
                  type="url"
                  value={driveFolderUrl}
                  onChange={(e) => setDriveFolderUrl(e.target.value)}
                  placeholder="https://drive.google.com/drive/folders/..."
                  className="w-full rounded-xl border border-slate-300 pl-9 pr-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Tagline (Optional)</label>
              <input
                value={companyTagline}
                onChange={(e) => setCompanyTagline(e.target.value)}
                placeholder="Your Holiday Partner"
                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password *</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 chars + number"
                    className="w-full rounded-xl border border-slate-300 pl-3 pr-9 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm Password *</label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full rounded-xl border border-slate-300 pl-3 pr-9 py-2 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-2.5 top-2.5 text-slate-400 hover:text-slate-700"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl py-2.5 px-4 text-sm font-semibold text-white shadow-sm disabled:opacity-60"
              style={{ backgroundColor: branding.primary_color || '#0f766e' }}
            >
              {submitting ? 'Submitting Registration...' : 'Register Business & Verify OTP'}
            </button>
          </form>
        )}

        {/* SCREEN 1B: Mandatory Email Authentication Before Login */}
        {!needsSetup && mode === 'login_verify_otp' && pendingLoginAuth && (
          <form onSubmit={handleVerifyLoginOtp} className="space-y-4">
            <div className="rounded-xl bg-teal-50 border border-teal-200 p-3.5 text-xs text-teal-900 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-teal-700" /> Authenticate Email Before Sign-In
              </p>
              <p>
                A 6-digit login verification code was sent from{' '}
                <strong>supportitinerary@gmail.com</strong> to{' '}
                <strong>{pendingLoginAuth.email}</strong>. Fake or temporary emails cannot enter.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email Authentication Code (6 digits) *
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                autoFocus
                value={loginOtpCode}
                onChange={(e) => setLoginOtpCode(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit code from inbox"
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-center font-mono text-base tracking-widest"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl py-2.5 px-4 text-sm font-semibold text-white shadow-sm disabled:opacity-60"
              style={{ backgroundColor: branding.primary_color || '#0f766e' }}
            >
              {submitting ? 'Authenticating Email...' : 'Verify Email & Sign In'}
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={handleResendLoginOtp}
                disabled={submitting}
                className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Resend Email Code
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setLoginOtpCode('');
                  setError('');
                }}
                className="font-semibold text-slate-500 hover:text-slate-800"
              >
                Back to Sign In
              </button>
            </div>
          </form>
        )}

        {/* SCREEN 3: Real Email & Mobile SMS OTP Verification */}
        {!needsSetup && mode === 'verify_otp' && pendingOtp && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="rounded-xl bg-teal-50 border border-teal-200 p-3.5 text-xs text-teal-900 space-y-1">
              <p className="font-bold flex items-center gap-1.5">
                <KeyRound className="w-4 h-4" /> Verify Agency Account: {pendingOtp.companyName}
              </p>
              <p>
                A 6-digit verification OTP has been sent from{' '}
                <strong>supportitinerary@gmail.com</strong> to <strong>{pendingOtp.email}</strong>.
              </p>
              {pendingOtp.phoneSent ? (
                <p className="text-emerald-800 font-semibold">
                  SMS OTP also sent to mobile <strong>{pendingOtp.phone}</strong>.
                </p>
              ) : (
                <p className="text-[11px] text-amber-800">
                  Mobile SMS OTP ({pendingOtp.phone}) activates automatically once SMS API key
                  (`FAST2SMS_API_KEY` or `TWILIO_*`) is configured on the backend.
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Email OTP (6 digits) *
              </label>
              <input
                type="text"
                inputMode="numeric"
                maxLength={6}
                required
                value={emailOtp}
                onChange={(e) => setEmailOtp(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit OTP from email"
                className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-center font-mono text-base tracking-widest"
              />
            </div>

            {pendingOtp.phoneSent && (
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Mobile SMS OTP (6 digits) *
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={phoneOtp}
                  onChange={(e) => setPhoneOtp(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit SMS OTP"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-center font-mono text-base tracking-widest"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-xl py-2.5 px-4 text-sm font-semibold text-white shadow-sm disabled:opacity-60"
              style={{ backgroundColor: branding.primary_color || '#0f766e' }}
            >
              {submitting ? 'Verifying...' : 'Verify OTP & Submit for Approval'}
            </button>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={submitting}
                className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Resend OTP
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                }}
                className="font-semibold text-slate-500 hover:text-slate-800"
              >
                Back to Sign In
              </button>
            </div>
          </form>
        )}

        {/* SCREEN 4: Waiting for Super Admin Approval */}
        {!needsSetup && mode === 'pending_approval' && (
          <div className="space-y-4 text-center py-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-100 text-amber-700">
              <Clock className="h-7 w-7" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              Wait for Admin to Approve Your Listing
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Your business <strong>{pendingCompanyName || 'registration'}</strong> has been
              submitted and verified. Super Admin (<strong>Tafazzul Aman</strong>) will review and
              approve your listing before you can sign in to{' '}
              <strong>Super Travel Agency</strong>.
            </p>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs text-slate-500">
              Once approved, you can log in with your registered email & password and attach your
              Google Drive workspace.
            </div>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className="w-full rounded-xl border border-slate-300 bg-white py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Back to Sign In
            </button>
          </div>
        )}

        {/* SCREEN 5: Forgot Password & Email Reset Code */}
        {!needsSetup && mode === 'forgot_password' && (
          <div className="space-y-4">
            <div className="rounded-xl bg-teal-50 border border-teal-200 p-3.5 text-xs text-teal-900 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-teal-700" />
                <span>
                  {forgotStep === 'request' ? 'Reset Your CRM Password' : 'Enter Email Code & New Password'}
                </span>
              </div>
              <p>
                {forgotStep === 'request'
                  ? 'Enter your registered agency email address and we will send a 6-digit verification code to your inbox.'
                  : (
                    <>
                      A 6-digit verification code was sent to <strong>{email}</strong>. Enter the code
                      below and choose your new password.
                    </>
                  )}
              </p>
            </div>

            {forgotStep === 'request' ? (
              <form onSubmit={handleForgotPasswordRequest} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Registered Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="owner@agency.com"
                      className="w-full rounded-xl border border-slate-300 pl-10 pr-3.5 py-2.5 text-sm focus:border-teal-600"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl py-2.5 px-4 text-sm font-semibold text-white shadow-sm transition-opacity disabled:opacity-60"
                  style={{ backgroundColor: branding.primary_color || '#0f766e' }}
                >
                  {submitting ? 'Sending Code...' : 'Send Verification Code'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleForgotPasswordReset} className="space-y-3.5">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    6-Digit Email Verification Code *
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    inputMode="numeric"
                    value={resetCode}
                    onChange={(e) => setResetCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="123456"
                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono tracking-widest text-center focus:border-teal-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    New Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 8 chars (letters + numbers)"
                      className="w-full rounded-xl border border-slate-300 pl-10 pr-10 py-2.5 text-sm focus:border-teal-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Confirm New Password *
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      autoComplete="new-password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full rounded-xl border border-slate-300 pl-10 pr-10 py-2.5 text-sm focus:border-teal-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-700"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full rounded-xl py-2.5 px-4 text-sm font-semibold text-white shadow-sm transition-opacity disabled:opacity-60"
                  style={{ backgroundColor: branding.primary_color || '#0f766e' }}
                >
                  {submitting ? 'Updating Password...' : 'Verify Code & Update Password'}
                </button>
              </form>
            )}

            <div className="flex items-center justify-between text-xs pt-1">
              {forgotStep === 'reset' ? (
                <button
                  type="button"
                  onClick={handleResendResetCode}
                  disabled={submitting}
                  className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:underline"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Resend Code
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setForgotStep('request');
                  setError('');
                }}
                className="font-semibold text-slate-500 hover:text-slate-800"
              >
                Back to Sign In
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
