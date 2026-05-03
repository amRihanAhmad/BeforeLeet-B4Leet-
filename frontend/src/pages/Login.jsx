import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, NavLink } from 'react-router';
import { loginUser, clearError } from "../authSlice";
import { useEffect, useState } from 'react';
import { Code2, Eye, EyeOff, Mail, Lock, AlertCircle } from 'lucide-react';

const loginSchema = z.object({
  emailId: z.string().email("Invalid Email"),
  password: z.string().min(8, "Password is too weak")
});

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, loading, error } = useSelector((state) => state.auth);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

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
    dispatch(loginUser(data));
  };

  return (
    <div className="min-h-screen flex bg-base-200">
      {/* Left Side - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-primary via-purple-600 to-secondary items-center justify-center p-12 relative overflow-hidden">
        {/* Background decorations */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-20 -right-20 w-60 h-60 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-20 -left-20 w-60 h-60 bg-white/10 rounded-full blur-3xl"></div>
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
            backgroundSize: '32px 32px'
          }}></div>
        </div>

        <div className="text-center text-primary-content relative z-10">
          {/* 3D Logo */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-white/20 rounded-2xl blur-xl transform rotate-6"></div>
              <div className="relative bg-white/20 backdrop-blur-sm p-6 rounded-2xl shadow-[0_20px_50px_-12px_rgba(0,0,0,0.3)] transform hover:scale-105 transition-transform duration-300 border border-white/20">
                <Code2 className="h-16 w-16" />
              </div>
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4 drop-shadow-lg">B4Leet</h1>
          <p className="text-xl opacity-90 mb-8">
            Master Data Structures & Algorithms
          </p>
          <div className="space-y-4 text-left max-w-sm mx-auto">
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-lg p-3 transform hover:translate-x-2 transition-transform duration-300">
              <div className="w-3 h-3 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)]"></div>
              <span>100+ Coding Challenges</span>
            </div>
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-lg p-3 transform hover:translate-x-2 transition-transform duration-300">
              <div className="w-3 h-3 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)]"></div>
              <span>Multiple Programming Languages</span>
            </div>
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-sm rounded-lg p-3 transform hover:translate-x-2 transition-transform duration-300">
              <div className="w-3 h-3 bg-white rounded-full shadow-[0_0_10px_rgba(255,255,255,0.5)]"></div>
              <span>AI-Powered Assistance</span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile Logo */}
          <div className="lg:hidden text-center mb-8">
            <div className="flex justify-center mb-4">
              <Code2 className="h-12 w-12 text-primary" />
            </div>
            <h1 className="text-2xl font-bold">B4Leet</h1>
          </div>

          <div className="card bg-base-100 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.25)] border border-base-300 hover:shadow-[0_25px_60px_-12px_rgba(0,0,0,0.3)] transition-shadow duration-300">
            <div className="card-body">
              <h2 className="text-2xl font-bold text-center mb-2 bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">Welcome Back</h2>
              <p className="text-center text-base-content/60 mb-6">
                Sign in to continue your coding journey
              </p>

              {error && (
                <div className="alert alert-error mb-4">
                  <AlertCircle className="h-5 w-5" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
                      placeholder="Enter your password"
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
                  <label className="label">
                    <NavLink to="/forgot-password" className="label-text-alt link link-primary">
                      Forgot password?
                    </NavLink>
                  </label>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-full mt-6 shadow-[0_10px_30px_-10px_rgba(99,102,241,0.5)] hover:shadow-[0_15px_40px_-10px_rgba(99,102,241,0.6)] hover:-translate-y-0.5 transition-all duration-300 border-0 bg-gradient-to-r from-primary to-purple-600"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <span className="loading loading-spinner loading-sm"></span>
                      Signing in...
                    </>
                  ) : (
                    'Sign In'
                  )}
                </button>
              </form>

              <div className="divider">OR</div>

              <p className="text-center text-sm">
                Don't have an account?{' '}
                <NavLink to="/signup" className="link link-primary font-medium">
                  Create account
                </NavLink>
              </p>
            </div>
          </div>

          <p className="text-center text-xs text-base-content/50 mt-6">
            By signing in, you agree to practice coding daily
          </p>
        </div>
      </div>
    </div>
  );
}

export default Login;
