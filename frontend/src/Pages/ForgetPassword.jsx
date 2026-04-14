import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { NavLink, Link } from "react-router";
import { toast } from "sonner";
import axiosClient from "@/utils/axiosClient";
import { Spinner } from "@/components/ui/spinner";
import { Mail, Code2, ArrowLeft, Send } from "lucide-react";

const forgotPasswordSchema = z.object({
  emailId: z.string().email("Invalid email address"),
});

function ForgotPassword() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (data) => {
    try {
      await axiosClient.post("/user/forgot-password", {
        email: data.emailId,
      });
      toast.success("If an account exists, a reset link has been sent", { duration: 3000 });
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong", { duration: 2000 });
    }
  };

  return (
    <div className="relative w-full min-h-screen flex items-center justify-center p-4 font-inter overflow-hidden" style={{ background: '#0a0a0f' }}>
      {/* Background gradient orbs */}
      <div className="absolute w-[500px] h-[500px] rounded-full opacity-12 blur-[120px] top-1/4 -left-40" style={{ background: 'radial-gradient(circle, #6366f1 0%, transparent 70%)' }} />
      <div className="absolute w-[300px] h-[300px] rounded-full opacity-10 blur-[80px] bottom-1/4 -right-20" style={{ background: 'radial-gradient(circle, #3b82f6 0%, transparent 70%)' }} />

      <div className="relative z-10 w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <Code2 className="w-8 h-8 text-[#6366f1]" />
            <span className="text-2xl font-bold gradient-text">CodeArena</span>
          </Link>
          <p className="text-[#8888a0] text-sm">We'll help you get back into your account</p>
        </div>

        {/* Card */}
        <div className="glass rounded-2xl p-8">
          {/* Icon */}
          <div className="w-14 h-14 rounded-2xl mx-auto mb-6 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.15), rgba(139,92,246,0.15))' }}>
            <Mail className="w-7 h-7 text-[#6366f1]" />
          </div>

          <h2 className="text-2xl font-bold text-[#f0f0f5] text-center mb-1">Forgot Password?</h2>
          <p className="text-sm text-[#555566] text-center mb-8">
            Enter the email associated with your account and we'll send a reset link.
          </p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {/* Email */}
            <div>
              <label className="flex items-center gap-2 text-sm font-medium text-[#8888a0] mb-2">
                <Mail className="h-4 w-4" /> Email Address
              </label>
              <input
                type="email"
                {...register("emailId")}
                placeholder="you@example.com"
                className="w-full px-4 py-3 rounded-xl text-sm text-[#f0f0f5] placeholder:text-[#555566] outline-none transition-all duration-200 focus:ring-2 focus:ring-[#6366f1]/50"
                style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}
              />
              {errors.emailId && <p className="text-red-400 text-xs mt-1">{errors.emailId.message}</p>}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-shimmer w-full py-3.5 rounded-xl text-base font-semibold text-white transition-all duration-200 hover:scale-[1.02] shadow-lg shadow-blue-500/20 disabled:opacity-50 disabled:hover:scale-100 flex items-center justify-center gap-2"
              style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1, #8b5cf6)' }}
            >
              {isSubmitting ? (
                <><Spinner className="mr-1" /> Sending...</>
              ) : (
                <>Send Reset Link <Send size={18} /></>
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

export default ForgotPassword;
