import React, { useState } from 'react';

interface PrivacyPolicyPageProps {
  onNavigate: (page: string) => void;
  isLoggedIn: boolean;
  onLoginClick: () => void;
  onSignUpClick: () => void;
}

const PrivacyPolicyPage: React.FC<PrivacyPolicyPageProps> = ({ onNavigate, isLoggedIn, onLoginClick, onSignUpClick }) => {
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
    <div className="bg-black text-white min-h-screen font-sans flex flex-col justify-between">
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
                  className="text-gray-300 hover:text-white border-b-2 border-transparent pb-1 transition-colors"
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
        {/* Privacy Policy Hero */}
        <section className="relative">
          <div className="relative h-48 sm:h-64 lg:h-72 overflow-hidden flex items-center justify-center">
            {/* Background Banner Image */}
            <img
              src="./img/image_pp.png"
              alt="Privacy Policy Banner"
              className="absolute inset-0 w-full h-full object-cover brightness-[0.4]"
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                target.style.display = 'none';
              }}
            />

            {/* Blue Glow overlay */}
            <div className="absolute bottom-0 left-0 right-0 h-24 bg-cyan-500/20 blur-3xl"></div>

            {/* Title */}
            <div className="relative z-10 text-center">
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-wide">
                <span className="text-white">Privacy</span>
                <span className="text-cyan-500"> Policy</span>
              </h1>
            </div>
          </div>
        </section>

        {/* Privacy Content */}
        <section className="bg-black text-white">
          <div className="max-w-4xl mx-auto px-6 sm:px-8 py-12 lg:py-16">
            
            <h2 className="text-2xl sm:text-3xl font-bold leading-tight mb-8">
              Privacy Policy for <span className="text-cyan-500">Snapcars</span> Car Rental Services
            </h2>

            <div className="space-y-6 text-gray-300 text-sm sm:text-base leading-relaxed mb-10">
              <p>
                This Privacy Policy (&quot;Policy&quot;) outlines how snapcar, a self-drive car rental service (&quot;snapcars&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;), collects, uses, shares, and protects personal information provided by users (&quot;you&quot;, &quot;your&quot;) when accessing or using our website, services, and vehicles.
              </p>
              <p>
                We value your privacy and are committed to protecting your personal information in compliance with applicable laws and industry standards. Please read this Policy carefully.
              </p>
            </div>

            <h2 className="text-cyan-500 text-xl sm:text-2xl font-semibold mb-6">
              Information We Collect
            </h2>

            <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-10">
              Welcome to snapcars, your trusted partner in car rentals. Since our founding, we have been committed to providing our customers with a seamless and reliable car rental experience. Whether you&apos;re planning a business trip, a family vacation, or just need a vehicle for everyday use, we offer a wide range of vehicles to meet your needs.
            </p>

            {/* Section 1 */}
            <div className="mb-10">
              <h3 className="text-cyan-500 text-lg sm:text-xl font-medium mb-4">
                1. Personal Information
              </h3>
              <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-6">
                When you create an account, book a vehicle, or contact us, we may collect the following personal data:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-300 text-sm sm:text-base pl-2">
                <li>Full name</li>
                <li>Full contact number</li>
                <li>Residential and billing address</li>
                <li>Email address</li>
                <li>Date and place of birth</li>
                <li>Government-issued ID details (as required by law)</li>
                <li>Payment details</li>
              </ul>
              <p className="text-gray-300 text-sm sm:text-base leading-relaxed mt-6">
                Providing this information is voluntary but required to access our services.
              </p>
            </div>

            {/* Section 2 */}
            <div className="mb-10">
              <h3 className="text-cyan-500 text-lg sm:text-xl font-medium mb-4">
                2. Vehicle Use Data
              </h3>
              <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-4">
                All snapcars vehicles are equipped with technology that tracks:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-300 text-sm sm:text-base pl-2">
                <li>Driving behavior and usage patterns</li>
                <li>Fuel levels, speed, mileage</li>
                <li>Lock/unlock events and other system diagnostics</li>
                <li>Location data is not shared publicly but may be disclosed to authorities when legally required.</li>
              </ul>
            </div>

            {/* Section 3 */}
            <div className="mb-10">
              <h3 className="text-cyan-500 text-lg sm:text-xl font-medium mb-4">
                3. Non-Personal Data
              </h3>
              <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-4">
                We automatically collect anonymous data such as:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-300 text-sm sm:text-base pl-2">
                <li>IP address</li>
                <li>Browser type</li>
                <li>Device identifiers</li>
                <li>Website usage statistics</li>
              </ul>
              <p className="text-gray-300 text-sm sm:text-base leading-relaxed mt-4">
                This information helps us understand user behavior and improve our services.
              </p>
            </div>

            {/* Section 4 */}
            <div className="mb-10">
              <h3 className="text-cyan-500 text-lg sm:text-xl font-medium mb-4">
                4. Use of Information
              </h3>
              <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-4">
                We use the collected information to:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-300 text-sm sm:text-base pl-2">
                <li>Verify user identity and manage accounts</li>
                <li>Ensure safety and security of users and vehicles</li>
                <li>Analyze usage patterns and improve services</li>
                <li>Communicate with users for support, surveys, and promotional offers</li>
                <li>Comply with legal and regulatory obligations</li>
              </ul>
            </div>

            {/* Section 5 */}
            <div className="mb-10">
              <h3 className="text-cyan-500 text-lg sm:text-xl font-medium mb-4">
                5. Sharing of Information
              </h3>
              <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-6">
                We do not sell your personal data. However, your information may be shared under the following circumstances:
              </p>
              
              <div className="mb-4">
                <h4 className="text-cyan-500 font-semibold mb-2">a. With Service Providers:</h4>
                <p className="text-gray-300 text-sm sm:text-base mb-2">
                  We work with trusted partners who perform services like:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-300 text-sm sm:text-base pl-2">
                  <li>Payment processing</li>
                  <li>Customer support</li>
                  <li>Data storage and analysis</li>
                  <li>Marketing and communication</li>
                </ul>
                <p className="text-gray-300 text-sm mt-2">These partners are bound by confidentiality and security obligations.</p>
              </div>

              <div>
                <h4 className="text-cyan-500 font-semibold mb-2">b. Legal Compliance:</h4>
                <p className="text-gray-300 text-sm sm:text-base mb-2">
                  We may disclose your information if required by:
                </p>
                <ul className="list-disc list-inside space-y-2 text-gray-300 text-sm sm:text-base pl-2">
                  <li>Law enforcement or legal process</li>
                  <li>Government authorities</li>
                  <li>Court orders or legal claims</li>
                  <li>Emergency situations involving potential harm</li>
                </ul>
              </div>
            </div>

            {/* Section 6 */}
            <div className="mb-10">
              <h3 className="text-cyan-500 text-lg sm:text-xl font-medium mb-4">
                6. Data Security
              </h3>
              <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-4">
                We implement strict security measures including:
              </p>
              <ul className="list-disc list-inside space-y-2 text-gray-300 text-sm sm:text-base pl-2 mb-4">
                <li>SSL encryption for data transmission</li>
                <li>Password-protected servers</li>
                <li>Regular data backups and audits</li>
                <li>Access controls and employee confidentiality protocols</li>
              </ul>
              <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
                Despite our efforts, no system is completely secure. Users are advised to protect their account credentials and report any suspicious activity immediately.
              </p>
            </div>

            {/* Section 7 */}
            <div className="mb-10">
              <h3 className="text-cyan-500 text-lg sm:text-xl font-medium mb-4">
                7. Policy Updates
              </h3>
              <p className="text-gray-300 text-sm sm:text-base leading-relaxed">
                We may update this Policy periodically. The latest version will always be available on <a href="https://snapcars.in/privacy-policy" className="text-cyan-400 hover:underline">https://snapcars.in/privacy-policy</a>
              </p>
            </div>

          </div>
        </section>
      </main>

      {/* ── FOOTER ── */}
      <footer className="bg-black text-gray-400 text-xs font-semibold font-sans relative overflow-hidden">
        <div className="absolute bottom-0 left-1/2 w-[1200px] h-40 bg-[#0080B4] opacity-15 blur-3xl rounded-full -translate-x-1/2" />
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
                { src: './img/uil_facebook.png', alt: 'facebook' },
                { src: './img/Vector2.png', alt: 'twitter' },
                { src: './img/Vector(1).png', alt: 'linkedin' },
                { src: './img/Vector(2).png', alt: 'instagram' },
              ].map((s) => (
                <a key={s.alt} href="#" className="hover:opacity-80 transition-opacity duration-300">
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
            <a href="#" className="flex gap-1 items-center hover:underline">
              <img src="./img/Ellipse1.png" alt="dot" className="h-1.5 w-1.5" />Blogs
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default PrivacyPolicyPage;
