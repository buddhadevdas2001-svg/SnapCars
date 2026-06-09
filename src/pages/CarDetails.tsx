import React, { useState, useRef, useEffect } from 'react';
import { vehicleService, Vehicle } from '../services/api';
import { useAuth } from '../context/AuthContext';

interface CarDetailsPageProps {
  vehicleId?: string | null;
  onNavigate: (page: string, id?: string) => void;
  isLoggedIn: boolean;
  onLoginClick: () => void;
  onSignUpClick: () => void;
}

// ── DATA ──────────────────────────────────────────────────────────────────────

const GALLERY_IMAGES = [
  { src: './img/Rectangle15.png', alt: 'Tata Nexon Hero Spotlight View' },
  { src: './img/Rectangle23.png', alt: 'Interior Cluster Preview' },
  { src: './img/Rectangle24.png', alt: 'Steering Setup Preview' },
  { src: './img/Rectangle25.png', alt: 'Console Preview' },
  { src: './img/Rectangle26.png', alt: 'Rear Backrest Premium Preview' },
];

interface Review {
  id: number;
  name: string;
  role: string;
  avatar: string;
  tag: string;
  text: string;
  time: string;
  likes: number;
  hasLiked: boolean;
}

const INITIAL_REVIEWS: Review[] = [
  {
    id: 1,
    name: 'Sarah Johnson',
    role: 'Verified Customer',
    avatar: './img/img.png',
    tag: 'Tata Nexon Rental',
    text: '\u201cI booked a Tata Nexon from Snap Car for a short family trip in Kolkata, and the experience was excellent. The car was spotless, comfortable, and drove smoothly throughout the journey. I liked the clear pricing policy with zero surprise charges, and the booking process was quick and very convenient.\u201d',
    time: '10 days ago',
    likes: 24,
    hasLiked: false,
  },
  {
    id: 2,
    name: 'Sarah Johnson',
    role: 'Verified Customer',
    avatar: './img/img.png',
    tag: 'Tata Nexon Rental',
    text: '\u201cExcellent experience with Snap Car\u2019s Tata Nexon rental option. The SUV was extremely well-maintained and drove smoothly through busy city roads. Pickup was punctual, paperwork was completed quickly, and fuel efficiency was great for long journeys. Strongly recommended for anyone searching for a dependable self-drive SUV.\u201d',
    time: '3 days ago',
    likes: 24,
    hasLiked: false,
  },
  {
    id: 3,
    name: 'Sarah Johnson',
    role: 'Verified Customer',
    avatar: './img/img.png',
    tag: 'Tata Nexon Rental',
    text: '\u201cGreat experience with Snap Car\u2019s Tata Nexon rental service. The vehicle felt almost brand new and handled city traffic really well. Delivery was on time, documents were ready, and the mileage was impressive for a long drive. Highly recommended for anyone looking for a reliable self-drive SUV.\u201d',
    time: '1 month ago',
    likes: 24,
    hasLiked: false,
  },
];

interface AltCar {
  id: string;
  name: string;
  type: string;
  availLabel: string;
  availColor: string;
  rating: string;
  price: string;
  bgImg: string;
  seats: string;
  fuel: string;
  gear: string;
}

const ALT_CARS: AltCar[] = [
  {
    id: 'car_1', name: 'Tata Nexon', type: 'Luxury SUV', availLabel: 'Available now', availColor: '#097E11',
    rating: '4.5', price: '₹2,200', bgImg: './img/card.png', seats: '5 Seats', fuel: 'Petrol', gear: 'Manual',
  },
  {
    id: 'car_2', name: 'Maruti Suzuki Swift', type: 'Hatchback', availLabel: 'Only 2 left', availColor: '#ff0000',
    rating: '4.2', price: '₹1,200', bgImg: './img/card(1).png', seats: '5 Seats', fuel: 'Petrol', gear: 'Manual',
  },
  {
    id: 'car_3', name: 'Honda City', type: 'Sedan', availLabel: 'Available now', availColor: '#097E11',
    rating: '4.6', price: '₹2,500', bgImg: './img/card(2).png', seats: '5 Seats', fuel: 'Petrol', gear: 'Manual',
  },
  {
    id: 'car_4', name: 'Hyundai Creta', type: 'Luxury SUV', availLabel: 'Available now', availColor: '#097E11',
    rating: '4.6', price: '₹2,500', bgImg: './img/card.png', seats: '5 Seats', fuel: 'Petrol', gear: 'Manual',
  },
  {
    id: 'car_5', name: 'Tata Altroz', type: 'Hatchback', availLabel: 'Available now', availColor: '#097E11',
    rating: '4.4', price: '₹1,300', bgImg: './img/card.png', seats: '5 Seats', fuel: 'Petrol', gear: 'Manual',
  },
  {
    id: 'car_6', name: 'Tata Nexon', type: 'Luxury SUV', availLabel: 'Available now', availColor: '#097E11',
    rating: '4.5', price: '₹2,200', bgImg: './img/card.png', seats: '5 Seats', fuel: 'Petrol', gear: 'Manual',
  },
];

