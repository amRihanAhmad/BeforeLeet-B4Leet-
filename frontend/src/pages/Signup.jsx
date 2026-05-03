import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, NavLink } from 'react-router';
import { registerUser, clearError } from '../authSlice';
import { Code2, Eye, EyeOff, Mail, Lock, User, AlertCircle, CheckCircle2 } from 'lucide-react';

const signupSchema = z.object({
  firstName: z.string().min(3, "Name must be at least 3 characters"),
  emailId: z.string().email("Invalid email address"),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[a-z]/, "Password must contain at least one lowercase letter")
    .regex(/[A-Z]/, "Password must contain at least one uppercase letter")
    .regex(/[0-9]/, "Password must contain at least one number")
    .regex(/[^a-zA-Z0-9]/, "Password must contain at least one special character")
});

function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({ resolver: zodResolver(signupSchema) });

  const password = watch('password', '');

  useEffect(() => {
    // Clear any previous errors when component mounts
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/problems');
    }
  }, [isAuthenticated, navigate]);

  const onSubmit = (data) => {
    dispatch(registerUser(data));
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

  const passwordStrength = getPasswordStrength(password);

  return (
    <div className="min-h-screen flex bg-base-200">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-secondary via-pink-600 to-purple-600 items-center justify-center p-12 relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-60 h-60 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
            backgroundSize: '32px 32px'
          }}></div>
        </div>

        <div className="text-center text-secondary-content relative z-10">
          {/* 3D Logo */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-white/20 rounded-2xl blur-xl transform -rotate-6"></div>
              <div className="relative bg-white/20 backdrop-blur-sm p-6 rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.3)] transform hover:scale-105 transition-transform duration-300 border border-white/20">
                <Code2 className="h-16 w-16" />
              </div>
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4 drop-shadow-lg">Join B4Leet</h1>
          <p className="text-xl opacity-90 mb-8">
            Start your coding journey today
          </p>
          <div className="space-y-4 text-left max-w-sm mx-auto">
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-lg p-3 transform hover:translate-x-2 transition-transform duration-300">
              <div className="p-1 bg-white/20 rounded-full">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <span>Track your progress</span>
            </div>
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-lg p-3 transform hover:translate-x-2 transition-transform duration-300">
              <div className="p-1 bg-white/20 rounded-full">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <span>Learn at your own pace</span>
            </div>
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-lg p-3 transform hover:translate-x-2 transition-transform duration-300">
              <div className="p-1 bg-white/20 rounded-full">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <span>Get AI-powered hints</span>
            </div>
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-lg p-3 transform hover:translate-x-2 transition-transform duration-300">
              <div className="p-1 bg-white/20 rounded-full">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <span>100% Free to use</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Signup Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="flex justify-center mb-4">
              <Code2 className="h-12 w-12 text-secondary" />
            </div>
            <h1 className="text-2xl font-bold">B4Leet</h1>
          </div>

          <div className="card bg-base-100 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.25)] border border-base-300 hover:shadow-[0_25px_60px_-12px_rgba(0,0,0,0.3)] transition-shadow duration-300">
            <div className="card-body">
              <h2 className="text-2xl font-bold text-center mb-2 bg-gradient-to-r from-secondary to-pink-500 bg-clip-text text-transparent">Create Account</h2>
              <p className="text-center text-base-content/60 mb-6">
                Sign up to start solving problems
              </p>

              {error && (
                <div className="alert alert-error mb-4">
                  <AlertCircle className="h-5 w-5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Name Field */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-medium">Full Name</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <User className="h-5 w-5 text-base-content/40" />
                    </div>
                    <input
                      type="text"
                      placeholder="John Doe"
                      className={`input input-bordered w-full pl-10 ${errors.firstName ? 'input-error' : ''}`}
                      {...register('firstName')}
                    />
                  </div>
                  {errors.firstName && (
                    <span className="text-error text-sm mt-1">{errors.firstName.message}</span>
                  )}
                </div>

                {/* Email Field */}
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
                      className={`input input-bordered w-full pl-10 ${errors.emailId ? 'input-error' : ''}`}
                      {...register('emailId')}
                    />
                  </div>
                  {errors.emailId && (
                    <span className="text-error text-sm mt-1">{errors.emailId.message}</span>
                  )}
                </div>

                {/* Password Field */}
                <div className="form-control">
                  <label className="label">
                    <span className="label-text font-medium">Password</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-base-content/40" />
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      placeholder="Create a strong password"
                      className={`input input-bordered w-full pl-10 pr-10 ${errors.password ? 'input-error' : ''}`}
                      {...register('password')}
                    />
                    <button
                      type="button"
                      className="absolute inset-y-0 right-0 pr-3 flex items-center"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-5 w-5 text-base-content/40 hover:text-base-content/70" />
                      ) : (
                        <Eye className="h-5 w-5 text-base-content/40 hover:text-base-content/70" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <span className="text-error text-sm mt-1">{errors.password.message}</span>
                  )}

                  {/* Password Strength Indicator */}
                  {password && (
                    <div className="mt-2">
                      <div className="flex gap-1 mb-1">
                        {[1, 2, 3, 4].map((level) => (
                          <div
                            key={level}
                            className={`h-1 flex-1 rounded ${
                              level <= passwordStrength.strength
                                ? passwordStrength.color
                                : 'bg-base-300'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-xs text-base-content/60">
                        Password strength: {passwordStrength.label}
                      </span>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="btn btn-secondary w-full mt-6 shadow-[0_10px_30px_-10px_rgba(244,114,182,0.5)] hover:shadow-[0_15px_40px_-10px_rgba(244,114,182,0.6)] hover:-translate-y-0.5 transition-all duration-300 border-0 bg-gradient-to-r from-secondary to-pink-600"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="loading loading-spinner loading-sm"></span>
                      Creating account...
                    </>
                  ) : (
                    'Create Account'
                  )}
                </button>
              </form>

              <div className="divider">OR</div>

              <p className="text-center text-sm">
                Already have an account?{' '}
                <NavLink to="/login" className="link link-secondary font-medium">
                  Sign in
                </NavLink>
              </p>
            </div>
          </div>

          <p className="text-center text-xs text-base-content/50 mt-6">
            By signing up, you agree to practice coding daily
          </p>
        </div>
      </div>
    </div>
  );
}

export default Signup;
