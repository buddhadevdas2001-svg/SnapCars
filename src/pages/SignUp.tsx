import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

interface SignUpProps {
  onBackToHome: () => void;
  onSignInClick: () => void;
  onSignUpSuccess: (email: string) => void;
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

export default function SignUp({ onBackToHome, onSignInClick, onSignUpSuccess }: SignUpProps) {
  const { register } = useAuth();
  
  // 1. Carousel State
  const [activeSlide, setActiveSlide] = useState(2);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, []);

  // 2. Form States
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // 3. Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (!firstName.trim() || !lastName.trim()) {
      setErrorMsg('Please fill in your first and last name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('Password must be at least 6 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    if (!acceptTerms) {
      setErrorMsg('You must accept the Terms & Conditions.');
      return;
    }

    try {
      setIsLoading(true);
      const res = await register({
        userName: `${firstName.trim()} ${lastName.trim()}`,
        email: email.trim().toLowerCase(),
        password: password
      });
      
      if (res.success) {
        alert(res.message || 'Verification OTP sent to your email!');
        onSignUpSuccess(email.trim().toLowerCase());
      } else {
        setErrorMsg(res.message || 'Registration failed');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(
        err.response?.data?.message || 
        err.message || 
        'Something went wrong. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="page-transition min-h-screen bg-[#0C0C0C] text-white flex justify-center p-0 md:p-6 lg:p-8 font-sans">
      <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-2 gap-0 lg:gap-12 bg-[#0C0C0C] lg:bg-transparent my-auto">
        
        {/* LEFT COLUMN: BRAND CAROUSEL SHOWCASE */}
        <div className="hidden md:flex flex-col justify-between relative overflow-hidden bg-linear-to-b from-[#111622] to-[#0A0D14] rounded-none lg:rounded-3xl p-8 lg:p-10 min-h-[500px] lg:min-h-[700px] border border-white/5 shadow-2xl">
          
          {/* Logo header */}
          <div className="z-10">
            <div className="flex items-center gap-2">
              <a href="#" onClick={(e) => { e.preventDefault(); onBackToHome(); }} className="tracking-wide flex items-center gap-1">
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
                className={`absolute w-full max-w-md object-contain drop-shadow-[0_25px_25px_rgba(0,162,255,0.15)] transition-all duration-700 ease-in-out ${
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

        {/* RIGHT COLUMN: SIGN UP FORM */}
        <div className="flex flex-col justify-center px-6 py-12 md:px-16 lg:px-4 max-w-xl mx-auto w-full">
          
          <div className="space-y-2 mb-8">
            <h1 className="text-3xl lg:text-4xl font-bold tracking-tight">Create an Account</h1>
            <p className="text-sm text-gray-400 font-medium">
              Already have an account?
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); onSignInClick(); }}
                className="text-sky-500 hover:text-sky-400 transition-colors font-semibold ml-1 cursor-pointer"
              >
                Sign In
              </a>
            </p>
          </div>

          {/* Error Message Alert */}
          {errorMsg && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs px-4 py-3 rounded-xl mb-4">
              {errorMsg}
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <input
                  type="text"
                  placeholder="First Name"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  disabled={isLoading}
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl px-4 py-3.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-sky-500/50 transition-colors disabled:opacity-50"
                />
              </div>
              <div className="space-y-1">
                <input
                  type="text"
                  placeholder="Last Name"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  disabled={isLoading}
                  className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl px-4 py-3.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-sky-500/50 transition-colors disabled:opacity-50"
                />
              </div>
            </div>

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

            <div className="space-y-1">
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl px-4 py-3.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-sky-500/50 transition-colors disabled:opacity-50"
              />
            </div>

            <div className="space-y-1">
              <input
                type="password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled={isLoading}
                className="w-full bg-[#1A1A1A] border border-white/10 rounded-xl px-4 py-3.5 text-sm text-white placeholder-gray-500 focus:outline-none focus:border-sky-500/50 transition-colors disabled:opacity-50"
              />
            </div>

            <div className="flex items-center gap-2 pt-1 pb-3">
              <input
                type="checkbox"
                id="terms"
                checked={acceptTerms}
                onChange={(e) => setAcceptTerms(e.target.checked)}
                disabled={isLoading}
                className="w-4 h-4 accent-sky-500 bg-[#1A1A1A] border border-white/10 rounded cursor-pointer disabled:opacity-50"
              />
              <label
                id="terms-label"
                htmlFor="terms"
                className="text-xs text-sky-500 font-medium cursor-pointer select-none hover:text-sky-400 transition-colors"
              >
                Accept terms & Conditions
              </label>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-[#0082C4] hover:bg-[#0072ad] text-white text-sm font-semibold py-3.5 rounded-xl transition-colors shadow-lg shadow-sky-500/10 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoading ? 'Creating Account...' : 'Sign Up'}
            </button>
          </form>

          <div className="relative flex py-6 items-center">
            <div className="grow border-t border-white/5"></div>
            <span className="shrink mx-4 text-[10px] text-gray-500 uppercase font-bold tracking-widest">
              Or Sign In With
            </span>
            <div className="grow border-t border-white/5"></div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => alert('Continuing with Google...')}
              className="flex items-center justify-center gap-2.5 bg-transparent border border-white/10 hover:bg-white/5 text-xs text-gray-300 font-medium py-3 rounded-xl transition-colors cursor-pointer"
            >
              <img src="./img/google.png" alt="google" />
              Continue with Google
            </button>

            <button
              type="button"
              onClick={() => alert('Continuing with Apple...')}
              className="flex items-center justify-center gap-2.5 bg-transparent border border-white/10 hover:bg-white/5 text-xs text-gray-300 font-medium py-3 rounded-xl transition-colors cursor-pointer"
            >
              <img src="./img/apple.png" alt="apple_logo" />
              Continue with Apple
            </button>

          </div>

        </div>

      </div>
    </div>
  );
}
