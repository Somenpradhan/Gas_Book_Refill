import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  FileUp,
  Flame,
  KeyRound,
  Lock,
  Search,
  ShieldAlert,
  UserCheck,
  UserPlus,
} from 'lucide-react';
import { BRAND, ROLE_META, ROLES } from '../../config/brand';
import { DEMO_USERS } from '../../mocks/seedData';
import { useAppStore } from '../../store/useAppStore';
import { erpService } from '../../services/apiClient';
import { formatDateTime } from '../../utils/formatters';
import { Button, Card, FeedbackAlert, StatusBadge } from '../../components/ui/Primitives';
import { useToast } from '../../components/ui/ToastProvider';

const loginSchema = z.object({
  role: z.string().min(1, 'Select a portal role'),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
});

const signupSchema = z.object({
  role: z.string().min(1, 'Select an account role'),
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().min(10, 'Enter a valid 10-digit mobile number'),
  state: z.string().min(2, 'Select a state'),
  organization: z.string().optional(),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

const ROLE_LOGIN_DEFAULTS = {
  [ROLES.CUSTOMER]: { email: 'somen@flamego.in', password: 'demo-password' },
  [ROLES.SUPER_ADMIN]: { email: 'admin@vanguardlpg.in', password: 'admin123' },
  [ROLES.DISTRIBUTOR]: { email: 'distributor@vanguardlpg.in', password: 'dist123' },
  [ROLES.ACCOUNTS]: { email: 'accounts@vanguardlpg.in', password: 'acc123' },
  [ROLES.CNF_AGENT]: { email: 'cnf@vanguardlpg.in', password: 'cnf123' },
  [ROLES.DEALER]: { email: 'dealer@vanguardlpg.in', password: 'dealer123' },
};

export function LoginPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { states, loginWithRole, loginWithCredentials, registerDemoAccount, setAuthenticatedUser } = useAppStore();

  const [mode, setMode] = useState('signin');
  const [selectedRole, setSelectedRole] = useState(ROLES.SUPER_ADMIN);
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSuccess, setAuthSuccess] = useState('');

  const {
    register: registerSignIn,
    handleSubmit: handleSignInSubmit,
    setValue: setSignInValue,
    formState: { errors: signInErrors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      role: ROLES.SUPER_ADMIN,
      email: ROLE_LOGIN_DEFAULTS[ROLES.SUPER_ADMIN].email,
      password: ROLE_LOGIN_DEFAULTS[ROLES.SUPER_ADMIN].password,
    },
  });

  const {
    register: registerSignUp,
    handleSubmit: handleSignUpSubmit,
    setValue: setSignUpValue,
    formState: { errors: signUpErrors },
  } = useForm({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      role: ROLES.CUSTOMER,
      fullName: '',
      email: '',
      phone: '',
      state: 'Odisha',
      organization: '',
      password: '',
    },
  });

  const handleRoleChange = (nextRole) => {
    setSelectedRole(nextRole);
    setAuthError('');
    setSignInValue('role', nextRole);
    setSignUpValue('role', nextRole);
    const creds = ROLE_LOGIN_DEFAULTS[nextRole];
    if (creds) {
      setSignInValue('email', creds.email, { shouldValidate: false });
      setSignInValue('password', creds.password, { shouldValidate: false });
    }
  };

  const onSignIn = async (values) => {
    setAuthError('');
    setAuthSuccess('');
    const targetRole = values.role || selectedRole;

    if (erpService.isSupabaseMode() || (!erpService.isMockMode() && targetRole !== ROLES.CUSTOMER)) {
      setIsSubmitting(true);
      try {
        const { user } = await erpService.login({
          email: values.email.trim(),
          password: values.password,
        });
        setAuthenticatedUser(user);
        toast.success(`Signed in as ${ROLE_META[user.role]?.label || user.role}`, `Welcome back, ${user.name}`);
        navigate(ROLE_META[user.role]?.homePath || '/');
      } catch (err) {
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          'Authentication failed. Ensure your Supabase credentials or backend Express server are configured.';
        setAuthError(msg);
      } finally {
        setIsSubmitting(false);
      }
      return;
    }

    const matchedByEmail = loginWithCredentials(values.email);
    if (matchedByEmail) {
      toast.success(`Signed in as ${ROLE_META[matchedByEmail.role].label}`, `Welcome back, ${matchedByEmail.name}`);
      navigate(ROLE_META[matchedByEmail.role].homePath);
      return;
    }
    const roleUser = loginWithRole(targetRole);
    if (!roleUser) {
      setAuthError('Unable to sign in with the selected role.');
      return;
    }
    toast.success(`Signed in as ${ROLE_META[roleUser.role].label}`, `Welcome, ${roleUser.name}`);
    navigate(ROLE_META[roleUser.role].homePath);
  };

  const onSignUp = async (values) => {
    setAuthError('');
    setAuthSuccess('');
    setIsSubmitting(true);
    try {
      const result = await erpService.signUp({
        fullName: values.fullName,
        email: values.email,
        phone: values.phone,
        state: values.state,
        role: values.role || selectedRole,
        organization: values.organization,
        password: values.password,
      });

      if (result.requiresEmailVerification) {
        setAuthSuccess(`Verification email sent to ${result.email}. Confirm your inbox, then sign in.`);
        toast.info('Verify Your Email', `Confirmation link sent to ${result.email}.`);
        setMode('signin');
        return;
      }

      if (result.user) {
        setAuthenticatedUser(result.user);
        toast.success(
          `${ROLE_META[result.user.role]?.label || 'Account'} Created`,
          `Signed in as ${result.user.name}`
        );
        navigate(ROLE_META[result.user.role]?.homePath || '/');
      }
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || 'Could not create account.';
      setAuthError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeRoleMeta = ROLE_META[selectedRole];

  return (
    <div className="bg-gradient-to-b from-[#FDF7F1] to-white py-8 sm:py-12 px-4 sm:px-6">
      <div className="max-w-[1240px] mx-auto">
        <div className="bg-white border border-orange-100/90 rounded-3xl shadow-elevated overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Hand Side: Clean LPG Gas Refilling Image */}
          <div className="lg:col-span-6 relative min-h-[240px] sm:min-h-[300px] lg:min-h-[680px] bg-slate-100">
            <img
              src="/images/bottling-plant.jpg"
              alt="Automated LPG cylinder gas refilling carousel plant"
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
          </div>

          {/* Right Hand Side: Unified Login / Sign Up + Gas Refilling Cylinder Visual */}
          <div className="lg:col-span-6 p-6 sm:p-8 lg:p-10 flex flex-col justify-center">
            {/* Gas Refilling Header Card on Right Side */}
            <div className="relative rounded-2xl overflow-hidden border border-orange-100 mb-6 bg-[#FDF7F1]">
              <img
                src="/images/flamego-hero-premium.jpg"
                alt="FlameGo domestic LPG gas cylinder"
                className="w-full h-36 sm:h-44 object-cover object-[80%_center]"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#FDF7F1] via-[#FDF7F1]/90 via-52% to-transparent flex items-center px-5 sm:px-6">
                <div className="space-y-1">
                  <span className="text-[11px] font-bold uppercase tracking-widest text-[#EA580C]">
                    Unified Access Portal
                  </span>
                  <h1 className="text-2xl sm:text-[1.75rem] font-extrabold text-[#172033] font-heading leading-tight">
                    {mode === 'signin' ? `Sign in to ${BRAND.shortName}` : `Create ${BRAND.shortName} Account`}
                  </h1>
                  <p className="text-xs sm:text-sm text-slate-600">
                    Access all 6 connected gas refilling portals
                  </p>
                </div>
              </div>
            </div>

          {/* Mode Toggle: Sign In / Sign Up */}
          <div className="grid grid-cols-2 p-1 rounded-full bg-[#FDF7F1] border border-orange-100 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setAuthError('');
              }}
              className={`py-2 rounded-full text-xs sm:text-sm font-semibold transition-all inline-flex items-center justify-center gap-1.5 ${
                mode === 'signin'
                  ? 'bg-gradient-to-r from-[#FB923C] to-[#EA580C] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#172033]'
              }`}
            >
              <Lock className="w-3.5 h-3.5" />
              <span>Sign In</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setAuthError('');
              }}
              className={`py-2 rounded-full text-xs sm:text-sm font-semibold transition-all inline-flex items-center justify-center gap-1.5 ${
                mode === 'signup'
                  ? 'bg-gradient-to-r from-[#FB923C] to-[#EA580C] text-white shadow-sm'
                  : 'text-slate-600 hover:text-[#172033]'
              }`}
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>Sign Up</span>
            </button>
          </div>

          {/* Role / Portal Selector (6 Connected Portals inside this single page) */}
          <div className="mb-5 space-y-2">
            <label htmlFor="portal-role-select" className="text-xs font-bold text-[#172033] block">
              Select Portal / Role
            </label>
            <select
              id="portal-role-select"
              value={selectedRole}
              onChange={(e) => handleRoleChange(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm font-semibold text-[#172033] border border-slate-200 rounded-xl bg-slate-50/70 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EA580C]/25 focus:border-[#EA580C]"
            >
              {Object.entries(ROLE_META).map(([roleKey, meta]) => (
                <option key={roleKey} value={roleKey}>
                  {meta.label} Portal
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-500 leading-relaxed px-0.5">
              {activeRoleMeta?.description}
            </p>
            <p className="text-[10px] font-semibold text-emerald-700 px-0.5">
              {erpService.isSupabaseMode()
                ? 'Auth Provider: Supabase JWT + Express Role Guard'
                : 'Auth Provider: Express JWT + Role Guard (add Supabase keys in .env to enable Supabase Auth)'}
            </p>
          </div>

          {authSuccess && (
            <div className="mb-4">
              <FeedbackAlert type="success" title="Check Your Email" message={authSuccess} />
            </div>
          )}

          {authError && (
            <div className="mb-4">
              <FeedbackAlert type="error" title="Authentication Failed" message={authError} />
            </div>
          )}

          {mode === 'signin' ? (
            <form onSubmit={handleSignInSubmit(onSignIn)} className="space-y-4">
              <input type="hidden" {...registerSignIn('role')} />
              <div>
                <label className="text-xs font-bold text-[#172033] block mb-1.5">Email Address</label>
                <input
                  {...registerSignIn('email')}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EA580C]/25 focus:border-[#EA580C]"
                  placeholder="name@company.in"
                />
                {signInErrors.email && (
                  <p className="text-xs text-status-danger mt-1">{signInErrors.email.message}</p>
                )}
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-[#172033]">Password</label>
                  <Link to="/forgot-password" className="text-xs font-semibold text-[#EA580C] hover:underline">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    {...registerSignIn('password')}
                    className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EA580C]/25 focus:border-[#EA580C]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {signInErrors.password && (
                  <p className="text-xs text-status-danger mt-1">{signInErrors.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] disabled:opacity-60 text-white font-semibold text-sm shadow-md transition-all inline-flex items-center justify-center gap-2"
              >
                <span>{isSubmitting ? 'Signing in...' : `Sign In to ${activeRoleMeta?.shortLabel} Portal`}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignUpSubmit(onSignUp)} className="space-y-4">
              <input type="hidden" {...registerSignUp('role')} />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-bold text-[#172033] block mb-1">Full Name</label>
                  <input
                    {...registerSignUp('fullName')}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EA580C]/25 focus:border-[#EA580C]"
                    placeholder="Somen Pradhan"
                  />
                  {signUpErrors.fullName && (
                    <p className="text-xs text-status-danger mt-1">{signUpErrors.fullName.message}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-bold text-[#172033] block mb-1">Mobile Number</label>
                  <input
                    {...registerSignUp('phone')}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EA580C]/25 focus:border-[#EA580C]"
                    placeholder="+91 98610 22310"
                  />
                  {signUpErrors.phone && (
                    <p className="text-xs text-status-danger mt-1">{signUpErrors.phone.message}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-bold text-[#172033] block mb-1">Email Address</label>
                  <input
                    {...registerSignUp('email')}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EA580C]/25 focus:border-[#EA580C]"
                    placeholder="you@domain.in"
                  />
                  {signUpErrors.email && (
                    <p className="text-xs text-status-danger mt-1">{signUpErrors.email.message}</p>
                  )}
                </div>
                <div>
                  <label className="text-xs font-bold text-[#172033] block mb-1">State / Zone</label>
                  <select
                    {...registerSignUp('state')}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EA580C]/25 focus:border-[#EA580C]"
                  >
                    {states.filter((s) => s.active).map((s) => (
                      <option key={s.code} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {selectedRole !== ROLES.CUSTOMER && (
                <div>
                  <label className="text-xs font-bold text-[#172033] block mb-1">
                    Business / Entity Name (Optional)
                  </label>
                  <input
                    {...registerSignUp('organization')}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EA580C]/25 focus:border-[#EA580C]"
                    placeholder="e.g. Kalinga LPG Enterprises"
                  />
                </div>
              )}

              <div>
                <label className="text-xs font-bold text-[#172033] block mb-1">Create Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    {...registerSignUp('password')}
                    className="w-full pl-3.5 pr-10 py-2.5 text-sm border border-slate-200 rounded-xl bg-slate-50/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#EA580C]/25 focus:border-[#EA580C]"
                    placeholder="Minimum 6 characters"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {signUpErrors.password && (
                  <p className="text-xs text-status-danger mt-1">{signUpErrors.password.message}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3 rounded-full bg-gradient-to-r from-[#FB923C] to-[#EA580C] hover:from-[#EA580C] hover:to-[#C2410C] disabled:opacity-60 text-white font-semibold text-sm shadow-md transition-all inline-flex items-center justify-center gap-2"
              >
                <span>{isSubmitting ? 'Creating account...' : `Create Account & Enter ${activeRoleMeta?.shortLabel} Portal`}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {/* Footer Links */}
          <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-slate-500">New distribution partner KYC?</span>
            <Link to="/register" className="font-semibold text-[#EA580C] hover:underline">
              Apply for Distributor Registration →
            </Link>
          </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState('');

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <Card className="p-6 sm:p-8 space-y-4">
        <div className="w-10 h-10 rounded-lg bg-orange-50 text-industrial-orange flex items-center justify-center">
          <KeyRound className="w-5 h-5" />
        </div>
        <h1 className="text-xl font-bold text-navy-900 font-heading">Reset ERP Password</h1>
        <p className="text-xs text-ink-secondary">
          Enter your registered corporate email. In this frontend demo, you can proceed straight to the password reset preview.
        </p>

        {sent ? (
          <div className="space-y-4">
            <FeedbackAlert
              type="success"
              title="Reset Link Dispatched (Simulated)"
              message={`Instructions sent to ${email}.`}
            />
            <Link
              to="/reset-password"
              className="block w-full text-center px-4 py-2.5 rounded-md bg-navy-900 text-white text-sm font-semibold"
            >
              Continue to Reset Password Form
            </Link>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (email) setSent(true);
            }}
            className="space-y-4"
          >
            <div>
              <label className="text-xs font-semibold block mb-1">Registered Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
                placeholder="satyajit@odishaenergy.in"
              />
            </div>
            <Button type="submit" variant="accent" className="w-full">
              Send Reset Instructions
            </Button>
          </form>
        )}

        <Link to="/login" className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-navy-900">
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Login
        </Link>
      </Card>
    </div>
  );
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const [pw, setPw] = useState('');
  const [confirm, setConfirm] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (pw.length < 6 || pw !== confirm) {
      toast.error('Validation Error', 'Passwords must match and be at least 6 characters.');
      return;
    }
    toast.success('Password Updated (Demo)', 'You may now sign in with your updated credentials.');
    navigate('/login');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <Card className="p-6 sm:p-8 space-y-4">
        <h1 className="text-xl font-bold text-navy-900 font-heading">Set New Password</h1>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-xs font-semibold block mb-1">New Password</label>
            <input
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
              placeholder="Minimum 6 characters"
            />
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">Confirm Password</label>
            <input
              type="password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
            />
          </div>
          <Button type="submit" variant="primary" className="w-full">
            Save New Password
          </Button>
        </form>
      </Card>
    </div>
  );
}

const registrationSchema = z.object({
  businessName: z.string().min(3, 'Business name is required'),
  ownerName: z.string().min(3, 'Full name is required'),
  email: z.string().email('Valid email required'),
  phone: z.string().min(10, 'Valid phone number required'),
  state: z.string().min(2, 'State is required'),
  district: z.string().min(2, 'District is required'),
  city: z.string().min(2, 'City is required'),
  postalCode: z.string().min(6, 'Valid 6-digit PIN code required'),
  address: z.string().min(10, 'Full business address required'),
  gstin: z.string().min(15, '15-character GSTIN required'),
  pan: z.string().min(10, '10-character PAN required'),
  pesoLicense: z.string().min(5, 'PESO storage license reference required'),
});

export function RegisterDistributorPage() {
  const { states, submitRegistration } = useAppStore();
  const toast = useToast();
  const [step, setStep] = useState(1);
  const [docs, setDocs] = useState([
    { name: 'GST_Registration_Certificate.pdf', size: '440 KB', verified: false },
    { name: 'PESO_Explosive_Storage_License.pdf', size: '1.2 MB', verified: false },
  ]);
  const [submittedRef, setSubmittedRef] = useState(null);

  const {
    register,
    handleSubmit,
    watch,
    trigger,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registrationSchema),
    defaultValues: {
      state: 'Odisha',
      district: 'Khordha',
    },
  });

  const selectedStateName = watch('state');
  const activeStateObj = states.find((s) => s.name === selectedStateName);

  const handleNext = async () => {
    const fieldsByStep = {
      1: ['businessName', 'gstin', 'pan', 'pesoLicense'],
      2: ['ownerName', 'email', 'phone'],
      3: ['state', 'district', 'city', 'postalCode', 'address'],
    };
    const valid = await trigger(fieldsByStep[step]);
    if (valid) setStep((s) => s + 1);
  };

  const handleFileAdd = (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    const mapped = files.map((f) => ({
      name: f.name,
      size: `${Math.max(12, Math.round(f.size / 1024))} KB`,
      verified: false,
    }));
    setDocs((prev) => [...prev, ...mapped]);
  };

  const onSubmit = (values) => {
    const created = submitRegistration({
      ...values,
      documents: docs,
    });
    setSubmittedRef(created);
    toast.success('Application Submitted', `Tracking Reference: ${created.referenceId}`);
  };

  if (submittedRef) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-12">
        <Card className="p-8 text-center space-y-4">
          <div className="w-14 h-14 rounded-full bg-emerald-50 text-status-success border border-emerald-200 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-extrabold text-navy-900 font-heading">
            Distributor Registration Submitted
          </h1>
          <p className="text-sm text-ink-secondary">
            Your application for <strong>{submittedRef.businessName}</strong> is now queued for Super Admin verification.
          </p>
          <div className="bg-slate-50 border border-surface-border rounded-lg p-4 max-w-sm mx-auto">
            <p className="text-xs text-ink-secondary uppercase tracking-wider">Registration Reference</p>
            <p className="text-2xl font-bold font-mono text-navy-900 mt-1">{submittedRef.referenceId}</p>
            <div className="mt-2">
              <StatusBadge status={submittedRef.status} />
            </div>
          </div>
          <p className="text-xs text-ink-secondary">
            Tip: Switch to the <strong>Super Admin</strong> portal under Demo Login to approve this application and issue a unique <code className="font-mono">DIST-XX-2026-XXXX</code> ID!
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              to={`/registration-status?ref=${submittedRef.referenceId}`}
              className="px-4 py-2.5 rounded-md bg-navy-900 text-white text-sm font-semibold"
            >
              Track Reference Status
            </Link>
            <Link
              to="/login"
              className="px-4 py-2.5 rounded-md border border-surface-border text-sm font-semibold text-navy-900"
            >
              Go to Admin / Login
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-widest text-industrial-orange">Partner Onboarding</p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900 font-heading mt-1">
          Distributor Registration Form
        </h1>
        <p className="text-sm text-ink-secondary mt-1">
          Complete all 4 verification stages to receive your unique tracking reference.
        </p>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-4 gap-2 mb-6">
        {['Business KYC', 'Contact Person', 'Territory', 'Documents'].map((label, idx) => {
          const num = idx + 1;
          const active = step === num;
          const done = step > num;
          return (
            <div
              key={label}
              className={`p-2.5 rounded-md border text-xs font-semibold ${
                active
                  ? 'bg-navy-900 text-white border-navy-900'
                  : done
                  ? 'bg-emerald-50 text-status-success border-emerald-200'
                  : 'bg-white text-ink-secondary border-surface-border'
              }`}
            >
              <span className="block text-[10px] opacity-80">STEP 0{num}</span>
              <span className="truncate block">{label}</span>
            </div>
          );
        })}
      </div>

      <Card className="p-6 sm:p-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-navy-900 font-heading">1. Business &amp; Statutory Details</h2>
              <div>
                <label className="text-xs font-semibold block mb-1">Registered Business Name</label>
                <input
                  {...register('businessName')}
                  className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
                  placeholder="e.g. Kalinga LPG Enterprises Pvt. Ltd."
                />
                {errors.businessName && <p className="text-xs text-status-danger mt-1">{errors.businessName.message}</p>}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold block mb-1">GSTIN (15 characters)</label>
                  <input
                    {...register('gstin')}
                    className="w-full px-3 py-2 text-sm border border-surface-border rounded-md uppercase"
                    placeholder="21AABCK4512D1Z8"
                  />
                  {errors.gstin && <p className="text-xs text-status-danger mt-1">{errors.gstin.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Business PAN</label>
                  <input
                    {...register('pan')}
                    className="w-full px-3 py-2 text-sm border border-surface-border rounded-md uppercase"
                    placeholder="AABCK4512D"
                  />
                  {errors.pan && <p className="text-xs text-status-danger mt-1">{errors.pan.message}</p>}
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold block mb-1">PESO LPG Storage License No.</label>
                <input
                  {...register('pesoLicense')}
                  className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
                  placeholder="PESO/OD/2026/0412"
                />
                {errors.pesoLicense && <p className="text-xs text-status-danger mt-1">{errors.pesoLicense.message}</p>}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-navy-900 font-heading">2. Authorized Signatory &amp; Contact</h2>
              <div>
                <label className="text-xs font-semibold block mb-1">Full Name (Director / Proprietor)</label>
                <input
                  {...register('ownerName')}
                  className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
                  placeholder="Subrat Mohapatra"
                />
                {errors.ownerName && <p className="text-xs text-status-danger mt-1">{errors.ownerName.message}</p>}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold block mb-1">Official Email</label>
                  <input
                    {...register('email')}
                    className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
                    placeholder="ops@kalingalpg.in"
                  />
                  {errors.email && <p className="text-xs text-status-danger mt-1">{errors.email.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Mobile Number</label>
                  <input
                    {...register('phone')}
                    className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
                    placeholder="+91 94370 11223"
                  />
                  {errors.phone && <p className="text-xs text-status-danger mt-1">{errors.phone.message}</p>}
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-navy-900 font-heading">3. State, District &amp; Depot Address</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold block mb-1">State</label>
                  <select
                    {...register('state')}
                    className="w-full px-3 py-2 text-sm border border-surface-border rounded-md bg-white"
                  >
                    {states.filter((s) => s.active).map((s) => (
                      <option key={s.code} value={s.name}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                  {errors.state && <p className="text-xs text-status-danger mt-1">{errors.state.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">District</label>
                  <input
                    {...register('district')}
                    list="district-suggestions"
                    className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
                    placeholder="Select or type district"
                  />
                  <datalist id="district-suggestions">
                    {(activeStateObj?.districts || []).map((d) => (
                      <option key={d} value={d} />
                    ))}
                  </datalist>
                  {errors.district && <p className="text-xs text-status-danger mt-1">{errors.district.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold block mb-1">City / Town</label>
                  <input
                    {...register('city')}
                    className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
                    placeholder="Bhubaneswar"
                  />
                  {errors.city && <p className="text-xs text-status-danger mt-1">{errors.city.message}</p>}
                </div>
                <div>
                  <label className="text-xs font-semibold block mb-1">Postal Code</label>
                  <input
                    {...register('postalCode')}
                    className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
                    placeholder="751024"
                  />
                  {errors.postalCode && <p className="text-xs text-status-danger mt-1">{errors.postalCode.message}</p>}
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold block mb-1">Godown / Office Full Address</label>
                <textarea
                  {...register('address')}
                  rows={3}
                  className="w-full px-3 py-2 text-sm border border-surface-border rounded-md"
                  placeholder="Plot / Industrial Estate, Road, Landmark..."
                />
                {errors.address && <p className="text-xs text-status-danger mt-1">{errors.address.message}</p>}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-base font-bold text-navy-900 font-heading">4. Verification Document Uploads</h2>
              <p className="text-xs text-ink-secondary">
                Attach GST certificate, PESO godown license, and incorporation proof (simulated upload metadata for frontend demo).
              </p>

              <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-300 rounded-lg bg-slate-50 cursor-pointer hover:border-industrial-orange">
                <FileUp className="w-6 h-6 text-industrial-orange mb-2" />
                <span className="text-xs font-semibold text-navy-900">Click to attach additional KYC PDFs or images</span>
                <input type="file" multiple className="hidden" onChange={handleFileAdd} />
              </label>

              <div className="space-y-2">
                {docs.map((doc, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between px-3 py-2 rounded border border-surface-border bg-white text-xs"
                  >
                    <span className="font-medium text-navy-900">{doc.name}</span>
                    <span className="text-ink-secondary tabular-nums">{doc.size}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-surface-border flex items-center justify-between">
            {step > 1 ? (
              <Button variant="secondary" onClick={() => setStep((s) => s - 1)}>
                <ArrowLeft className="w-4 h-4" /> Previous
              </Button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <Button variant="primary" onClick={handleNext}>
                Continue <ArrowRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button type="submit" variant="accent">
                <UserCheck className="w-4 h-4" /> Submit Registration
              </Button>
            )}
          </div>
        </form>
      </Card>
    </div>
  );
}

export function RegistrationStatusPage() {
  const { registrations } = useAppStore();
  const params = new URLSearchParams(window.location.search);
  const [query, setQuery] = useState(params.get('ref') || 'REG-2026-8841');
  const [searchTerm, setSearchTerm] = useState(params.get('ref') || 'REG-2026-8841');

  const match = registrations.find(
    (r) => r.referenceId.toLowerCase() === searchTerm.trim().toLowerCase()
  );

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-widest text-industrial-orange">Application Tracker</p>
        <h1 className="text-3xl font-extrabold text-navy-900 font-heading mt-1">
          Distributor Registration Status
        </h1>
        <p className="text-sm text-ink-secondary mt-1">
          Enter your registration reference ID to check KYC review and Distributor ID issuance.
        </p>
      </div>

      <Card className="p-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSearchTerm(query);
          }}
          className="flex flex-col sm:flex-row gap-3"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. REG-2026-8841"
              className="w-full pl-9 pr-3 py-2.5 text-sm border border-surface-border rounded-md font-mono"
            />
          </div>
          <Button type="submit" variant="primary">
            Verify Reference
          </Button>
        </form>

        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-ink-secondary">
          <span>Quick demo lookups:</span>
          {registrations.slice(0, 4).map((r) => (
            <button
              key={r.referenceId}
              type="button"
              onClick={() => {
                setQuery(r.referenceId);
                setSearchTerm(r.referenceId);
              }}
              className="px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 font-mono text-navy-900"
            >
              {r.referenceId}
            </button>
          ))}
        </div>
      </Card>

      {match ? (
        <Card className="p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-surface-border pb-4">
            <div>
              <p className="text-xs text-ink-secondary font-mono">{match.referenceId}</p>
              <h2 className="text-xl font-bold text-navy-900 font-heading">{match.businessName}</h2>
              <p className="text-xs text-ink-secondary mt-0.5">
                Applicant: {match.ownerName} • {match.city}, {match.state}
              </p>
            </div>
            <StatusBadge status={match.status} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <span className="text-ink-secondary block">Submitted On</span>
              <span className="font-semibold text-navy-900">{formatDateTime(match.submittedAt)}</span>
            </div>
            <div>
              <span className="text-ink-secondary block">Assigned Distributor ID</span>
              <span className="font-bold font-mono text-navy-900">
                {match.distributorId || 'Pending Approval Issuance'}
              </span>
            </div>
            <div className="sm:col-span-2">
              <span className="text-ink-secondary block">Compliance Remarks</span>
              <span className="font-medium text-ink-primary">{match.remarks}</span>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="p-6 text-center text-sm text-ink-secondary">
          No application found matching reference <strong className="font-mono">{searchTerm}</strong>.
        </Card>
      )}
    </div>
  );
}

export function UnauthorizedPage() {
  const { currentUser } = useAppStore();
  const home = currentUser ? ROLE_META[currentUser.role]?.homePath : '/login';

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4">
      <Card className="max-w-md w-full p-8 text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-red-50 text-status-danger border border-red-200 flex items-center justify-center mx-auto">
          <ShieldAlert className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-bold text-navy-900 font-heading">Access Restricted</h1>
        <p className="text-sm text-ink-secondary">
          Your active role ({currentUser ? ROLE_META[currentUser.role]?.label : 'Guest'}) does not have permission to view this operational portal.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link to={home} className="px-4 py-2 rounded-md bg-navy-900 text-white text-sm font-semibold">
            Go to My Dashboard
          </Link>
          <Link to="/login" className="px-4 py-2 rounded-md border border-surface-border text-sm font-semibold">
            Switch Role
          </Link>
        </div>
      </Card>
    </div>
  );
}

