import React, { useState } from 'react';

interface ContactPageProps {
  onNavigate: (page: string) => void;
  isLoggedIn: boolean;
  onLoginClick: () => void;
  onSignUpClick: () => void;
}

interface FAQItem {
  question: string;
  answer: string;
}

const FAQ_DATA: FAQItem[] = [
  {
    question: 'How can I book a car?',
    answer: 'Booking a ride is simple. Just browse through our premium fleet selection, select your pickup time, choose your desired duration, and secure your vehicle with our instant online payment gateway.'
  },
  {
    question: 'What documents are required?',
    answer: "To finalize your car delivery, you will need to upload a valid government-issued driver's license along with a corresponding identity verification card (Passport, National ID, or Aadhaar card)."
  },
  {
    question: 'Can I cancel my booking?',
    answer: 'Yes, free cancellations are available up to 24 hours prior to your scheduled pickup time. Cancellations requested later may incur a minor administrative reservation fee.'
  },
  {
    question: 'Is fuel included in the rental price?',
    answer: 'Vehicles are typically provided with a full tank of fuel. We kindly request that you return the vehicle with the equivalent amount of fuel, or select our pre-paid fuel option during booking.'
  },
  {
    question: 'Do you provide doorstep delivery?',
    answer: 'Absolutely! We offer convenient doorstep delivery and vehicle retrieval options directly to your home, office, or airport terminal location for a hassle-free premium transit experience.'
  }
];

