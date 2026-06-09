import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authService, bookingService, Booking as APIBooking } from '../services/api';
import { useToast } from '../context/ToastContext';

interface UserDashboardProps {
  userEmail?: string;
  onBackToHome: () => void;
}

interface UserProfile {
  _id: string;
  userName: string;
  email: string;
  licenseNumber: string | null;
  licenseFile: string | null;
  isLicenseVerified: boolean;
  isActive: string;
  role: string;
  createdAt: string;
}

const STATUS_BADGE: Record<string, string> = {
  confirmed:   'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20',
  completed:   'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20',
  cancelled:   'bg-red-500/10 text-red-400 border border-red-500/20',
};

function formatDate(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  } catch {
    return dateStr;
  }
}

function AnimatedCounter({ value, duration = 800, formatter = (v: number) => String(v) }: { value: number; duration?: number; formatter?: (v: number) => string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    if (start === end) {
      setCount(end);
      return;
    }

    const totalMiliseconds = duration;
    const incrementTime = Math.max(Math.floor(totalMiliseconds / Math.max(end, 1)), 15);
    const step = Math.max(Math.ceil(end / (totalMiliseconds / incrementTime)), 1);
    
    const timer = setInterval(() => {
      start += step;
      if (start >= end) {
        clearInterval(timer);
        setCount(end);
      } else {
        setCount(start);
      }
    }, incrementTime);

    return () => clearInterval(timer);
  }, [value, duration]);

  return <span>{formatter(count)}</span>;
}

