import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, Loader2 } from 'lucide-react';
import { loginSchema, registerSchema } from '../../shared/types';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

type LoginValues = { email: string; password: string };
type RegisterValues = { name: string; email: string; image?: string; password: string };

function safeRedirectPath(raw: string | null): string {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//')) return '/';
  return raw;
}

export function LoginPage() {
  const { signInEmail, signInGoogle, capabilities } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = safeRedirectPath(searchParams.get('redirect'));
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginValues) => {
    setServerError(null);
    const res = await signInEmail(values.email, values.password);
    if (res.error) {
      setServerError(res.error);
      return;
    }
    toast.success('Welcome back to PixelMart.');
    navigate(redirectTo, { replace: true });
  };

  const handleGoogle = async () => {
    setServerError(null);
    const res = await signInGoogle(redirectTo);
    if (res.error) setServerError(res.error);
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Sign in to PixelMart</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Access your purchased downloads, creator studio, or marketplace dashboard.
        </p>

        {serverError && (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email address
            </label>
            <input
              id="login-email"
              type="email"
              autoComplete="email"
              {...register('email')}
              placeholder="you@studio.com"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              {...register('password')}
              placeholder="Enter your password"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign In
          </button>
        </form>

        {capabilities.googleAuthEnabled && (
          <div className="mt-5 pt-5 border-t border-slate-200">
            <button
              type="button"
              onClick={handleGoogle}
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Continue with Google
            </button>
          </div>
        )}

        <p className="mt-6 text-center text-xs text-slate-600">
          New to PixelMart?{' '}
          <Link
            to={`/register${redirectTo !== '/' ? `?redirect=${encodeURIComponent(redirectTo)}` : ''}`}
            className="font-semibold text-blue-600 hover:underline"
          >
            Create a Buyer account
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { signUpEmail, signInGoogle, capabilities } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectTo = safeRedirectPath(searchParams.get('redirect'));
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  const passwordVal = watch('password') || '';
  const hasMinLen = passwordVal.length >= 6;
  const hasUpper = /[A-Z]/.test(passwordVal);
  const hasLower = /[a-z]/.test(passwordVal);

  const onSubmit = async (values: RegisterValues) => {
    setServerError(null);
    const res = await signUpEmail({
      name: values.name,
      email: values.email,
      password: values.password,
      image: values.image?.trim() || undefined,
    });
    if (res.error) {
      setServerError(res.error);
      return;
    }
    toast.success('Account created! Welcome to PixelMart.');
    navigate(redirectTo, { replace: true });
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Create your account</h1>
        <p className="mt-1.5 text-sm text-slate-600">
          Join PixelMart as a Buyer. You can apply to become a verified Seller anytime after signing up.
        </p>

        {serverError && (
          <div className="mt-5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Full Name
            </label>
            <input
              id="reg-name"
              type="text"
              autoComplete="name"
              {...register('name')}
              placeholder="Alex Rivera"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name.message}</p>}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Email address
            </label>
            <input
              id="reg-email"
              type="email"
              autoComplete="email"
              {...register('email')}
              placeholder="alex@company.com"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="reg-image" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Profile Photo URL <span className="font-normal text-slate-400">(optional)</span>
            </label>
            <input
              id="reg-image"
              type="url"
              {...register('image')}
              placeholder="https://example.com/avatar.jpg"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            {errors.image && <p className="mt-1 text-xs text-red-600">{errors.image.message}</p>}
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              autoComplete="new-password"
              {...register('password')}
              placeholder="Create a secure password"
              className="w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
              <span className={`inline-flex items-center gap-1 ${hasMinLen ? 'text-emerald-700' : 'text-slate-400'}`}>
                <Check className="h-3 w-3" /> 6+ characters
              </span>
              <span className={`inline-flex items-center gap-1 ${hasUpper ? 'text-emerald-700' : 'text-slate-400'}`}>
                <Check className="h-3 w-3" /> 1 uppercase
              </span>
              <span className={`inline-flex items-center gap-1 ${hasLower ? 'text-emerald-700' : 'text-slate-400'}`}>
                <Check className="h-3 w-3" /> 1 lowercase
              </span>
            </div>
            {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition-colors"
          >
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Create Account
          </button>
        </form>

        {capabilities.googleAuthEnabled && (
          <div className="mt-5 pt-5 border-t border-slate-200">
            <button
              type="button"
              onClick={() => void signInGoogle(redirectTo)}
              className="w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              Sign up with Google
            </button>
          </div>
        )}

        <p className="mt-6 text-center text-xs text-slate-600">
          Already have an account?{' '}
          <Link
            to={`/login${redirectTo !== '/' ? `?redirect=${encodeURIComponent(redirectTo)}` : ''}`}
            className="font-semibold text-blue-600 hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
