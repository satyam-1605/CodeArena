
import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, NavLink } from 'react-router';
import { registerUser } from '../authSlice';
import { toast } from 'sonner';

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";


import { Eye, EyeOff, Mail, Lock, User, Code2 } from "lucide-react";

const signupSchema = z.object({
  firstName: z.string().min(3, "Minimum character should be 3"),
  emailId: z.string().email("Invalid Email"),
  password: z.string().min(8, "Password is too weak")
});

function signup() {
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
      await dispatch(registerUser(data)).unwrap();
      toast.success("Account created successfully", { duration: 1500 });
      navigate("/");
    } catch {}
  };

  return (
    <div
  className="relative w-full min-h-screen overflow-y-auto flex justify-center p-4"
  style={{ backgroundColor: "#121212" }}
>
  {/* Background */}
  <div className="absolute inset-0 z-0 bg-[#121212]" />

 

  {/* Content */}
  <div className="relative z-20 w-full max-w-md flex flex-col items-center justify-center">
    {/* Logo */}
    <div className="text-center mb-6">
      <h1 className="text-5xl font-light text-white">CodeArena</h1>
      <p className="text-white/80 text-sm mt-1">
        Create your coding account
      </p>
    </div>

    {/* SIGNUP CARD */}
    <Card className="backdrop-blur-xl bg-white/10 border-white/20 shadow-2xl w-full">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold text-white text-center">
          Create Account
        </CardTitle>
        <p className="text-sm text-white/70 text-center">
          Start your coding journey today
        </p>
      </CardHeader>

      <CardContent>
        {/* SIGNUP FORM */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          
          {/* First Name */}
          <div>
            <Label className="text-white flex items-center gap-2">
              <User className="h-4 w-4" /> Name
            </Label>
            <Input
              {...register("firstName")}
              placeholder="Enter your name"
              className="bg-white/10 text-white mt-1"
            />
            {errors.firstName && (
              <p className="text-red-400 text-sm">
                {errors.firstName.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <Label className="text-white flex items-center gap-2">
              <Mail className="h-4 w-4" /> Email
            </Label>
            <Input
              {...register("emailId")}
              placeholder="Enter your email"
              className="bg-white/10 text-white mt-1"
            />
            {errors.emailId && (
              <p className="text-red-400 text-sm">
                {errors.emailId.message}
              </p>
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
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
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
            {errors.password && (
              <p className="text-red-400 text-sm">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* SIGN UP BUTTON */}
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-stone-200 hover:bg-stone-300 text-black font-semibold py-5 text-base transition-all duration-200 shadow-lg hover:shadow-xl cursor-pointer"
          >
            {loading ? (
              <>
                <Spinner className="mr-2" />
                Creating account...
              </>
            ) : (
              "Sign Up"
            )}
          </Button>
        </form>

        {/* LOGIN LINK */}
        <p className="text-center mt-6 text-sm text-white/70">
          Already have an account?{" "}
          <NavLink to="/login" className="text-white underline">
            Sign In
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

export default signup;
