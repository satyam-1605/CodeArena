import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useParams, useNavigate, NavLink } from "react-router";
import { useState } from "react";

import { toast } from "sonner";
import axiosClient from "@/utils/axiosClient";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";


import { Lock, Eye, EyeOff, Code2 } from "lucide-react";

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

  // ✅ Independent states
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

      toast.success("Password reset successful", { duration: 2000 });
      navigate("/login");
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Invalid or expired reset link",
        { duration: 2000 }
      );
    }
  };

  return (
    <div
      className="fixed inset-0 w-full h-full flex items-center justify-center p-4"
      style={{ backgroundColor: "#121212", overflow: "hidden" }}
    >
      

      {/* Content */}
      <div className="relative z-20 w-full max-w-md">
        {/* Brand */}
        <div className="text-center mb-6">
          <Code2 className="h-10 w-10 text-white mx-auto mb-3 mix-blend-exclusion" />
          <h1 className="text-3xl font-light text-white mix-blend-exclusion">
            Reset Password
          </h1>
          <p className="text-sm text-white/70 mix-blend-exclusion">
            Create a new password for your account
          </p>
        </div>

        {/* Card */}
        <Card className="bg-white/10 border-white/20 backdrop-blur-xl shadow-2xl">
          <CardHeader>
            <CardTitle className="text-white text-center">
              Set a new password
            </CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Password */}
              <div className="space-y-2">
                <Label className="text-white/90 flex items-center gap-2">
                  <Lock className="h-4 w-4" />
                  New Password
                </Label>

                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter new password"
                    className="pr-10 bg-white/10 border-white/20 text-white placeholder:text-white/50"
                    {...register("password")}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
                    onClick={() => setShowPassword((prev) => !prev)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                {errors.password && (
                  <p className="text-red-300 text-sm">
                    {errors.password.message}
                  </p>
                )}
              </div>

              {/* Confirm Password */}
              <div className="space-y-2">
                <Label className="text-white/90 flex items-center gap-2">
                  <Lock className="h-4 w-4" />
                  Confirm Password
                </Label>

                <div className="relative">
                  <Input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter new password"
                    className="pr-10 bg-white/10 border-white/20 text-white placeholder:text-white/50"
                    {...register("confirmPassword")}
                  />
                  <Button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white"
                    onClick={() =>
                      setShowConfirmPassword((prev) => !prev)
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </Button>
                </div>

                {errors.confirmPassword && (
                  <p className="text-red-300 text-sm">
                    {errors.confirmPassword.message}
                  </p>
                )}
              </div>

              {/* Submit (NO animation) */}
              <Button
                type="submit"
                className="w-full bg-white text-black font-semibold py-6 hover:bg-white hover:text-black"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Spinner className="mr-2" />
                    Resetting...
                  </>
                ) : (
                  "Reset Password"
                )}
              </Button>
            </form>

            {/* Back to login */}
            <div className="text-center mt-6 pt-6 border-t border-white/20">
              <NavLink
                to="/login"
                className="text-sm text-white/80 hover:text-white underline underline-offset-4"
              >
                Back to Login
              </NavLink>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default ResetPassword;
