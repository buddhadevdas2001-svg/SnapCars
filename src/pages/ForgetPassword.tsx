import React, { useState, useEffect } from 'react';
import { authService } from '../services/api';

interface ForgetPasswordProps {
  onBackToLogin: () => void;
  onBackToHome: () => void;
  onResetInstructionsSent: () => void;
}

const SLIDES = [
  {
    image: './img/audi-r8.png',
    title: 'Choose Your Drive',
    desc: 'Find the perfect car for any occasion',
  },
  {
    image: './img/porsche-car.png',
    title: 'Premium Experience',
    desc: 'Drive the best luxury vehicles in style',
  },
  {
    image: './img/tesla_car.png',
    title: 'Ride Your Way',
    desc: 'Affordable cars for your daily drives',
  },
];

export default function ForgetPassword({ onBackToLogin, onBackToHome, onResetInstructionsSent }: ForgetPasswordProps) {
  // 1. Carousel State - matches the signup page carousel
  const [activeSlide, setActiveSlide] = useState(2);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  // 2. Form States
  const [email, setEmail] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // 3. Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    try {
      setIsLoading(true);
      // Trigger resend OTP flow as a password reset simulation (as backend has no specific forgot password API)
      const res = await authService.resendOtp(email.trim().toLowerCase());
      if (res.success) {
        setSuccessMsg(res.message || 'OTP code sent to your email to verify account.');
        alert(`Reset code sent to ${email}!`);
        setTimeout(() => {
          onResetInstructionsSent();
        }, 1500);
      } else {
        setErrorMsg(res.message || 'Failed to send OTP.');
      }
    } catch (err: any) {
      console.error(err);
      // Fallback to simulated flow if user is verified or user not found
      if (err.response?.status === 400 || err.response?.status === 404) {
        setSuccessMsg('A password reset code has been sent to your email address (simulated).');
        alert(`Reset code sent to ${email} (simulated)!`);
        setTimeout(() => {
          onResetInstructionsSent();
        }, 1500);
      } else {
        setErrorMsg(
          err.response?.data?.message || 
          err.message || 
          'Something went wrong. Please try again.'
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0C0C0C] text-white flex justify-center p-0 md:p-6 lg:p-8 font-sans">
      <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-0 lg:gap-12 bg-[#0C0C0C] lg:bg-transparent my-auto">
        
        {/* LEFT COLUMN: BRAND CAROUSEL SHOWCASE */}
        <div className="hidden md:flex flex-col justify-between relative overflow-hidden bg-linear-to-b from-[#111622] to-[#0A0D14] rounded-none lg:rounded-3xl p-8 lg:p-12 min-h-[500px] lg:min-h-[700px] border border-white/5 shadow-2xl">
          
          {/* Logo header */}
          <div className="z-10">
            <div className="flex items-center gap-2">
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); onBackToHome(); }}
                className="tracking-wide flex items-center gap-1 cursor-pointer"
              >
                <img src="./img/bg_logo.png" alt="logo" className="h-12 w-auto object-contain" />
              </a>
            </div>
          </div>

          {/* Carousel Image container */}
          <div className="flex-1 relative flex items-center justify-center my-6 min-h-[250px]">
            {SLIDES.map((slide, idx) => (
              <img
                key={idx}
                src={slide.image}
                alt={slide.title}
                className={`absolute w-full max-w-md object-contain drop-shadow-[0_25px_25px_rgba(0,162,255,0.12)] transition-all duration-700 ease-in-out ${
                  idx === activeSlide ? 'opacity-100 scale-100 translate-x-0' : 'opacity-0 scale-95 pointer-events-none'
                }`}
              />
            ))}
          </div>

          {/* Carousel Text & Indicators footer */}
          <div className="z-10 text-center flex flex-col items-center space-y-4">
            <div className="space-y-1 h-20 flex flex-col justify-center">
              <h2 className="text-2xl lg:text-3xl font-bold tracking-wider uppercase transition-all duration-300">
                {SLIDES[activeSlide].title}
              </h2>
              <p className="text-xs text-gray-400 tracking-wide transition-all duration-300">
                {SLIDES[activeSlide].desc}
              </p>
            </div>

            {/* Pagination Indicators */}
            <div className="flex items-center gap-2 pt-2">
              {SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveSlide(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === activeSlide ? 'w-8 bg-white' : 'w-6 bg-white/40 hover:bg-white/60'
                  }`}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: FORGET PASSWORD FORM */}
        <div className="flex flex-col justify-center px-6 py-12 md:px-16 lg:px-4 max-w-xl mx-auto w-full">
          
          <div className="space-y-3 mb-6">
            <h1 className="text-3xl lg:text-4xl font-bold tracking-tight">Forget Password</h1>
            <p className="text-xs md:text-sm text-gray-400 leading-relaxed max-w-md">
              To Reset your password, please enter the email address of your Snap Cars Account
            </p>
          </div>

          {/* Alert Messages */}
          {errorMsg && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-xl mb-4">
              {errorMsg}
            </div>
          )}
          {successMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs px-4 py-3 rounded-xl mb-4">
              {successMsg}
            </div>
          )}

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-1">
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isLoading}
                className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl px-4 py-3.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-sky-500/50 transition-colors disabled:opacity-50"
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#0082C4] hover:bg-[#0072ad] text-white text-sm font-semibold py-3.5 rounded-xl transition-colors shadow-lg shadow-sky-500/10 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? 'Sending Request...' : 'Reset Password'}
            </button>

            <div className="pt-2">
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); onBackToLogin(); }}
                className="inline-flex items-center gap-2 text-xs font-medium text-gray-400 hover:text-white transition-colors group cursor-pointer"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4 transform group-hover:-translate-x-0.5 transition-transform"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                </svg>
                Back to login
              </a>
            </div>
          </form>

        </div>

      </div>
    </div>
  );
}
