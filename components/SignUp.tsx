
import React, { useState } from 'react';
import { supabase } from '../lib/supabase';

const Auth: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    agreed: false
  });

  const formatPhoneNumber = (value: string) => {
    const cleaned = ('' + value).replace(/\D/g, '');
    const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
    if (match) return `(${match[1]}) ${match[2]}-${match[3]}`;
    return value;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (name === 'phone' ? formatPhoneNumber(value) : value)
    }));
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (isLogin) {
        const { error: loginError } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });
        if (loginError) throw loginError;
      } else {
        if (!formData.agreed) throw new Error("Please agree to the terms to continue.");
        
        const { error: signUpError } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            data: {
              full_name: formData.fullName,
              phone: formData.phone
            }
          }
        });
        
        if (signUpError) throw signUpError;
        
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) {
          setError("Account created! Please check your email to verify your account.");
        }
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-md w-full mx-auto bg-white p-10 rounded-[2.5rem] shadow-sm border border-slate-200 animate-in fade-in zoom-in-95 duration-500">
      <div className="text-center mb-10">
        {/* Centered CareRemind Logo */}
        <div className="flex justify-center mb-8">
          <div className="w-16 h-16 bg-green-600 rounded-2xl flex items-center justify-center shadow-xl shadow-green-100">
            <i className="fas fa-heartbeat text-white text-2xl"></i>
          </div>
        </div>
        
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">
          {isLogin ? 'Welcome Back' : 'Create Account'}
        </h2>
        <p className="text-slate-400 text-sm mt-2 font-medium">
          {isLogin ? 'Sign in to access care coordination' : 'Set up your caregiver dashboard in minutes'}
        </p>
      </div>

      {error && (
        <div className={`mb-8 p-4 rounded-2xl border text-sm font-medium ${
          error.includes("created") ? "bg-green-50 border-green-100 text-green-700" : "bg-red-50 border-red-100 text-red-600"
        }`}>
          <div className="flex items-center space-x-2">
            <i className={`fas ${error.includes("created") ? "fa-circle-check" : "fa-circle-exclamation"}`}></i>
            <span>{error}</span>
          </div>
        </div>
      )}

      <form onSubmit={handleAuth} className="space-y-5">
        {!isLogin && (
          <div>
            <label className="block text-[10px] font-bold text-slate-900 uppercase tracking-[0.2em] mb-2 ml-1">Full Name</label>
            <input
              required
              type="text"
              name="fullName"
              value={formData.fullName}
              onChange={handleChange}
              placeholder="Your Name"
              className="w-full px-5 py-4 bg-[#f8fafc] border border-slate-200 rounded-2xl focus:ring-4 focus:ring-green-500/5 focus:border-green-500/30 outline-none transition-all text-sm text-slate-900 placeholder:text-slate-900"
            />
          </div>
        )}

        <div>
          <label className="block text-[10px] font-bold text-slate-900 uppercase tracking-[0.2em] mb-2 ml-1">Email</label>
          <input
            required
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="name@email.com"
            className="w-full px-5 py-4 bg-[#f8fafc] border border-slate-200 rounded-2xl focus:ring-4 focus:ring-green-500/5 focus:border-green-500/30 outline-none transition-all text-sm text-slate-900 placeholder:text-slate-900"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-900 uppercase tracking-[0.2em] mb-2 ml-1">Password</label>
          <input
            required
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
            className="w-full px-5 py-4 bg-[#f8fafc] border border-slate-200 rounded-2xl focus:ring-4 focus:ring-green-500/5 focus:border-green-500/30 outline-none transition-all text-sm text-slate-900 placeholder:text-slate-900"
          />
        </div>

        {!isLogin && (
          <div>
            <label className="block text-[10px] font-bold text-slate-900 uppercase tracking-[0.2em] mb-2 ml-1">Phone</label>
            <input
              required
              type="tel"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="(555) 000-0000"
              className="w-full px-5 py-4 bg-[#f8fafc] border border-slate-200 rounded-2xl focus:ring-4 focus:ring-green-500/5 focus:border-green-500/30 outline-none transition-all text-sm text-slate-900 placeholder:text-slate-900"
            />
          </div>
        )}

        {!isLogin && (
          <div className="pt-2">
            <label className="flex items-start space-x-3 cursor-pointer group">
              <input
                required
                type="checkbox"
                name="agreed"
                checked={formData.agreed}
                onChange={handleChange}
                className="mt-1 w-4 h-4 text-green-600 bg-slate-50 border-slate-300 rounded focus:ring-green-500"
              />
              <span className="text-xs text-slate-400 font-medium leading-relaxed group-hover:text-slate-600 transition-colors">
                I agree to the <a href="#" className="text-slate-900 underline font-bold">Terms of Service</a> and <a href="#" className="text-slate-900 underline font-bold">Privacy Policy</a>.
              </span>
            </label>
          </div>
        )}

        <button
          disabled={isSubmitting}
          type="submit"
          className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-5 rounded-2xl transition-all flex items-center justify-center space-x-2 disabled:opacity-50 mt-4 shadow-xl shadow-green-100"
        >
          {isSubmitting ? (
            <i className="fas fa-spinner animate-spin"></i>
          ) : (
            <>
              <span className="tracking-tight">{isLogin ? 'Sign In' : 'Create Account'}</span>
              <i className="fas fa-arrow-right text-[10px] opacity-40"></i>
            </>
          )}
        </button>
      </form>

      <div className="mt-10 pt-8 border-t border-slate-100 text-center">
        <button 
          onClick={() => setIsLogin(!isLogin)}
          className="text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-green-600 transition-colors"
        >
          {isLogin ? "Join CareRemind" : "Already a member? Login"}
        </button>
      </div>
    </div>
  );
};

export default Auth;
