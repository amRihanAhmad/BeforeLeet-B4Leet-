import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { NavLink, useNavigate } from 'react-router';
import { Code2, Mail, ArrowLeft, KeyRound, Lock, Eye, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react';
import axiosClient from '../utils/axiosClient';

// Schemas for each step
const emailSchema = z.object({
  emailId: z.string().email("Invalid email address")
});

const codeSchema = z.object({
  code: z.string().length(6, "Code must be 6 digits").regex(/^\d+$/, "Code must contain only numbers")
});

const passwordSchema = z.object({
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[a-z]/, "Must contain lowercase letter")
    .regex(/[A-Z]/, "Must contain uppercase letter")
    .regex(/[0-9]/, "Must contain number")
    .regex(/[^a-zA-Z0-9]/, "Must contain special character"),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

function ForgotPassword() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1); // 1: Email, 2: Code, 3: New Password
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [tempToken, setTempToken] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [devCode, setDevCode] = useState(''); // For development only

  // Form for step 1 (email)
  const emailForm = useForm({
    resolver: zodResolver(emailSchema)
  });

  // Form for step 2 (code)
  const codeForm = useForm({
    resolver: zodResolver(codeSchema)
  });

  // Form for step 3 (new password)
  const passwordForm = useForm({
    resolver: zodResolver(passwordSchema)
  });

  const handleEmailSubmit = async (data) => {
    setLoading(true);
    setError('');
    try {
      const response = await axiosClient.post('/user/forgot-password', { emailId: data.emailId });
      setEmail(data.emailId);
      // For development - show the code
      if (response.data.resetCode) {
        setDevCode(response.data.resetCode);
      }
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleCodeSubmit = async (data) => {
    setLoading(true);
    setError('');
    try {
      const response = await axiosClient.post('/user/verify-reset-code', {
        emailId: email,
        code: data.code
      });
      setTempToken(response.data.tempToken);
      setStep(3);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired code');
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (data) => {
    setLoading(true);
    setError('');
    try {
      await axiosClient.post('/user/reset-password', {
        tempToken,
        newPassword: data.password
      });
      setStep(4); // Success step
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrength = (pwd) => {
    if (!pwd) return { strength: 0, label: '', color: '' };
    let strength = 0;
    if (pwd.length >= 8) strength++;
    if (/[a-z]/.test(pwd) && /[A-Z]/.test(pwd)) strength++;
    if (/\d/.test(pwd)) strength++;
    if (/[^a-zA-Z0-9]/.test(pwd)) strength++;

    const labels = ['Weak', 'Fair', 'Good', 'Strong'];
    const colors = ['bg-error', 'bg-warning', 'bg-info', 'bg-success'];

    return {
      strength,
      label: labels[strength - 1] || '',
      color: colors[strength - 1] || ''
    };
  };

  const password = passwordForm.watch('password', '');
  const passwordStrength = getPasswordStrength(password);

  return (
    <div className="min-h-screen flex bg-base-200">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary via-indigo-600 to-purple-600 items-center justify-center p-12 relative overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-60 h-60 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-white/10 rounded-full blur-3xl"></div>
        </div>

        <div className="text-center text-primary-content relative z-10">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-white/20 rounded-2xl blur-xl transform -rotate-6"></div>
              <div className="relative bg-white/20 backdrop-blur-sm p-6 rounded-2xl shadow-lg border border-white/20">
                <KeyRound className="h-16 w-16" />
              </div>
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4 drop-shadow-lg">Reset Password</h1>
          <p className="text-xl opacity-90">
            Don't worry, we'll help you get back in
          </p>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="flex justify-center mb-4">
              <Code2 className="h-12 w-12 text-primary" />
            </div>
            <h1 className="text-2xl font-bold">B4Leet</h1>
          </div>

          <div className="card bg-base-100 shadow-xl border border-base-300">
            <div className="card-body">
              {/* Progress Steps */}
              <div className="flex justify-center mb-6">
                <ul className="steps steps-horizontal">
                  <li className={`step ${step >= 1 ? 'step-primary' : ''}`}>Email</li>
                  <li className={`step ${step >= 2 ? 'step-primary' : ''}`}>Verify</li>
                  <li className={`step ${step >= 3 ? 'step-primary' : ''}`}>Reset</li>
                </ul>
              </div>

              {error && (
                <div className="alert alert-error mb-4">
                  <AlertCircle className="h-5 w-5" />
                  <span>{error}</span>
                </div>
              )}

              {/* Step 1: Enter Email */}
              {step === 1 && (
                <>
                  <h2 className="text-2xl font-bold text-center mb-2">Forgot Password?</h2>
                  <p className="text-center text-base-content/60 mb-6">
                    Enter your email and we'll send you a reset code
                  </p>

                  <form onSubmit={emailForm.handleSubmit(handleEmailSubmit)} className="space-y-4">
                    <div className="form-control">
                      <label className="label">
                        <span className="label-text font-medium">Email</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Mail className="h-5 w-5 text-base-content/40" />
                        </div>
                        <input
                          type="email"
                          placeholder="john@example.com"
                          className={`input input-bordered w-full pl-10 ${emailForm.formState.errors.emailId ? 'input-error' : ''}`}
                          {...emailForm.register('emailId')}
                        />
                      </div>
                      {emailForm.formState.errors.emailId && (
                        <span className="text-error text-sm mt-1">{emailForm.formState.errors.emailId.message}</span>
                      )}
                    </div>

                    <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                      {loading ? (
                        <>
                          <span className="loading loading-spinner loading-sm"></span>
                          Sending...
                        </>
                      ) : (
                        'Send Reset Code'
                      )}
                    </button>
                  </form>
                </>
              )}

              {/* Step 2: Enter Code */}
              {step === 2 && (
                <>
                  <h2 className="text-2xl font-bold text-center mb-2">Check Your Email</h2>
                  <p className="text-center text-base-content/60 mb-6">
                    We sent a 6-digit code to <span className="font-medium">{email}</span>
                  </p>

                  {/* Development only - show code */}
                  {devCode && (
                    <div className="alert alert-info mb-4">
                      <span>Dev Mode - Code: <strong>{devCode}</strong></span>
                    </div>
                  )}

                  <form onSubmit={codeForm.handleSubmit(handleCodeSubmit)} className="space-y-4">
                    <div className="form-control">
                      <label className="label">
                        <span className="label-text font-medium">Reset Code</span>
                      </label>
                      <input
                        type="text"
                        placeholder="Enter 6-digit code"
                        maxLength={6}
                        className={`input input-bordered w-full text-center text-2xl tracking-widest ${codeForm.formState.errors.code ? 'input-error' : ''}`}
                        {...codeForm.register('code')}
                      />
                      {codeForm.formState.errors.code && (
                        <span className="text-error text-sm mt-1">{codeForm.formState.errors.code.message}</span>
                      )}
                    </div>

                    <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                      {loading ? (
                        <>
                          <span className="loading loading-spinner loading-sm"></span>
                          Verifying...
                        </>
                      ) : (
                        'Verify Code'
                      )}
                    </button>

                    <button
                      type="button"
                      className="btn btn-ghost btn-sm w-full"
                      onClick={() => { setStep(1); setError(''); }}
                    >
                      <ArrowLeft className="h-4 w-4" /> Use different email
                    </button>
                  </form>
                </>
              )}

              {/* Step 3: New Password */}
              {step === 3 && (
                <>
                  <h2 className="text-2xl font-bold text-center mb-2">Create New Password</h2>
                  <p className="text-center text-base-content/60 mb-6">
                    Your new password must be different from previous passwords
                  </p>

                  <form onSubmit={passwordForm.handleSubmit(handlePasswordSubmit)} className="space-y-4">
                    <div className="form-control">
                      <label className="label">
                        <span className="label-text font-medium">New Password</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Lock className="h-5 w-5 text-base-content/40" />
                        </div>
                        <input
                          type={showPassword ? "text" : "password"}
                          placeholder="Create a strong password"
                          className={`input input-bordered w-full pl-10 pr-10 ${passwordForm.formState.errors.password ? 'input-error' : ''}`}
                          {...passwordForm.register('password')}
                        />
                        <button
                          type="button"
                          className="absolute inset-y-0 right-0 pr-3 flex items-center"
                          onClick={() => setShowPassword(!showPassword)}
                        >
                          {showPassword ? (
                            <EyeOff className="h-5 w-5 text-base-content/40" />
                          ) : (
                            <Eye className="h-5 w-5 text-base-content/40" />
                          )}
                        </button>
                      </div>
                      {passwordForm.formState.errors.password && (
                        <span className="text-error text-sm mt-1">{passwordForm.formState.errors.password.message}</span>
                      )}

                      {/* Password Strength */}
                      {password && (
                        <div className="mt-2">
                          <div className="flex gap-1 mb-1">
                            {[1, 2, 3, 4].map((level) => (
                              <div
                                key={level}
                                className={`h-1 flex-1 rounded ${level <= passwordStrength.strength ? passwordStrength.color : 'bg-base-300'}`}
                              />
                            ))}
                          </div>
                          <span className="text-xs text-base-content/60">
                            Password strength: {passwordStrength.label}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="form-control">
                      <label className="label">
                        <span className="label-text font-medium">Confirm Password</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <Lock className="h-5 w-5 text-base-content/40" />
                        </div>
                        <input
                          type={showPassword ? "text" : "password"}
                          placeholder="Confirm your password"
                          className={`input input-bordered w-full pl-10 ${passwordForm.formState.errors.confirmPassword ? 'input-error' : ''}`}
                          {...passwordForm.register('confirmPassword')}
                        />
                      </div>
                      {passwordForm.formState.errors.confirmPassword && (
                        <span className="text-error text-sm mt-1">{passwordForm.formState.errors.confirmPassword.message}</span>
                      )}
                    </div>

                    <button type="submit" className="btn btn-primary w-full" disabled={loading}>
                      {loading ? (
                        <>
                          <span className="loading loading-spinner loading-sm"></span>
                          Resetting...
                        </>
                      ) : (
                        'Reset Password'
                      )}
                    </button>
                  </form>
                </>
              )}

              {/* Step 4: Success */}
              {step === 4 && (
                <div className="text-center py-6">
                  <div className="flex justify-center mb-4">
                    <div className="p-4 bg-success/20 rounded-full">
                      <CheckCircle2 className="h-12 w-12 text-success" />
                    </div>
                  </div>
                  <h2 className="text-2xl font-bold mb-2">Password Reset!</h2>
                  <p className="text-base-content/60 mb-6">
                    Your password has been successfully reset. You can now log in with your new password.
                  </p>
                  <NavLink to="/login" className="btn btn-primary w-full">
                    Go to Login
                  </NavLink>
                </div>
              )}

              {step !== 4 && (
                <>
                  <div className="divider">OR</div>
                  <p className="text-center text-sm">
                    Remember your password?{' '}
                    <NavLink to="/login" className="link link-primary font-medium">
                      Sign in
                    </NavLink>
                  </p>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
