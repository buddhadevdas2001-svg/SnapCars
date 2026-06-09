import React, { useState } from 'react';

interface AboutUsPageProps {
  onNavigate: (page: string) => void;
  isLoggedIn: boolean;
  onLoginClick: () => void;
  onSignUpClick: () => void;
}

const AboutUsPage: React.FC<AboutUsPageProps> = ({ onNavigate, isLoggedIn, onLoginClick, onSignUpClick }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [email, setEmail] = useState('');

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      alert('Thank you for subscribing to SnapCars newsletter!');
      setEmail('');
    }
  };

  return (
    <div className="bg-[#060A12] text-white min-h-screen font-sans flex flex-col justify-between">
      {/* Injecting marquee animations */}
      <style>{`
        @keyframes marqueeRight {
          0% {
            transform: translateX(-100%);
          }
          100% {
            transform: translateX(0%);
          }
        }
        .animate-marquee-right {
          animation: marqueeRight 25s linear infinite;
        }
        .animate-marquee-right:hover {
          animation-play-state: paused;
        }
      `}</style>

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
              {(['home', 'cars', 'my_booking', 'contact', 'about'] as const).map((page) => (
                <button
                  key={page}
                  onClick={() => onNavigate(page)}
                  className={page === 'about'
                    ? 'text-[#0080B4] border-b-2 border-[#0080B4] pb-1'
                    : 'text-gray-300 hover:text-white border-b-2 border-transparent pb-1 transition-colors'}
                >
                  {page === 'my_booking'
                    ? 'My Booking'
                    : page === 'about'
                    ? 'About'
                    : page.charAt(0).toUpperCase() + page.slice(1)}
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
            {(['home', 'cars', 'my_booking', 'contact', 'about'] as const).map((page) => (
              <button
                key={page}
                onClick={() => {
                  onNavigate(page);
                  setIsMobileMenuOpen(false);
                }}
                className="block text-gray-300 hover:text-white w-full text-left text-sm py-1"
              >
                {page === 'my_booking'
                  ? 'My Booking'
                  : page === 'about'
                  ? 'About'
                  : page.charAt(0).toUpperCase() + page.slice(1)}
              </button>
            ))}
            <div className="pt-3 space-y-2">
              <button
                onClick={() => {
                  onLoginClick();
                  setIsMobileMenuOpen(false);
                }}
                className="block w-full border border-white text-white text-center py-2 rounded-md text-sm"
              >
                Log In
              </button>
              <button
                onClick={() => {
                  onSignUpClick();
                  setIsMobileMenuOpen(false);
                }}
                className="block w-full bg-white text-black text-center py-2 rounded-md text-sm"
              >
                Sign Up
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* ── MAIN CONTENT ── */}
      <main className="pt-16 flex-grow">
        {/* ABOUT US HERO BANNER SECTION */}
        <section className="w-full bg-black relative overflow-hidden flex items-center justify-center min-h-[220px] sm:min-h-[300px] md:min-h-[360px] lg:min-h-[420px] font-sans select-none">
          {/* BACKGROUND VEHICLE SILHOUETTE LAYER */}
          <div className="absolute inset-0 z-0">
            {/* Main Low-Key Car Image Asset Layer */}
            <img
              src="./img/about_banner.jpg"
              alt="Snap Cars Sleek Sedan Silhouette"
              className="w-full h-full object-cover object-center filter brightness-[1.22] contrast-[1.15] mix-blend-luminosity"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
              }}
            />
            {/* Ambient Vignette Overlays */}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/80"></div>
            <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-transparent to-black/90"></div>
          </div>

          {/* CENTERED TEXT LAYOUT CONTENT */}
          <div className="relative z-10 text-center px-4 w-full mix-blend-screen">
            <h1 className="text-2xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-[#0082C4] uppercase drop-shadow-[0_4px_12px_rgba(0,130,196,0.2)] select-text pt-24 sm:pt-36">
              About Us
            </h1>
          </div>
        </section>

        {/* INFINITE TEXT MARQUEE SECTION (LEFT-TO-RIGHT) */}
        <div className="w-full bg-[#000000] py-6 overflow-hidden relative select-none border-y border-white/10">
          {/* Ambient Edge Fades */}
          <div className="absolute inset-y-0 left-0 w-16 bg-gradient-to-r from-black to-transparent z-10 pointer-events-none"></div>
          <div className="absolute inset-y-0 right-0 w-16 bg-gradient-to-l from-black to-transparent z-10 pointer-events-none"></div>

          {/* Marquee Scroller Wrapper */}
          <div className="flex whitespace-nowrap overflow-hidden">
            {/* Track 1: Moving Right */}
            <div className="flex items-center gap-16 px-8 animate-marquee-right shrink-0">
              <span className="text-xl sm:text-2xl md:text-3xl lg:text-5xl font-semibold text-white tracking-wide">Premium Rides, Perfect Journey</span>
              <span className="text-xl sm:text-2xl md:text-3xl lg:text-5xl font-semibold text-white tracking-wide">Premium Rides, Perfect Journey</span>
              <span className="text-xl sm:text-2xl md:text-3xl lg:text-5xl font-semibold text-white tracking-wide">Premium Rides, Perfect Journey</span>
              <span className="text-xl sm:text-2xl md:text-3xl lg:text-5xl font-semibold text-white tracking-wide">Premium Rides, Perfect Journey</span>
            </div>

            {/* Track 2: Duplicate Track for Seamless Looping */}
            <div className="flex items-center gap-16 px-8 animate-marquee-right shrink-0" aria-hidden="true">
              <span className="text-xl sm:text-2xl md:text-3xl lg:text-5xl font-semibold text-white tracking-wide">Premium Rides, Perfect Journey</span>
              <span className="text-xl sm:text-2xl md:text-3xl lg:text-5xl font-semibold text-white tracking-wide">Premium Rides, Perfect Journey</span>
              <span className="text-xl sm:text-2xl md:text-3xl lg:text-5xl font-semibold text-white tracking-wide">Premium Rides, Perfect Journey</span>
              <span className="text-xl sm:text-2xl md:text-3xl lg:text-5xl font-semibold text-white tracking-wide">Premium Rides, Perfect Journey</span>
            </div>
          </div>
        </div>

        {/* THE FUTURE OF CAR RENTALS SECTION */}
        <section className="w-full bg-[#000000] py-16 px-4 sm:px-6 lg:px-8 text-white font-sans overflow-hidden">
          <div className="max-w-7xl mx-auto space-y-12">
            {/* TOP SECTION: HEADER AND DESCRIPTION */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-start">
              {/* Main Typography Header Heading */}
              <div className="lg:col-span-6">
                <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.15]">
                  The <span className="text-[#0082C4]">Future</span> Of <br />
                  Car Rentals Here
                </h2>
              </div>

              {/* Right Side Descriptive Paragraph */}
              <div className="lg:col-span-6">
                <p className="text-xs sm:text-sm text-gray-400 font-normal leading-relaxed text-justify">
                  Welcome To SNAP CARS, Your Trusted Partner In Car Rentals. Since Our Founding, We Have Been Committed To Providing Our Customers With A Seamless And Reliable Car Rental Experience. Whether You&apos;re Planning A Business Trip, A Family Vacation, Or Just Need A Vehicle For Everyday Use, We Offer A Wide Range Of Vehicles To Meet Your Needs.
                </p>
              </div>
            </div>

            {/* BOTTOM SECTION: IMAGE GRID SHOWCASE */}
            <div className="grid grid-cols-1 md:grid-cols-12 w-full gap-6 items-stretch">
              {/* Left Panel: Expert Representative with Floating Badge */}
              <div className="md:col-span-5 relative rounded-2xl overflow-hidden min-h-[300px] md:min-h-[380px] lg:min-h-[440px] group shadow-xl">
                <img
                  src="./img/Frame65.jpg"
                  alt="Snap Cars Dealer Expert"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
                {/* Floating Static UI Metrics Badge Overlay */}
                <div className="absolute bottom-4 right-4 bg-[#F4F6F8] text-black rounded-xl p-3 px-4 flex items-center gap-3 shadow-2xl border border-cyan-500/30">
                  <span className="text-3xl font-black tracking-tight text-black">86</span>
                  <div className="text-[10px] uppercase font-bold text-gray-600 leading-tight tracking-wider">
                    Industry<br />Experts
                  </div>
                </div>
              </div>

              {/* Center Panel: Showroom Consultant Image */}
              <div className="md:col-span-4 rounded-2xl overflow-hidden min-h-[300px] md:min-h-[380px] lg:min-h-[440px] group shadow-xl">
                <img
                  src="./img/Frame66.png"
                  alt="Snap Cars Showroom Representative"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
              </div>

              {/* Right Panel: Dual Nested Stacked Vehicle Grid */}
              <div className="md:col-span-3 rounded-2xl overflow-hidden min-h-[300px] md:min-h-[380px] lg:min-h-[440px] group shadow-xl">
                <img
                  src="./img/Frame73.png"
                  alt="Snap Cars Showroom Fleet"
                  className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                />
              </div>
            </div>
          </div>
        </section>

        {/* ABOUT COMPANY PROFILE SECTION */}
        <section className="w-full bg-[#000000] py-16 px-4 sm:px-6 lg:px-8 text-white font-sans overflow-hidden">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* LEFT COLUMN: PREMIUM VEHICLE DISPLAY WITH OVERLAPPING METRIC BADGE */}
            <div className="lg:col-span-5 relative w-full flex justify-center">
              {/* Main Showroom Vehicle Frame Layout */}
              <div className="w-full max-w-[480px] lg:max-w-none rounded-2xl overflow-hidden shadow-2xl border border-white/5 aspect-[4/3] sm:aspect-square lg:aspect-[4/3] bg-[#0a1120]">
                <img
                  src="./img/About_car.jpg"
                  alt="Snap Cars Luxury Front Profile"
                  className="w-full h-full object-cover object-center filter brightness-[0.8] contrast-[1.05]"
                />
              </div>

              {/* Overlapping Floating Badge Block */}
              <div className="absolute bottom-0 right-0 bg-[#F4F6F8] text-black rounded-2xl p-3 min-w-[120px] text-center shadow-[0_20px_40px_rgba(0,0,0,0.4)] border border-cyan-500/20 transform transition-transform hover:scale-105 duration-300">
                <span className="block text-2xl sm:text-3xl font-bold text-black tracking-tight leading-none">5k+</span>
                <span className="block text-xs font-bold text-gray-700 tracking-wide mt-2">Quality Cars</span>
              </div>
            </div>

            {/* RIGHT COLUMN: CONTENT, BULLET INLINE LIST, AND ACTIONS */}
            <div className="lg:col-span-7 space-y-6 pt-6 lg:pt-0 pl-0 lg:pl-6">
              <span className="text-xs sm:text-sm font-semibold tracking-wider text-[#0082C4] uppercase block">
                About Company
              </span>

              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.15]">
                Get To Know <span className="text-[#0082C4]">About Us</span>
              </h2>

              {/* Bullet Points */}
              <div className="space-y-4 pt-2">
                {[
                  'Our Goal Is To Make Travel Comfortable, Safe, And Hassle-Free',
                  'Easy Online Booking With Quick Confirmation',
                  'Professional Service With Customer Satisfaction As Priority',
                  'Well-Maintained And Sanitized Vehicles For Safe Travel'
                ].map((benefit, i) => (
                  <div key={i} className="flex items-start gap-3.5 group">
                    <div className="text-[#0082C4] mt-2 transform group-hover:translate-x-1 transition-transform">
                      <img src="./img/Vector22.png" alt="checkmark" className="h-2 w-4 object-contain" />
                    </div>
                    <p className="text-xs sm:text-sm text-gray-300 font-medium tracking-wide">
                      {benefit}
                    </p>
                  </div>
                ))}
              </div>

              {/* Action Button */}
              <div className="pt-6">
                <button
                  onClick={() => onNavigate('cars')}
                  className="inline-flex items-center justify-center text-xs sm:text-sm text-white bg-black/40 border border-[#0080B4B8] hover:border-cyan-500/50 px-6 py-3.5 rounded-xl font-semibold tracking-wide transition-all shadow-[0_0_15px_rgba(6,182,212,0.05)] hover:shadow-[0_0_20px_rgba(6,182,212,0.15)] cursor-pointer"
                >
                  Discover More
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* MEET OUR PROFESSIONAL TEAM MEMBERS SECTION */}
        <section className="w-full bg-[#000000] py-16 px-4 sm:px-6 lg:px-8 text-white overflow-hidden">
          <div className="max-w-7xl mx-auto space-y-12">
            {/* HEADER SUBTITLE & TITLE BLOCKS */}
            <div className="text-center space-y-3">
              <span className="text-xs sm:text-sm font-bold tracking-[0.25em] text-gray-400 uppercase block">
                Our Expert People
              </span>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.15] max-w-2xl mx-auto">
                Meet Our Professional<br />Team Members
              </h2>
            </div>

            {/* TOUCH SCROLLABLE CAROUSEL CONTAINER */}
            <div className="overflow-x-auto pb-6 -mx-4 px-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0 scrollbar-thin scroll-smooth snap-x snap-mandatory">
              <div className="flex lg:grid lg:grid-cols-5 gap-6 min-w-max lg:min-w-0">
                {[
                  { name: 'Gavin Walton', role: 'Manager', img: './img/Frame32.png' },
                  { name: 'Susan Margaret', role: 'Manager', img: './img/Frame32(1).png' },
                  { name: 'Aleesha Brown', role: 'Company CEO', img: './img/Frame32(2).png' },
                  { name: 'Theo Holland', role: 'Company Secretary', img: './img/Frame32(3).png' },
                  { name: 'Jarvis Kroll', role: 'Company Partner', img: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=600&q=80' }
                ].map((member, idx) => (
                  <div key={idx} className="w-70 sm:w-[320px] lg:w-auto snap-start flex flex-col items-center group">
                    {/* Card Image Container Frame */}
                    <div className="w-full aspect-[4/5] rounded-2xl overflow-hidden bg-[#0a1120] border border-white/5 shadow-lg">
                      <img
                        src={member.img}
                        alt={member.name}
                        className="w-full h-full object-cover object-center filter contrast-[1.02] group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    {/* Profile Text Matrix Metadata Info */}
                    <div className="w-full text-center mt-5 space-y-1">
                      <h3 className="text-lg font-bold tracking-wide text-white">{member.name}</h3>
                      <p className="text-[11px] font-bold tracking-[0.15em] text-gray-400 uppercase">{member.role}</p>
                    </div>
                    {/* Social Links Grid Stack */}
                    <div className="w-full max-w-[180px] border-t border-white/10 mt-4 pt-3 flex items-center justify-center gap-5 text-gray-400">
                      <a href="https://facebook.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
                        <i className="fab fa-facebook-f text-sm"></i>
                      </a>
                      <a href="https://twitter.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
                        <i className="fab fa-x-twitter text-sm"></i>
                      </a>
                      <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
                        <i className="fab fa-linkedin-in text-sm"></i>
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* blog section */}
        <section className="w-full bg-black text-white py-16 px-4 sm:px-6 lg:px-8 font-sans" id="blog">
          <div className="max-w-7xl mx-auto space-y-12">
            <div className="text-center space-y-3 max-w-2xl mx-auto">
              <span className="text-[10px] sm:text-xs font-bold tracking-[0.2em] uppercase text-gray-400 block">
                Car Care Tips & Insights
              </span>
              <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
                Tips, Tricks, And Updates<br className="hidden sm:inline" /> For Your Vehicle
              </h2>
              <p className="text-xs sm:text-sm text-gray-400 font-medium max-w-lg mx-auto leading-relaxed">
                Discover Car Care Tips, Expert Advice, And The Latest Updates In Our Blog
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
              {[
                {
                  title: 'Top Benefits Of Renting A Car Instead Of Buying',
                  date: '22',
                  month: 'Feb 26',
                  img: './img/blog_img_1.jpg',
                  desc: 'Buying a car comes with high costs like down payment, insurance, maintenance, and taxes. A car rental service from Snap Car helps avoid these expenses while offering flexible travel options. Whether it is a short trip or a daily commute, car rental is often more affordable than owning a vehicle. Many people also prefer cheap car rental options from Snap Car for budget-friendly travel. With Snap Car, customers only pay for the time they use the vehicle. This makes it a smart choice for students, travellers, and working professionals. A reliable rental company like Snap Car also provides well-maintained cars for a smooth driving experience.'
                },
                {
                  title: 'Why Is Online Car Booking Better Than Offline Booking?',
                  date: '10',
                  month: 'Jan 26',
                  img: './img/blog_img_2.jpg',
                  desc: 'Booking a car online is way easier than driving to a rental office. You can do it from your couch at anytime. There are no lines to wait in, and you do not have to talk to a clerk. You just look at your phone to see every car available nearby. It lets you see different prices next to each other so you find the best deal. The website tells you right away if you got the car. It is smart to read what other people say about the car first. That way you stay away from cars that are dirty or old. You save time and usually keep more of your money.'
                },
                {
                  title: 'How Car Rental Services Save Time And Money?',
                  date: '25',
                  month: 'Jan 26',
                  img: './img/blog_img_3.jpg',
                  desc: 'Using a car rental service can save both time and money. Customers can quickly book a vehicle online without visiting multiple locations. Snap Car provides a simple booking process that allows users to compare different vehicles and select the best option for their needs. This convenience helps travelers avoid delays and plan their journeys more efficiently. Renting a car is also cost-effective because users only pay when they need a vehicle. There are no ownership expenses such as maintenance, insurance, registration, or repairs. Whether it is a short trip or a long journey, Snap Car offers affordable rental plans that help customers manage their travel budget while enjoying a comfortable ride.'
                }
              ].map((blog, idx) => (
                <article key={idx} className="space-y-4 group cursor-pointer w-full">
                  <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden bg-zinc-900 border border-white/5 shadow-xl">
                    <img
                      src={blog.img}
                      alt={blog.title}
                      className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                    />
                    <div className="absolute bottom-0 bg-white text-black font-sans rounded-xl py-2 px-3.5 text-center shadow-2xl z-10 flex flex-col items-center justify-center min-w-[55px]">
                      <span className="text-lg font-black tracking-tight leading-none">{blog.date}</span>
                      <span className="text-[9px] font-bold uppercase tracking-wider text-gray-500 mt-0.5">{blog.month}</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h3 className="text-lg font-bold text-white tracking-tight leading-snug group-hover:text-sky-400 transition-colors">
                      {blog.title}
                    </h3>
                    <p className="text-xs text-gray-400 font-medium leading-relaxed tracking-wide text-justify">
                      {blog.desc}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* ── FOOTER ── */}
      <footer className="bg-black text-gray-400 text-xs font-semibold font-sans relative overflow-hidden">
        <div className="absolute bottom-0 left-1/2 w-[1200px] h-40 bg-[#0080B4] opacity-15 blur-3xl rounded-full -translate-x-1/2" />
        <div className="w-full px-6 md:px-8 lg:px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-6 relative z-10">
          <div className="flex flex-col space-y-8">
            <button onClick={() => onNavigate('home')} className="flex items-center gap-1 text-left">
              <img src="./img/logo.png" alt="SnapCars" className="w-30 h-15" />
            </button>
            <p className="text-gray-400 leading-relaxed max-w-xs">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas diam nisi, commodo quis orci quis, iaculis porta felis.
            </p>
          </div>

          <div className="flex flex-col space-y-6 lg:pl-20">
            <h3 className="text-[#0080B4] font-bold text-base whitespace-nowrap">Quick Link</h3>
            <ul className="space-y-3">
              {(['home', 'cars', 'my_booking', 'contact', 'about'] as const).map((page) => (
                <li key={page}>
                  <button onClick={() => onNavigate(page)} className="hover:text-white transition-colors text-xs text-left">
                    {page === 'my_booking' ? 'My Booking' : page === 'about' ? 'About' : page.charAt(0).toUpperCase() + page.slice(1)}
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
              {[
                { src: './img/uil_facebook.png', alt: 'facebook', href: 'https://facebook.com' },
                { src: './img/Vector2.png', alt: 'twitter', href: 'https://x.com' },
                { src: './img/Vector(1).png', alt: 'linkedin', href: 'https://linkedin.com' },
                { src: './img/Vector(2).png', alt: 'instagram', href: 'https://instagram.com' }
              ].map((s) => (
                <a key={s.alt} href={s.href} target="_blank" rel="noreferrer" className="hover:opacity-80 transition-opacity duration-300">
                  <img src={s.src} alt={s.alt} className="h-6 w-6" />
                </a>
              ))}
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

        <div className="bg-[#0080B4] flex justify-between px-6 md:px-8 lg:px-6">
          <div className="text-white text-center py-4 text-xs">
            © 2026 <a href="#" className="underline">SnapCars.</a> All rights reserved.
          </div>
          <div className="text-white text-center py-4 text-xs flex gap-2">
            <button onClick={() => onNavigate('privacy')} className="flex whitespace-nowrap gap-1 items-center hover:underline">
              <img src="./img/Ellipse1.png" alt="dot" className="h-1.5 w-1.5" />Privacy Policy
            </button>
            <a href="#blog" className="flex gap-1 items-center hover:underline">
              <img src="./img/Ellipse1.png" alt="dot" className="h-1.5 w-1.5" />Blogs
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default AboutUsPage;
