import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, NavLink, Link } from 'react-router';
import { loginUser } from "../authSlice";
import { useEffect, useState } from 'react';
import { Eye, EyeOff, Mail, Lock, Code2, ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { Spinner } from "@/components/ui/spinner";
import githubLogo from '../assets/github.svg';
import googleLogo from '../assets/google.svg';
import { API_URL } from '@/utils/axiosClient';

const loginSchema = z.object({
  emailId: z.string().email("Invalid Email"),
  password: z.string().min(8, "Password is too weak"),
});

function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema) });

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  const onSubmit = async (data) => {
    try {
      await dispatch(loginUser(data)).unwrap();
      toast.success("Login successful", { duration: 1500 });
      navigate("/");
    } catch {}
  };

  const handleGoogleLogin = () => {
    window.location.href = `${API_URL}/user/google`;
  };

  const handleGithubLogin = () => {
    window.location.href = `${API_URL}/user/github`;
  };

  return (
    <div className="relative w-full min-h-screen flex items-center justify-center p-4 font-inter overflow-hidden" style={{ background: '#0a0a0f' }}>
      {/* Background gradient orbs */}
      <div className="absolute w-[500px] h-[500px] rounded-full opacity-15 blur-[120px] -top-20 -left-20" style={{ background: 'radial-gradient(circle, #3b82f6 0%, transparent 70%)' }} />
      <div className="absolute w-[400px] h-[400px] rounded-full opacity-10 blur-[100px] -bottom-20 -right-20" style={{ background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)' }} />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <Code2 className="w-8 h-8 text-[#6366f1]" />
            <span className="text-2xl font-bold gradient-text">CodeArena</span>
          </Link>
          <p className="text-[#8888a0] text-sm">Sign in to continue your coding journey</p>
        </div>

        {/* Card */}
        <div className="glass rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-[#f0f0f5] text-center mb-1">Welcome Back</h2>
          <p className="text-sm text-[#555566] text-center mb-8">Enter your credentials to access your account</p>

          {/* OAuth buttons */}
          <div className="flex gap-3 mb-6">
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium text-[#f0f0f5] transition-all duration-200 hover:scale-[1.02] hover:bg-white/[0.06]"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <img src={googleLogo} alt="Google" className="h-5 w-5" />
              Google
            </button>
            <button
              type="button"
              onClick={handleGithubLogin}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium text-[#f0f0f5] transition-all duration-200 hover:scale-[1.02] hover:bg-white/[0.06]"
              style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
            >
              <img src={githubLogo} alt="GitHub" className="h-5 w-5" />
              GitHub
            </button>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 mb-6">
            <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
            <span className="text-xs text-[#555566] uppercase tracking-wider">or continue with email</span>
            <div className="flex-1 h-px" style={{ background: 'rgba(255,255,255,0.06)' }} />
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Email */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-[#8888a0] mb-2">
                <Mail className="h-4 w-4" /> Email
              </label>
              <input
                {...register("emailId")}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none transition-all duration-200 focus:ring-2 focus:ring-[#6366f1]/50"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
              />
              {errors.emailId && <p className="text-red-400 text-xs mt-1">{errors.emailId.message}</p>}
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="flex items-center gap-2 text-sm font-medium text-[#8888a0]">
                  <Lock className="h-4 w-4" /> Password
                </label>
                <NavLink to="/forgot-password" className="text-xs text-[#6366f1] hover:text-[#8b5cf6] transition-colors">
                  Forgot password?
                </NavLink>
              </div>
              <div className="relative">
                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  className="w-full px-4 py-3 pr-11 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none transition-all duration-200 focus:ring-2 focus:ring-[#6366f1]/50"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#555566] hover:text-[#8888a0] transition-colors">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-shimmer w-full py-3.5 rounded-xl text-base font-semibold text-white transition-all duration-200 hover:scale-[1.02] shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1, #8b5cf6)' }}
            >
              {loading ? (
                <><Spinner className="mr-1" /> Signing in...</>
              ) : (
                <>Sign In <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          {/* Signup link */}
          <p className="text-center mt-6 text-sm text-[#555566]">
            Don&apos;t have an account?{' '}
            <NavLink to="/signup" className="text-[#6366f1] hover:text-[#8b5cf6] font-medium transition-colors">
              Sign Up
            </NavLink>
          </p>
        </div>

        {/* Footer */}
        <p className="text-xs text-[#555566] mt-6 text-center">
          Where code comes alive and interviews get conquered
        </p>
      </div>
    </div>
  );
}

export default Login;
