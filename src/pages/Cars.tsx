import React, { useState, useEffect } from 'react';
import { vehicleService, Vehicle } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface CarsPageProps {
  onNavigate: (page: string, id?: string) => void;
  onLoginClick: () => void;
  onSignUpClick: () => void;
}

const ITEMS_PER_PAGE = 3;

const PRICE_RANGES = [
  { label: 'All', min: 0, max: Infinity },
  { label: '₹1,000 – ₹1,500', min: 1000, max: 1500 },
  { label: '₹1,501 – ₹2,000', min: 1501, max: 2000 },
  { label: '₹2,001 – ₹3,000', min: 2001, max: 3000 },
  { label: '₹3,001+', min: 3001, max: Infinity },
];

const CarsPage: React.FC<CarsPageProps> = ({ onNavigate, onLoginClick, onSignUpClick }) => {
  const { isLoggedIn, user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortBy, setSortBy] = useState('Recommended');
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const fetchVehicles = async () => {
      setLoading(true);
      try {
        const res = await vehicleService.getVehicles(undefined, true);
        if (res.success) {
          setVehicles(res.data);
        }
      } catch (err) {
        console.error("Failed to fetch vehicles:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchVehicles();
  }, [isLoggedIn]);

  // Filter states
  const [selectedPriceRange, setSelectedPriceRange] = useState<number>(0); // index into PRICE_RANGES
  const [selectedVehicleTypes, setSelectedVehicleTypes] = useState<string[]>(['All']);
  const [selectedFuelTypes, setSelectedFuelTypes] = useState<string[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<string>('All');
  const [selectedTransmissions, setSelectedTransmissions] = useState<string[]>([]);

  const toggleWishlist = (id: string) => {
    setWishlist(prev => prev.includes(id) ? prev.filter(w => w !== id) : [...prev, id]);
  };

  const toggleCheckbox = (
    value: string,
    current: string[],
    setter: (v: string[]) => void
  ) => {
    if (value === 'All') {
      setter(['All']);
      return;
    }
    const withoutAll = current.filter(v => v !== 'All');
    const next = withoutAll.includes(value)
      ? withoutAll.filter(v => v !== value)
      : [...withoutAll, value];
    setter(next.length === 0 ? ['All'] : next);
  };

  const clearFilters = () => {
    setSelectedPriceRange(0);
    setSelectedVehicleTypes(['All']);
    setSelectedFuelTypes([]);
    setSelectedTransmissions([]);
    setSelectedSeats('All');
    setCurrentPage(1);
  };

  // Apply filters
  const filtered = vehicles.filter(car => {
    const priceRange = PRICE_RANGES[selectedPriceRange];
    if (car.dailyRate < priceRange.min || car.dailyRate > priceRange.max) return false;
    if (!selectedVehicleTypes.includes('All') && !selectedVehicleTypes.includes(car.type)) return false;
    if (selectedFuelTypes.length > 0 && !selectedFuelTypes.includes('All') && !selectedFuelTypes.includes(car.fuelType)) return false;
    if (selectedSeats !== 'All' && car.seatingCapacity !== parseInt(selectedSeats)) return false;
    return true;
  });

  // Sort
  const sorted = [...filtered].sort((a, b) => {
    if (sortBy === 'Price: Low to High') return a.dailyRate - b.dailyRate;
    if (sortBy === 'Price: High to Low') return b.dailyRate - a.dailyRate;

    return 0;
  });

  const totalPages = Math.ceil(sorted.length / ITEMS_PER_PAGE);
  const activePage = Math.min(currentPage, totalPages || 1);
  const paginated = sorted.slice((activePage - 1) * ITEMS_PER_PAGE, activePage * ITEMS_PER_PAGE);

  const CheckboxGroup = ({
    options, selected, onChange
  }: {
    options: string[];
    selected: string[];
    onChange: (v: string) => void;
  }) => (
    <div className="space-y-4">
      {options.map(opt => (
        <label key={opt} className="flex items-center gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={selected.includes(opt)}
            onChange={() => onChange(opt)}
            className="accent-cyan-400 w-3.5 h-3.5 cursor-pointer"
          />
          <span className="text-gray-300">{opt}</span>
        </label>
      ))}
    </div>
  );

  return (
    <div className="bg-black text-white min-h-screen font-sans">
      {/* ── NAVBAR ── */}
      <nav className="bg-black fixed z-50 w-full shadow-lg shadow-white/10">
        <div className="mx-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <button onClick={() => onNavigate('home')} className="logo">
              <img src="./img/logo.png" alt="logo" className="h-12 w-auto object-contain" />
            </button>

            {/* Desktop Nav */}
            <div className="hidden md:flex space-x-8 text-[11px]">
              {(['home', 'cars', 'my_booking', 'contact', 'about'] as const).map(page => (
                <button
                  key={page}
                  onClick={() => onNavigate(page)}
                  className={page === 'cars'
                    ? 'text-[#0080B4] border-b-2 border-[#0080B4] pb-1'
                    : 'text-gray-300 hover:text-white border-b-2 border-transparent pb-1 transition-colors'}
                >
                  {page === 'my_booking' ? 'My Booking' : page.charAt(0).toUpperCase() + page.slice(1)}
                </button>
              ))}
            </div>

            {/* Right actions */}
            <div className="hidden md:flex items-center space-x-4 pr-2">
              <button className="text-white" onClick={() => onNavigate('cars')}>
                <img src="./img/search.png" alt="Search" className="h-6 w-6" />
              </button>
              {!isLoggedIn ? (
                <>
                  <button onClick={onLoginClick} className="border border-white text-white px-4 py-2 rounded-md hover:bg-white hover:text-black transition text-[11px]">Log In</button>
                  <button onClick={onSignUpClick} className="bg-white text-black px-4 py-2 rounded-md hover:bg-gray-200 transition text-[11px] shadow-lg shadow-white/20">Sign Up</button>
                </>
              ) : (
                <div className="flex items-center gap-4">
                  <div className="relative flex items-center gap-2">
                    <svg className="h-6 w-6 text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    <span className="text-white text-xs">{user?.userName || user?.email}</span>
                  </div>
                  <button
                    onClick={() => { logout(); onNavigate('home'); }}
                    className="text-xs text-red-500 hover:text-red-400 cursor-pointer"
                  >
                    Log Out
                  </button>
                  <button onClick={() => onNavigate('dashboard')} className="bg-white hover:bg-slate-200 text-black text-[11px] font-bold py-2.5 px-4 rounded-xl transition-all shadow-lg shadow-white/10">Dashboard</button>
                </div>
              )}
            </div>

            {/* Mobile hamburger */}
            <div className="md:hidden">
              <button className="text-white text-2xl cursor-pointer" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>☰</button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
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
      <main>
        <section className="bg-black min-h-screen text-white pt-16">
          <div className="flex flex-col lg:flex-row">

            {/* ── SIDEBAR ── */}
            <aside className="w-full lg:w-60 bg-gradient-to-b from-black to-[#00101a] p-5 shrink-0">
              <div className="flex justify-between items-center mb-8">
                <h2 className="text-3xl font-semibold">Filter</h2>
                <button onClick={clearFilters} className="text-cyan-400 text-[11px] hover:text-cyan-300 transition-colors">Clear all filters</button>
              </div>

              {/* Price Range */}
              <div className="border-b border-gray-700 pb-5 mb-5 text-[11px]">
                <h3 className="font-semibold text-white mb-5">Price Range</h3>
                <div className="space-y-4">
                  {PRICE_RANGES.map((range, i) => (
                    <label key={range.label} className="flex items-center gap-3 cursor-pointer">
                      <input
                        type="radio"
                        name="priceRange"
                        checked={selectedPriceRange === i}
                        onChange={() => { setSelectedPriceRange(i); setCurrentPage(1); }}
                        className="accent-cyan-400 w-3.5 h-3.5 cursor-pointer"
                      />
                      <span className="text-gray-300">{range.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Vehicle Type */}
              <div className="border-b border-gray-700 pb-5 mb-5 text-[11px]">
                <h3 className="font-semibold text-white mb-5">Vehicle Type</h3>
                <CheckboxGroup
                  options={['All', 'SUV', 'Sedan', 'Hatchback', 'Luxury Car']}
                  selected={selectedVehicleTypes}
                  onChange={(v) => { toggleCheckbox(v, selectedVehicleTypes, setSelectedVehicleTypes); setCurrentPage(1); }}
                />
              </div>

              {/* Fuel Type */}
              <div className="border-b border-gray-700 pb-5 mb-5 text-[11px]">
                <h3 className="font-semibold text-white mb-5">Fuel Type</h3>
                <CheckboxGroup
                  options={['All', 'Petrol', 'Diesel', 'Electric']}
                  selected={selectedFuelTypes.length === 0 ? ['All'] : selectedFuelTypes}
                  onChange={(v) => { toggleCheckbox(v, selectedFuelTypes.length === 0 ? ['All'] : selectedFuelTypes, setSelectedFuelTypes); setCurrentPage(1); }}
                />
              </div>

              {/* Seating Capacity */}
              <div className="border-b border-gray-700 pb-5 mb-5 text-[11px]">
                <h3 className="font-semibold text-white mb-5">Seating Capacity</h3>
                <div className="flex flex-wrap gap-2">
                  {['All', '5', '7'].map(seat => (
                    <button
                      key={seat}
                      onClick={() => { setSelectedSeats(seat); setCurrentPage(1); }}
                      className={`px-4 py-2 rounded-lg text-xs font-medium transition-all ${selectedSeats === seat
                        ? 'bg-cyan-500 text-white'
                        : 'border border-gray-500 text-white hover:border-cyan-500'}`}
                    >
                      {seat === 'All' ? 'All' : `${seat} Seats`}
                    </button>
                  ))}
                </div>
              </div>

              {/* Transmission */}
              <div className="mb-5 text-[11px]">
                <h3 className="font-semibold text-white mb-5">Transmission</h3>
                <CheckboxGroup
                  options={['All', 'Manual', 'Automatic']}
                  selected={selectedTransmissions.length === 0 ? ['All'] : selectedTransmissions}
                  onChange={(v) => { toggleCheckbox(v, selectedTransmissions.length === 0 ? ['All'] : selectedTransmissions, setSelectedTransmissions); setCurrentPage(1); }}
                />
              </div>

              {/* Support Card */}
              <div className="mt-6 rounded-xl p-5 bg-gradient-to-r from-[#1A1E25] to-[#243543] text-[11px] border border-white/5">
                <h4 className="text-white uppercase tracking-wide mb-3">Priority Support</h4>
                <p className="text-gray-300 leading-relaxed mb-4">Access 24/7 concierge for fleet customization and track delivery.</p>
                <button onClick={() => onNavigate('contact')} className="text-white underline font-medium hover:text-cyan-400 transition-colors">CONNECT NOW</button>
              </div>
            </aside>

            {/* ── CONTENT ── */}
            <div className="flex-1 p-5 lg:p-10">
              {/* Breadcrumb + Sort */}
              <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-5 mb-10">
                <div>
                  <p className="text-sm text-gray-500">
                    Home &gt; <span className="text-cyan-400">Cars</span>
                  </p>
                  <h1 className="text-4xl mt-2 text-white">
                    Car <span className="text-cyan-400">List</span>
                  </h1>
                  <p className="text-gray-500 mt-2 text-sm">
                    Showing {sorted.length === 0 ? 0 : Math.min((activePage - 1) * ITEMS_PER_PAGE + 1, sorted.length)}–{Math.min(activePage * ITEMS_PER_PAGE, sorted.length)} of {sorted.length} matching your filters
                  </p>
                </div>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent border border-gray-600 rounded-lg text-sm px-4 py-2 w-max h-fit text-white cursor-pointer focus:outline-none focus:border-cyan-500"
                >
                  <option className="bg-gray-900">Recommended</option>
                  <option className="bg-gray-900">Price: Low to High</option>
                  <option className="bg-gray-900">Price: High to Low</option>
                  <option className="bg-gray-900">Rating</option>
                </select>
              </div>

              {/* Car Cards Grid */}
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {[1, 2, 3].map(n => (
                    <div key={n} className="w-full h-[380px] bg-slate-900/40 border border-white/5 rounded-2xl p-5 flex flex-col justify-between animate-skeleton">
                      <div className="space-y-3">
                        <div className="h-6 bg-slate-800 rounded w-2/3"></div>
                        <div className="flex gap-2">
                          <div className="h-4 bg-slate-800 rounded w-16"></div>
                          <div className="h-4 bg-slate-800 rounded w-24"></div>
                        </div>
                      </div>
                      <div className="space-y-4">
                        <div className="h-4 bg-slate-800 rounded w-1/4"></div>
                        <div className="flex justify-between items-center">
                          <div className="h-6 bg-slate-800 rounded w-20"></div>
                          <div className="h-8 bg-slate-800 rounded w-20"></div>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          <div className="h-8 bg-slate-800 rounded"></div>
                          <div className="h-8 bg-slate-800 rounded"></div>
                          <div className="h-8 bg-slate-800 rounded"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : paginated.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-center">
                  <p className="text-gray-400 text-lg mb-4">No cars match your filters.</p>
                  <button onClick={clearFilters} className="px-6 py-3 bg-cyan-500 text-white rounded-lg text-sm hover:bg-cyan-400 transition-colors">Clear Filters</button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  {paginated.map(car => (
                    <div
                      key={car._id}
                      className="min-w-[280px] h-[380px] bg-gradient-to-b from-white/5 to-transparent border border-white/10 rounded-2xl p-5 flex flex-col justify-between hover:border-sky-500/30 transition-all relative overflow-hidden group"
                    >
                      {/* Background car image */}
                      <img
                        src={car.vehicleImage || './img/card.png'}
                        alt={`${car.make} ${car.model}`}
                        className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-80 transition-opacity duration-500"
                        onError={(e) => { (e.target as HTMLImageElement).src = './img/card.png'; }}
                      />
                      {/* Dark overlay for readability */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

                      {/* Top row */}
                      <div className="flex justify-between items-start relative z-10">
                        <div>
                          <h3 className="text-2xl font-semibold tracking-tight">{car.make} {car.model}</h3>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="bg-white/5 text-gray-300 text-[10px] font-bold px-2 py-1 rounded-md border border-white/10">{car.type}</span>
                            <span className="text-white text-[10px] font-bold px-2 py-1 rounded-md border border-white/10" style={{ backgroundColor: car.isAvailable ? '#097E1133' : '#B87E0033', borderColor: car.isAvailable ? '#097E1166' : '#B87E0066' }}>
                              {car.isAvailable ? 'Available now' : 'Unavailable'}
                            </span>
                          </div>
                        </div>
                        <button
                          onClick={() => toggleWishlist(car._id)}
                          className="hover:scale-125 transition-transform duration-300 drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
                          title={wishlist.includes(car._id) ? 'Remove from wishlist' : 'Add to wishlist'}
                        >
                          <img
                            src="./img/love.png"
                            alt="Wishlist"
                            className={`h-8 w-8 object-contain transition-all ${wishlist.includes(car._id) ? 'brightness-200 drop-shadow-[0_0_8px_rgba(239,68,68,0.8)]' : ''}`}
                          />
                        </button>
                      </div>

                      {/* Bottom row */}
                      <div className="relative z-10">
                        {/* Rating (Mocked as we don't have it) */}
                        <div className="flex items-center gap-1 mb-3">
                          <img src="./img/star-icon.png" alt="star" className="h-4 w-4" />
                          <span className="text-sm font-semibold text-gray-300">4.5</span>
                        </div>

                        {/* Price + Actions */}
                        <div className="flex justify-between items-center pb-2 mb-2">
                          <div>
                            <span className="text-xl font-bold">₹{car.dailyRate}</span>
                            <span className="text-[11px] text-gray-400">/day</span>
                          </div>
                          <button onClick={() => onNavigate('car_details', car._id)} className="text-[10px] text-white hover:underline">View Details</button>
                          <button
                            onClick={() => onNavigate('car_booking', car._id)}
                            className="bg-sky-500 hover:bg-sky-400 text-white text-[11px] font-bold py-2 px-3 rounded-lg transition-all shadow-lg shadow-sky-500/20"
                          >
                            Book Now
                          </button>
                        </div>

                        {/* Specs */}
                        <div className="grid grid-cols-3 gap-2 text-center text-[10px] text-gray-400">
                          <div className="bg-white/5 p-2 rounded-lg border border-white/5 flex flex-row justify-center items-center gap-1">
                            <img src="./img/f7_person-2.png" alt="seats" className="w-4 h-4 object-contain" />
                            <span className="font-semibold text-gray-200">{car.seatingCapacity} Seats</span>
                          </div>
                          <div className="bg-white/5 p-2 rounded-lg border border-white/5 flex flex-row justify-center items-center gap-1">
                            <img src="./img/streamline_gas-station-fuel.png" alt="fuel" className="w-4 h-4 object-contain" />
                            <span className="font-semibold text-gray-200">{car.fuelType}</span>
                          </div>
                          <div className="bg-white/5 p-2 rounded-lg border border-white/5 flex flex-row justify-center items-center gap-1">
                            <img src="./img/gear.png" alt="gear" className="w-4 h-4 object-contain" />
                            <span className="font-semibold text-gray-200">Auto</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-12 flex-wrap">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={activePage === 1}
                    className="w-10 h-10 border border-gray-600 rounded text-sm hover:border-cyan-500 transition-colors disabled:opacity-30"
                  >
                    &lt;
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => setCurrentPage(page)}
                      className={`w-10 h-10 rounded text-[11px] font-bold transition-colors ${activePage === page
                        ? 'bg-cyan-500 text-white'
                        : 'border border-gray-600 hover:border-cyan-500'}`}
                    >
                      {String(page).padStart(2, '0')}
                    </button>
                  ))}
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={activePage === totalPages}
                    className="w-10 h-10 border border-gray-600 rounded text-sm hover:border-cyan-500 transition-colors disabled:opacity-30"
                  >
                    &gt;
                  </button>
                </div>
              )}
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
            <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); }}>
              <input
                type="email"
                placeholder="Join Our newsletter"
                className="w-full bg-[#111827] border border-white/10 rounded-lg py-2.5 px-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-sky-500/50 transition-all"
              />
              <button type="submit" className="px-3 py-2.5 bg-[#0080B4] text-white font-medium text-xs rounded-lg hover:bg-sky-500 transition-colors duration-300 shadow-lg whitespace-nowrap">
                Subscribe
              </button>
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

export default CarsPage;
