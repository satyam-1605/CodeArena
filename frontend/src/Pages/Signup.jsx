import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, NavLink, Link } from 'react-router';
import { registerUser } from '../authSlice';
import { toast } from 'sonner';
import { Spinner } from "@/components/ui/spinner";
import { Eye, EyeOff, Mail, Lock, User, Code2, ArrowRight } from "lucide-react";
import githubLogo from '../assets/github.svg';
import googleLogo from '../assets/google.svg';
import { API_URL } from '@/utils/axiosClient';

const signupSchema = z.object({
  firstName: z.string().min(3, "Minimum 3 characters"),
  emailId: z.string().email("Invalid Email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

function Signup() {
  const [showPassword, setShowPassword] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(signupSchema) });

  useEffect(() => {
    if (error) toast.error(error);
  }, [error]);

  const onSubmit = async (data) => {
    try {
      const result = await dispatch(registerUser(data)).unwrap();
      toast.success("Check your email to verify your account!", { duration: 4000 });
      navigate("/login", { state: { emailId: result.emailId, justRegistered: true } });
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
      <div className="absolute w-[500px] h-[500px] rounded-full opacity-15 blur-[120px] -top-20 -right-20" style={{ background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)' }} />
      <div className="absolute w-[400px] h-[400px] rounded-full opacity-10 blur-[100px] -bottom-20 -left-20" style={{ background: 'radial-gradient(circle, #3b82f6 0%, transparent 70%)' }} />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <Code2 className="w-8 h-8 text-[#6366f1]" />
            <span className="text-2xl font-bold gradient-text">CodeArena</span>
          </Link>
          <p className="text-[#8888a0] text-sm">Create your account and start coding</p>
        </div>

        {/* Card */}
        <div className="glass rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-[#f0f0f5] text-center mb-1">Create Account</h2>
          <p className="text-sm text-[#555566] text-center mb-8">Start your journey to mastering DSA</p>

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
            {/* Name */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-[#8888a0] mb-2">
                <User className="h-4 w-4" /> Full Name
              </label>
              <input
                {...register("firstName")}
                placeholder="John Doe"
                className="w-full px-4 py-3 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none transition-all duration-200 focus:ring-2 focus:ring-[#6366f1]/50"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
              />
              {errors.firstName && <p className="text-red-400 text-xs mt-1">{errors.firstName.message}</p>}
            </div>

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
              <label className="flex items-center gap-2 text-sm font-medium text-[#8888a0] mb-2">
                <Lock className="h-4 w-4" /> Password
              </label>
              <div className="relative">
                <input
                  {...register("password")}
                  type={showPassword ? "text" : "password"}
                  placeholder="Create a strong password"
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
              className="btn-shimmer w-full py-3.5 rounded-xl text-base font-semibold text-white transition-all duration-200 hover:scale-[1.02] shadow-lg shadow-purple-500/20 disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #a855f7)' }}
            >
              {loading ? (
                <><Spinner className="mr-1" /> Creating account...</>
              ) : (
                <>Create Account <ArrowRight size={18} /></>
              )}
            </button>
          </form>

          {/* Login link */}
          <p className="text-center mt-6 text-sm text-[#555566]">
            Already have an account?{' '}
            <NavLink to="/login" className="text-[#6366f1] hover:text-[#8b5cf6] font-medium transition-colors">
              Sign In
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

export default Signup;
