import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useParams, useNavigate, NavLink, Link } from "react-router";
import { useState } from "react";
import { toast } from "sonner";
import axiosClient from "@/utils/axiosClient";
import { Spinner } from "@/components/ui/spinner";
import { Lock, Eye, EyeOff, Code2, ArrowLeft, ShieldCheck } from "lucide-react";

const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = async (data) => {
    try {
      await axiosClient.post(`/user/reset-password/${token}`, {
        password: data.password,
      });
      toast.success("Password reset successful!", { duration: 2000 });
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid or expired reset link", { duration: 2000 });
    }
  };

  return (
    <div className="relative w-full min-h-screen flex items-center justify-center p-4 font-inter overflow-hidden" style={{ background: '#0a0a0f' }}>
      {/* Background gradient orbs */}
      <div className="absolute w-[500px] h-[500px] rounded-full opacity-12 blur-[120px] -top-40 right-1/4" style={{ background: 'radial-gradient(circle, #8b5cf6 0%, transparent 70%)' }} />
      <div className="absolute w-[400px] h-[400px] rounded-full opacity-10 blur-[100px] bottom-0 -left-20" style={{ background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)' }} />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <Code2 className="w-8 h-8 text-[#6366f1]" />
            <span className="text-2xl font-bold gradient-text">CodeArena</span>
          </Link>
          <p className="text-[#8888a0] text-sm">Create a new secure password</p>
        </div>

        {/* Card */}
        <div className="glass rounded-2xl p-8">
          {/* Icon */}
          <div className="w-14 h-14 rounded-2xl mx-auto mb-6 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, rgba(139,92,246,0.15), rgba(168,85,247,0.15))' }}>
            <ShieldCheck className="w-7 h-7 text-[#8b5cf6]" />
          </div>

          <h2 className="text-2xl font-bold text-[#f0f0f5] text-center mb-1">Reset Password</h2>
          <p className="text-sm text-[#555566] text-center mb-8">
            Your new password must be at least 8 characters long.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* New Password */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-[#8888a0] mb-2">
                <Lock className="h-4 w-4" /> New Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  {...register("password")}
                  placeholder="Enter new password"
                  className="w-full px-4 py-3 pr-11 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none transition-all duration-200 focus:ring-2 focus:ring-[#8b5cf6]/50"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                />
                <button type="button" onClick={() => setShowPassword(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#555566] hover:text-[#8888a0] transition-colors">
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && <p className="text-red-400 text-xs mt-1">{errors.password.message}</p>}
            </div>

            {/* Confirm Password */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-[#8888a0] mb-2">
                <Lock className="h-4 w-4" /> Confirm Password
              </label>
              <div className="relative">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  {...register("confirmPassword")}
                  placeholder="Re-enter new password"
                  className="w-full px-4 py-3 pr-11 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none transition-all duration-200 focus:ring-2 focus:ring-[#8b5cf6]/50"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
                />
                <button type="button" onClick={() => setShowConfirmPassword(p => !p)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#555566] hover:text-[#8888a0] transition-colors">
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.confirmPassword && <p className="text-red-400 text-xs mt-1">{errors.confirmPassword.message}</p>}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-shimmer w-full py-3.5 rounded-xl text-base font-semibold text-white transition-all duration-200 hover:scale-[1.02] shadow-lg shadow-purple-500/20 disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6, #a855f7)' }}
            >
              {isSubmitting ? (
                <><Spinner className="mr-1" /> Resetting...</>
              ) : (
                <>Reset Password</>
              )}
            </button>
          </form>

          {/* Back to login */}
          <div className="mt-6 pt-6" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <NavLink
              to="/login"
              className="flex items-center justify-center gap-2 text-sm text-[#8888a0] hover:text-[#f0f0f5] transition-colors"
            >
              <ArrowLeft size={16} /> Back to Sign In
            </NavLink>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ResetPassword;
