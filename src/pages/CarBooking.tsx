import React, { useState, useEffect } from 'react';
import { vehicleService, bookingService, Vehicle } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

interface CarBookingPageProps {
  vehicleId?: string | null;
  onNavigate: (page: string, id?: string) => void;
  isLoggedIn: boolean;
  onLoginClick: () => void;
  onSignUpClick: () => void;
}

interface AddOn {
  id: string;
  icon: string;
  iconAlt: string;
  title: string;
  description: string;
  priceLabel: string;
  price: string;
  priceAmount: number;
}

const ADD_ONS: AddOn[] = [
  {
    id: 'premium_coverage',
    icon: './img/Container.png',
    iconAlt: 'shield',
    title: 'Premium Coverage',
    description: 'Zero excess on damage, glass, and tires. Full roadside assistance included.',
    priceLabel: 'Daily price',
    price: '₹500.00',
    priceAmount: 500,
  },
  {
    id: 'child_seat',
    icon: './img/Container(1).png',
    iconAlt: 'child',
    title: 'Child Safety Seat',
    description: 'ISOFIX compatible premium seats for ages 0-4 years old.',
    priceLabel: 'Per rental',
    price: '₹680.00',
    priceAmount: 680,
  },
  {
    id: 'additional_driver',
    icon: './img/Container(2).png',
    iconAlt: 'people',
    title: 'Additional Driver',
    description: 'Share the drive with a friend or colleague. Must provide license at pickup.',
    priceLabel: 'Daily price',
    price: '₹750.00',
    priceAmount: 750,
  },
  {
    id: 'wifi',
    icon: './img/Container(3).png',
    iconAlt: 'wifi',
    title: '4G Wi-Fi Hotspot',
    description: 'Unlimited data for up to 5 devices throughout your rental period.',
    priceLabel: 'Daily price',
    price: '₹450.00',
    priceAmount: 450,
  },
];

// Driving license upload panel component
const UploadPanel: React.FC<{
  side: 'front' | 'back';
  label: string;
  description: string;
  iconSrc: string;
  preview: string;
}> = ({ side, label, description, iconSrc, preview }) => {
  const [uploaded, setUploaded] = useState<string | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setUploaded(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => setUploaded(ev.target?.result as string);
      reader.readAsDataURL(file);
    }
  };

  return (
    <label
      htmlFor={`license-${side}`}
      className="bg-white text-gray-900 rounded-xl p-5 border border-transparent hover:border-[#0082C4]/40 transition-all flex flex-col justify-between items-center text-center space-y-4 group min-h-[220px] cursor-pointer shadow-md"
      onDragOver={(e) => e.preventDefault()}
      onDrop={handleDrop}
    >
      <input
        id={`license-${side}`}
        type="file"
        accept="image/*,.pdf"
        className="hidden"
        onChange={handleFileChange}
      />
      <div className="space-y-2 flex flex-col items-center">
        <div className="text-gray-500 group-hover:text-[#0082C4] transition-colors">
          <img src={iconSrc} alt="upload" />
        </div>
        <div>
          <p className="text-xs font-bold text-gray-800">{label}</p>
          <p className="text-[10px] text-gray-400 font-medium mt-0.5">{description}</p>
        </div>
      </div>

      {/* Preview Area */}
      <div className="w-full aspect-video bg-gray-100 rounded-lg overflow-hidden relative border border-gray-200/60 shadow-inner flex items-center justify-center group-hover:brightness-95 transition-all">
        {uploaded ? (
          <img src={uploaded} alt={`${side} preview`} className="w-full h-full object-cover" />
        ) : (
          <>
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#000_1px,transparent_1px)] [background-size:8px_8px]"></div>
            <span className="bg-white text-[10px] font-black uppercase tracking-widest px-2.5 py-1 rounded shadow-sm text-gray-500 z-10 border border-gray-200/50">
              {preview} Preview
            </span>
          </>
        )}
      </div>
    </label>
  );
};

