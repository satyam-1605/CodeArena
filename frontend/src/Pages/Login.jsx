
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, NavLink } from 'react-router';
import { loginUser } from "../authSlice";
import { useEffect, useState } from 'react';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
// import { DotScreenShader } from "@/components/ui/dot-shader-background";
import { Eye, EyeOff, Mail, Lock, Code2, } from "lucide-react";
import { toast } from "sonner";
import githubLogo from '../assets/github.svg';
import googleLogo from '../assets/google.svg';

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
    window.location.href = "http://localhost:3000/user/google";
  };

  const handleGithubLogin = () => {
    window.location.href = "http://localhost:3000/user/github";
  };

  return (
    <div
      className="relative w-full min-h-screen overflow-y-auto flex justify-center p-4"
      style={{ backgroundColor: "#121212" }}
    >
      {/* Background */}
      <div className="absolute inset-0 z-0 bg-[#121212]" />

      {/* Dot Shader */}
      {/* <div className="absolute inset-0 z-10 pointer-events-none">
        <DotScreenShader />
      </div> */}

      {/* Content */}
      <div className="relative z-20 w-full max-w-md flex flex-col items-center justify-center">
        {/* Logo */}
        <div className="text-center mb-6">
          {/* <Code2 className="h-10 w-10 text-white mx-auto mb-3" /> */}
          <h1 className="text-5xl font-light text-white">CodeArena</h1>
          <p className="text-white/80 text-sm mt-1">Master your coding skills</p>
        </div>

        <Card className="backdrop-blur-xl bg-white/10 border-white/20 shadow-2xl w-full">
          <CardHeader>
            <CardTitle className="text-2xl font-semibold text-white text-center">
              Welcome Back
            </CardTitle>
            <p className="text-sm text-white/70 text-center">
              Sign in to continue your coding journey
            </p>
          </CardHeader>

          <CardContent>
            {/* LOGIN FORM */}
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
              {/* Email */}
              <div>
                <Label className="text-white flex items-center gap-2">
                  <Mail className="h-4 w-4" /> Email
                </Label>
                <Input
                  {...register("emailId")}
                  className="bg-white/10 text-white mt-1"
                  placeholder="Enter your email"
                />
                {errors.emailId && (
                  <p className="text-red-400 text-sm">{errors.emailId.message}</p>
                )}
              </div>

              {/* Password */}
              <div>
                <Label className="text-white flex items-center gap-2">
                  <Lock className="h-4 w-4" /> Password
                </Label>
                <div className="relative mt-1">
                  <Input
                    {...register("password")}
                    placeholder="Enter your password"
                    type={showPassword ? "text" : "password"}
                    className="bg-white/10 text-white pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70"
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </button>
                </div>
                <div className="text-right">
                <NavLink
                  to="/forgot-password"
                  className="text-sm text-white/70 hover:text-white underline underline-offset-4 transition-colors cursor-pointer"
                 >
                 Forgot your password?
                </NavLink>
                </div>

                {errors.password && (
                  <p className="text-red-400 text-sm">{errors.password.message}</p>
                )}
                
              </div>
              

              {/* Sign In */}
              <Button
                type="submit"
                // className="w-full bg-white text-black hover:bg-white/90 font-semibold py-4 text-base transition-all duration-200 shadow-lg hover:shadow-xl cursor-pointer"
                className="w-full bg-stone-200 hover:bg-stone-300 text-black font-semibold py-4 text-base transition-all duration-200 shadow-lg hover:shadow-xl cursor-pointer"

                disabled={loading}
            >
            {loading ? (
            <>
              <Spinner className="mr-2" />
                 Signing in...
               </>
                ) : (
                 'Sign In'
            )}
            </Button>

            </form>

            {/* OR DIVIDER */}
            <div className="flex items-center gap-3 my-6">
              <div className="flex-1 h-px bg-white/20" />
              <span className="text-xs text-white/60 uppercase tracking-wide">
                or
              </span>
              <div className="flex-1 h-px bg-white/20" />
            </div>

            {/* GOOGLE + GITHUB INLINE */}
            <div className="flex gap-3">
              <Button
                type="button"
                onClick={handleGoogleLogin}
                className="flex-1 bg-stone-200 text-black text-2xl hover:bg-stone-300 cursor-pointer font-semibold"
              >
                <img src={googleLogo} alt="Google" className="h-6 w-6 mr-3" />
                Google
              </Button>

              <Button
                type="button"
                onClick={handleGithubLogin}
                className="flex-1 bg-stone-200 text-black text-2xl hover:bg-stone-300 cursor-pointer font-semibold"
              > 
               <img src={githubLogo} alt="GitHub" className="h-6 w-6 mr-3" />
                GitHub
              </Button>
            </div>

            {/* Signup */}
            <p className="text-center mt-6 text-sm text-white/70">
              Don&apos;t have an account?{" "}
              <NavLink to="/signup" className="text-white underline">
                Sign Up
              </NavLink>
            </p>
          </CardContent>
        </Card>

        <p className="text-xs text-white/60 mt-6 text-center">
          Where thoughts take shape and code comes to life
        </p>
      </div>
    </div>
  );
}

export default Login;