// ── COMPONENT ─────────────────────────────────────────────────────────────────

const CarDetailsPage: React.FC<CarDetailsPageProps> = ({
  vehicleId,
  onNavigate,
  onLoginClick,
  onSignUpClick,
}) => {
  const { isLoggedIn, user, logout } = useAuth();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeGallery, setActiveGallery] = useState(0);
  const [reviews, setReviews] = useState<Review[]>(INITIAL_REVIEWS);
  const [likedCars, setLikedCars] = useState<Record<string, boolean>>({});
  const [email, setEmail] = useState('');

  // Carousel drag-scroll
  const carouselRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const [vehicle, setVehicle] = useState<Vehicle | null>(null);
  const [isLoading, setIsLoading] = useState(true);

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

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!carouselRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - carouselRef.current.offsetLeft);
    setScrollLeft(carouselRef.current.scrollLeft);
  };
  const handleMouseLeave = () => setIsDragging(false);
  const handleMouseUp = () => setIsDragging(false);
  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !carouselRef.current) return;
    e.preventDefault();
    const x = e.pageX - carouselRef.current.offsetLeft;
    carouselRef.current.scrollLeft = scrollLeft - (x - startX) * 1.5;
  };

  const handleLikeReview = (id: number) => {
    setReviews(prev =>
      prev.map(r =>
        r.id === id
          ? { ...r, likes: r.hasLiked ? r.likes - 1 : r.likes + 1, hasLiked: !r.hasLiked }
          : r
      )
    );
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) { alert('Thank you for subscribing!'); setEmail(''); }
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
      {/* Scrollbar style injected */}
      <style>{`
        .carousel-scroll::-webkit-scrollbar { height: 5px; }
        .carousel-scroll::-webkit-scrollbar-track { background: rgba(255,255,255,0.02); border-radius: 99px; }
        .carousel-scroll::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.10); border-radius: 99px; }
        .carousel-scroll::-webkit-scrollbar-thumb:hover { background: #0082C4; }
      `}</style>

      {/* ── NAVBAR ── */}
      <nav className="bg-black fixed z-50 w-full shadow-lg shadow-white/10">
        <div className="mx-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <button onClick={() => onNavigate('home')} className="logo">
              <img src="./img/logo.png" alt="logo" className="h-12 w-auto object-contain" />
            </button>

            {/* Desktop links */}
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

            {/* Desktop actions */}
            <div className="hidden md:flex items-center space-x-4 pr-2">
              <button className="text-white" onClick={() => {}}>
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

            {/* Mobile toggle */}
            <div className="md:hidden">
              <button className="text-white text-2xl cursor-pointer" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>☰</button>
            </div>
          </div>
        </div>

        {/* Mobile menu */}
        {isMobileMenuOpen && (
          <div className="md:hidden px-4 pb-4 space-y-3 bg-black">
            {navLinks.map(({ key, label }) => (
              <button key={key} onClick={() => { onNavigate(key); setIsMobileMenuOpen(false); }} className="block text-left w-full text-gray-300 hover:text-white">
                {label}
              </button>
            ))}
            <div className="pt-3 space-y-2">
              {!isLoggedIn ? (
                <>
                  <button onClick={() => { onLoginClick(); setIsMobileMenuOpen(false); }} className="block w-full border border-white text-white text-center py-2 rounded-md text-sm">Log In</button>
                  <button onClick={() => { onSignUpClick(); setIsMobileMenuOpen(false); }} className="block w-full bg-white text-black text-center py-2 rounded-md text-sm">Sign Up</button>
                </>
              ) : (
                <button onClick={() => { onNavigate('dashboard'); setIsMobileMenuOpen(false); }} className="block w-full bg-white text-black text-center py-2 rounded-md font-bold text-[11px]">Open Dashboard</button>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* ── MAIN ── */}
      <main className="flex-grow pt-16 bg-black">
        {isLoading ? (
          <div className="text-center py-20 text-xl font-semibold text-white">Loading vehicle details...</div>
        ) : !vehicle ? (
          <div className="text-center py-20 text-xl font-semibold text-white">Vehicle not found</div>
        ) : (
          <>
            {/* ── SECTION 1: CAR DETAILS HEADER + GALLERY + BOOKING PANEL ── */}
            <section className="w-full bg-black py-8 px-4 sm:px-6 lg:px-8 text-white font-sans pt-20">
              <div className="max-w-7xl mx-auto space-y-6">

                {/* Breadcrumbs */}
                <nav className="flex items-center gap-2 text-xs font-medium text-gray-400 select-none" aria-label="breadcrumb">
                  <button onClick={() => onNavigate('home')} className="hover:text-white transition-colors">Home</button>
                  <img src="./img/weui_arrow-outlined.png" alt="›" className="h-4 w-2" />
                  <button onClick={() => onNavigate('cars')} className="hover:text-white transition-colors">Cars</button>
                  <img src="./img/weui_arrow-outlined.png" alt="›" className="h-4 w-2" />
                  <span className="text-[#0082C4] font-semibold">Car details</span>
                </nav>

                {/* Title + meta */}
                <div className="space-y-2.5">
                  <h1 className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-white">{vehicle.make} {vehicle.model}</h1>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <div className="bg-white/10 text-white border border-white/10 rounded-full px-2.5 py-1 flex items-center gap-1 font-medium">
                      <img src="./img/material-symbols_star.png" alt="star" className="h-4 w-4" />
                      <span className="text-[#0080B4] font-bold">4.5</span>
                      <span className="text-gray-400">(0 reviews)</span>
                    </div>
                    <span className="text-gray-500 font-bold text-[10px]">•</span>
                    <span className="text-[#0082C4] font-bold uppercase tracking-wider text-[11px]">{vehicle.type} Class</span>
                    <span className="text-gray-500 font-bold text-[10px]">•</span>
                    <span className="text-[#0082C4] font-bold uppercase tracking-wider text-[11px]">{vehicle.year} Model</span>
                  </div>
                </div>

                {/* Split: Gallery | Booking Panel */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pt-2">

                  {/* LEFT: Image Gallery */}
                  <div className="lg:col-span-7 space-y-4">
                    {/* Hero Image */}
                    <div className="w-full rounded-2xl overflow-hidden border border-white/5 bg-[#0a1120] relative aspect-video shadow-2xl">
                      <img
                        src={activeGallery === 0 ? (vehicle.vehicleImage || GALLERY_IMAGES[0].src) : GALLERY_IMAGES[activeGallery].src}
                        alt={vehicle.make || GALLERY_IMAGES[activeGallery].alt}
                        className="w-full h-full object-cover object-center filter brightness-95 transition-all duration-300"
                        onError={(e) => { (e.target as HTMLImageElement).src = './img/card.png'; }}
                      />
                      {/* Headlight overlays */}
                      <div className="absolute inset-0 pointer-events-none">
                        {/* Left headlight light */}
                        <div className="absolute top-[30%] left-[25%] w-2 h-2 bg-white rounded-full opacity-80 shadow-xl"></div>
                        {/* Right headlight light */}
                        <div className="absolute top-[30%] right-[25%] w-2 h-2 bg-white rounded-full opacity-80 shadow-xl"></div>
                        {/* Left LED panel */}
                        <div className="absolute top-[35%] left-[25%] w-8 h-1 bg-white/30 rounded-sm blur-sm"></div>
                        {/* Right LED panel */}
                        <div className="absolute top-[35%] right-[25%] w-8 h-1 bg-white/30 rounded-sm blur-sm"></div>
                      </div>
                    </div>

                    {/* Thumbnails */}
                    <div className="grid grid-cols-4 gap-3">
                      {GALLERY_IMAGES.slice(1).map((img, i) => (
                        <button
                          key={i}
                          onClick={() => setActiveGallery(i + 1)}
                          className={`aspect-video rounded-xl overflow-hidden border-2 bg-[#0a1120] cursor-pointer shadow-md transition-colors ${
                            activeGallery === i + 1 ? 'border-cyan-500' : 'border-white/10 hover:border-white/30'
                          }`}
                        >
                          <img src={img.src} className="w-full h-full object-cover" alt={img.alt} />
                        </button>
                      ))}
                    </div>

                    {/* Thumbnail strip dots for mobile */}
                    <div className="flex justify-center gap-2 lg:hidden">
                      {GALLERY_IMAGES.map((_, i) => (
                        <button
                          key={i}
                          onClick={() => setActiveGallery(i)}
                          className={`w-2 h-2 rounded-full transition-colors ${activeGallery === i ? 'bg-[#0082C4]' : 'bg-white/20'}`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* RIGHT: Booking Panel */}
                  <div className="lg:col-span-5 bg-white text-[#1a1a1a] rounded-2xl p-6 sm:p-8 shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)] border border-gray-100 flex flex-col justify-between min-h-[480px]">
                    <div className="space-y-5">

                      {/* Price + availability */}
                      <div className="flex items-center justify-between border-b border-gray-100 pb-4">
                        <div className="flex items-baseline gap-1">
                          <span className="text-3xl font-bold text-gray-900 tracking-tight">₹ {vehicle.dailyRate}</span>
                          <span className="text-xs font-bold text-gray-500 uppercase tracking-wide">/per day</span>
                        </div>
                        <div className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#6ADEA6] bg-green-50 px-2.5 py-1 rounded-md uppercase tracking-wider border border-green-100">
                          <img src="./img/lsicon_check-correct-filled.png" alt="check" onError={(e) => { (e.target as HTMLImageElement).style.display='none'; }} />
                          Available
                        </div>
                      </div>

                      {/* Form fields */}
                      <div className="space-y-4">
                        {/* Pickup location */}
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block">Pickup location</label>
                          <div className="relative">
                            <span className="absolute inset-y-0 left-3.5 flex items-center text-gray-400">
                              <img src="./img/boxicons_location.png" alt="location" className="h-4 w-4" />
                            </span>
                            <input
                              type="text"
                              defaultValue="Salt Lake, Sector 5, Kolkata"
                              readOnly
                              className="w-full bg-[#D9D9D9] text-gray-800 font-semibold text-sm rounded-xl pl-10 pr-4 py-3 border border-transparent focus:outline-none cursor-not-allowed"
                            />
                          </div>
                        </div>

                        {/* Date inputs */}
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block">Pick-Up Date</label>
                            <input type="text" defaultValue="11/09/2026" readOnly className="w-full bg-[#D9D9D9] text-gray-800 font-semibold text-sm rounded-xl px-4 py-3 border border-transparent focus:outline-none cursor-not-allowed" />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-600 uppercase tracking-wide block">Drop-off Date</label>
                            <input type="text" defaultValue="12/09/2026" readOnly className="w-full bg-[#D9D9D9] text-gray-800 font-semibold text-sm rounded-xl px-4 py-3 border border-transparent focus:outline-none cursor-not-allowed" />
                          </div>
                        </div>
                      </div>

                      {/* Price breakdown */}
                      <div className="bg-[#D9D9D9]/70 border border-gray-200/40 rounded-xl p-4 space-y-2.5 text-xs font-semibold text-gray-700">
                        <div className="flex justify-between items-center">
                          <span>5 Days rental</span>
                          <span className="text-gray-900 font-bold">₹ {vehicle.dailyRate * 5}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span>Insurance Premium</span>
                          <span className="text-gray-900 font-bold">₹ 1,420</span>
                        </div>
                        <div className="border-t border-gray-300 pt-2.5 mt-1 flex justify-between items-center text-sm font-black text-gray-900">
                          <span className="uppercase tracking-wide text-xs text-gray-600">Total Price</span>
                          <span className="text-base font-black">₹ {vehicle.dailyRate * 5 + 1420}</span>
                        </div>
                      </div>
                    </div>

                    {/* CTA */}
                    <div className="pt-5">
                      <button
                        onClick={() => onNavigate('car_booking', vehicle._id)}
                        className="w-full bg-[#0080B4] hover:bg-[#0072ad] text-white font-bold text-sm sm:text-base py-3.5 rounded-xl transition-colors shadow-lg shadow-sky-500/10 inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        Confirm Booking
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* ── SECTION 2: VEHICLE SPECIFICATIONS & ABOUT ── */}
            <section className="w-full bg-black py-16 px-4 sm:px-6 lg:px-8 text-white font-sans selection:bg-[#0082C4]/30">
              <div className="max-w-7xl mx-auto space-y-12">

                {/* Specs */}
                <div className="space-y-5">
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white">Vehicle Specifications</h2>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
                    {[
                      { icon: './img/fluent_transmission-20-filled.png', label: 'Transmission', value: vehicle.type === 'Bike' ? 'Manual' : 'Automatic' },
                      { icon: './img/mingcute_seat-line.png', label: 'Seats', value: `${vehicle.seatingCapacity || 5} Seats` },
                      { icon: './img/lucide_fuel.png', label: 'Fuel', value: vehicle.fuelType || 'Petrol' },
                      { icon: './img/tabler_engine.png', label: 'Engine', value: vehicle.type === 'Bike' ? '150cc' : '1.5L Turbo' },
                    ].map((spec) => (
                      <div key={spec.label} className="bg-white text-[#1a1a1a] rounded-xl p-5 flex flex-col items-center justify-center text-center space-y-2.5 shadow-lg transform transition-all hover:-translate-y-1 duration-300">
                        <div className="text-[#0082C4]">
                          <img src={spec.icon} alt={spec.label} />
                        </div>
                        <div className="space-y-0.5">
                          <span className="block text-[10px] font-bold text-gray-500 uppercase tracking-widest">{spec.label}</span>
                          <span className="block text-xs sm:text-sm font-black text-gray-900 uppercase tracking-tight">{spec.value}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <hr className="border-white/5" />

                {/* About vehicle */}
                <div className="space-y-4 max-w-4xl">
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white">About This Vehicle</h2>
                  <p className="text-xs sm:text-sm text-gray-400 font-normal leading-relaxed text-justify sm:text-left tracking-wide">
                    Experience the pinnacle of automotive engineering with this premium {vehicle.make} {vehicle.model}. Designed for those who demand uncompromising performance and comfort, this vehicle features a quiet cabin, outstanding utility, and has been fully inspected by the SnapCars team to ensure first-class reliability and drive quality.
                  </p>
                </div>
              </div>
            </section>

            {/* ── SECTION 3: VERIFIED REVIEWS ── */}
            <section className="w-full bg-black py-16 px-4 sm:px-6 lg:px-8 text-white font-sans overflow-hidden">
              <div className="max-w-7xl mx-auto space-y-10">

                {/* Header */}
                <div className="flex items-center justify-between border-b border-white/5 pb-5">
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-white">Verified Reviews</h2>
                  <button
                    onClick={() => alert('Write a review — coming soon!')}
                    className="text-xs sm:text-sm font-semibold text-[#0082C4] hover:text-[#0072ad] transition-colors tracking-wide cursor-pointer"
                  >
                    Write a review
                  </button>
                </div>

                {/* Review cards grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {reviews.map((review) => (
                    <div key={review.id} className="bg-white p-4 rounded-2xl flex flex-col justify-between shadow-xl">
                      <div>
                        {/* Author + stars */}
                        <div className="flex justify-between items-start mb-4">
                          <div className="flex items-center gap-3">
                            <img src={review.avatar} alt={review.name} className="w-12 h-12 rounded-full object-cover border-2 border-gray-100" />
                            <div>
                              <h4 className="text-gray-900 font-bold text-xs">{review.name}</h4>
                              <p className="text-gray-500 text-[11px]">{review.role}</p>
                            </div>
                          </div>
                          <div className="flex">
                            <img src="./img/5star.png" alt="5 star" className="h-4 w-20" />
                          </div>
                        </div>

                        {/* Tag */}
                        <span className="inline-block px-3 py-1 bg-sky-50 text-sky-600 rounded-full text-[10px] font-bold mb-4 uppercase tracking-wider">
                          {review.tag}
                        </span>

                        {/* Text */}
                        <p className="text-gray-600 text-[11px] leading-relaxed mb-4 italic">{review.text}</p>
                      </div>

                      {/* Footer: time + actions */}
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400 text-[11px]">{review.time}</span>
                        <div className="flex items-center gap-4 text-gray-400">
                          <button
                            onClick={() => handleLikeReview(review.id)}
                            className={`flex items-center gap-1.5 text-[11px] hover:text-sky-500 transition-colors ${review.hasLiked ? 'text-sky-500' : ''}`}
                          >
                            <img src="./img/Frame(1).png" alt="like" className="h-5 w-3" />
                            {review.likes}
                          </button>
                          <button
                            onClick={() => alert(`Replying to ${review.name}...`)}
                            className="flex items-center gap-1.5 text-[11px] hover:text-sky-500 transition-colors"
                          >
                            <img src="./img/svg.png" alt="reply" className="h-3 w-3" />
                            Reply
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* ── SECTION 4: REFINED ALTERNATIVES CAROUSEL ── */}
            <section className="w-full bg-black py-16 px-4 sm:px-6 lg:px-8 text-white font-sans overflow-hidden">
              <div className="max-w-7xl mx-auto space-y-8">

                {/* Title */}
                <div className="border-b border-white/5 pb-4">
                  <h2 className="text-2xl sm:text-3xl lg:text-4xl font-semibold tracking-tight text-[#0082C4]">Refined Alternatives</h2>
                </div>

                {/* Drag-scroll carousel */}
                <div
                  ref={carouselRef}
                  className="overflow-x-auto pb-6 flex gap-4 carousel-scroll scroll-smooth cursor-grab active:cursor-grabbing select-none"
                  onMouseDown={handleMouseDown}
                  onMouseLeave={handleMouseLeave}
                  onMouseUp={handleMouseUp}
                  onMouseMove={handleMouseMove}
                >
                  {ALT_CARS.map((car) => (
                    <div
                      key={car.id}
                      className="min-w-[300px] h-[380px] bg-gradient-to-b from-white/5 to-transparent border border-white/10 rounded-2xl p-5 flex flex-col justify-between snap-center hover:border-sky-500/30 transition-all relative overflow-hidden shrink-0"
                    >
                      {/* Background image */}
                      <img src={car.bgImg} className="absolute inset-0 w-full h-full object-cover" alt={car.name} />

                      {/* Overlay gradient */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent pointer-events-none" />

                      {/* Top row */}
                      <div className="flex justify-between items-start relative z-10">
                        <div>
                          <h3 className="text-2xl font-semibold tracking-tight">{car.name}</h3>
                          <div className="flex items-center gap-2 mt-2">
                            <span className="bg-white/5 text-gray-300 text-[10px] font-bold px-2 py-1 rounded-md border border-white/10">{car.type}</span>
                            <span className="text-white text-[10px] font-bold px-2 py-1 rounded-md border border-white/10" style={{ backgroundColor: car.availColor }}>{car.availLabel}</span>
                          </div>
                        </div>
                        <button
                          onClick={() => setLikedCars(prev => ({ ...prev, [car.id]: !prev[car.id] }))}
                          className="hover:scale-[1.2] transition-transform duration-500 drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
                        >
                          <img
                            src={likedCars[car.id] ? './img/love-filled.png' : './img/love.png'}
                            alt="Like"
                            className="h-8 w-8 object-contain"
                            onError={(e) => { (e.target as HTMLImageElement).src = './img/love.png'; }}
                          />
                        </button>
                      </div>

                      {/* Bottom row */}
                      <div className="relative z-10">
                        <div className="flex items-center gap-1 mb-2">
                          <img src="./img/star-icon.png" alt="star" className="h-4 w-4" />
                          <span className="text-sm font-semibold text-gray-300">{car.rating}</span>
                        </div>

                        <div className="flex justify-between items-center pb-1 mb-1">
                          <div>
                            <span className="text-xl font-bold">{car.price}</span>
                            <span className="text-[11px] text-gray-400">/day</span>
                          </div>
                          <button onClick={() => onNavigate('car_details', String(car.id))} className="text-[10px] text-white hover:underline">View Details</button>
                          <button
                            onClick={() => onNavigate('car_booking', String(car.id))}
                            className="bg-sky-500 hover:bg-sky-400 text-white text-[11px] font-bold py-2 px-3 rounded-lg transition-all shadow-lg shadow-sky-500/20"
                          >
                            Book Now
                          </button>
                        </div>

                        {/* Spec badges */}
                        <div className="grid grid-cols-3 gap-2 text-center text-[10px] text-gray-400">
                          <div className="bg-white/5 p-2 rounded-lg border border-white/5 flex flex-row justify-center items-center gap-1">
                            <img src="./img/f7_person-2.png" alt="seats" className="w-4 h-4 object-contain" />
                            <span className="font-semibold text-gray-200">{car.seats}</span>
                          </div>
                          <div className="bg-white/5 p-2 rounded-lg border border-white/5 flex flex-row justify-center items-center gap-1">
                            <img src="./img/streamline_gas-station-fuel.png" alt="fuel" className="w-4 h-4 object-contain" />
                            <span className="font-semibold text-gray-200">{car.fuel}</span>
                          </div>
                          <div className="bg-white/5 p-2 rounded-lg border border-white/5 flex flex-row justify-center items-center gap-1">
                            <img src="./img/gear.png" alt="gear" className="w-4 h-4 object-contain" />
                            <span className="font-semibold text-gray-200">{car.gear}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}
      </main>

      {/* ── FOOTER ── */}
      <footer className="bg-black text-gray-400 text-xs font-semibold font-sans relative overflow-hidden">
        <div className="absolute bottom-0 left-1/2 w-[1200px] h-40 bg-[#0080B4] opacity-15 blur-3xl rounded-full -translate-x-1/2 my-15 pointer-events-none" />

        <div className="w-full px-6 md:px-8 lg:px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-6 relative z-10">
          {/* Brand */}
          <div className="flex flex-col space-y-8">
            <button onClick={() => onNavigate('home')} className="flex items-center gap-1">
              <img src="./img/logo.png" alt="SnapCars" className="w-30 h-15" />
            </button>
            <p className="text-gray-400 leading-relaxed max-w-xs">Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas diam nisi, commodo quis orci quis, iaculis porta felis.</p>
          </div>

          {/* Quick Links */}
          <div className="flex flex-col space-y-6 pl-0 md:pl-0 lg:pl-20">
            <h3 className="text-[#0080B4] font-bold text-base whitespace-nowrap">Quick Link</h3>
            <ul className="space-y-3">
              {navLinks.map(({ key, label }) => (
                <li key={key}>
                  <button onClick={() => onNavigate(key)} className="hover:text-white transition-colors text-xs">{label}</button>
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

          {/* Follow + Newsletter */}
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
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Join Our newsletter"
                className="flex-1 bg-[#111827] border border-white/10 rounded-lg py-2.5 px-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-sky-500/50 transition-all"
              />
              <button type="submit" className="px-3 py-2.5 bg-[#0080B4] text-white font-medium text-xs rounded-lg hover:bg-sky-500 transition-colors duration-300 shadow-lg">Subscribe</button>
            </form>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="bg-[#0080B4] flex justify-between px-6 md:px-8 lg:px-6">
          <div className="text-white text-center py-4 text-xs">
            © 2026 <button onClick={() => onNavigate('home')} className="hover:underline">SnapCars.</button> All rights reserved.
          </div>
          <div className="text-white text-center py-4 text-xs flex gap-2">
            <button onClick={() => onNavigate('privacy')} className="flex whitespace-nowrap gap-1 hover:underline">
              <img src="./img/Ellipse1.png" alt="dot" className="h-1.5 w-1.5 mt-1.5" />Privacy Policy
            </button>
            <button onClick={() => onNavigate('about')} className="flex gap-1 hover:underline">
              <img src="./img/Ellipse1.png" alt="dot" className="h-1.5 w-1.5 mt-1.5" />Blogs
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default CarDetailsPage;