export default function UserDashboard({ onBackToHome }: UserDashboardProps) {
  const { user, logout } = useAuth();
  const { showToast } = useToast();

  // 1. Navigation tabs state
  const [activeTab, setActiveTab] = useState<'dashboard' | 'bookings' | 'reviews' | 'wishlist' | 'wallet' | 'payments' | 'messages' | 'settings'>('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [location, setLocation] = useState('Kolkata');
  const [searchQuery, setSearchQuery] = useState('');

  // Profile state
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);

  // Bookings state
  const [bookings, setBookings] = useState<APIBooking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);

  // License upload state
  const [licenseNumber, setLicenseNumber] = useState('');
  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const [uploadingLicense, setUploadingLicense] = useState(false);
  const [uploadMsg, setUploadMsg] = useState<string | null>(null);

  // Cancel booking
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    // Load profile
    authService.getProfile()
      .then(res => {
        if (res.success && res.data) setProfile(res.data);
      })
      .catch(err => console.error('Profile load error:', err))
      .finally(() => setProfileLoading(false));

    // Load bookings
    bookingService.getMyBookings()
      .then(res => {
        if (res.success && res.data) setBookings(res.data);
      })
      .catch(err => console.error('Bookings load error:', err))
      .finally(() => setBookingsLoading(false));
  }, []);

  const displayName = profile?.userName || user?.userName || 'User';
  const displayEmail = profile?.email || user?.email || '';

  const upcomingBooking = bookings.find(b => b.status === 'confirmed');
  const confirmedCount = bookings.filter(b => b.status === 'confirmed').length;
  const completedCount = bookings.filter(b => b.status === 'completed').length;

  const filteredBookings = bookings.filter(b => {
    if (searchQuery && !(`${b.vehicle?.make} ${b.vehicle?.model}`).toLowerCase().includes(searchQuery.toLowerCase())) {
      return false;
    }
    return true;
  });

  const handleCancelBooking = async (id: string, vehicleName: string) => {
    if (!window.confirm(`Are you sure you want to cancel your booking for ${vehicleName}?`)) return;
    setCancellingId(id);
    try {
      await bookingService.cancelBooking(id);
      setBookings(prev => prev.map(b => b._id === id ? { ...b, status: 'cancelled' } : b));
      showToast(`Booking for ${vehicleName} cancelled successfully.`, 'success');
    } catch (err: any) {
      showToast(err?.response?.data?.message || 'Failed to cancel booking.', 'error');
    } finally {
      setCancellingId(null);
    }
  };

  const handleLicenseUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!licenseFile) { showToast('Please select a license file.', 'error'); return; }
    if (!licenseNumber.trim()) { showToast('Please enter your license number.', 'error'); return; }

    setUploadingLicense(true);
    setUploadMsg(null);
    const formData = new FormData();
    formData.append('licenseFile', licenseFile);
    formData.append('licenseNumber', licenseNumber);

    try {
      const res = await authService.uploadLicense(formData);
      if (res.success) {
        setUploadMsg('License uploaded successfully! Pending admin verification.');
        if (profile) {
          setProfile({ ...profile, licenseNumber, isLicenseVerified: false });
        }
      }
    } catch (err: any) {
      setUploadMsg(err?.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setUploadingLicense(false);
    }
  };

  const handleChangeLocation = () => {
    const newLoc = window.prompt('Enter your location:', location);
    if (newLoc && newLoc.trim()) setLocation(newLoc.trim());
  };

  const handleLogout = () => {
    logout();
    onBackToHome();
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <>
            {/* Upper grid panel */}
            <div className="flex flex-col xl:flex-row gap-6 mb-6">
              {/* Upcoming Booking Card */}
              <div className="flex-1 bg-[#111822] border border-[#1E293B] rounded-2xl p-6 relative overflow-hidden flex flex-col md:flex-row items-center gap-6 shadow-lg shadow-black/20">
                <div className="absolute -top-24 -left-24 w-64 h-64 bg-[#00A3FF]/10 rounded-full blur-3xl"></div>

                {bookingsLoading ? (
                  <div className="w-full flex items-center justify-center py-12">
                    <div className="w-6 h-6 border-2 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
                    <span className="ml-3 text-gray-400 text-sm">Loading...</span>
                  </div>
                ) : upcomingBooking ? (
                  <>
                    <div className="w-full md:w-1/2 flex justify-center relative z-10">
                      <img
                        src={upcomingBooking.vehicle?.vehicleImage || './img/cardbook.png'}
                        alt="Upcoming car"
                        className="w-[100%] max-w-sm object-contain drop-shadow-2xl rounded-lg"
                        onError={(e) => { (e.target as HTMLImageElement).src = './img/cardbook.png'; }}
                      />
                    </div>
                    <div className="w-full md:w-1/2 flex flex-col z-10">
                      <div className="inline-block px-3 py-1 bg-white text-black text-[10px] font-bold rounded-full w-max mb-3 tracking-wider">
                        UPCOMING BOOKING
                      </div>
                      <h3 className="text-2xl text-white font-bold mb-2">
                        {upcomingBooking.vehicle ? `${upcomingBooking.vehicle.make} ${upcomingBooking.vehicle.model}` : 'Your Car'}
                      </h3>
                      <div className="flex items-center gap-2 mb-6">
                        <span className="inline-block px-3 py-1 bg-white/5 border border-white/10 text-white text-xs font-bold rounded-full">
                          {upcomingBooking.vehicle?.type || 'Car'}
                        </span>
                        <span className="inline-flex items-center gap-1 px-3 py-1 bg-white/5 border border-white/10 text-white text-xs font-bold rounded-full">
                          Confirmed
                        </span>
                      </div>

                      <div className="space-y-4 mb-6 text-sm">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center shrink-0">
                            <svg className="w-4 h-4 text-[#00A3FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 uppercase tracking-wider">Pickup Location</p>
                            <p className="text-white text-xs sm:text-sm">{upcomingBooking.vehicle?.location || 'N/A'}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center shrink-0">
                            <svg className="w-4 h-4 text-[#00A3FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 uppercase tracking-wider">Pickup Date</p>
                            <p className="text-white text-xs sm:text-sm">{formatDate(upcomingBooking.startDate)}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center shrink-0">
                            <svg className="w-4 h-4 text-[#00A3FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                          <div>
                            <p className="text-xs text-slate-500 uppercase tracking-wider">Return Date</p>
                            <p className="text-white text-xs sm:text-sm">{formatDate(upcomingBooking.endDate)}</p>
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mt-auto">
                        <div className="text-xl text-white font-bold">
                          ₹{upcomingBooking.totalAmount?.toLocaleString('en-IN')}<span className="text-xs text-slate-500 font-normal"> total</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            onClick={() => handleCancelBooking(upcomingBooking._id, upcomingBooking.vehicle ? `${upcomingBooking.vehicle.make} ${upcomingBooking.vehicle.model}` : 'car')}
                            disabled={cancellingId === upcomingBooking._id}
                            className="px-5 py-2 bg-transparent border border-[#1E293B] hover:bg-slate-800 text-slate-300 text-xs font-semibold rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {cancellingId === upcomingBooking._id ? 'Cancelling...' : 'Cancel'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="w-full flex flex-col items-center justify-center py-8 z-10">
                    <p className="text-gray-400 text-sm mb-4">No upcoming bookings</p>
                    <button onClick={onBackToHome} className="px-4 py-2 bg-[#00A3FF] text-white text-xs font-semibold rounded-lg transition-colors">Browse Cars</button>
                  </div>
                )}
              </div>

              {/* Quick Actions Panel */}
              <div className="xl:w-[400px] bg-[#111822] border border-[#1E293B] rounded-2xl p-6 grid grid-cols-2 gap-6 items-center">
                <button type="button" onClick={onBackToHome} className="flex flex-col items-center justify-center gap-3 group cursor-pointer">
                  <div className="w-16 h-16 rounded-2xl bg-[#007BB5] flex items-center justify-center group-hover:scale-105 transition-transform shadow-lg shadow-[#007BB5]/20">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M5 10l1.5-4.5h11L19 10m-14 0v8h2v-2h10v2h2v-8m-14 0h14M7 14h.01M17 14h.01" />
                    </svg>
                  </div>
                  <span className="text-white text-xs font-semibold tracking-wide">Book a Car</span>
                </button>

                <button type="button" onClick={() => setActiveTab('bookings')} className="flex flex-col items-center justify-center gap-3 group cursor-pointer">
                  <div className="w-16 h-16 rounded-2xl bg-[#007BB5] flex items-center justify-center group-hover:scale-105 transition-transform shadow-lg shadow-[#007BB5]/20">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10 14l2 2 4-4" />
                    </svg>
                  </div>
                  <span className="text-white text-xs font-semibold tracking-wide">My Bookings</span>
                </button>

                <button type="button" onClick={() => setActiveTab('settings')} className="flex flex-col items-center justify-center gap-3 group cursor-pointer">
                  <div className="w-16 h-16 rounded-2xl bg-[#007BB5] flex items-center justify-center group-hover:scale-105 transition-transform shadow-lg shadow-[#007BB5]/20">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  </div>
                  <span className="text-white text-xs font-semibold tracking-wide">Profile</span>
                </button>

                <button type="button" onClick={handleLogout} className="flex flex-col items-center justify-center gap-3 group cursor-pointer">
                  <div className="w-16 h-16 rounded-2xl bg-rose-600/70 flex items-center justify-center group-hover:scale-105 transition-transform shadow-lg shadow-rose-500/20">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                    </svg>
                  </div>
                  <span className="text-white text-xs font-semibold tracking-wide">Log Out</span>
                </button>
              </div>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              <div className="bg-[#111822] border border-[#1E293B] rounded-xl p-5 flex flex-col justify-between h-36">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-slate-300 font-medium mb-1">Total Bookings</p>
                    <h3 className="text-2xl text-[#00A3FF] font-bold">
                      <AnimatedCounter value={bookings.length} />
                    </h3>
                  </div>
                  <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div className="border-t border-[#1E293B] pt-3">
                  <button onClick={() => setActiveTab('bookings')} className="text-xs text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer">
                    View All →
                  </button>
                </div>
              </div>

              <div className="bg-[#111822] border border-[#1E293B] rounded-xl p-5 flex flex-col justify-between h-36">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-slate-300 font-medium mb-1">Upcoming</p>
                    <h3 className="text-2xl text-[#00A3FF] font-bold">
                      <AnimatedCounter value={confirmedCount} />
                    </h3>
                  </div>
                  <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="border-t border-[#1E293B] pt-3">
                  <span className="text-xs text-yellow-400">Active bookings</span>
                </div>
              </div>

              <div className="bg-[#111822] border border-[#1E293B] rounded-xl p-5 flex flex-col justify-between h-36">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-slate-300 font-medium mb-1">Completed</p>
                    <h3 className="text-2xl text-[#00A3FF] font-bold">
                      <AnimatedCounter value={completedCount} />
                    </h3>
                  </div>
                  <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="border-t border-[#1E293B] pt-3">
                  <span className="text-xs text-emerald-400">Past rentals</span>
                </div>
              </div>

              <div className="bg-[#111822] border border-[#1E293B] rounded-xl p-5 flex flex-col justify-between h-36">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm text-slate-300 font-medium mb-1">Total Spent</p>
                    <h3 className="text-xl text-[#00A3FF] font-bold">
                      ₹<AnimatedCounter value={bookings.reduce((sum, b) => sum + (b.totalAmount || 0), 0)} formatter={(v) => v.toLocaleString('en-IN')} />
                    </h3>
                  </div>
                  <svg className="w-6 h-6 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                </div>
                <div className="border-t border-[#1E293B] pt-3">
                  <span className="text-xs text-slate-400">All time spending</span>
                </div>
              </div>
            </div>

            {/* Latest Bookings Table */}
            <div className="bg-[#111822] border border-[#1E293B] rounded-xl p-6 flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-lg text-white font-semibold">Latest Bookings</h3>
                <button onClick={() => setActiveTab('bookings')} className="text-xs text-slate-400 hover:text-white underline cursor-pointer">View all</button>
              </div>

              {bookingsLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="w-5 h-5 border-2 border-sky-500 border-t-transparent rounded-full animate-spin mr-2"></div>
                  <span className="text-gray-400 text-xs">Loading bookings...</span>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <div className="min-w-[600px] flex flex-col space-y-4">
                    {filteredBookings.slice(0, 5).map(b => (
                      <div key={b._id} className="flex items-center justify-between hover:bg-slate-800/30 p-2 -mx-2 rounded-lg transition-colors">
                        <div className="flex items-center gap-3 w-1/3">
                          <div className="w-12 h-10 shrink-0 overflow-hidden flex items-center justify-center p-1 bg-white/5 border border-white/5 rounded">
                            <img
                              src={b.vehicle?.vehicleImage || './img/card.png'}
                              className="w-full h-full object-contain"
                              alt="car"
                              onError={(e) => { (e.target as HTMLImageElement).src = './img/card.png'; }}
                            />
                          </div>
                          <div>
                            <p className="text-sm text-white font-medium">
                              {b.vehicle ? `${b.vehicle.make} ${b.vehicle.model}` : 'Car'}
                            </p>
                            <p className="text-[11px] text-slate-500">{b.vehicle?.type || '—'}</p>
                          </div>
                        </div>
                        <div className="w-1/4">
                          <p className="text-[10px] text-slate-500 mb-0.5">Start Date</p>
                          <p className="text-xs text-slate-300">{formatDate(b.startDate)}</p>
                        </div>
                        <div className="w-1/4">
                          <p className="text-[10px] text-slate-500 mb-0.5">Total</p>
                          <p className="text-xs text-[#00A3FF] font-semibold">₹{b.totalAmount?.toLocaleString('en-IN')}</p>
                        </div>
                        <div className="w-[15%] text-right">
                          <span className={`inline-flex px-2.5 py-0.5 text-[10px] rounded-full font-medium ${STATUS_BADGE[b.status] || 'bg-gray-500/10 text-gray-400'}`}>
                            {b.status}
                          </span>
                        </div>
                      </div>
                    ))}
                    {filteredBookings.length === 0 && (
                      <p className="text-center text-slate-500 text-xs py-6">No bookings found.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </>
        );

      case 'bookings':
        return (
          <div className="bg-[#111822] border border-[#1E293B] rounded-xl p-6">
            <h3 className="text-lg text-white font-semibold mb-4">My Bookings</h3>
            {bookingsLoading ? (
              <div className="flex items-center justify-center py-8">
                <div className="w-5 h-5 border-2 border-sky-500 border-t-transparent rounded-full animate-spin mr-2"></div>
                <span className="text-gray-400 text-xs">Loading...</span>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.length === 0 && <p className="text-slate-500 text-sm text-center py-8">No bookings yet.</p>}
                {bookings.map(b => (
                  <div key={b._id} className="p-4 bg-[#0A0F16] border border-[#1E293B] rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={b.vehicle?.vehicleImage || './img/card.png'}
                        className="w-16 h-12 object-contain"
                        alt="car"
                        onError={(e) => { (e.target as HTMLImageElement).src = './img/card.png'; }}
                      />
                      <div>
                        <h4 className="text-sm font-bold text-white">
                          {b.vehicle ? `${b.vehicle.make} ${b.vehicle.model}` : 'Car'}
                        </h4>
                        <p className="text-xs text-slate-400">{formatDate(b.startDate)} → {formatDate(b.endDate)}</p>
                        <p className="text-xs text-slate-500">{b.vehicle?.location || ''}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm font-semibold text-[#00A3FF]">₹{b.totalAmount?.toLocaleString('en-IN')}</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        b.status === 'completed' ? 'bg-emerald-500/15 text-emerald-400' :
                        b.status === 'confirmed' ? 'bg-yellow-500/15 text-yellow-400' :
                        'bg-red-500/15 text-red-400'
                      }`}>{b.status}</span>
                      {b.status === 'confirmed' && (
                        <button
                          onClick={() => handleCancelBooking(b._id, b.vehicle ? `${b.vehicle.make} ${b.vehicle.model}` : 'car')}
                          disabled={cancellingId === b._id}
                          className="text-red-400 hover:text-red-300 text-xs font-semibold disabled:opacity-50"
                        >
                          {cancellingId === b._id ? 'Cancelling...' : 'Cancel'}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'settings':
        return (
          <div className="space-y-6">
            {/* Profile Info */}
            <div className="bg-[#111822] border border-[#1E293B] rounded-xl p-6">
              <h3 className="text-lg text-white font-semibold mb-4">Profile Information</h3>
              {profileLoading ? (
                <div className="flex items-center py-4">
                  <div className="w-5 h-5 border-2 border-sky-500 border-t-transparent rounded-full animate-spin mr-2"></div>
                  <span className="text-gray-400 text-xs">Loading profile...</span>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <p className="text-xs text-slate-500 mb-1 uppercase tracking-wider">Full Name</p>
                    <p className="text-white font-medium">{profile?.userName || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1 uppercase tracking-wider">Email</p>
                    <p className="text-white font-medium">{profile?.email || '—'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1 uppercase tracking-wider">License Number</p>
                    <p className="text-white font-medium">{profile?.licenseNumber || 'Not provided'}</p>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1 uppercase tracking-wider">License Status</p>
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                      profile?.isLicenseVerified
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : profile?.licenseFile
                        ? 'bg-yellow-500/15 text-yellow-400'
                        : 'bg-red-500/15 text-red-400'
                    }`}>
                      {profile?.isLicenseVerified
                        ? '✓ Verified'
                        : profile?.licenseFile
                        ? 'Pending Review'
                        : 'Not Uploaded'}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1 uppercase tracking-wider">Account Status</p>
                    <span className="px-2 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400">
                      {profile?.isActive || 'Active'}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 mb-1 uppercase tracking-wider">Member Since</p>
                    <p className="text-white font-medium">{profile?.createdAt ? formatDate(profile.createdAt) : '—'}</p>
                  </div>
                </div>
              )}
            </div>

            {/* License Upload */}
            <div className="bg-[#111822] border border-[#1E293B] rounded-xl p-6">
              <h3 className="text-lg text-white font-semibold mb-2">Upload Driving License</h3>
              <p className="text-xs text-slate-400 mb-4">Your license must be verified by admin before you can make bookings.</p>

              {uploadMsg && (
                <div className={`mb-4 p-3 rounded-lg text-xs font-medium ${
                  uploadMsg.includes('successfully')
                    ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                    : 'bg-red-500/10 text-red-400 border border-red-500/20'
                }`}>
                  {uploadMsg}
                </div>
              )}

              <form onSubmit={handleLicenseUpload} className="space-y-4">
                <div>
                  <label className="text-xs text-slate-400 uppercase tracking-wider mb-1.5 block">License Number</label>
                  <input
                    type="text"
                    value={licenseNumber}
                    onChange={e => setLicenseNumber(e.target.value)}
                    placeholder="e.g. WB123456"
                    className="w-full bg-[#0A0F16] border border-[#1E293B] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#00A3FF]"
                  />
                </div>
                <div>
                  <label className="text-xs text-slate-400 uppercase tracking-wider mb-1.5 block">License File (Image/PDF)</label>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={e => setLicenseFile(e.target.files?.[0] || null)}
                    className="w-full bg-[#0A0F16] border border-[#1E293B] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#00A3FF] file:mr-4 file:py-1 file:px-3 file:rounded file:border-0 file:text-xs file:font-semibold file:bg-[#00A3FF] file:text-white hover:file:bg-sky-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={uploadingLicense}
                  className="bg-[#00A3FF] hover:bg-sky-500 text-white font-semibold text-sm px-6 py-2.5 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploadingLicense ? 'Uploading...' : 'Upload License'}
                </button>
              </form>
            </div>
          </div>
        );

      default:
        return (
          <div className="bg-[#111822] border border-[#1E293B] rounded-xl p-12 text-center">
            <svg className="w-12 h-12 text-slate-500 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h3 className="text-lg text-white font-semibold uppercase tracking-wider mb-2">{activeTab} content</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">This section is interactive and under construction.</p>
          </div>
        );
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
      </svg>
    )},
    { id: 'bookings', label: 'My Bookings', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    )},
    { id: 'settings', label: 'Profile & License', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    )},
  ];

  return (
    <div className="page-transition flex h-screen overflow-hidden relative bg-[#0A0F16] text-slate-300 font-sans antialiased">
      {/* Sidebar Mobile Backdrop */}
      {isSidebarOpen && (
        <div
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-[#0A0F16]/80 z-40 lg:hidden backdrop-blur-sm transition-opacity"
        ></div>
      )}

      {/* Sidebar Component */}
      <aside
        className={`fixed lg:static z-50 inset-y-0 left-0 w-[240px] bg-[#111822] border-r border-[#1E293B] flex-shrink-0 transition-transform duration-300 ease-in-out flex flex-col h-full overflow-y-auto ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-8 flex items-center shrink-0">
          <button type="button" onClick={onBackToHome} className="cursor-pointer">
            <img src="./img/logo.png" alt="Snap Cars Logo" className="h-12 w-auto object-contain" />
          </button>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-1">
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                setActiveTab(item.id as any);
                setIsSidebarOpen(false);
              }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors cursor-pointer text-left ${
                activeTab === item.id
                  ? 'bg-[#00A3FF] text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
              }`}
            >
              {item.icon}
              <span className="text-sm font-medium">{item.label}</span>
            </button>
          ))}
        </nav>

        {/* Logout in sidebar */}
        <div className="p-4 border-t border-[#1E293B]">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg text-rose-400 hover:bg-rose-500/10 transition-colors text-sm font-medium"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Log Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col h-full overflow-hidden w-full relative">
        {/* Header */}
        <header className="flex items-center justify-between px-4 sm:px-[50px] py-4 bg-[#0A0F16] z-30 relative shrink-0">
          <div className="flex items-center gap-4 flex-1">
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="lg:hidden text-white hover:text-[#00A3FF] transition-colors cursor-pointer"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <div className="relative w-full max-w-md hidden sm:block">
              <svg className="w-4 h-4 absolute left-4 top-2.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                placeholder="Search bookings..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white text-sm text-slate-800 placeholder-slate-400 rounded-full pl-10 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-[#00A3FF]"
              />
            </div>
          </div>

          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('settings')}>
              <div className="w-9 h-9 rounded-full bg-[#1E293B] border border-[#1E293B] flex items-center justify-center text-white font-bold text-sm">
                {displayName.charAt(0).toUpperCase()}
              </div>
              <div className="hidden sm:block">
                <p className="text-xs font-bold text-white leading-tight">{displayName}</p>
                <p className="text-[10px] text-gray-400">{displayEmail}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Main Workspace */}
        <main className="flex-1 overflow-y-auto px-4 sm:px-[50px] pb-10 scrollbar-hide">
          <div className="max-w-[1820px] mx-auto w-full pt-4">

            {/* User welcome header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h2 className="text-2xl text-white font-semibold">
                  Welcome back, {displayName.split(' ')[0]}.
                </h2>
                <p className="text-sm text-slate-400 mt-1">
                  {confirmedCount > 0
                    ? `You have ${confirmedCount} upcoming booking${confirmedCount > 1 ? 's' : ''}.`
                    : 'No upcoming bookings. Browse cars to book your next ride.'}
                </p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-slate-300 text-sm">
                  <svg className="w-4 h-4 text-[#00A3FF]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {location}
                </div>
                <button
                  onClick={handleChangeLocation}
                  className="bg-white text-slate-900 px-4 py-2 rounded-full text-sm font-semibold hover:bg-slate-200 transition-colors cursor-pointer"
                >
                  Change Location
                </button>
              </div>
            </div>

            {/* Dynamic tab contents */}
            {renderTabContent()}

          </div>
        </main>
      </div>
    </div>
  );
}
