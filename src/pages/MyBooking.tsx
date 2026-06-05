import React, { useState, useEffect } from 'react';
import { bookingService, Booking as APIBooking } from '../services/api';
import { useAuth } from '../context/AuthContext';

type TabType = 'upcoming' | 'completed' | 'cancelled';

interface MyBookingPageProps {
  onNavigate: (page: string) => void;
  isLoggedIn: boolean;
  onLoginClick: () => void;
  onSignUpClick: () => void;
  initialTab?: TabType;
}

const STATUS_CONFIG: Record<string, { bg: string; text: string }> = {
  confirmed:  { bg: 'bg-green-700',  text: 'text-white' },
  completed:  { bg: 'bg-blue-600',   text: 'text-white' },
  cancelled:  { bg: 'bg-red-700',    text: 'text-white' },
};

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', {
      day: 'numeric', month: 'short', year: 'numeric',
    }) + ', ' + d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return dateStr;
  }
}

const MyBookingPage: React.FC<MyBookingPageProps> = ({
  onNavigate,
  isLoggedIn,
  onLoginClick,
  onSignUpClick,
  initialTab = 'upcoming',
}) => {
  const { isLoggedIn: authLoggedIn } = useAuth();
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [bookings, setBookings] = useState<APIBooking[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const effectivelyLoggedIn = isLoggedIn || authLoggedIn;

  useEffect(() => {
    if (!effectivelyLoggedIn) return;
    setLoading(true);
    setError(null);
    bookingService.getMyBookings()
      .then(res => {
        if (res.success && res.data) {
          setBookings(res.data);
        }
      })
      .catch(err => {
        console.error('Failed to load bookings:', err);
        setError('Failed to load your bookings. Please try again.');
      })
      .finally(() => setLoading(false));
  }, [effectivelyLoggedIn]);

  const tabStatusMap: Record<TabType, string> = {
    upcoming: 'confirmed',
    completed: 'completed',
    cancelled: 'cancelled',
  };

  const visibleBookings = bookings.filter(b => b.status === tabStatusMap[activeTab]);
  const upcomingCount = bookings.filter(b => b.status === 'confirmed').length;
  const completedCount = bookings.filter(b => b.status === 'completed').length;
  const cancelledCount = bookings.filter(b => b.status === 'cancelled').length;

  const handleCancel = async (id: string) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    setCancellingId(id);
    try {
      await bookingService.cancelBooking(id);
      setBookings(prev => prev.map(b => b._id === id ? { ...b, status: 'cancelled' } : b));
      alert('Booking cancelled successfully.');
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Failed to cancel booking. Please try again.');
    } finally {
      setCancellingId(null);
    }
  };

  const tabs: { key: TabType; label: string; count: number; icon: string }[] = [
    { key: 'upcoming',  label: 'Upcoming',  count: upcomingCount,  icon: './img/calendar(5)1.png' },
    { key: 'completed', label: 'Completed', count: completedCount, icon: './img/checkmark(2)1.png' },
    { key: 'cancelled', label: 'Cancelled', count: cancelledCount, icon: './img/remove1.png' },
  ];

  return (
    <div className="bg-black text-white min-h-screen font-sans">
      {/* ── NAVBAR ── */}
      <nav className="bg-black fixed z-50 w-full shadow-lg shadow-white/10">
        <div className="mx-6">
          <div className="flex items-center justify-between h-16">
            <button onClick={() => onNavigate('home')} className="logo">
              <img src="./img/logo.png" alt="logo" className="h-12 w-auto object-contain" />
            </button>

            <div className="hidden md:flex space-x-8 text-[11px]">
              {(['home', 'cars', 'my_booking', 'contact', 'about'] as const).map(page => (
                <button
                  key={page}
                  onClick={() => onNavigate(page)}
                  className={page === 'my_booking'
                    ? 'text-[#0080B4] border-b-2 border-[#0080B4] pb-1'
                    : 'text-gray-300 hover:text-white transition-colors'}
                >
                  {page === 'my_booking' ? 'My Booking' : page.charAt(0).toUpperCase() + page.slice(1)}
                </button>
              ))}
            </div>

            <div className="hidden md:flex items-center space-x-4 pr-2">
              <button className="text-white" onClick={() => {}}>
                <img src="./img/search.png" alt="Search" className="h-6 w-6" />
              </button>
              {!effectivelyLoggedIn ? (
                <>
                  <button onClick={onLoginClick} className="border border-white text-white px-4 py-2 rounded-md hover:bg-white hover:text-black transition text-[11px]">Log In</button>
                  <button onClick={onSignUpClick} className="bg-white text-black px-4 py-2 rounded-md hover:bg-gray-200 transition text-[11px] shadow-lg shadow-white/20">Sign Up</button>
                </>
              ) : (
                <button onClick={() => onNavigate('dashboard')} className="bg-white hover:bg-slate-200 text-black text-[11px] font-bold py-2.5 px-4 rounded-xl transition-all">Dashboard</button>
              )}
            </div>

            <div className="md:hidden">
              <button className="text-white text-2xl" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>☰</button>
            </div>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden px-4 pb-4 space-y-3 bg-black border-t border-white/10">
            {(['home', 'cars', 'my_booking', 'contact', 'about'] as const).map(page => (
              <button key={page} onClick={() => { onNavigate(page); setIsMobileMenuOpen(false); }} className="block text-gray-300 hover:text-white w-full text-left text-sm py-1">
                {page === 'my_booking' ? 'My Booking' : page.charAt(0).toUpperCase() + page.slice(1)}
              </button>
            ))}
            <div className="pt-3 space-y-2">
              <button onClick={() => { onLoginClick(); setIsMobileMenuOpen(false); }} className="block w-full border border-white text-white text-center py-2 rounded-md text-sm">Log In</button>
              <button onClick={() => { onSignUpClick(); setIsMobileMenuOpen(false); }} className="block w-full bg-white text-black text-center py-2 rounded-md text-sm">Sign Up</button>
            </div>
          </div>
        )}
      </nav>

      {/* ── MAIN ── */}
      <main className="pt-16">
        <section className="px-4 py-8 sm:px-6 lg:px-8 bg-black text-white">
          <div className="mx-auto max-w-6xl">

            {/* Breadcrumb */}
            <div className="mb-2 flex items-center gap-2 text-[11px] text-white/50">
              <button onClick={() => onNavigate('home')} className="hover:text-white transition-colors">Home</button>
              <span>&gt;</span>
              <span className="text-sky-500">My Booking</span>
            </div>

            {/* Heading */}
            <h1 className="mb-6 text-[22px] font-bold tracking-[0.08em] sm:text-[32px] lg:text-[42px]">
              My <span className="text-sky-500">bookings :</span>
            </h1>

            {/* Not logged in state */}
            {!effectivelyLoggedIn && (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <p className="text-gray-400 text-lg mb-2">Please log in to view your bookings.</p>
                <button onClick={onLoginClick} className="mt-4 px-6 py-3 bg-sky-500 text-white rounded-lg text-sm hover:bg-sky-400 transition-colors">Log In</button>
              </div>
            )}

            {effectivelyLoggedIn && (
              <>
                {/* Tabs */}
                <div className="mb-8 flex flex-wrap gap-3">
                  {tabs.map(tab => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={`flex h-10 items-center gap-2 rounded-md px-5 font-medium text-white sm:px-6 text-sm transition-all duration-200 ${
                        activeTab === tab.key
                          ? 'bg-sky-500 shadow-lg shadow-sky-500/25'
                          : 'border border-white/25 hover:border-sky-500/50'
                      }`}
                    >
                      <img src={tab.icon} alt={tab.label} className="w-5 h-auto" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                      {tab.label} ({tab.count})
                    </button>
                  ))}
                </div>

                {/* Loading State */}
                {loading && (
                  <div className="flex flex-col items-center justify-center py-24">
                    <div className="w-8 h-8 border-2 border-sky-500 border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-gray-400 text-sm">Loading your bookings...</p>
                  </div>
                )}

                {/* Error State */}
                {!loading && error && (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <p className="text-red-400 text-lg mb-2">{error}</p>
                    <button onClick={() => window.location.reload()} className="mt-4 px-6 py-3 bg-sky-500 text-white rounded-lg text-sm hover:bg-sky-400 transition-colors">Retry</button>
                  </div>
                )}

                {/* Booking Cards */}
                {!loading && !error && (
                  <div className="space-y-6">
                    {visibleBookings.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-24 text-center">
                        <p className="text-gray-400 text-lg mb-2">No {activeTab} bookings found.</p>
                        <button onClick={() => onNavigate('cars')} className="mt-4 px-6 py-3 bg-sky-500 text-white rounded-lg text-sm hover:bg-sky-400 transition-colors">Browse Cars</button>
                      </div>
                    ) : (
                      visibleBookings.map(booking => {
                        const statusCfg = STATUS_CONFIG[booking.status] || { bg: 'bg-gray-700', text: 'text-white' };
                        const vehicleName = booking.vehicle
                          ? `${booking.vehicle.make} ${booking.vehicle.model}`
                          : 'Vehicle';
                        const vehicleType = booking.vehicle?.type || 'Car';
                        const vehicleLocation = booking.vehicle?.location || 'N/A';
                        const vehicleImage = booking.vehicle?.vehicleImage || './img/cardbook.png';
                        const dailyRate = booking.vehicle ? `₹${(booking as any).vehicle.dailyRate?.toLocaleString('en-IN') || '—'}` : '₹—';
                        const displayStatus = booking.status.charAt(0).toUpperCase() + booking.status.slice(1);

                        return (
                          <div key={booking._id} className="overflow-hidden rounded-xl border border-sky-500/60 mb-6 relative group hover:border-sky-400/80 transition-colors duration-300">
                            {/* Glow */}
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1/2 bg-[#0080B4] opacity-30 blur-2xl pointer-events-none" />

                            <div className="grid grid-cols-1 lg:grid-cols-12 relative z-10">
                              {/* Car Image */}
                              <div className="lg:col-span-4 relative overflow-hidden">
                                <img
                                  src={vehicleImage}
                                  alt={vehicleName}
                                  className="h-56 w-full object-cover sm:h-72 lg:h-full group-hover:scale-105 transition-transform duration-500"
                                  onError={(e) => {
                                    const el = e.target as HTMLImageElement;
                                    el.style.background = 'linear-gradient(135deg, #0a1628, #0080B4)';
                                    el.style.minHeight = '200px';
                                    el.src = './img/cardbook.png';
                                  }}
                                />
                                {/* Status badge */}
                                <div className={`absolute top-3 left-3 ${statusCfg.bg} ${statusCfg.text} text-xs font-bold px-3 py-1 rounded-full`}>
                                  {displayStatus}
                                </div>
                              </div>

                              {/* Content */}
                              <div className="border-white/10 p-5 sm:p-6 lg:col-span-5 lg:border-l lg:p-8">
                                <h3 className="mb-4 text-2xl font-medium sm:text-3xl">{vehicleName}</h3>

                                <div className="mb-5 flex flex-wrap gap-2">
                                  <span className="rounded-md border border-white/25 px-3 py-1 text-sm text-white/90">{vehicleType}</span>
                                </div>

                                <div className="mb-5 flex items-start gap-3">
                                  <div className="mt-1 h-5 w-5 shrink-0">
                                    <img src="./img/map-pin.png" alt="location" className="w-full h-full object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                                  </div>
                                  <div>
                                    <p className="text-sm text-white/60">Pickup Location</p>
                                    <p className="text-xl sm:text-2xl">{vehicleLocation}</p>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                  <div className="flex items-start gap-3">
                                    <div className="mt-1 h-5 w-5 shrink-0">
                                      <img src="./img/calendar-days.png" alt="calendar" className="w-full h-full object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                                    </div>
                                    <div>
                                      <p className="text-sm text-white/60">Pickup Date &amp; time</p>
                                      <p className="text-base sm:text-lg">{formatDate(booking.startDate)}</p>
                                    </div>
                                  </div>
                                  <div className="flex items-start gap-3">
                                    <div className="mt-1 h-5 w-5 shrink-0">
                                      <img src="./img/calendar-days.png" alt="calendar" className="w-full h-full object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                                    </div>
                                    <div>
                                      <p className="text-sm text-white/60">Return Date &amp; time</p>
                                      <p className="text-base sm:text-lg">{formatDate(booking.endDate)}</p>
                                    </div>
                                  </div>
                                </div>
                              </div>

                              {/* Price + Actions */}
                              <div className="border-t border-white/10 p-5 sm:p-6 lg:col-span-3 lg:border-t-0 lg:border-l lg:p-8 flex flex-col justify-between">
                                <div>
                                  <p className="text-2xl font-semibold sm:text-3xl mb-1">
                                    {dailyRate}<span className="text-base font-normal text-white/60">/day</span>
                                  </p>
                                  <p className="mb-4 text-sm text-white/85">Total: ₹{booking.totalAmount?.toLocaleString('en-IN')}</p>
                                </div>

                                <div className="space-y-3">
                                  <button
                                    onClick={() => onNavigate('car_details')}
                                    className="flex h-12 w-full items-center justify-center rounded-md bg-sky-500 hover:bg-sky-400 text-sm font-medium text-white transition-colors duration-200 shadow-lg shadow-sky-500/20"
                                  >
                                    View Details
                                  </button>

                                  {booking.status === 'confirmed' && (
                                    <button
                                      onClick={() => handleCancel(booking._id)}
                                      disabled={cancellingId === booking._id}
                                      className="h-12 w-full rounded-md border border-red-500 text-sm font-medium text-red-400 hover:bg-red-500 hover:text-white transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
                                    >
                                      {cancellingId === booking._id ? 'Cancelling...' : 'Cancel Booking'}
                                    </button>
                                  )}

                                  {booking.status === 'completed' && (
                                    <button
                                      onClick={() => onNavigate('cars')}
                                      className="h-12 w-full rounded-md border border-green-500 text-sm font-medium text-green-400 hover:bg-green-600 hover:text-white transition-colors duration-200"
                                    >
                                      Book Again
                                    </button>
                                  )}

                                  {booking.status === 'cancelled' && (
                                    <div className="h-12 w-full flex items-center justify-center rounded-md border border-white/15 text-sm text-white/40 cursor-not-allowed">
                                      Booking Cancelled
                                    </div>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                )}
              </>
            )}

            {/* Support Banner */}
            <div className="w-full bg-black py-6 px-0 mt-4">
              <div className="rounded-xl border border-cyan-500/20 bg-gradient-to-b from-black to-[#005b80] p-6 lg:p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-8 shadow-2xl">
                {/* Left */}
                <div className="flex items-start sm:items-center gap-5 lg:w-[40%]">
                  <div className="shrink-0 w-16 h-16 bg-[#112240] rounded-2xl border border-cyan-500/30 flex items-center justify-center shadow-lg shadow-cyan-500/5">
                    <img src="./img/listening(1)1.png" alt="support" className="w-10" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  </div>
                  <div className="flex flex-col space-y-1">
                    <h3 className="text-xl lg:text-2xl font-semibold text-white tracking-tight">Need Help with your booking?</h3>
                    <p className="text-xs text-gray-400 font-normal">Our support team is available 24/7 to assist you</p>
                    <button
                      onClick={() => onNavigate('contact')}
                      className="inline-flex items-center gap-2 text-sm font-medium text-cyan-400 hover:text-cyan-300 transition-colors pt-1 group w-max"
                    >
                      Contact support
                      <img src="./img/right-arrow(12)1.png" alt="arrow" className="w-6 h-4 ml-1 transform group-hover:translate-x-1 transition-transform" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                    </button>
                  </div>
                </div>

                {/* Right */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 lg:gap-8 lg:w-[60%] border-t border-white/5 lg:border-t-0 pt-6 lg:pt-0">
                  {[
                    { icon: './img/shield-check2.png', alt: 'shield', title: 'Free Cancellation', desc: 'Up to 24 hours before pickup' },
                    { icon: './img/mdi_multiply-circle-outline.png', alt: 'price', title: 'Best Price Guarantee', desc: 'Get the best rates always' },
                    { icon: './img/majesticons_settings-cog-check-line.png', alt: 'secure', title: 'Secure Booking', desc: '100% secure and safe' },
                  ].map(feature => (
                    <div key={feature.title} className="flex items-center gap-3.5">
                      <div className="shrink-0 w-11 h-11 rounded-full border border-cyan-500/30 flex items-center justify-center bg-cyan-950/20">
                        <img src={feature.icon} alt={feature.alt} className="w-5 h-5 object-contain" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                      </div>
                      <div className="flex flex-col">
                        <h4 className="text-sm font-semibold text-white">{feature.title}</h4>
                        <p className="text-[11px] text-gray-400 mt-0.5 leading-tight">{feature.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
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
            <p className="text-gray-400 leading-relaxed max-w-xs">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas diam nisi, commodo quis orci quis, iaculis porta felis.</p>
          </div>

          <div className="flex flex-col space-y-6 lg:pl-20">
            <h3 className="text-[#0080B4] font-bold text-base whitespace-nowrap">Quick Link</h3>
            <ul className="space-y-3">
              {(['home', 'cars', 'my_booking', 'contact', 'about'] as const).map(page => (
                <li key={page}>
                  <button onClick={() => onNavigate(page)} className="hover:text-white transition-colors text-xs">
                    {page === 'my_booking' ? 'My Booking' : page.charAt(0).toUpperCase() + page.slice(1)}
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
              ].map(s => (
                <a key={s.alt} href="#" className="hover:opacity-80 transition-opacity duration-300">
                  <img src={s.src} alt={s.alt} className="h-6 w-6" />
                </a>
              ))}
            </div>
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); alert('Subscribed!'); }}>
              <input type="email" placeholder="Join Our newsletter" className="w-full bg-[#111827] border border-white/10 rounded-lg py-2.5 px-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-sky-500/50 transition-all" />
              <button type="submit" className="px-3 py-2.5 bg-[#0080B4] text-white font-medium text-xs rounded-lg hover:bg-sky-500 transition-colors duration-300 shadow-lg whitespace-nowrap">Subscribe</button>
            </form>
          </div>
        </div>

        <div className="bg-[#0080B4] flex justify-between px-6 md:px-8 lg:px-6">
          <div className="text-white text-center py-4 text-xs">© 2026 <a href="#" className="underline">SnapCars.</a> All rights reserved.</div>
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

export default MyBookingPage;
