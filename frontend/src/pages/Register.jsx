import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../api/client.js';
import AuthLayout from '../components/AuthLayout.jsx';

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  if (user) return <Navigate to="/" replace />;
  const strengthScore = [
    form.password.length >= 8,
    form.password.length >= 12,
    /[a-z]/.test(form.password) && /[A-Z]/.test(form.password),
    /\d/.test(form.password),
    /[^a-zA-Z0-9]/.test(form.password)
  ].filter(Boolean).length;
  const strength = strengthScore >= 4 ? 'Strong' : strengthScore >= 2 ? 'Medium' : 'Weak';
  const strengthWidth = !form.password ? '0%' : strength === 'Strong' ? '100%' : strength === 'Medium' ? '66%' : '33%';
  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await register(form);
      toast.success('Your account is ready');
      navigate('/', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthLayout eyebrow="GET STARTED">
      <h1 className="mt-2 text-[28px] font-bold tracking-tight text-ink sm:text-[30px]">Create your account</h1>
      <p className="mt-2 text-sm leading-6 text-muted">Track requests and get help from our support team.</p>
      <form onSubmit={submit} className="mt-5 space-y-3.5 sm:mt-6 sm:space-y-4">
        <label className="block text-[13px] font-semibold text-slate-700">Full name<input required minLength="2" maxLength="100" autoComplete="name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="form-input auth-input" placeholder="Your name" /></label>
        <label className="block text-[13px] font-semibold text-slate-700">Email address<input required type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="form-input auth-input" placeholder="you@company.com" /></label>
        <label className="block text-[13px] font-semibold text-slate-700">Password
          <span className="auth-password-wrap">
            <input required type={showPassword ? 'text' : 'password'} minLength="8" maxLength="128" autoComplete="new-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="form-input auth-input !pr-12" placeholder="At least 8 characters" />
            <button type="button" onClick={() => setShowPassword((visible) => !visible)} className="auth-password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </span>
        </label>
        <div className="auth-strength" aria-live="polite">
          <div className="auth-strength-track"><span className={`auth-strength-fill ${form.password ? strength.toLowerCase() : ''}`} style={{ width: strengthWidth }} /></div>
          <span className={`auth-strength-label ${form.password ? strength.toLowerCase() : ''}`}>{form.password ? `${strength} password` : 'Use 8+ characters'}</span>
        </div>
        <button disabled={busy} className="primary-button auth-submit w-full">{busy && <LoaderCircle size={16} className="animate-spin" />}{busy ? 'Creating account…' : 'Create account'}</button>
      </form>
      <p className="mt-4 text-center text-[13px] text-muted">Already have an account? <Link to="/login" className="ml-1 font-bold text-brand-600 hover:text-brand-700">Sign in</Link></p>
    </AuthLayout>
  );
}
