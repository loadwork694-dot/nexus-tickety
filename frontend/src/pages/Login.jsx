import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LoaderCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../context/AuthContext.jsx';
import { getErrorMessage } from '../api/client.js';
import AuthLayout from '../components/AuthLayout.jsx';

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  if (user) return <Navigate to="/" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    try {
      await login(form);
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setBusy(false);
    }
  };
  return (
    <AuthLayout eyebrow="WELCOME BACK">
      <h1 className="mt-2 text-[28px] font-bold tracking-tight text-ink sm:text-[30px]">Sign in to your account</h1>
      <p className="mt-2 text-sm leading-6 text-muted">Your support workspace is just a moment away.</p>
      <form onSubmit={submit} className="mt-6 space-y-4 sm:mt-7 sm:space-y-5">
        <label className="block text-[13px] font-semibold text-slate-700">Email address<input required type="email" autoComplete="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} className="form-input auth-input" placeholder="you@company.com" /></label>
        <label className="block text-[13px] font-semibold text-slate-700">Password
          <span className="auth-password-wrap">
            <input required type={showPassword ? 'text' : 'password'} autoComplete="current-password" value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} className="form-input auth-input !pr-12" placeholder="Your password" />
            <button type="button" onClick={() => setShowPassword((visible) => !visible)} className="auth-password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} aria-pressed={showPassword}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </span>
        </label>
        <button disabled={busy} className="primary-button auth-submit w-full">{busy && <LoaderCircle size={16} className="animate-spin" />}{busy ? 'Signing in…' : 'Sign in'}</button>
      </form>
      <p className="mt-5 text-center text-[13px] text-muted">New to Nexus? <Link to="/register" className="ml-1 font-bold text-brand-600 hover:text-brand-700">Create an account</Link></p>
    </AuthLayout>
  );
}
