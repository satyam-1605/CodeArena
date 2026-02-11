import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { NavLink } from "react-router";

import { toast } from "sonner";
import axiosClient from "@/utils/axiosClient";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";


import { Mail, Code2 } from "lucide-react";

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

      toast.success(
        "If an account exists, a reset link has been sent",
        { duration: 2000 }
      );
    } catch (err) {
      toast.error(
        err.response?.data?.message || "Something went wrong",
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
          {/* <Code2 className="h-10 w-10 text-white mx-auto mb-3 mix-blend-exclusion" /> */}
          <h1 className="text-3xl font-light text-white mix-blend-exclusion">
            Forgot Password
          </h1>
          <p className="text-sm text-white/70 mix-blend-exclusion mt-2">
            Enter your registered email to receive a reset link
          </p>
        </div>

        {/* Card */}
        <Card className="bg-white/10 border-white/20 backdrop-blur-xl shadow-2xl">
          <CardHeader>
            <CardTitle className="text-white text-center">
              Reset your password
            </CardTitle>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Email */}
              <div className="space-y-2">
                <Label className="text-white/90 flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email
                </Label>

                <Input
                  type="email"
                  placeholder="you@example.com"
                  className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-white/50"
                  {...register("emailId")}
                />

                {errors.emailId && (
                  <p className="text-red-300 text-sm">
                    {errors.emailId.message}
                  </p>
                )}
              </div>

              {/* Submit */}
              <Button
                type="submit"
                className="w-full bg-white text-black hover:bg-white/90 font-semibold py-4 cursor-pointer"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Spinner className="mr-2" />
                    Sending...
                  </>
                ) : (
                  "Send Reset Link"
                )}
              </Button>
            </form>

            {/* Back to login */}
            <div className="text-center mt-3 pt-3 border-t border-white/20">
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

export default ForgotPassword;
