import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileUp,
  KeyRound,
  Lock,
  Search,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { BRAND, ROLE_META, ROLES } from '../../config/brand';
import { DEMO_USERS } from '../../mocks/seedData';
import { useAppStore } from '../../store/useAppStore';
import { formatDateTime } from '../../utils/formatters';
import { Button, Card, FeedbackAlert, StatusBadge } from '../../components/ui/Primitives';
import { useToast } from '../../components/ui/ToastProvider';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(4, 'Password must be at least 4 characters'),
});

export function LoginPage() {
  const navigate = useNavigate();
  const toast = useToast();
  const { loginWithRole, loginWithCredentials } = useAppStore();
  const [loginError, setLoginError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'satyajit@odishaenergy.in',
      password: 'demo-password',
    },
  });

  const onSubmit = (values) => {
    setLoginError('');
    const user = loginWithCredentials(values.email);
    if (!user) {
      setLoginError('No active demo account matched that email. Use one of the instant role demo cards or an approved distributor email.');
      return;
    }
    toast.success(`Signed in as ${ROLE_META[user.role].label}`, `Welcome back, ${user.name}`);
    navigate(ROLE_META[user.role].homePath);
  };

  const handleQuickRole = (role) => {
    const user = loginWithRole(role);
    toast.success(`Demo Session Active: ${ROLE_META[role].label}`, `Signed in as ${user.name}`);
    navigate(ROLE_META[role].homePath);
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <Card className="lg:col-span-5 p-6 sm:p-8">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-industrial-orange mb-2">
            <Lock className="w-4 h-4" />
            Simulated ERP Authentication
          </div>
          <h1 className="text-2xl font-extrabold text-navy-900 font-heading">Sign in to {BRAND.shortName}</h1>
          <p className="text-xs text-ink-secondary mt-1">
            Frontend demonstration mode. Use credentials or choose any role profile on the right.
          </p>

          {loginError && (
            <div className="mt-4">
              <FeedbackAlert type="error" title="Authentication Failed" message={loginError} />
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 mt-6">
            <div>
              <label className="text-xs font-semibold text-ink-primary block mb-1">Work Email</label>
              <input
                {...register('email')}
                className="w-full px-3 py-2.5 text-sm border border-surface-border rounded-md"
                placeholder="name@company.in"
              />
              {errors.email && <p className="text-xs text-status-danger mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-semibold text-ink-primary">Password</label>
                <Link to="/forgot-password" className="text-xs font-semibold text-industrial-orange hover:underline">
                  Forgot password?
                </Link>
              </div>
              <input
                type="password"
                {...register('password')}
                className="w-full px-3 py-2.5 text-sm border border-surface-border rounded-md"
              />
              {errors.password && <p className="text-xs text-status-danger mt-1">{errors.password.message}</p>}
            </div>

            <Button type="submit" variant="primary" className="w-full" size="lg">
              Sign In to Dashboard
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-surface-border flex items-center justify-between text-xs">
            <span className="text-ink-secondary">New distribution partner?</span>
            <Link to="/register" className="font-semibold text-industrial-orange hover:underline">
              Apply for Registration →
            </Link>
          </div>
        </Card>

        <div className="lg:col-span-7 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-navy-900 font-heading">
              Instant Role-Based Demo Access (5 Connected Portals)
            </h2>
            <p className="text-xs text-ink-secondary mt-1">
              Click any role below to enter its dashboard immediately. All 5 roles share live connected Zustand state.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {DEMO_USERS.map((u) => {
              const meta = ROLE_META[u.role];
              return (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleQuickRole(u.role)}
                  className="text-left bg-white border border-surface-border hover:border-industrial-orange rounded-lg p-4 transition-colors shadow-card group"
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${meta.badgeColor}`}>
                      {meta.label}
                    </span>
                    <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-industrial-orange" />
                  </div>
                  <p className="text-sm font-bold text-navy-900">{u.entityName}</p>
                  <p className="text-xs text-ink-secondary mt-0.5">
                    {u.name} • {u.email}
                  </p>
                  <p className="text-[11px] text-ink-secondary mt-2 leading-relaxed">{meta.description}</p>
                </button>
              );
            })}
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

