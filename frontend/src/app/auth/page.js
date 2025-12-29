"use client";
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext'; // Humara banaya hua context
import { useRouter } from 'next/navigation'; // Page change karne ke liye
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'; // Icons

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(false); // Default Signup jaisa screenshot mein hai
  const [showPassword, setShowPassword] = useState(false);
  
  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { signUp, logIn, googleSignIn } = useAuth();
  const router = useRouter();

  // Form Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        // Login Logic
        await logIn(email, password);
      } else {
        // Signup Logic
        if (password !== confirmPassword) {
          return setError("Passwords do not match");
        }
        await signUp(email, password);
      }
      // Success hone par Home page par bhejo
      router.push('/');
    } catch (err) {
      setError(err.message.replace('Firebase:', '').replace('auth/', ''));
    }
    setLoading(false);
  };

  // Google Login Handler
  const handleGoogle = async () => {
    try {
      await googleSignIn();
      router.push('/');
    } catch (err) {
      setError("Google Sign In Failed");
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      
      {/* Logo Area */}
      <div className="mb-6 flex items-center gap-2">
        <div className="w-8 h-8 bg-blue-600 rotate-45 rounded-md flex items-center justify-center">
            <div className="w-3 h-3 bg-white -rotate-45"></div>
        </div>
        <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Downbook</h1>
      </div>

      {/* Main Card */}
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-[450px] p-8 transition-all duration-300">
        
        {/* Header Text */}
        <div className="text-center mb-8">
          <h2 className="text-2xl font-bold text-gray-900">
            {isLogin ? 'Welcome Back' : 'Welcome to Downbook'}
          </h2>
          <p className="text-gray-500 text-sm mt-2">
            Manage your downloads and access exclusive features.
          </p>
        </div>

        {/* Error Message Alert */}
        {error && (
          <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded text-sm text-center">
            {error}
          </div>
        )}

        {/* Tabs: Log In / Sign Up */}
        <div className="flex border-b border-gray-200 mb-6">
          <button
            onClick={() => setIsLogin(true)}
            className={`flex-1 pb-3 text-sm font-semibold transition-colors ${
              isLogin ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            Log In
          </button>
          <button
            onClick={() => setIsLogin(false)}
            className={`flex-1 pb-3 text-sm font-semibold transition-colors ${
              !isLogin ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-400 hover:text-gray-600'
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          
          {/* Email */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Email Address</label>
            <div className="relative">
                <input 
                type="email" 
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com" 
                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 pl-10 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
                />
                <Mail className="absolute left-3 top-3.5 text-gray-400" size={18} />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Password</label>
            <div className="relative">
              <input 
                type={showPassword ? "text" : "password"} 
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password" 
                className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 pl-10 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
              />
              <Lock className="absolute left-3 top-3.5 text-gray-400" size={18} />
              <button 
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600"
              >
                {showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
              </button>
            </div>
            
            {/* Password Strength Indicator (Only on Signup) */}
            {!isLogin && password.length > 0 && (
              <div className="flex gap-1 mt-2">
                <div className={`h-1 flex-1 rounded-full ${password.length > 4 ? 'bg-green-500' : 'bg-gray-200'}`}></div>
                <div className={`h-1 flex-1 rounded-full ${password.length > 6 ? 'bg-green-500' : 'bg-gray-200'}`}></div>
                <div className={`h-1 flex-1 rounded-full ${password.length > 8 ? 'bg-green-500' : 'bg-gray-200'}`}></div>
                <div className={`h-1 flex-1 rounded-full ${password.length > 10 ? 'bg-green-500' : 'bg-gray-200'}`}></div>
                <span className="text-xs text-gray-500 ml-1">
                    {password.length > 8 ? 'Good' : 'Weak'}
                </span>
              </div>
            )}
          </div>

          {/* Confirm Password (Only for Signup) */}
          {!isLogin && (
             <div>
             <label className="block text-xs font-bold text-gray-700 uppercase mb-1">Confirm Password</label>
             <div className="relative">
               <input 
                 type="password" 
                 required
                 value={confirmPassword}
                 onChange={(e) => setConfirmPassword(e.target.value)}
                 placeholder="Repeat your password" 
                 className="w-full bg-gray-50 border border-gray-200 rounded-lg px-4 py-3 pl-10 text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all"
               />
               <Lock className="absolute left-3 top-3.5 text-gray-400" size={18} />
             </div>
           </div>
          )}

          {/* Terms Checkbox */}
          {!isLogin && (
            <div className="flex items-start gap-2 pt-1">
              <input type="checkbox" required className="mt-1 w-4 h-4 text-blue-600 rounded focus:ring-blue-500 border-gray-300" />
              <p className="text-xs text-gray-500 leading-snug">
                I agree to the <span className="text-blue-600 font-semibold cursor-pointer hover:underline">Terms of Service</span> and <span className="text-blue-600 font-semibold cursor-pointer hover:underline">Privacy Policy</span>.
              </p>
            </div>
          )}

          {/* Submit Button */}
          <button 
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 disabled:opacity-70"
          >
            {loading ? 'Processing...' : (isLogin ? 'Log In' : 'Create Account')} 
            {!loading && <span>&rarr;</span>}
          </button>
        </form>

        <div className="my-6 flex items-center gap-4">
          <div className="h-px bg-gray-200 flex-1"></div>
          <span className="text-[10px] text-gray-400 font-bold tracking-wider">OR CONTINUE WITH</span>
          <div className="h-px bg-gray-200 flex-1"></div>
        </div>

        {/* Social Buttons */}
        <div className="grid grid-cols-2 gap-4">
          <button 
            type="button"
            onClick={handleGoogle}
            className="flex items-center justify-center gap-2 bg-gray-50 hover:bg-white border border-gray-200 py-2.5 rounded-lg text-sm font-semibold text-gray-700 transition-all hover:shadow-sm"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            <span>Google</span>
          </button>
          <button className="flex items-center justify-center gap-2 bg-[#1877F2] hover:bg-blue-700 py-2.5 rounded-lg text-sm font-semibold text-white transition-all shadow-sm hover:shadow-md">
            <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036c-2.048 0-2.733.984-2.733 2.582v1.39h4.508l-.631 3.667h-3.876v7.98H9.101z"/></svg>
            <span>Facebook</span>
          </button>
        </div>

        <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
                {isLogin ? "Don't have an account?" : "Already have an account?"} 
                <button 
                  onClick={() => { setIsLogin(!isLogin); setError(''); }} 
                  className="ml-1 text-blue-600 font-bold hover:underline"
                >
                    {isLogin ? "Sign Up" : "Log In"}
                </button>
            </p>
        </div>
        
        <div className="mt-8 flex justify-center items-center text-xs text-gray-400 gap-1 opacity-70">
             <Lock size={12} /> Secure & Private Connection
        </div>

      </div>
      
      {/* Footer Copyright */}
      <div className="mt-8 text-gray-400 text-xs">
        &copy; 2023 Downbook Inc. All rights reserved.
      </div>
    </div>
  );
}