const ContactPage: React.FC<ContactPageProps> = ({
  onNavigate,
  isLoggedIn,
  onLoginClick,
  onSignUpClick,
}) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [email, setEmail] = useState('');
  
  // Form States
  const [name, setName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [agreePrivacy, setAgreePrivacy] = useState(false);

  // FAQ open/close states
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null);

  // Map Zoom State (Visual simulation)
  const [zoomLevel, setZoomLevel] = useState(14);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      alert('Thank you for subscribing to SnapCars newsletter!');
      setEmail('');
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !formEmail || !message) {
      alert('Please fill out Name, Email, and Message.');
      return;
    }
    if (!agreePrivacy) {
      alert('Please agree to the Privacy Policy to proceed.');
      return;
    }
    alert(`Thank you, ${name}! Your message regarding "${subject || 'General inquiry'}" has been sent. Our team will contact you shortly.`);
    // Reset form
    setName('');
    setFormEmail('');
    setPhone('');
    setSubject('');
    setMessage('');
    setAgreePrivacy(false);
  };

  const toggleFaq = (index: number) => {
    setOpenFaqIndex(openFaqIndex === index ? null : index);
  };

  const navLinks = [
    { key: 'home', label: 'Home' },
    { key: 'cars', label: 'Cars' },
    { key: 'my_booking', label: 'My Booking' },
    { key: 'contact', label: 'Contact' },
    { key: 'about', label: 'About' },
  ];

  return (
    <div className="bg-[#000000] text-white min-h-screen font-sans flex flex-col justify-between selection:bg-[#0082C4]/30">
      
      {/* ── NAVBAR ── */}
      <nav className="bg-black fixed z-50 w-full shadow-lg shadow-white/10">
        <div className="mx-6">
          <div className="flex items-center justify-between h-16">
            {/* LEFT: LOGO */}
            <button onClick={() => onNavigate('home')} className="logo">
              <img src="./img/logo.png" alt="logo" className="h-12 w-auto object-contain" />
            </button>

            {/* CENTER: MENU */}
            <div className="hidden md:flex space-x-8 text-[11px]">
              {navLinks.map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => onNavigate(key)}
                  className={key === 'contact'
                    ? 'text-[#0080B4] border-b-2 border-[#0080B4] pb-1'
                    : 'text-gray-300 hover:text-white border-b-2 border-transparent pb-1 transition-colors'}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* RIGHT: ACTIONS */}
            <div className="hidden md:flex items-center space-x-4 pr-2">
              <button className="text-white" onClick={() => {}}>
                <img src="./img/search.png" alt="Search" className="h-6 w-6" />
              </button>
              {!isLoggedIn ? (
                <>
                  <button onClick={onLoginClick} className="border border-white text-white px-4 py-2 rounded-md hover:bg-white hover:text-black transition text-[11px]">
                    Log In
                  </button>
                  <button onClick={onSignUpClick} className="bg-white text-black px-4 py-2 rounded-md hover:bg-gray-200 transition text-[11px] shadow-lg shadow-white/20">
                    Sign Up
                  </button>
                </>
              ) : (
                <button onClick={() => onNavigate('dashboard')} className="bg-white hover:bg-slate-200 text-black text-[11px] font-bold py-2.5 px-4 rounded-xl transition-all">
                  Dashboard
                </button>
              )}
            </div>

            {/* MOBILE MENU BUTTON */}
            <div className="md:hidden">
              <button className="text-white text-2xl" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
                ☰
              </button>
            </div>
          </div>
        </div>

        {/* MOBILE MENU */}
        {isMobileMenuOpen && (
          <div className="md:hidden px-4 pb-4 space-y-3 bg-black border-t border-white/10">
            {navLinks.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => {
                  onNavigate(key);
                  setIsMobileMenuOpen(false);
                }}
                className="block text-gray-300 hover:text-white w-full text-left text-sm py-1"
              >
                {label}
              </button>
            ))}
            <div className="pt-3 space-y-2">
              {!isLoggedIn ? (
                <>
                  <button
                    onClick={() => { onLoginClick(); setIsMobileMenuOpen(false); }}
                    className="block w-full border border-white text-white text-center py-2 rounded-md text-sm"
                  >
                    Log In
                  </button>
                  <button
                    onClick={() => { onSignUpClick(); setIsMobileMenuOpen(false); }}
                    className="block w-full bg-white text-black text-center py-2 rounded-md text-sm"
                  >
                    Sign Up
                  </button>
                </>
              ) : (
                <button
                  onClick={() => { onNavigate('dashboard'); setIsMobileMenuOpen(false); }}
                  className="block w-full bg-white text-black text-center py-2 rounded-md font-bold text-[11px]"
                >
                  Dashboard
                </button>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* ── MAIN CONTENT ── */}
      <main className="flex-grow">
        
        {/* ── HERO BANNER SECTION ── */}
        <section className="w-full min-h-100 lg:min-h-120 bg-[#060A12] relative overflow-hidden flex items-center py-12 pt-20">
          {/* Decorative background asset */}
          <img
            src="./img/banner_img.png"
            alt="Decorative background asset"
            className="absolute inset-0 w-full h-full object-cover pointer-events-none select-none z-0 bg-cover opacity-60"
            loading="lazy"
            onError={(e) => {
              // Fallback to absolute gradient if image doesn't exist
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />

          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/45 to-transparent z-5 pointer-events-none" />

          <div className="max-w-7xl mx-auto w-full px-6 grid grid-cols-1 md:grid-cols-12 items-center gap-8 relative z-10">
            <div className="col-span-1 md:col-span-6 lg:col-span-5 flex flex-col space-y-4 text-left order-2 md:order-1">
              <span className="text-sm font-semibold tracking-wider text-[#0082C4] uppercase">
                Contact Us
              </span>
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-[1.15] tracking-tight">
                We're here to <br className="hidden sm:inline" />
                <span className="text-[#0082C4]">help you</span>
              </h1>
              <p className="text-[11px] sm:text-[11px] text-white font-medium leading-relaxed max-w-sm">
                Have questions about cars or services? <br />
                Our team is ready to assist you.
              </p>
            </div>
          </div>
        </section>

        {/* ── INFORMATION CARDS SECTION ── */}
        <div className="w-full bg-[#000000] py-10 px-4 sm:px-6 lg:px-8 font-sans">
          <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Card 1: Our Location */}
            <div className="bg-gradient-to-b from-[#000000] border border-cyan-500/20 rounded-xl p-6 flex flex-col justify-between shadow-xl min-h-55 relative overflow-hidden group">
              <div className="absolute left-0 top-1/2 -translate-x-1 w-full h-1/2 bg-[#004a68] opacity-20 blur-2xl group-hover:opacity-35 transition-opacity duration-300"></div>
              <div className="space-y-4 relative z-10">
                <div className="w-12 h-12 bg-gradient-to-br from-[#0c2445] to-[#07162c] border border-cyan-500/30 rounded-xl flex items-center justify-center shadow-md">
                  <img src="./img/boxicons_location-filled.png" alt="map" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-xl font-semibold text-white tracking-wide">Our Location</h3>
                  <p className="text-xs text-gray-400 font-normal leading-relaxed">
                    6th Avenue, Kolkata - 700001 <br />
                    West Bengal, India
                  </p>
                </div>
              </div>
              <div className="pt-4 relative z-10">
                <a href="https://maps.google.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-500 hover:text-cyan-400 transition-colors group">
                  View on Map
                  <img src="./img/weui_arrow-filled.png" alt="arrow" className="h-4 w-3 transform group-hover:translate-x-0.5 transition-transform" />
                </a>
              </div>
            </div>

            {/* Card 2: Phone Number */}
            <div className="bg-gradient-to-b from-[#000000] border border-cyan-500/20 rounded-xl p-6 flex flex-col justify-between shadow-xl min-h-55 relative overflow-hidden group">
              <div className="absolute left-0 top-1/2 -translate-x-1 w-full h-1/2 bg-[#004a68] opacity-20 blur-2xl group-hover:opacity-35 transition-opacity duration-300"></div>
              <div className="space-y-4 relative z-10">
                <div className="w-12 h-12 bg-gradient-to-br from-[#0c2445] to-[#07162c] border border-cyan-500/30 rounded-xl flex items-center justify-center shadow-md">
                  <img src="./img/ic_baseline-phone.png" alt="phone" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-xl font-semibold text-white tracking-wide">Phone Number</h3>
                  <p className="text-xs text-gray-400 font-normal leading-relaxed tracking-wider">
                    +91 4567930098 <br />
                    033 23456987
                  </p>
                </div>
              </div>
              <div className="pt-4 relative z-10">
                <a href="tel:+914567930098" className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-500 hover:text-cyan-400 transition-colors group">
                  Call Us Now
                  <img src="./img/weui_arrow-filled.png" alt="arrow" className="h-4 w-3 transform group-hover:translate-x-0.5 transition-transform" />
                </a>
              </div>
            </div>

            {/* Card 3: Email */}
            <div className="bg-gradient-to-b from-[#000000] border border-cyan-500/20 rounded-xl p-6 flex flex-col justify-between shadow-xl min-h-55 relative overflow-hidden group">
              <div className="absolute left-0 top-1/2 -translate-x-1 w-full h-1/2 bg-[#004a68] opacity-20 blur-2xl group-hover:opacity-35 transition-opacity duration-300"></div>
              <div className="space-y-4 relative z-10">
                <div className="w-12 h-12 bg-gradient-to-br from-[#0c2445] to-[#07162c] border border-cyan-500/30 rounded-xl flex items-center justify-center shadow-md">
                  <img src="./img/line-md_email.png" alt="email" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-xl font-semibold text-white tracking-wide">Email Address</h3>
                  <p className="text-xs text-gray-400 font-normal leading-relaxed">
                    info@snapcars.com <br />
                    support@snapcars.com
                  </p>
                </div>
              </div>
              <div className="pt-4 relative z-10">
                <a href="mailto:info@snapcars.com" className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-500 hover:text-cyan-400 transition-colors group">
                  Send Email
                  <img src="./img/weui_arrow-filled.png" alt="arrow" className="h-4 w-3 transform group-hover:translate-x-0.5 transition-transform" />
                </a>
              </div>
            </div>

            {/* Card 4: Working Hours */}
            <div className="bg-gradient-to-b from-[#000000] border border-cyan-500/20 rounded-xl p-6 flex flex-col justify-between shadow-xl min-h-55 relative overflow-hidden group">
              <div className="absolute left-0 top-1/2 -translate-x-1 w-full h-1/2 bg-[#004a68] opacity-20 blur-2xl group-hover:opacity-35 transition-opacity duration-300"></div>
              <div className="space-y-4 relative z-10">
                <div className="w-12 h-12 bg-gradient-to-br from-[#0c2445] to-[#07162c] border border-cyan-500/30 rounded-xl flex items-center justify-center shadow-md">
                  <img src="./img/tdesign_time-filled.png" alt="clock" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="text-xl font-semibold text-white tracking-wide">Working Hours</h3>
                  <p className="text-xs text-gray-400 font-normal leading-relaxed">
                    Mon - Sat: 8:00 AM - 10:00 PM <br />
                    Sun: 9:00 AM - 8:00 PM
                  </p>
                </div>
              </div>
              <div className="pt-4 relative z-10">
                <a href="https://maps.google.com" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 text-xs font-semibold text-cyan-500 hover:text-cyan-400 transition-colors group">
                  View on Map
                  <img src="./img/weui_arrow-filled.png" alt="arrow" className="h-4 w-3 transform group-hover:translate-x-0.5 transition-transform" />
                </a>
              </div>
            </div>

          </div>
        </div>

        {/* ── FORM & SOCIAL CHANNELS SECTION ── */}
        <div className="w-full bg-[#000000] py-6 px-4 sm:px-6 lg:px-8 text-white font-sans">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* LEFT: Send Message Form */}
            <div className="lg:col-span-7 bg-[#000000] border border-[#0080B44D] rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-2xl">
              <div className="space-y-6">
                <div className="space-y-1.5">
                  <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">Send us a message</h2>
                  <p className="text-xs sm:text-sm text-gray-400 font-normal">
                    Fill out the form and our team will get back to you as soon as possible
                  </p>
                </div>

                <form className="space-y-4" onSubmit={handleFormSubmit}>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      placeholder="Your Name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-black/40 border border-white/40 rounded-xl px-4 py-3 text-sm placeholder-gray-500 text-white focus:outline-none focus:border-cyan-500/50 transition-colors"
                      required
                    />
                    <input
                      type="email"
                      placeholder="Your Email"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      className="w-full bg-black/40 border border-white/40 rounded-xl px-4 py-3 text-sm placeholder-gray-500 text-white focus:outline-none focus:border-cyan-500/50 transition-colors"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="tel"
                      placeholder="Phone Number"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-black/40 border border-white/40 rounded-xl px-4 py-3 text-sm placeholder-gray-500 text-white focus:outline-none focus:border-cyan-500/50 transition-colors"
                    />
                    <div className="relative">
                      <select
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        className={`w-full appearance-none bg-black border border-white/40 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-cyan-500/50 transition-colors cursor-pointer ${subject ? 'text-white' : 'text-white/40'}`}
                      >
                        <option value="" disabled>Subject</option>
                        <option value="booking">Booking Query</option>
                        <option value="support">Technical Support</option>
                        <option value="feedback">General Feedback</option>
                      </select>
                      <div className="absolute inset-y-0 right-4 flex items-center pointer-events-none text-gray-400">
                        <img src="./img/chevron-down.png" alt="arrow" className="h-4 w-4" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <textarea
                      rows={5}
                      placeholder="Your message"
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      className="w-full bg-black/40 border border-white/40 rounded-xl p-4 text-sm placeholder-gray-500 text-white focus:outline-none focus:border-cyan-500/50 transition-colors resize-none"
                      required
                    ></textarea>
                  </div>

                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-2">
                    <label className="flex items-center gap-3 cursor-pointer group select-none">
                      <input
                        type="checkbox"
                        checked={agreePrivacy}
                        onChange={(e) => setAgreePrivacy(e.target.checked)}
                        className="hidden peer"
                      />
                      <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all ${agreePrivacy ? 'bg-cyan-500 border-cyan-500' : 'border-cyan-500/30 bg-black/20'}`}>
                        {agreePrivacy && (
                          <svg className="w-2.5 h-2.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="4">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        )}
                      </div>
                      <span className="text-xs text-gray-400 font-medium">
                        I agree to the{' '}
                        <button type="button" onClick={() => onNavigate('privacy')} className="text-cyan-500 hover:underline">
                          Privacy Policy
                        </button>
                        .
                      </span>
                    </label>

                    <button
                      type="submit"
                      className="w-full sm:w-auto bg-[#0082C4] hover:bg-[#0072ad] text-white text-xs sm:text-sm font-semibold px-8 py-3.5 rounded-xl transition-colors inline-flex items-center justify-center gap-2 shadow-lg shadow-sky-500/10 cursor-pointer"
                    >
                      Send Message
                      <img src="./img/tabler_send.png" alt="send" className="h-4 w-4" />
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* RIGHT: Social Channels & Instant Touch */}
            <div className="lg:col-span-5 bg-[#000000] border border-[#0080B44D] rounded-2xl p-6 sm:p-8 flex flex-col justify-between shadow-2xl">
              <div className="space-y-6">
                <div className="space-y-1.5">
                  <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">Get in touch instantly</h2>
                  <p className="text-xs sm:text-sm text-gray-400 font-normal">
                    Reach out to us through our social channels
                  </p>
                </div>

                <div className="space-y-4">
                  
                  {/* WhatsApp */}
                  <a href="https://wa.me/919123456789" target="_blank" rel="noreferrer" className="flex items-center justify-between p-1 rounded-xl hover:bg-white/5 transition-colors group">
                    <div className="flex items-center gap-4">
                      <img src="./img/Rectangle99.png" alt="WhatsApp Icon" className="w-10 h-10 object-contain" />
                      <div>
                        <h4 className="text-sm font-bold text-white tracking-wide">WhatsApp</h4>
                        <p className="text-xs text-gray-400 font-medium">Chat with us on WhatsApp</p>
                      </div>
                    </div>
                    <img src="./img/weui_arrow-outlined.png" alt="arrow" />
                  </a>

                  {/* Facebook */}
                  <a href="https://facebook.com" target="_blank" rel="noreferrer" className="flex items-center justify-between p-1 rounded-xl hover:bg-white/5 transition-colors group">
                    <div className="flex items-center gap-4">
                      <img src="./img/Rectangle99(1).png" alt="Facebook Icon" className="w-10 h-10 object-contain" />
                      <div>
                        <h4 className="text-sm font-bold text-white tracking-wide">Facebook</h4>
                        <p className="text-xs text-gray-400 font-medium">Message us on Facebook</p>
                      </div>
                    </div>
                    <img src="./img/weui_arrow-outlined.png" alt="arrow" />
                  </a>

                  {/* Instagram */}
                  <a href="https://instagram.com" target="_blank" rel="noreferrer" className="flex items-center justify-between p-1 rounded-xl hover:bg-white/5 transition-colors group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#f9ce34] via-[#ee2a7b] to-[#6228d7] flex items-center justify-center">
                        <img src="./img/Rectangle99(2).png" alt="Instagram" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white tracking-wide">Instagram</h4>
                        <p className="text-xs text-gray-400 font-medium">Send us a DM on Instagram</p>
                      </div>
                    </div>
                    <img src="./img/weui_arrow-outlined.png" alt="arrow" />
                  </a>

                  {/* Live Chat */}
                  <button onClick={() => alert('Starting Live Chat Support...')} className="w-full flex items-center justify-between p-1 rounded-xl hover:bg-white/5 transition-colors group text-left">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-b from-sky-400 to-sky-600 flex items-center justify-center">
                        <img src="./img/Rectangle99(3).png" alt="Live Chat" />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white tracking-wide">Live Chat</h4>
                        <p className="text-xs text-gray-400 font-medium">Chat Live with support team</p>
                      </div>
                    </div>
                    <img src="./img/weui_arrow-outlined.png" alt="arrow" />
                  </button>

                </div>
              </div>

              {/* 24/7 Support Banner */}
              <div className="mt-4 bg-gradient-to-r from-[#07162c] to-[#030a14] border border-cyan-500/20 rounded-xl p-3 flex items-center gap-4 shadow-inner">
                <div className="w-12 h-12 bg-gradient-to-br from-[#0c2445] to-[#07162c] border border-cyan-500/30 rounded-xl flex items-center justify-center shrink-0 shadow-md">
                  <img src="./img/material-symbols_support-agent.png" alt="call center" className="w-8 h-8" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white tracking-wide">24/7 Customer Support</h4>
                  <p className="text-[11px] text-gray-400 leading-normal font-medium">
                    Our support team is available 24/7 to assist you with your booking query.
                  </p>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* ── FIND US ON MAP SECTION ── */}
        <section className="w-full bg-[#000000] py-12 px-4 sm:px-6 lg:px-8 text-white font-sans">
          <div className="max-w-7xl mx-auto space-y-6">
            
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-2xl sm:text-3xl font-semibold tracking-tight">Find us on map</h2>
                <p className="text-xs sm:text-sm text-gray-400 font-normal">
                  Visit our office or find our nearest rental location
                </p>
              </div>

              <div className="shrink-0">
                <a
                  href="https://maps.google.com"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-2 border border-white/20 hover:border-white/40 bg-transparent text-xs sm:text-sm text-white font-medium px-5 py-2.5 rounded-xl transition-all group"
                >
                  Get Direction
                  <img src="./img/weui_arrow-outlined.png" alt="right arrow" />
                </a>
              </div>
            </div>

            {/* Interactive Simulated Map */}
            <div className="relative w-full h-[350px] sm:h-[450px] lg:h-[520px] rounded-2xl overflow-hidden border border-white/5">
              
              <div
                className="absolute inset-0 bg-cover bg-center opacity-85 select-none pointer-events-none transition-all duration-300"
                style={{
                  backgroundImage: `url('./img/Rectangle100.png')`,
                  transform: `scale(${zoomLevel / 14})`,
                }}
              />

              <div className="absolute inset-0 bg-gradient-to-t from-[#050b16]/40 via-transparent to-transparent pointer-events-none" />

              {/* Pin 1: Park Street */}
              <div className="absolute top-[55%] left-[30%] -translate-x-1/2 -translate-y-1/2 flex items-center gap-3 z-10 scale-[0.85] sm:scale-100">
                <div className="relative flex items-center justify-center">
                  <span className="absolute inline-flex h-6 w-6 rounded-full bg-red-500/30 animate-ping"></span>
                  <img src="./img/tdesign_location-filled.png" alt="location" className="w-8 h-8" />
                </div>
                <div className="bg-black/80 backdrop-blur-md border border-cyan-500/30 rounded-lg p-2.5 shadow-xl text-left min-w-40">
                  <h4 className="text-xs font-bold text-white tracking-wide">SNAP CARS Office</h4>
                  <p className="text-[10px] text-gray-400 font-medium">45 Park Street, Kolkata - 700016</p>
                </div>
              </div>

              {/* Pin 2: Sector V */}
              <div className="absolute top-[75%] left-[53%] -translate-x-1/2 -translate-y-1/2 flex items-center gap-3 z-10 scale-[0.85] sm:scale-100">
                <div className="relative flex items-center justify-center">
                  <span className="absolute inline-flex h-6 w-6 rounded-full bg-red-500/30 animate-ping"></span>
                  <img src="./img/tdesign_location-filled.png" alt="location" className="w-8 h-8" />
                </div>
                <div className="bg-black/80 backdrop-blur-md border border-cyan-500/30 rounded-lg p-2.5 shadow-xl text-left min-w-40">
                  <h4 className="text-xs font-bold text-white tracking-wide">SNAP CARS Office</h4>
                  <p className="text-[10px] text-gray-400 font-medium">Sector V, Kolkata - 700016</p>
                </div>
              </div>

              {/* Pin 3: Rajarhat */}
              <div className="absolute top-[38%] left-[70%] -translate-x-1/2 -translate-y-1/2 flex items-center gap-3 z-10 scale-[0.85] sm:scale-100">
                <div className="relative flex items-center justify-center">
                  <span className="absolute inline-flex h-6 w-6 rounded-full bg-red-500/30 animate-ping"></span>
                  <img src="./img/tdesign_location-filled.png" alt="location" className="w-8 h-8" />
                </div>
                <div className="bg-black/80 backdrop-blur-md border border-cyan-500/30 rounded-lg p-2.5 shadow-xl text-left min-w-40">
                  <h4 className="text-xs font-bold text-white tracking-wide">SNAP CARS Office</h4>
                  <p className="text-[10px] text-gray-400 font-medium">Rajarhat, Kolkata - 700016</p>
                </div>
              </div>

              {/* Zoom Buttons */}
              <div className="absolute bottom-6 right-6 flex flex-col bg-black/80 backdrop-blur-md border border-white/10 rounded-xl overflow-hidden shadow-2xl z-20">
                <button
                  onClick={() => setZoomLevel((z) => Math.min(z + 1, 18))}
                  className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/5 transition-colors text-lg font-semibold border-b border-white/5 cursor-pointer"
                >
                  +
                </button>
                <button
                  onClick={() => setZoomLevel((z) => Math.max(z - 1, 10))}
                  className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-white hover:bg-white/5 transition-colors text-lg font-semibold cursor-pointer"
                >
                  −
                </button>
              </div>

            </div>
          </div>
        </section>

        {/* ── FAQ SECTION ── */}
        <section className="w-full bg-[#050b16] py-16 px-4 sm:px-6 lg:px-8 text-white font-sans">
          <div className="max-w-4xl mx-auto space-y-10">
            <div className="text-center space-y-2">
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight">Frequently Asked Questions</h2>
              <p className="text-xs sm:text-sm text-gray-400 font-normal tracking-wide">
                Everything you need to know
              </p>
            </div>

            <div className="space-y-4">
              {FAQ_DATA.map((faq, index) => {
                const isOpen = openFaqIndex === index;
                return (
                  <div
                    key={index}
                    className="bg-gradient-to-b from-[#07162c] to-[#01070e] border border-cyan-500/10 rounded-xl transition-all duration-300"
                  >
                    <button
                      onClick={() => toggleFaq(index)}
                      className="w-full flex items-center justify-between p-5 md:p-6 text-sm sm:text-base font-medium text-white tracking-wide cursor-pointer text-left focus:outline-none"
                    >
                      <span>{faq.question}</span>
                      <span className={`text-gray-400 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}>
                        <img src="./img/chevron-down.png" alt="chevron" />
                      </span>
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-5 md:px-6 md:pb-6 text-xs sm:text-sm text-gray-400 leading-relaxed border-t border-white/5 pt-4 transition-all duration-300">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

      </main>

      {/* ── FOOTER ── */}
      <footer className="bg-black text-gray-400 text-xs font-semibold font-sans relative overflow-hidden">
        <div className="absolute bottom-0 left-1/2 w-[1200px] h-40 bg-[#0080B4] opacity-15 blur-3xl rounded-full -translate-x-1/2 pointer-events-none" />

        <div className="w-full px-6 md:px-8 lg:px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-6 relative z-10">
          
          <div className="flex flex-col space-y-8">
            <button onClick={() => onNavigate('home')} className="flex items-center gap-1">
              <img src="./img/logo.png" alt="SnapCars" className="w-30 h-15" />
            </button>
            <p className="text-gray-400 leading-relaxed max-w-xs">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas diam nisi, commodo quis orci quis, iaculis porta felis.
            </p>
          </div>

          <div className="flex flex-col space-y-6 lg:pl-20">
            <h3 className="text-[#0080B4] font-bold text-base whitespace-nowrap">Quick Link</h3>
            <ul className="space-y-3">
              {navLinks.map(({ key, label }) => (
                <li key={key}>
                  <button onClick={() => onNavigate(key)} className="hover:text-white transition-colors text-xs text-left">
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col space-y-6">
            <h3 className="text-[#0080B4] font-bold text-base whitespace-nowrap">Contact Us</h3>
            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <img src="./img/typcn_location.png" alt="location" className="w-4 h-4" />
                <span className="text-gray-400 text-xs leading-relaxed">45 Park Street, Kolkata - 700016</span>
              </li>
              <li className="flex items-center gap-3">
                <img src="./img/ic_baseline-phone.png" alt="phone" className="w-4 h-4" />
                <span className="text-gray-400 text-xs">+91 9123456789</span>
              </li>
              <li className="flex items-center gap-3">
                <img src="./img/mingcute_mail-line.png" alt="mail" className="w-4 h-4" />
                <span className="text-gray-400 text-xs">first@lane.com</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-col space-y-6">
            <h3 className="text-[#0080B4] font-bold text-base whitespace-nowrap">Follow Us</h3>
            <div className="flex items-center gap-3">
              <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer"><img src="./img/uil_facebook.png" alt="facebook" className="h-6 w-6" /></a>
              <a href="https://x.com/" target="_blank" rel="noopener noreferrer"><img src="./img/Vector2.png" alt="twitter" className="h-6 w-6" /></a>
              <a href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer"><img src="./img/Vector(1).png" alt="linkedin" className="h-6 w-6" /></a>
              <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer"><img src="./img/Vector(2).png" alt="instagram" className="h-6 w-6" /></a>
            </div>
            <form className="flex gap-2" onSubmit={handleSubscribe}>
              <input
                type="email"
                placeholder="Join Our newsletter"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-[#111827] border border-white/10 rounded-lg py-2.5 px-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-sky-500/50 transition-all"
              />
              <button type="submit" className="px-3 py-2.5 bg-[#0080B4] text-white font-medium text-xs rounded-lg hover:bg-sky-500 transition-colors duration-300 shadow-lg whitespace-nowrap">
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="bg-[#0080B4] flex justify-between px-6 md:px-8 lg:px-6 mt-4">
          <div className="text-white text-center py-4 text-xs">
            © 2026 <button onClick={() => onNavigate('home')} className="hover:underline">SnapCars.</button> All rights reserved.
          </div>
          <div className="text-white text-center py-4 text-xs flex gap-2">
            <button onClick={() => onNavigate('privacy')} className="flex whitespace-nowrap gap-1 items-center hover:underline">
              <img src="./img/Ellipse1.png" alt="dot" className="h-1.5 w-1.5" />Privacy Policy
            </button>
            <button onClick={() => onNavigate('about')} className="flex gap-1 items-center hover:underline">
              <img src="./img/Ellipse1.png" alt="dot" className="h-1.5 w-1.5" />Blogs
            </button>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default ContactPage;
