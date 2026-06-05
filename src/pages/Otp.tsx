import React, { useState, useEffect, useRef } from 'react';
import { authService } from '../services/api';

interface OtpProps {
  email: string;
  onBackToLogin: () => void;
  onBackToHome: () => void;
  onOtpSuccess: () => void;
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

export default function Otp({ email, onBackToLogin, onBackToHome, onOtpSuccess }: OtpProps) {
  // 1. Carousel State - matches the signup page carousel
  const [activeSlide, setActiveSlide] = useState(2);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  // 2. OTP Code State and Input Refs
  const [otpValues, setOtpValues] = useState<string[]>(Array(6).fill(''));
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // 3. Resend Countdown Timer State
  const [countdown, setCountdown] = useState(30);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // Handle key input and forwarding
  const handleChange = (value: string, index: number) => {
    // Only allow numeric input
    if (value && !/^\d$/.test(value)) return;

    const newValues = [...otpValues];
    newValues[index] = value;
    setOtpValues(newValues);
    setErrorMsg('');

    // Focus next field if typing value
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  // Handle backspace backward focus
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === 'Backspace') {
      if (!otpValues[index] && index > 0) {
        // Focus previous field and erase it
        inputRefs.current[index - 1]?.focus();
        const newValues = [...otpValues];
        newValues[index - 1] = '';
        setOtpValues(newValues);
      } else {
        // Just erase current field
        const newValues = [...otpValues];
        newValues[index] = '';
        setOtpValues(newValues);
      }
      setErrorMsg('');
    }
  };

  // 4. Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const code = otpValues.join('');
    if (code.length < 6) {
      setErrorMsg('Please enter all 6 digits of the verification code.');
      return;
    }

    try {
      setIsLoading(true);
      const res = await authService.verifyOtp(email, code);
      if (res.success) {
        alert(res.message || 'Email verified successfully! You can now log in.');
        onOtpSuccess();
      } else {
        setErrorMsg(res.message || 'OTP verification failed');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(
        err.response?.data?.message || 
        err.message || 
        'Something went wrong. Please check your code and try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // Handle Resend Click
  const handleResend = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (countdown === 0) {
      try {
        setIsLoading(true);
        const res = await authService.resendOtp(email);
        if (res.success) {
          setCountdown(30);
          setOtpValues(Array(6).fill(''));
          setErrorMsg('');
          inputRefs.current[0]?.focus();
          alert(res.message || 'A new verification code has been sent to your email.');
        } else {
          setErrorMsg(res.message || 'Failed to resend OTP.');
        }
      } catch (err: any) {
        console.error(err);
        setErrorMsg(
          err.response?.data?.message || 
          err.message || 
          'Failed to resend verification code. Please try again.'
        );
      } finally {
        setIsLoading(false);
      }
    }
  };

  // Mask email helper (e.g. arpita@gmail.com -> a***a@gmail.com)
  const maskEmail = (val: string) => {
    if (!val || !val.includes('@')) return 'your email';
    const [local, domain] = val.split('@');
    if (local.length <= 2) return val;
    return `${local[0]}***${local[local.length - 1]}@${domain}`;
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

        {/* RIGHT COLUMN: OTP VERIFICATION FORM */}
        <div className="flex flex-col justify-center px-6 py-12 md:px-16 lg:px-4 max-w-xl mx-auto w-full">
          
          <div className="space-y-2 mb-8">
            <h1 className="text-3xl lg:text-4xl font-bold tracking-tight">Verify OTP</h1>
            <p className="text-xs md:text-sm text-gray-400 leading-relaxed font-medium">
              We've sent a 6 digit verification code to your email
              <span className="text-white font-semibold ml-1">{maskEmail(email)}</span>, Please enter it below
            </p>
          </div>

          {/* Error Message Alert */}
          {errorMsg && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-xl mb-4">
              {errorMsg}
            </div>
          )}

          <form className="space-y-6" onSubmit={handleSubmit}>
            {/* 6-Digit OTP Box Layout */}
            <div className="grid grid-cols-6 gap-2 sm:gap-3">
              {otpValues.map((val, idx) => (
                <input
                  key={idx}
                  type="text"
                  maxLength={1}
                  value={val}
                  disabled={isLoading}
                  ref={(el) => { inputRefs.current[idx] = el; }}
                  onChange={(e) => handleChange(e.target.value, idx)}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  className="w-full h-12 sm:h-14 bg-[#1A1A1A] border border-white/10 rounded-xl text-center text-lg font-semibold text-white focus:outline-none focus:border-sky-500/50 transition-colors disabled:opacity-50"
                />
              ))}
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#0082C4] hover:bg-[#0072ad] text-white text-sm font-semibold py-3.5 rounded-xl transition-colors shadow-lg shadow-sky-500/10 cursor-pointer disabled:opacity-50"
            >
              {isLoading ? 'Verifying...' : 'Verify & Continue'}
            </button>

            {/* Resend & Navigation Options */}
            <div className="pt-2 flex items-center justify-between">
              <p className="text-xs text-gray-400 font-medium">
                Didn't receive the code?
                {countdown > 0 ? (
                  <span className="text-sky-500/60 font-semibold ml-1">
                    Resend in {countdown}s
                  </span>
                ) : (
                  <a
                    href="#"
                    onClick={handleResend}
                    className="text-sky-500 hover:text-sky-400 transition-colors font-semibold ml-1 cursor-pointer"
                  >
                    Resend Code
                  </a>
                )}
              </p>

              <a
                href="#"
                onClick={(e) => { e.preventDefault(); onBackToLogin(); }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-gray-400 hover:text-white transition-colors group cursor-pointer"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-3.5 w-3.5 transform group-hover:-translate-x-0.5 transition-transform"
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