const CarBookingPage: React.FC<CarBookingPageProps> = ({
  vehicleId,
  onNavigate,
  onLoginClick,
  onSignUpClick,
}) => {
  const { isLoggedIn, user, logout } = useAuth();
  const { showToast } = useToast();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [selectedAddOns, setSelectedAddOns] = useState<Record<string, boolean>>({});
  const [email, setEmail] = useState('');

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Helper: format date to local YYYY-MM-DD
  const toLocalDateString = (d: Date) => {
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${month}-${day}`;
  };

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const dayAfter4 = new Date(tomorrow);
  dayAfter4.setDate(dayAfter4.getDate() + 3);

  const [pickupDate, setPickupDate] = useState(toLocalDateString(tomorrow));
  const [returnDate, setReturnDate] = useState(toLocalDateString(dayAfter4));

  const handlePickupChange = (val: string) => {
    setPickupDate(val);
    if (returnDate <= val) {
      const next = new Date(val);
      next.setDate(next.getDate() + 1);
      setReturnDate(toLocalDateString(next));
    }
  };

  const handleReturnChange = (val: string) => {
    if (val <= pickupDate) return;
    setReturnDate(val);
  };

  const rentalDays = Math.max(
    1,
    Math.round(
      (new Date(returnDate).getTime() - new Date(pickupDate).getTime()) /
        (1000 * 60 * 60 * 24)
    )
  );

  useEffect(() => {
    if (!vehicleId) {
      setIsLoading(false);
      return;
    }
    const fetchVehicle = async () => {
      try {
        const res = await vehicleService.getVehicleById(vehicleId);
        if (res.success) {
          setVehicle(res.data);
        }
      } catch (err) {
        console.error("Failed to load vehicle:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchVehicle();
  }, [vehicleId]);

  // Payment form state
  const [cardNumber, setCardNumber] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');

  // Format card number with spaces
  const handleCardNumber = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 16);
    const formatted = digits.replace(/(.{4})/g, '$1 ').trim();
    setCardNumber(formatted);
  };

  // Format expiry MM/YY
  const handleExpiry = (val: string) => {
    const digits = val.replace(/\D/g, '').slice(0, 4);
    if (digits.length >= 3) {
      setExpiry(`${digits.slice(0, 2)}/${digits.slice(2)}`);
    } else {
      setExpiry(digits);
    }
  };

  const toggleAddOn = (id: string) => {
    setSelectedAddOns((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const addOnTotal = ADD_ONS.filter((a) => selectedAddOns[a.id]).reduce(
    (sum, a) => sum + a.priceAmount,
    0
  );
  const rentalCost = vehicle ? vehicle.dailyRate * rentalDays : 0;
  const airportFee = 50;
  const gst = Math.round(rentalCost * 0.18);
  const baseTotal = rentalCost + airportFee + gst;
  const grandTotal = baseTotal + addOnTotal;

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      showToast('Thank you for subscribing to SnapCars newsletter!', 'success');
      setEmail('');
    }
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber || !cardHolder || !expiry || !cvc) {
      showToast('Please fill in all payment fields.', 'error');
      return;
    }
    if (!vehicle) return;

    try {
      const start = new Date(pickupDate + 'T10:00:00');
      const end = new Date(returnDate + 'T10:00:00');

      const res = await bookingService.createBooking({
        vehicleId: vehicle._id,
        startDate: start.toISOString(),
        endDate: end.toISOString()
      });

      if (res.success) {
        showToast(`🎉 Booking confirmed! Total: ₹${grandTotal.toLocaleString('en-IN')}.00`, 'success');
        onNavigate('my_booking');
      } else {
        showToast('Booking failed: ' + res.message, 'error');
      }
    } catch (err: any) {
      console.error(err);
      showToast('Error during booking: ' + (err.response?.data?.message || err.message), 'error');
    }
  };

  const navLinks = [
    { key: 'home', label: 'Home' },
    { key: 'cars', label: 'Cars' },
    { key: 'my_booking', label: 'My Booking' },
    { key: 'contact', label: 'Contact' },
    { key: 'about', label: 'About' },
  ];

  return (
    <div className="page-transition bg-black text-white min-h-screen font-sans flex flex-col">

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
              {navLinks.map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => onNavigate(key)}
                  className={
                    key === 'my_booking'
                      ? 'text-[#0080B4] border-b-2 border-[#0080B4] pb-1'
                      : 'text-gray-300 hover:text-white border-b-2 border-transparent pb-1 transition-colors'
                  }
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Desktop Actions */}
            <div className="hidden md:flex items-center space-x-4 pr-2">
              <button className="text-white" onClick={() => onNavigate('cars')}>
                <img src="./img/search.png" alt="Search" className="h-6 w-6" />
              </button>
              {!isLoggedIn ? (
                <>
                  <button
                    onClick={onLoginClick}
                    className="border border-white text-white px-4 py-2 rounded-md hover:bg-white hover:text-black transition text-[11px]"
                  >
                    Log In
                  </button>
                  <button
                    onClick={onSignUpClick}
                    className="bg-white text-black px-4 py-2 rounded-md hover:bg-gray-200 transition text-[11px] shadow-lg shadow-white/20"
                  >
                    Sign Up
                  </button>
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

            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <button
                className="text-white text-2xl cursor-pointer"
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              >
                ☰
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden px-4 pb-4 space-y-3 bg-black">
            {navLinks.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => { onNavigate(key); setIsMobileMenuOpen(false); }}
                className={`block text-left w-full ${key === 'my_booking' ? 'text-[#0080B4]' : 'text-gray-300'}`}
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
                  Open Dashboard
                </button>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* ── MAIN CONTENT ── */}
      <main className="flex-grow pt-16">

        {/* ── SECTION 1: BOOKING CHECKOUT & VERIFICATION ── */}
        <section className="w-full bg-black py-8 px-4 sm:px-6 lg:px-8 text-white font-sans selection:bg-[#0082C4]/30">
          <div className="max-w-7xl mx-auto space-y-8 mt-14">

            {/* Breadcrumbs */}
            <nav className="flex flex-wrap items-center gap-2 text-xs font-medium text-gray-400 select-none" aria-label="breadcrumb">
              <button onClick={() => onNavigate('home')} className="hover:text-white transition-colors">Home</button>
              <img src="./img/weui_arrow-outlined.png" alt="›" className="h-4 w-2" />
              <button onClick={() => onNavigate('cars')} className="hover:text-white transition-colors">Cars</button>
              <img src="./img/weui_arrow-outlined.png" alt="›" className="h-4 w-2" />
              <button onClick={() => onNavigate('car_details', vehicleId || undefined)} className="hover:text-white transition-colors">Car details</button>
              <img src="./img/weui_arrow-outlined.png" alt="›" className="h-4 w-2" />
              <span className="text-[#0082C4] font-semibold">Booking</span>
            </nav>

            {/* Step Progress Bar */}
            <div className="max-w-xl flex items-center justify-between relative pr-4">
              {/* Step 1 */}
              <div className="flex flex-col items-center space-y-2 relative z-10">
                <div className="w-8 h-8 rounded-full bg-white text-[#050b16] font-bold text-sm flex items-center justify-center ring-4 ring-[#0082C4]/20">
                  1
                </div>
                <span className="text-xs font-bold text-[#0082C4] tracking-wide">Trip Details</span>
              </div>

              {/* Connector 1-2 */}
              <div className="flex-1 h-0.5 bg-gray-700 mx-4 relative -top-3">
                <div className="absolute inset-y-0 left-0 w-1/2 bg-[#0082C4]"></div>
              </div>

              {/* Step 2 */}
              <div className="flex flex-col items-center space-y-2 relative z-10">
                <div className="w-8 h-8 rounded-full border-2 border-gray-500 text-gray-400 font-bold text-sm flex items-center justify-center bg-[#050b16]">
                  2
                </div>
                <span className="text-xs font-medium text-gray-400 tracking-wide">Verification</span>
              </div>

              {/* Connector 2-3 */}
              <div className="flex-1 h-0.5 bg-gray-700 mx-4 relative -top-3"></div>

              {/* Step 3 */}
              <div className="flex flex-col items-center space-y-2 relative z-10">
                <div className="w-8 h-8 rounded-full border-2 border-gray-500 text-gray-400 font-bold text-sm flex items-center justify-center bg-[#050b16]">
                  3
                </div>
                <span className="text-xs font-medium text-gray-400 tracking-wide">Payment</span>
              </div>
            </div>

            {/* Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

              {/* LEFT: Booking Summary */}
              <div className="lg:col-span-6 bg-transparent rounded-2xl p-6 border border-[#0082C4]/30 space-y-6 shadow-2xl">
                <div className="flex items-center justify-between border-b border-white/5 pb-4">
                  <h2 className="text-xl font-semibold tracking-tight text-white">Booking Summary</h2>
                  <button
                    onClick={() => alert('Edit booking — redirect to car details.')}
                    className="text-xs font-bold text-gray-400 hover:text-white transition-colors"
                  >
                    Edit booking
                  </button>
                </div>

                {isLoading ? (
                  <div className="text-center py-10">Loading vehicle details...</div>
                ) : !vehicle ? (
                  <div className="text-center py-10">Vehicle details not found. Please select a vehicle first.</div>
                ) : (
                  <>
                    {/* Vehicle Info */}
                    <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center">
                      <div className="w-full sm:w-44 aspect-video bg-[#0a1120] border border-white/5 rounded-xl overflow-hidden shadow-md shrink-0">
                        <img
                          src={vehicle.vehicleImage || './img/card.png'}
                          alt={vehicle.make}
                          className="w-full h-full object-cover filter brightness-95"
                          onError={(e) => { (e.target as HTMLImageElement).src = './img/card.png'; }}
                        />
                      </div>

                      <div className="space-y-3 w-full">
                        <h3 className="text-2xl font-semibold tracking-tight text-white">{vehicle.make} {vehicle.model}</h3>

                    <div className="space-y-2 text-xs sm:text-sm">
                      <div className="flex items-start gap-2.5 text-gray-300">
                        <span className="text-gray-400 mt-0.5">
                          <img src="./img/map-pin.png" alt="map pointer" />
                        </span>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">Pickup Location</p>
                          <p className="font-semibold text-white">Salt Lake, Kolkata</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 pt-1">
                        <div className="flex items-start gap-2 text-gray-300">
                          <span className="text-gray-400 mt-0.5">
                            <img src="./img/calendar(5)1.png" alt="calendar" className="h-5 w-5" />
                          </span>
                          <div className="w-full">
                            <p className="text-[9px] uppercase tracking-wider text-gray-500 font-bold">Pickup Date</p>
                            <input
                              type="date"
                              value={pickupDate}
                              min={toLocalDateString(tomorrow)}
                              onChange={(e) => handlePickupChange(e.target.value)}
                              className="text-xs font-bold text-white bg-transparent border-b border-white/20 focus:outline-none focus:border-[#0082C4] w-full cursor-pointer"
                            />
                          </div>
                        </div>
                        <div className="flex items-start gap-2 text-gray-300">
                          <span className="text-gray-400 mt-0.5">
                            <img src="./img/calendar(5)1.png" alt="calendar" className="h-5 w-5" />
                          </span>
                          <div className="w-full">
                            <p className="text-[9px] uppercase tracking-wider text-gray-500 font-bold">Return Date</p>
                            <input
                              type="date"
                              value={returnDate}
                              min={pickupDate}
                              onChange={(e) => handleReturnChange(e.target.value)}
                              className="text-xs font-bold text-white bg-transparent border-b border-white/20 focus:outline-none focus:border-[#0082C4] w-full cursor-pointer"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="space-y-3 pt-4 border-t border-white/5 text-xs sm:text-sm font-semibold text-gray-400">
                  <div className="flex justify-between items-center">
                    <span>Rental ({rentalDays} days × ₹{vehicle?.dailyRate})</span>
                    <span className="text-[#0082C4] font-semibold">₹{rentalCost.toLocaleString('en-IN')}.00</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Airport Fees</span>
                    <span className="text-[#0082C4] font-bold">₹{airportFee}.00</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Taxes (GST 18%)</span>
                    <span className="text-[#0082C4] font-bold">₹{gst.toLocaleString('en-IN')}.00</span>
                  </div>
                  {ADD_ONS.filter((a) => selectedAddOns[a.id]).map((a) => (
                    <div key={a.id} className="flex justify-between items-center">
                      <span>{a.title}</span>
                      <span className="text-[#0082C4] font-bold">{a.price}</span>
                    </div>
                  ))}
                  <div className="border-t border-white/20 pt-4 mt-2 flex justify-between items-center text-sm sm:text-base font-black text-white">
                    <span className="text-xs sm:text-sm font-bold text-gray-200">Estimated Total</span>
                    <span className="text-lg sm:text-xl font-semibold tracking-tight">
                      ₹{grandTotal.toLocaleString('en-IN')}.00
                    </span>
                  </div>
                </div>
                  </>
                )}
              </div>

              {/* RIGHT: Driving License Verification */}
              <div className="lg:col-span-6 space-y-6 w-full">
                <div className="bg-transparent rounded-2xl p-4 sm:p-6 border-2 border-[#0082C4]/30 space-y-6 shadow-2xl relative">
                  {/* Watermark */}
                  <div className="absolute top-6 right-6 text-3xl font-black text-white/5 tracking-tighter select-none pointer-events-none sm:text-4xl">
                    02
                  </div>

                  <div className="space-y-1 max-w-md">
                    <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-3">
                      <span className="text-xl font-bold text-[#0082C4] lg:hidden">02</span>
                      Driving License Verification
                    </h2>
                    <p className="text-xs text-gray-400 font-medium">Upload clear images of your valid driving license</p>
                  </div>

                  {/* Upload Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                    <UploadPanel
                      side="front"
                      label="Click or drag front side"
                      description="PNG, JPG or PDF up to 10MB"
                      iconSrc="./img/Margin(1).png"
                      preview="Front"
                    />
                    <UploadPanel
                      side="back"
                      label="Click or drag back side"
                      description="Ensure barcode is clearly visible"
                      iconSrc="./img/Margin.png"
                      preview="Back"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ── SECTION 2: ADD-ONS & PAYMENT ── */}
        <section className="w-full bg-black px-4 sm:px-6 lg:px-8 text-white font-sans selection:bg-[#0082C4]/30 pb-16">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">

              {/* LEFT: Add-ons */}
              <div className="lg:col-span-7 space-y-6 w-full">

                {/* Concierge Banner */}
                <div className="bg-[#d2edf9] text-slate-800 rounded-xl p-4 flex items-center gap-4 border border-sky-200/20 max-w-xl shadow-md">
                  <div className="shrink-0 w-12 h-12 rounded-full overflow-hidden border-2 border-white/60 shadow-sm">
                    <img
                      src="./img/assictant.png"
                      alt="Concierge Agent"
                      className="w-full h-full object-cover"
                      onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                  </div>
                  <div className="space-y-0.5">
                    <h4 className="text-sm font-extrabold text-[#050b16] tracking-wide">Need assistance?</h4>
                    <p className="text-xs text-slate-600 font-medium leading-tight">Our concierge is ready to help with your booking.</p>
                  </div>
                </div>

                {/* Add-on Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {ADD_ONS.map((addon) => (
                    <label
                      key={addon.id}
                      className={`rounded-xl p-5 border flex flex-col justify-between min-h-[170px] transition-all relative cursor-pointer group shadow-lg select-none ${
                        selectedAddOns[addon.id]
                          ? 'bg-[#0d1627] border-[#0082C4]/60'
                          : 'bg-black hover:bg-[#0d1627] border-white/5'
                      }`}
                    >
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white/5 text-[#0082C4] border border-white/5">
                          <img src={addon.icon} alt={addon.iconAlt} />
                        </div>
                        <input
                          type="checkbox"
                          checked={!!selectedAddOns[addon.id]}
                          onChange={() => toggleAddOn(addon.id)}
                          className="w-5 h-5 rounded border-gray-700 bg-gray-900 cursor-pointer accent-[#0082C4]"
                        />
                      </div>
                      <div className="space-y-1 mt-4">
                        <h4 className="text-sm font-bold text-white tracking-wide">{addon.title}</h4>
                        <p className="text-[11px] text-gray-400 font-normal leading-relaxed">{addon.description}</p>
                      </div>
                      <div className="flex items-baseline justify-between border-t border-white/5 pt-3 mt-3">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">{addon.priceLabel}</span>
                        <span className="text-base font-bold text-white">{addon.price}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* RIGHT: Payment Gateway */}
              <div className="lg:col-span-5 space-y-5 w-full">
                <div className="bg-black rounded-2xl p-6 sm:p-8 border-2 border-[#0082C4]/30 space-y-6 shadow-2xl relative">

                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl font-black text-[#0082C4] tracking-tight">03</span>
                        <h2 className="text-xl font-bold tracking-tight text-white">Payment Details</h2>
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-gray-400 font-medium pt-1">
                        <span>We accept</span>
                        <div className="flex items-center gap-1 bg-white/5 p-1 rounded border border-white/5">
                          <img src="./img/Vector78.jpg" alt="visa" className="h-4" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                          <img src="./img/Group168.jpg" alt="mastercard" className="h-4" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                          <img src="./img/Group.jpg" alt="amex" className="h-4" onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Payment Form */}
                  <form className="space-y-4" onSubmit={handlePayment}>

                    {/* Card Number */}
                    <div className="space-y-1.5">
                      <label className="block text-xs font-bold text-gray-300 tracking-wide uppercase">Card Number</label>
                      <div className="relative">
                        <span className="absolute inset-y-0 left-4 flex items-center text-gray-500">
                          <img src="./img/credit-card.png" alt="card" />
                        </span>
                        <input
                          type="text"
                          value={cardNumber}
                          onChange={(e) => handleCardNumber(e.target.value)}
                          placeholder="0000 0000 0000 0000"
                          className="w-full bg-[#f0f0f2] text-gray-900 placeholder-gray-400 font-mono text-sm rounded-xl py-3.5 pl-11 pr-4 font-bold border-none focus:outline-none focus:ring-2 focus:ring-[#0082C4] shadow-inner transition-all"
                        />
                      </div>
                    </div>

                    {/* Name + Expiry + CVC */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                      <div className="space-y-1.5 sm:col-span-6">
                        <label className="block text-xs font-bold text-gray-300 tracking-wide uppercase">Card Holder Name</label>
                        <input
                          type="text"
                          value={cardHolder}
                          onChange={(e) => setCardHolder(e.target.value)}
                          placeholder="Full Name"
                          className="w-full bg-[#f0f0f2] text-gray-900 placeholder-gray-400 text-sm rounded-xl py-3.5 px-4 font-bold border-none focus:outline-none focus:ring-2 focus:ring-[#0082C4] shadow-inner transition-all"
                        />
                      </div>

                      <div className="space-y-1.5 sm:col-span-3">
                        <label className="block text-xs font-bold text-gray-300 tracking-wide uppercase">Expiry</label>
                        <input
                          type="text"
                          value={expiry}
                          onChange={(e) => handleExpiry(e.target.value)}
                          placeholder="MM/YY"
                          className="w-full bg-[#f0f0f2] text-gray-900 placeholder-gray-400 text-sm rounded-xl py-3.5 px-4 font-bold text-center border-none focus:outline-none focus:ring-2 focus:ring-[#0082C4] shadow-inner transition-all"
                        />
                      </div>

                      <div className="space-y-1.5 sm:col-span-3">
                        <label className="block text-xs font-bold text-gray-300 tracking-wide uppercase">CVC</label>
                        <input
                          type="password"
                          value={cvc}
                          onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').slice(0, 3))}
                          maxLength={3}
                          placeholder="•••"
                          className="w-full bg-[#f0f0f2] text-gray-900 placeholder-gray-400 text-sm rounded-xl py-3.5 px-4 font-bold text-center border-none focus:outline-none focus:ring-2 focus:ring-[#0082C4] shadow-inner transition-all"
                        />
                      </div>
                    </div>

                    {/* SSL Banner */}
                    <div className="bg-emerald-900/40 border border-emerald-500/20 text-emerald-400 rounded-xl p-3.5 flex items-start gap-3 mt-2">
                      <span className="text-emerald-400 text-base mt-0.5 select-none">
                        <img src="./img/Vector76.png" alt="secure" />
                      </span>
                      <div className="space-y-0.5">
                        <p className="text-xs font-extrabold text-white leading-none">Your Payment Information is Secure</p>
                        <p className="text-[10px] text-emerald-400/80 font-medium leading-relaxed">We use 256-bit SSL encryption to protect your data</p>
                      </div>
                    </div>

                    {/* Submit */}
                    <button
                      type="submit"
                      className="w-full bg-[#0082C4] hover:bg-[#0074b0] text-white font-bold text-sm sm:text-base py-4 rounded-xl transition-all shadow-lg shadow-sky-500/10 cursor-pointer tracking-wide flex items-center justify-center gap-2"
                    >
                      Continue to Payment
                    </button>
                  </form>
                </div>
              </div>

            </div>
          </div>
        </section>
      </main>

      {/* ── FOOTER ── */}
      <footer className="bg-black text-gray-400 text-xs font-semibold font-sans relative overflow-hidden">
        {/* Glow */}
        <div className="absolute bottom-0 left-1/2 w-[1200px] h-40 bg-[#0080B4] opacity-15 blur-3xl rounded-full -translate-x-1/2 my-15 pointer-events-none"></div>

        <div className="w-full px-6 md:px-8 lg:px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-6 relative z-10">

          {/* Brand */}
          <div className="flex flex-col space-y-8">
            <button onClick={() => onNavigate('home')} className="text-white text-2xl font-black tracking-wider flex items-center gap-1">
              <img src="./img/logo.png" alt="SnapCars" className="w-30 h-15" />
            </button>
            <p className="text-gray-400 leading-relaxed max-w-xs">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas diam nisi, commodo quis orci quis, iaculis porta felis.
            </p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col space-y-6 pl-0 md:pl-0 lg:pl-20">
            <h3 className="text-[#0080B4] font-bold text-base whitespace-nowrap">Quick Link</h3>
            <ul className="space-y-3">
              {navLinks.map(({ key, label }) => (
                <li key={key}>
                  <button
                    onClick={() => onNavigate(key)}
                    className="hover:text-white transition-colors text-xs"
                  >
                    {label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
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

          {/* Follow Us + Newsletter */}
          <div className="flex flex-col space-y-6">
            <h3 className="text-[#0080B4] font-bold text-base whitespace-nowrap">Follow Us</h3>
            <div className="flex items-center gap-3">
              <a href="https://www.facebook.com/" target="_blank" rel="noopener noreferrer" className="duration-300">
                <img src="./img/uil_facebook.png" alt="facebook" className="h-6 w-6" />
              </a>
              <a href="https://x.com/" target="_blank" rel="noopener noreferrer" className="duration-300">
                <img src="./img/Vector2.png" alt="twitter" className="h-6 w-6" />
              </a>
              <a href="https://www.linkedin.com/" target="_blank" rel="noopener noreferrer" className="duration-300">
                <img src="./img/Vector(1).png" alt="linkedin" className="h-6 w-6" />
              </a>
              <a href="https://www.instagram.com/" target="_blank" rel="noopener noreferrer" className="duration-300">
                <img src="./img/Vector(2).png" alt="instagram" className="h-6 w-6" />
              </a>
            </div>

            {/* Newsletter */}
            <form className="flex gap-2" onSubmit={handleSubscribe}>
              <div className="relative max-w-sm flex-1">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Join Our newsletter"
                  className="w-full bg-[#111827] border border-white/10 rounded-lg py-2.5 px-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-sky-500/50 transition-all"
                />
              </div>
              <button
                type="submit"
                className="px-3 py-2.5 bg-[#0080B4] text-white font-medium text-xs rounded-lg hover:bg-sky-500 transition-colors duration-300 shadow-lg"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="bg-[#0080B4] flex justify-between px-6 md:px-8 lg:px-6">
          <div className="text-white text-center py-4 text-xs">
            © 2026 <button onClick={() => onNavigate('home')} className="hover:underline">SnapCars.</button> All rights reserved.
          </div>
          <div className="text-white text-center py-4 text-xs flex gap-2">
            <button
              onClick={() => onNavigate('privacy')}
              className="flex whitespace-nowrap gap-1 hover:underline"
            >
              <img src="./img/Ellipse1.png" alt="dot" className="h-1.5 w-1.5 mt-1.5" />
              Privacy Policy
            </button>
            <button
              onClick={() => onNavigate('about')}
              className="flex gap-1 hover:underline"
            >
              <img src="./img/Ellipse1.png" alt="dot" className="h-1.5 w-1.5 mt-1.5" />
              Blogs
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default CarBookingPage;
