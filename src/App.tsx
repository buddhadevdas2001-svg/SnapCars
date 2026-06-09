import React, { useState, useRef, useEffect } from 'react';
import SignUp from './pages/SignUp';
import SignIn from './pages/SignIn';
import ForgetPassword from './pages/ForgetPassword';
import NewPassword from './pages/NewPassword';
import Otp from './pages/Otp';
import UserDashboard from './pages/UserDashboard';
import CarsPage from './pages/Cars';
import MyBookingPage from './pages/MyBooking';
import ContactPage from './pages/Contact';
import AboutUsPage from './pages/AboutUs';
import PrivacyPolicyPage from './pages/PrivacyPolicy';
import CarBookingPage from './pages/CarBooking';
import CarDetailsPage from './pages/CarDetails';
import AdminDashboard from './pages/AdminDashboard';
import { useAuth } from './context/AuthContext';
import { vehicleService } from './services/api';

// Interfaces for our data types
interface Car {
  id: number | string;
  name: string;
  type: string;
  availability: string;
  availType: 'available' | 'limited' | 'booked';
  rating: string;
  price: string;
  seats: string;
  fuel: string;
  gear: string;
  bgImg: string;
  category: string;
}

interface Review {
  id: number;
  author: string;
  role: string;
  avatar: string;
  car: string;
  rating: number;
  text: string;
  time: string;
  likes: number;
  hasLiked: boolean;
}

export default function App() {
  const { isLoggedIn, user, logout, isAdmin } = useAuth();
  const userEmail = user?.email || '';
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(null);

  // 1. Mobile Menu State
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // 1b. Page navigation state
  const [currentPage, setCurrentPage] = useState<'home' | 'signup' | 'signin' | 'forgetpassword' | 'newpassword' | 'otp' | 'dashboard' | 'cars' | 'my_booking' | 'my_booking2' | 'my_booking3' | 'contact' | 'about' | 'privacy' | 'car_booking' | 'car_details' | 'admin_dashboard'>('home');

  // Live vehicles state
  const [liveCars, setLiveCars] = useState<any[]>([]);

  useEffect(() => {
    const fetchLiveCars = async () => {
      try {
        const includeAll = typeof import.meta !== 'undefined' && (import.meta as any).env?.DEV;
        const res = await vehicleService.getVehicles(undefined, includeAll);
        if (res.success && res.data) setLiveCars(res.data);
      } catch (err) {
        console.error('Failed to load live cars for home page:', err);
      }
    };
    fetchLiveCars();
  }, [isLoggedIn]);

  // 1b. Search Box Selection States
  const [selectedLocation, setSelectedLocation] = useState('');
  const [isLocationDropdownOpen, setIsLocationDropdownOpen] = useState(false);
  const LOCATIONS_DATA = [
    'Kolkata, WestBengal',
    'Mumbai, Maharashtra',
    'Delhi, NCR',
    'Bangalore, Karnataka',
    'Chennai, Tamil Nadu',
  ];

  // Helper to get today's date in local YYYY-MM-DD
  const getTodayString = () => {
    const d = new Date();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${month}-${day}`;
  };

  const [pickupDate, setPickupDate] = useState('');
  const [returnDate, setReturnDate] = useState('');

  const pickupDateRef = useRef<HTMLInputElement>(null);
  const returnDateRef = useRef<HTMLInputElement>(null);

  const handlePickupDateChange = (val: string) => {
    setPickupDate(val);
    if (returnDate && returnDate < val) {
      setReturnDate(val);
    }
  };

  const handleReturnDateChange = (val: string) => {
    const today = getTodayString();
    if (val < today) {
      setReturnDate(today);
    } else if (pickupDate && val < pickupDate) {
      setReturnDate(pickupDate);
    } else {
      setReturnDate(val);
    }
  };

  const handleSearchClick = () => {
    const today = getTodayString();
    if (!selectedLocation) {
      alert('Please choose a location.');
      return;
    }
    if (!pickupDate) {
      alert('Please choose a pick-up date.');
      return;
    }
    if (!returnDate) {
      alert('Please choose a return date.');
      return;
    }
    if (pickupDate < today) {
      alert('Pick-up date cannot be in the past.');
      return;
    }
    if (returnDate < pickupDate) {
      alert('Return date cannot be before pick-up date.');
      return;
    }
    setCurrentPage('cars');
  };

  // 2. Brand Search State & Data
  const [brandSearch, setBrandSearch] = useState('');
  const BRANDS_DATA = [
    { name: 'Toyota', logo: './img/Toyota_logo.png', cars: '20+ Cars Available', carImg: './img/toyota_car.png' },
    { name: 'Ford', logo: './img/ford_logo.png', cars: '18+ Cars Available', carImg: './img/ford_car.png' },
    { name: 'Tesla', logo: './img/tesla_logo.png', cars: '12+ Cars Available', carImg: './img/tesla_car.png' },
    { name: 'BMW', logo: './img/BMW_logo.png', cars: '15+ Cars Available', carImg: './img/bmw_car.png' },
    { name: 'KIA', logo: './img/kia_logo.png', cars: '16+ Cars Available', carImg: './img/kia_car.png' },
  ];

  const filteredBrands = BRANDS_DATA.filter((brand) =>
    brand.name.toLowerCase().includes(brandSearch.toLowerCase())
  );

  // 3. Category Filter & Liked Cars States & Data
  const [selectedCategory, setSelectedCategory] = useState('Popular Car');
  const [likedCars, setLikedCars] = useState<Record<number, boolean>>({});

  const CARS_DATA: Car[] = [
    {
      id: 1,
      name: 'Tata Nexon',
      type: 'Luxury SUV',
      availability: 'Available now',
      availType: 'available',
      rating: '4.5',
      price: '₹2,200',
      seats: '5 Seats',
      fuel: 'Petrol',
      gear: 'Manual',
      bgImg: './img/card.png',
      category: 'SUV',
    },
    {
      id: 2,
      name: 'Maruti Suzuki Swift',
      type: 'Hatchback',
      availability: 'Only 2 left',
      availType: 'limited',
      rating: '4.2',
      price: '₹1,200',
      seats: '5 Seats',
      fuel: 'Petrol',
      gear: 'Manual',
      bgImg: './img/card(1).png',
      category: 'Hatchback',
    },
    {
      id: 3,
      name: 'Honda City',
      type: 'Sedan',
      availability: 'Available now',
      availType: 'available',
      rating: '4.6',
      price: '₹2,500',
      seats: '5 Seats',
      fuel: 'Petrol',
      gear: 'Manual',
      bgImg: './img/card(2).png',
      category: 'Sedan',
    },
    {
      id: 4,
      name: 'Hyundai Creta',
      type: 'Luxury SUV',
      availability: 'Available now',
      availType: 'available',
      rating: '4.6',
      price: '₹2,500',
      seats: '5 Seats',
      fuel: 'Petrol',
      gear: 'Manual',
      bgImg: './img/card.png',
      category: 'SUV',
    },
    {
      id: 5,
      name: 'Tata Altroz',
      type: 'Hatchback',
      availability: 'Available now',
      availType: 'available',
      rating: '4.4',
      price: '₹1,300',
      seats: '5 Seats',
      fuel: 'Petrol',
      gear: 'Manual',
      bgImg: './img/card.png',
      category: 'Hatchback',
    },
    {
      id: 6,
      name: 'Tata Nexon',
      type: 'Luxury SUV',
      availability: 'Available now',
      availType: 'available',
      rating: '4.5',
      price: '₹2,200',
      seats: '5 Seats',
      fuel: 'Petrol',
      gear: 'Manual',
      bgImg: './img/card.png',
      category: 'SUV',
    },
  ];

  const displayCars = (liveCars && liveCars.length > 0)
    ? liveCars.map((car) => ({
        id: car._id,
        name: `${car.make} ${car.model}`,
        type: car.type,
        availability: car.isAvailable ? 'Available now' : 'Booked',
        availType: (car.isAvailable ? 'available' : 'booked') as 'available' | 'booked',
        rating: '4.8',
        price: `₹${car.dailyRate.toLocaleString('en-IN')}`,
        seats: `${car.seatingCapacity} Seats`,
        fuel: car.fuelType,
        gear: 'Automatic',
        bgImg: car.vehicleImage || './img/card.png',
        category: car.type,
      }))
    : CARS_DATA;

  const filteredCars = displayCars.filter((car) => {
    if (selectedCategory === 'Popular Car') return true;
    if (selectedCategory === 'Luxury Car') return car.type.toLowerCase().includes('luxury');
    return car.category === selectedCategory;
  });

  const toggleLike = (id: number) => {
    setLikedCars((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // 4. Carousel Drag-Scroll Implementation
  const carouselRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeft, setScrollLeft] = useState(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!carouselRef.current) return;
    setIsDragging(true);
    setStartX(e.pageX - carouselRef.current.offsetLeft);
    setScrollLeft(carouselRef.current.scrollLeft);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !carouselRef.current) return;
    e.preventDefault();
    const x = e.pageX - carouselRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    carouselRef.current.scrollLeft = scrollLeft - walk;
  };

  // 5. Map State & Zoom Control
  const [activeMapCarKey, setActiveMapCarKey] = useState<'swift' | 'nexon' | 'honda' | 'creta' | 'altroz'>('swift');
  const [mapZoom, setMapZoom] = useState(1);
  const [mapSearch, setMapSearch] = useState('');

  const MAP_CARS = {
    swift: { name: 'Maruti Suzuki Swift', image: './img/Rectangle8.png', status: 'Available', distance: '0.4 km away' },
    nexon: { name: 'Tata Nexon', image: './img/card.png', status: 'Available', distance: '1.2 km away' },
    honda: { name: 'Honda City', image: './img/card(2).png', status: 'Available', distance: '2.1 km away' },
    creta: { name: 'Hyundai Creta', image: './img/card.png', status: 'Available', distance: '1.8 km away' },
    altroz: { name: 'Tata Altroz', image: './img/card.png', status: 'Available', distance: '0.9 km away' },
  };

  const handleZoomIn = () => {
    setMapZoom((prev) => Math.min(prev + 0.1, 1.6));
  };

  const handleZoomOut = () => {
    setMapZoom((prev) => Math.max(prev - 0.1, 0.7));
  };

  const handleNavigationReset = () => {
    setMapZoom(1);
    setActiveMapCarKey('swift');
  };

  // 6. Customer Reviews State & Data
  const [reviews, setReviews] = useState<Review[]>([
    {
      id: 1,
      author: 'Sarah Johnson',
      role: 'Verified Customer',
      avatar: './img/img.png',
      car: 'BMW X3 Rental',
      rating: 5,
      text: '"Absolutely fantastic experience! The BMW X3 was in pristine condition, pickup was seamless, and the customer service was exceptional. I\'ll definitely be using RentDrive for all my future car rental needs."',
      time: '3 days ago',
      likes: 24,
      hasLiked: false,
    },
    {
      id: 2,
      author: 'Michael Chen',
      role: 'Business Traveler',
      avatar: './img/img(1).png',
      car: 'Tesla Model S',
      rating: 5,
      text: '"Perfect for my business trip. The Tesla Model S was incredibly smooth and efficient. The booking process was straightforward, and the 24/7 support team was very helpful when I had questions."',
      time: '1 week ago',
      likes: 18,
      hasLiked: false,
    },
    {
      id: 3,
      author: 'Michael Chen',
      role: 'Business Traveler',
      avatar: './img/img(2).png',
      car: 'Tesla Model S',
      rating: 5,
      text: '"Perfect for my business trip. The Tesla Model S was incredibly smooth and efficient. The booking process was straightforward, and the 24/7 support team was very helpful when I had questions."',
      time: '1 week ago',
      likes: 18,
      hasLiked: false,
    },
    {
      id: 4,
      author: 'Sarah Johnson',
      role: 'Verified Customer',
      avatar: './img/img.png',
      car: 'BMW X3 Rental',
      rating: 5,
      text: '"Absolutely fantastic experience! The BMW X3 was in pristine condition, pickup was seamless, and the customer service was exceptional. I\'ll definitely be using RentDrive for all my future car rental needs."',
      time: '3 days ago',
      likes: 24,
      hasLiked: false,
    },
    {
      id: 5,
      author: 'Michael Chen',
      role: 'Business Traveler',
      avatar: './img/img(1).png',
      car: 'Tesla Model S',
      rating: 5,
      text: '"Perfect for my business trip. The Tesla Model S was incredibly smooth and efficient. The booking process was straightforward, and the 24/7 support team was very helpful when I had questions."',
      time: '1 week ago',
      likes: 18,
      hasLiked: false,
    },
    {
      id: 6,
      author: 'Michael Chen',
      role: 'Business Traveler',
      avatar: './img/img(2).png',
      car: 'Tesla Model S',
      rating: 5,
      text: '"Perfect for my business trip. The Tesla Model S was incredibly smooth and efficient. The booking process was straightforward, and the 24/7 support team was very helpful when I had questions."',
      time: '1 week ago',
      likes: 18,
      hasLiked: false,
    },
  ]);

  const handleReviewLike = (id: number) => {
    setReviews((prevReviews) =>
      prevReviews.map((rev) => {
        if (rev.id === id) {
          return {
            ...rev,
            likes: rev.hasLiked ? rev.likes - 1 : rev.likes + 1,
            hasLiked: !rev.hasLiked,
          };
        }
        return rev;
      })
    );
  };

  const handleReply = (_author: string) => {
    setCurrentPage('contact');
  };

  // Newsletter Subscribe Form handler
  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Thank you for subscribing to SnapCars newsletter!');
  };

  const handleNavigation = (page: string, id?: string) => {
    if (id) setSelectedVehicleId(id);
    if (page === 'dashboard' && (isAdmin || user?.role === 'admin')) {
      setCurrentPage('admin_dashboard');
    } else {
      setCurrentPage(page as any);
    }
  };

  const handleBookNow = (carId?: string | number) => {
    if (carId) setSelectedVehicleId(String(carId));
    handleNavigation('car_booking');
  };

  if (currentPage === 'signup') {
    return (
      <SignUp
        onBackToHome={() => setCurrentPage('home')}
        onSignInClick={() => setCurrentPage('signin')}
        onSignUpSuccess={(_email) => {
          setCurrentPage('otp');
        }}
      />
    );
  }

  if (currentPage === 'otp') {
    return (
      <Otp
        email={userEmail}
        onBackToLogin={() => setCurrentPage('signin')}
        onBackToHome={() => setCurrentPage('home')}
        onOtpSuccess={() => {
          setCurrentPage('signin');
        }}
      />
    );
  }

  if (currentPage === 'signin') {
    return (
      <SignIn
        onBackToHome={() => setCurrentPage('home')}
        onSignUpClick={() => setCurrentPage('signup')}
        onForgotPasswordClick={() => setCurrentPage('forgetpassword')}
        onSignInSuccess={(_email, role) => {
          if (role === 'admin') {
            setCurrentPage('admin_dashboard');
          } else {
            setCurrentPage('home');
          }
        }}
      />
    );
  }

  if (currentPage === 'forgetpassword') {
    return (
      <ForgetPassword
        onBackToLogin={() => setCurrentPage('signin')}
        onBackToHome={() => setCurrentPage('home')}
        onResetInstructionsSent={() => setCurrentPage('newpassword')}
      />
    );
  }

  if (currentPage === 'newpassword') {
    return (
      <NewPassword
        onBackToLogin={() => setCurrentPage('signin')}
        onBackToHome={() => setCurrentPage('home')}
        onResetSuccess={() => setCurrentPage('signin')}
      />
    );
  }

  if (currentPage === 'dashboard') {
    return (
      <UserDashboard
        onBackToHome={() => setCurrentPage('home')}
      />
    );
  }

  if (currentPage === 'cars') {
    return (
      <CarsPage
        onNavigate={handleNavigation}
        onLoginClick={() => setCurrentPage('signin')}
        onSignUpClick={() => setCurrentPage('signup')}
      />
    );
  }

  if (currentPage === 'my_booking') {
    return (
      <MyBookingPage
        onNavigate={handleNavigation}
        isLoggedIn={isLoggedIn}
        onLoginClick={() => setCurrentPage('signin')}
        onSignUpClick={() => setCurrentPage('signup')}
        initialTab="upcoming"
      />
    );
  }

  if (currentPage === 'my_booking2') {
    return (
      <MyBookingPage
        onNavigate={handleNavigation}
        isLoggedIn={isLoggedIn}
        onLoginClick={() => setCurrentPage('signin')}
        onSignUpClick={() => setCurrentPage('signup')}
        initialTab="completed"
      />
    );
  }

  if (currentPage === 'my_booking3') {
    return (
      <MyBookingPage
        onNavigate={handleNavigation}
        isLoggedIn={isLoggedIn}
        onLoginClick={() => setCurrentPage('signin')}
        onSignUpClick={() => setCurrentPage('signup')}
        initialTab="cancelled"
      />
    );
  }

  if (currentPage === 'contact') {
    return (
      <ContactPage
        onNavigate={handleNavigation}
        isLoggedIn={isLoggedIn}
        onLoginClick={() => setCurrentPage('signin')}
        onSignUpClick={() => setCurrentPage('signup')}
      />
    );
  }

  if (currentPage === 'about') {
    return (
      <AboutUsPage
        onNavigate={handleNavigation}
        isLoggedIn={isLoggedIn}
        onLoginClick={() => setCurrentPage('signin')}
        onSignUpClick={() => setCurrentPage('signup')}
      />
    );
  }

  if (currentPage === 'privacy') {
    return (
      <PrivacyPolicyPage
        onNavigate={handleNavigation}
        isLoggedIn={isLoggedIn}
        onLoginClick={() => setCurrentPage('signin')}
        onSignUpClick={() => setCurrentPage('signup')}
      />
    );
  }

  if (currentPage === 'car_booking') {
    return (
      <CarBookingPage
        vehicleId={selectedVehicleId}
        onNavigate={handleNavigation}
        isLoggedIn={isLoggedIn}
        onLoginClick={() => setCurrentPage('signin')}
        onSignUpClick={() => setCurrentPage('signup')}
      />
    );
  }

  if (currentPage === 'car_details') {
    return (
      <CarDetailsPage
        vehicleId={selectedVehicleId}
        onNavigate={handleNavigation}
        isLoggedIn={isLoggedIn}
        onLoginClick={() => setCurrentPage('signin')}
        onSignUpClick={() => setCurrentPage('signup')}
      />
    );
  }

  if (currentPage === 'admin_dashboard') {
    return (
      <AdminDashboard
        onNavigate={(page) => setCurrentPage(page as any)}
        onLogout={() => {
          logout();
          setCurrentPage('home');
        }}
      />
    );
  }


  return (
    <div className="bg-black text-white min-h-screen">
      {/* HEADER SECTION */}
      <header>
        <nav className="bg-black fixed z-50 w-full shadow-lg shadow-white/10">
          <div className="mx-6">
            <div className="flex items-center justify-between h-16">
              {/* LEFT: LOGO */}
              <div className="logo">
                <a href="#Home" onClick={() => setCurrentPage('home')}>
                  <img src="./img/logo.png" alt="logo" className="h-12 w-auto object-contain" />
                </a>
              </div>

              {/* CENTER: MENU */}
              <div className="hidden md:flex space-x-8 text-[11px]">
                <button onClick={() => setCurrentPage('home')} className="text-[#0080B4] border-b-2 border-[#0080B4] pb-1">
                  Home
                </button>
                <button onClick={() => setCurrentPage('cars')} className="text-gray-300 hover:text-white border-b-2 border-transparent pb-1 transition-colors">
                  Cars
                </button>
                <button onClick={() => setCurrentPage('my_booking')} className="text-gray-300 hover:text-white border-b-2 border-transparent pb-1 transition-colors">
                  My Booking
                </button>
                <button onClick={() => setCurrentPage('contact')} className="text-gray-300 hover:text-white border-b-2 border-transparent pb-1 transition-colors">
                  Contact
                </button>
                <button onClick={() => setCurrentPage('about')} className="text-gray-300 hover:text-white border-b-2 border-transparent pb-1 transition-colors">
                  About
                </button>
              </div>

              {/* RIGHT: ACTIONS */}
              <div className="hidden md:flex items-center space-x-4 pr-2">
                <button className="text-white text-lg cursor-pointer" onClick={() => setCurrentPage('cars')}>
                  <img src="./img/search.png" alt="Search" className="h-6 w-6" />
                </button>
                {!isLoggedIn ? (
                  <>
                    <a
                      href="#"
                      onClick={(e) => {
                        e.preventDefault();
                        setCurrentPage('signin');
                      }}
                      className="border border-white text-white px-4 py-2 rounded-md hover:bg-white hover:text-black transition text-[11px]"
                    >
                      Log In
                    </a>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        setCurrentPage('signup');
                      }}
                      className="bg-white text-black px-4 py-2 rounded-md hover:bg-gray-200 transition text-[11px] shadow-lg shadow-white/20 cursor-pointer"
                    >
                      Sign Up
                    </button>
                  </>
                ) : (
                  <>
                    {/* Logged in state */}
                    <div
                      className="relative cursor-pointer"
                      onClick={() => { logout(); }}
                      title={`Log Out (${user?.userName || userEmail})`}
                    >
                      <svg className="h-6 w-6 text-slate-300 hover:text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                      <div className="absolute -bottom-1 -right-1 bg-black rounded-full p-0.5 border border-white/20">
                        <svg className="h-3 w-3 text-[#0080B4]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.preventDefault();
                        handleNavigation('dashboard');
                      }}
                      className="bg-white hover:bg-slate-200 text-black text-[11px] font-bold py-2.5 px-4 rounded-xl transition-all shadow-lg shadow-white/10 cursor-pointer"
                    >
                      Open Dashboard
                    </button>
                  </>
                )}
              </div>

              {/* MOBILE MENU BUTTON */}
              <div className="md:hidden">
                <button
                  id="menu-btn"
                  className="text-white text-2xl cursor-pointer"
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                >
                  ☰
                </button>
              </div>
            </div>
          </div>

          {/* MOBILE MENU */}
          <div className={`${isMobileMenuOpen ? 'block' : 'hidden'} md:hidden px-4 pb-4 space-y-3 bg-black`}>
            <button onClick={() => { setCurrentPage('home'); setIsMobileMenuOpen(false); }} className="block text-[#0080B4]">
              Home
            </button>
            <button onClick={() => { setCurrentPage('cars'); setIsMobileMenuOpen(false); }} className="block text-gray-300">
              Cars
            </button>
            <button onClick={() => { setCurrentPage('my_booking'); setIsMobileMenuOpen(false); }} className="block text-gray-300">
              My Booking
            </button>
            <button onClick={() => { setCurrentPage('contact'); setIsMobileMenuOpen(false); }} className="block text-gray-300">
              Contact
            </button>
            <button onClick={() => { setCurrentPage('about'); setIsMobileMenuOpen(false); }} className="block text-gray-300">
              About
            </button>

            <div className="pt-3 space-y-2">
              {!isLoggedIn ? (
                <>
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentPage('signin');
                      setIsMobileMenuOpen(false);
                    }}
                    className="block border border-white text-white text-center py-2 rounded-md"
                  >
                    Log In
                  </a>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      setCurrentPage('signup');
                      setIsMobileMenuOpen(false);
                    }}
                    className="block w-full bg-white text-black text-center py-2 rounded-md cursor-pointer"
                  >
                    Sign Up
                  </button>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3 py-2 px-1">
                    <div className="relative">
                      <svg className="h-6 w-6 text-slate-300" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                      </svg>
                      <div className="absolute -bottom-1 -right-1 bg-black rounded-full p-0.5 border border-white/20">
                        <svg className="h-3 w-3 text-[#0080B4]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </div>
                    </div>
                    <span className="text-white text-xs">{user?.userName || userEmail}</span>
                    <button
                      onClick={() => { logout(); setIsMobileMenuOpen(false); }}
                      className="ml-auto text-xs text-red-500 hover:text-red-400 cursor-pointer"
                    >
                      Log Out
                    </button>
                  </div>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavigation('dashboard');
                      setIsMobileMenuOpen(false);
                    }}
                    className="block w-full bg-white text-black text-center py-2 rounded-md font-bold text-[11px] cursor-pointer"
                  >
                    Open Dashboard
                  </button>
                </>
              )}
            </div>
          </div>
        </nav>
      </header>

      {/* MAIN PART */}
      <main>
        {/* HERO SECTION */}
        <section
          className="hero-section relative text-white w-full overflow-x-hidden bg-[url('../img/Rectangle1.png')] bg-cover bg-center min-h-screen flex items-center"
        >
          {/* CUSTOMER BADGE — closer to car image, positioned at top of right column */}
          <div className="absolute top-[18%] right-[11vw] bg-black/65 backdrop-blur-md px-4 py-2.5 rounded-xl items-center gap-3 border border-white/15 shadow-[0_18px_55px_rgba(255,255,255,0.09)] hidden md:flex z-20">
            <div className="flex -space-x-3">
              <img src="./img/Ellipse26.png" className="w-9 h-9 object-cover rounded-full border-2 border-black" alt="avatar" />
              <img src="./img/Ellipse27.png" className="w-9 h-9 object-cover rounded-full border-2 border-black" alt="avatar" />
              <img src="./img/Ellipse28.png" className="w-9 h-9 object-cover rounded-full border-2 border-black" alt="avatar" />
              <img src="./img/Ellipse29.png" className="w-9 h-9 object-cover rounded-full border-2 border-black" alt="avatar" />
              <div className="w-9 h-9 rounded-full border-2 border-black bg-[#0080B4] flex items-center justify-center text-[10px] font-bold">2k+</div>
            </div>
            <div>
              <img src="./img/rating(3)1.png" alt="rating" className="w-20 h-5 object-contain" />
              <p className="text-[10px] text-gray-300 mt-0.5">Our Happy Customer</p>
            </div>
          </div>

          {/* MAIN CONTENT — two columns, full-width so car bleeds to right edge */}
          <div className="relative z-10 w-full flex flex-col md:flex-row items-center pt-20 pb-8">

            {/* LEFT COLUMN — padded to align content */}
            <div className="w-full md:w-1/2 pl-8 md:pl-12 lg:pl-20 pr-6 flex flex-col justify-center py-8">

              {/* Badge */}
              <span className="border border-[#0080B4] text-white px-3 py-1.5 rounded-full mb-5 inline-flex items-center text-xs gap-2 bg-[#0080B41F] self-start">
                <img src="./img/shield-check.png" alt="shield" className="w-4 h-4" />
                Premium Car Rental Service
              </span>

              {/* Heading */}
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-4">
                Rent the perfect car <br />
                for <span className="text-[#0080B4]">every journey</span>
              </h1>

              {/* Subtext */}
              <p className="text-gray-300 text-sm mb-8 max-w-sm leading-relaxed">
                Choose from a wide range of cars that fit your style and budget.
                Experience the freedom of the open road with our reliable and
                efficient rental service.
              </p>

              {/* SEARCH BOX — single horizontal row */}
              <div className="bg-[#17191c]/85 border border-white/20 rounded-xl mb-6 overflow-visible relative shadow-[0_0_38px_rgba(255,255,255,0.08)] backdrop-blur-md max-w-[725px]">
                <div className="flex items-stretch">

                  {/* LOCATION */}
                  <div
                    className="flex-1 min-w-[130px] px-4 py-3 cursor-pointer hover:bg-[#22272c] transition-colors relative border-r border-white/25"
                    onClick={() => setIsLocationDropdownOpen(!isLocationDropdownOpen)}
                  >
                    <p className="text-[10px] text-[#8b8d91] mb-1 font-medium">Choose a Location</p>
                    <div className="flex items-center gap-1.5">
                      <img src="./img/map-pin.png" alt="map" className="w-3.5 h-3.5 object-contain flex-shrink-0" />
                      <span className={`text-[11px] font-medium truncate ${selectedLocation ? 'text-white' : 'text-gray-400'}`}>
                        {selectedLocation || 'Choose location'}
                      </span>
                      <img src="./img/chevron-down.png" alt="chevron" className="w-3.5 h-3.5 object-contain flex-shrink-0 ml-auto" />
                    </div>
                    {/* Dropdown */}
                    {isLocationDropdownOpen && (
                      <div className="absolute left-0 top-[105%] z-30 w-48 bg-neutral-900 border border-white/20 rounded-lg shadow-xl py-1">
                        {LOCATIONS_DATA.map((loc) => (
                          <div
                            key={loc}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedLocation(loc);
                              setIsLocationDropdownOpen(false);
                            }}
                            className="px-4 py-2 text-[11px] text-white hover:bg-[#0080B4] transition-colors cursor-pointer"
                          >
                            {loc}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* PICKUP DATE */}
                  <div
                    className="flex-1 min-w-[130px] px-4 py-3 cursor-pointer hover:bg-[#22272c] transition-colors border-r border-white/25"
                    onClick={() => pickupDateRef.current?.showPicker()}
                  >
                    <p className="text-[10px] text-[#8b8d91] mb-1 font-medium">Pick-up Date</p>
                    <div className="flex items-center gap-1.5">
                      <img src="./img/calendar-days.png" alt="calendar" className="w-3.5 h-3.5 object-contain flex-shrink-0" />
                      <input
                        ref={pickupDateRef}
                        type="date"
                        value={pickupDate}
                        min={getTodayString()}
                        onChange={(e) => handlePickupDateChange(e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        style={{ colorScheme: 'dark' }}
                        className="hero-date-input bg-transparent text-white text-[11px] font-medium focus:outline-none border-none cursor-pointer w-full"
                      />
                      <img src="./img/chevron-down.png" alt="chevron" className="w-3.5 h-3.5 object-contain flex-shrink-0" />
                    </div>
                  </div>

                  {/* RETURN DATE */}
                  <div
                    className="flex-1 min-w-[130px] px-4 py-3 cursor-pointer hover:bg-[#22272c] transition-colors border-r border-white/25"
                    onClick={() => returnDateRef.current?.showPicker()}
                  >
                    <p className="text-[10px] text-[#8b8d91] mb-1 font-medium">Return Date</p>
                    <div className="flex items-center gap-1.5">
                      <img src="./img/calendar-days.png" alt="calendar" className="w-3.5 h-3.5 object-contain flex-shrink-0" />
                      <input
                        ref={returnDateRef}
                        type="date"
                        value={returnDate}
                        min={pickupDate || getTodayString()}
                        onChange={(e) => handleReturnDateChange(e.target.value)}
                        onClick={(e) => e.stopPropagation()}
                        style={{ colorScheme: 'dark' }}
                        className="hero-date-input bg-transparent text-white text-[11px] font-medium focus:outline-none border-none cursor-pointer w-full"
                      />
                      <img src="./img/chevron-down.png" alt="chevron" className="w-3.5 h-3.5 object-contain flex-shrink-0" />
                    </div>
                  </div>

                  {/* SEARCH BUTTON — outlined style matching reference */}
                  <button
                    className="border border-[#79d8ff] hover:bg-[#0080B4]/20 text-white px-6 py-3 flex items-center justify-center gap-2 text-[11px] font-bold transition-colors cursor-pointer rounded-r-xl flex-shrink-0 min-w-[120px] m-1.5 rounded-lg shadow-[0_0_18px_rgba(88,190,235,0.35)]"
                    onClick={handleSearchClick}
                  >
                    <img src="./img/search.png" alt="search" className="h-4 w-4 object-contain" />
                    Search
                  </button>
                </div>
              </div>

              {/* FEATURES ROW */}
              <div className="flex items-center text-[11px] text-gray-400 mb-10 divide-x divide-white/10">
                <div className="flex items-center gap-2 pr-6">
                  <img src="./img/banknote-x.png" alt="banknote" className="w-7 h-7 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-white text-xs">No Hidden Charges</p>
                    <p className="text-[10px]">Types of Machine</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 px-6">
                  <img src="./img/shield-off.png" alt="shield-off" className="w-7 h-7 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-white text-xs">Free Cancellation</p>
                    <p className="text-[10px]">Cancel up to 24 hrs</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 pl-6">
                  <img src="./img/headset.png" alt="headset" className="w-7 h-7 flex-shrink-0" />
                  <div>
                    <p className="font-semibold text-white text-xs">24/7 Suppport</p>
                    <p className="text-[10px]">We're here anytime</p>
                  </div>
                </div>
              </div>

              {/* CTA BOX — matching reference layout */}
              <div className="bg-[#0080B4]/25 border border-[#0080B4]/35 p-3 rounded-xl flex items-center gap-3 max-w-[535px] shadow-[0_18px_55px_rgba(0,128,180,0.16)]">
                <div className="w-10 h-10 rounded-full bg-[#0080B4]/30 flex items-center justify-center flex-shrink-0">
                  <img src="./img/tags.png" alt="tags" className="w-5 h-5 object-contain" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white leading-tight">Get the best deal on car rentals</p>
                  <p className="text-[10px] text-gray-400 mt-0.5">Book now and enjoy exclusive offers on top car models.</p>
                </div>
                <button
                  className="bg-[#3f97cf] hover:bg-sky-500 px-7 py-3 rounded-lg text-white flex items-center gap-2 text-[11px] font-bold cursor-pointer transition-colors flex-shrink-0 shadow-[0_12px_28px_rgba(63,151,207,0.35)]"
                  onClick={() => handleBookNow('SnapCars Exclusive Deal')}
                >
                  Book Now
                  <img src="./img/arrow-up-right.png" alt="arrow" className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* RIGHT COLUMN — car image with blue headlight glow */}
            <div className="relative w-full md:w-1/2 mx-auto lg:ml-auto">
              <img
                src="./img/gaground-car.png"
                alt="Car"
                className="w-full h-auto object-contain relative z-0"
              />
            </div>
          </div>
        </section>



        {/* BROWSE SECTION */}
        <section className="brand-section text-white pt-16 pb-12 px-6 md:px-8 lg:px-6 font-sans relative overflow-hidden">
          <div className="max-w-7xl mx-auto w-full relative z-10">
            <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6 relative overflow-hidden">
            <div className="max-w-xl">
              <span className="text-[#0080B4] uppercase text-xs font-bold tracking-widest">Browse by Brand</span>
              <h2 className="text-3xl md:text-4xl font-bold mt-2">
                Choose from Top Brands <br className="hidden md:block" /> You <span className="text-[#0080B4]">Trust</span>
              </h2>
              <p className="text-gray-300 mt-4 text-[11px] leading-relaxed max-w-sm">
                Explore a wide range of cars from leading brands. Find the perfect car for your next journey.
              </p>

              {/* SEARCH BRAND INPUT */}
              <div className="relative mt-8 group">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-white">
                  <img src="./img/search.png" alt="search" className="w-4 h-4 object-contain" />
                </span>
                <input
                  type="text"
                  placeholder="Search by brand (e.g. BMW, Toyota)"
                  value={brandSearch}
                  onChange={(e) => setBrandSearch(e.target.value)}
                  className="w-full md:w-[460px] bg-[#1b2024] border border-white/10 rounded-md py-3.5 pl-10 pr-4 text-[11px] focus:outline-none focus:border-[#0080B4] focus:ring-1 focus:ring-[#0080B4]/40 transition-all text-white placeholder-gray-500"
                />
              </div>
            </div>

            <a
              href="#"
              className="text-[#0080B4] text-[11px] flex items-center group cursor-pointer"
              onClick={(e) => {
                e.preventDefault();
                setBrandSearch('');
              }}
            >
              View all brands
              <img
                src="./img/arrow-right.png"
                alt="arrow"
                className="w-3 h-3 ml-1 transform group-hover:translate-x-1 transition-transform"
              />
            </a>
          </div>

          {/* DYNAMIC BRANDS LIST */}
          <div className="brand-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 overflow-visible">
            {filteredBrands.map((brand, index) => (
              <div
                key={index}
                className="brand-card min-h-[318px] p-7 flex flex-col items-center text-center group relative overflow-hidden"
              >
                <img
                  src={brand.logo}
                  alt={brand.name}
                  className="h-14 w-auto mb-4 opacity-90 group-hover:opacity-100 transition-opacity object-contain"
                />
                <h3 className="text-base font-semibold">{brand.name}</h3>
                <p className="text-white text-xs mt-3 font-medium">
                  <span className="text-[#0080B4]">{brand.cars.split(' ')[0]}</span>{' '}
                  {brand.cars.split(' ').slice(1).join(' ')}
                </p>

                <div className="mt-auto pt-7 relative flex items-center justify-center w-full">
                  <img
                    src={brand.carImg}
                    alt={`${brand.name} Car`}
                    className="w-full h-auto object-contain transform group-hover:scale-105 transition-transform duration-500"
                  />
                  <button
                    className="bg-[#2b93c9] p-3 rounded-full hover:bg-sky-400 transition-colors shadow-lg shadow-sky-500/20 absolute bottom-0 left-1/2 -translate-x-1/2 cursor-pointer"
                    onClick={() => setCurrentPage('cars')}
                  >
                    <img src="./img/right-carser.png" alt="right arrow" className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
            {filteredBrands.length === 0 && (
              <p className="col-span-full text-center text-gray-500 py-8">No brands found matching "{brandSearch}"</p>
            )}
          </div>
          </div>
        </section>

        {/* PREMIUM SELECTION SECTION */}
        <section className="bg-[#000000] text-white py-10 px-6 md:px-8 lg:px-6 font-sans">
          <div className="max-w-7xl mx-auto w-full relative z-10">
            <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="inline-flex items-center gap-2 text-sky-400 text-xs font-bold uppercase tracking-wider px-4 py-1.5">
              <img src="./img/star.png" alt="star" className="w-4 h-4" />
              Premium Selection
            </span>

            <h2 className="text-3xl md:text-4xl font-bold mt-6 tracking-tight">Our Impressive Collection of Cars</h2>

            <p className="text-gray-400 mt-4 text-[11px] leading-relaxed max-w-2xl mx-auto">
              Ranging from elegant sedans to powerful sports cars, all carefully selected to provide our customers with
              the ultimate driving experience.
            </p>
          </div>

          {/* FILTER BUTTONS */}
          <div className="flex items-center justify-start md:justify-center gap-3 overflow-x-auto pb-4 mb-12 scrollbar-none snap-x select-none">
            {['Popular Car', 'Luxury Car', 'SUV', 'Sedan', 'Hatchback'].map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`snap-start shrink-0 px-5 py-2.5 rounded-xl font-semibold text-[11px] transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-[#0080B4] text-white shadow-lg shadow-sky-500/20'
                    : 'bg-white hover:bg-white/10 text-black hover:text-white border border-white/5'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* CAR CAROUSEL LIST */}
          <div
            ref={carouselRef}
            onMouseDown={handleMouseDown}
            onMouseLeave={handleMouseLeave}
            onMouseUp={handleMouseUp}
            onMouseMove={handleMouseMove}
            className={`w-full overflow-x-auto scrollbar-none pb-8 ${
              isDragging ? 'cursor-grabbing select-none' : ''
            }`}
          >
            <div className="flex flex-nowrap gap-6 w-max">
              {filteredCars.map((car, idx) => (
                <div
                  key={idx}
                  className="w-[290px] sm:w-[320px] shrink-0 h-[380px] bg-gradient-to-b from-white/5 to-transparent border border-white/10 rounded-2xl p-5 flex flex-col justify-between hover:border-sky-500/30 transition-all group relative overflow-hidden"
                >
                  {/* BACKGROUND CARD IMAGE */}
                  <img src={car.bgImg} className="absolute inset-0 w-full h-full object-cover" alt={car.name} />

                  <div className="flex justify-between items-start relative z-10">
                    <div>
                      <h3 className="text-2xl font-semibold tracking-tight">{car.name}</h3>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="bg-white/5 text-gray-300 text-[10px] font-bold px-2 py-1 rounded-md border border-white/10">
                          {car.type}
                        </span>
                        <span
                          className={`text-white text-[10px] font-bold px-2 py-1 rounded-md border border-white/10 ${
                            car.availType === 'available'
                              ? 'bg-[#097E11]'
                              : car.availType === 'limited'
                              ? 'bg-[#ff0000]'
                              : 'bg-yellow-600'
                          }`}
                        >
                          {car.availability}
                        </span>
                      </div>
                    </div>

                    {/* FAVORITE LIKE BUTTON */}
                    <button
                      className="hover:scale-125 transition-transform duration-300 drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)] cursor-pointer"
                      onClick={() => toggleLike(car.id)}
                    >
                      <img
                        src="./img/love.png"
                        alt="Love"
                        className={`h-8 w-8 object-contain transition-all ${
                          likedCars[car.id] ? 'filter invert brightness-125 sepia saturate-200 hue-rotate-[320deg]' : ''
                        }`}
                      />
                    </button>
                  </div>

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

                      <button
                        className="text-[10px] text-white hover:underline cursor-pointer"
                        onClick={() => {
                          if (typeof car.id === 'string' && car.id.length === 24) {
                            setSelectedVehicleId(car.id);
                          }
                          setCurrentPage('car_details');
                        }}
                      >
                        View Details
                      </button>

                      <button
                        className="bg-[#0080B4] hover:bg-sky-400 text-white text-[11px] font-bold py-2 px-3 rounded-lg transition-all shadow-lg shadow-sky-500/20 cursor-pointer"
                        onClick={() => handleBookNow(car.id)}
                      >
                        Book Now
                      </button>
                    </div>

                    {/* SPECS */}
                    <div className="grid grid-cols-3 gap-2 text-center text-[10px] text-gray-400">
                      <div className="bg-white/5 p-2 rounded-lg border border-white/5 flex flex-row justify-center items-center gap-1">
                        <img src="./img/f7_person-2.png" alt="person" className="w-4 h-4 object-contain" />
                        <span className="font-semibold text-gray-200">{car.seats}</span>
                      </div>
                      <div className="bg-white/5 p-2 rounded-lg border border-white/5 flex flex-row justify-center items-center gap-1">
                        <img src="./img/streamline_gas-station-fuel.png" alt="gas" className="w-4 h-4 object-contain" />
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

          <div className="flex justify-center mt-6">
            <button
              className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/5 px-6 py-3 rounded-xl text-[11px] font-semibold text-white transition-all group shadow-lg shadow-sky-500/20 cursor-pointer"
              onClick={() => setCurrentPage('cars')}
            >
              See all Cars
              <img
                src="./img/right-carser.png"
                alt="cursor"
                className="w-2 h-2 object-contain group-hover:translate-x-1 transition-transform"
              />
            </button>
          </div>
          </div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section className="bg-[#000000] text-white py-20 px-6 md:px-8 lg:px-6 font-sans overflow-hidden">
          <div className="max-w-7xl mx-auto w-full relative z-10">
            <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight">How it Works</h2>
            <p className="text-white mt-4 text-[11px] leading-relaxed max-w-2xl mx-auto">
              Renting a luxury car has never been easier. Our streamlined process makes it simple for you <br /> to book
              and confirm your vehicle of choice online.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center w-full">
            <div className="flex flex-col gap-6 pl-6">
              {/* STEP 1 */}
              <div className="flex items-start gap-6 bg-gradient-to-r from-white/5 to-transparent border border-[#0080B43D] p-6 rounded-2xl hover:border-sky-500/30 transition-all group backdrop-blur-sm relative overflow-hidden">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1/2 bg-[#0080B4] opacity-20 blur-2xl"></div>
                <div className="px-4 py-6 bg-white text-slate-900 rounded-2xl shrink-0 shadow-lg border border-[#0080B43D] relative overflow-hidden">
                  <img src="./img/search-lg.png" alt="search" className="w-6 h-6 object-contain" />
                </div>
                <div className="relative">
                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-[#0080B4] transition-colors">
                    Browse and select
                  </h3>
                  <p className="text-white text-[11px] leading-relaxed">
                    Choose from our wide range of premium cars, select the pickup and return dates and locations that
                    suit you best.
                  </p>
                </div>
              </div>

              {/* STEP 2 */}
              <div className="flex items-start gap-6 bg-gradient-to-r from-white/5 to-transparent border border-[#0080B43D] p-6 rounded-2xl hover:border-sky-500/30 transition-all group backdrop-blur-sm relative overflow-hidden">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1/2 bg-[#0080B4] opacity-20 blur-2xl"></div>
                <div className="px-4 py-6 bg-white text-slate-900 rounded-2xl shrink-0 shadow-lg border border-[#0080B43D] relative overflow-hidden">
                  <img src="./img/calendar-check-02.png" alt="calendar" className="w-6 h-6 object-contain" />
                </div>
                <div className="relative">
                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-[#0080B4] transition-colors">
                    Book and confirm
                  </h3>
                  <p className="text-white text-[11px] leading-relaxed">
                    Book your desired car with just a few clicks and receive an instant confirmation via email or SMS.
                  </p>
                </div>
              </div>

              {/* STEP 3 */}
              <div className="flex items-start gap-6 bg-gradient-to-r from-white/5 to-transparent border border-[#0080B43D] p-6 rounded-2xl hover:border-sky-500/30 transition-all group backdrop-blur-sm relative overflow-hidden">
                <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1/2 bg-[#0080B4] opacity-20 blur-2xl"></div>
                <div className="px-4 py-6 bg-white text-slate-900 rounded-2xl shrink-0 shadow-lg border border-[#0080B43D] relative overflow-hidden">
                  <img src="./img/face-happy.png" alt="face" className="w-6 h-6 object-contain" />
                </div>
                <div className="relative">
                  <h3 className="text-lg font-bold text-white mb-2 group-hover:text-[#0080B4] transition-colors">
                    Enjoy your ride
                  </h3>
                  <p className="text-white text-[11px] leading-relaxed">
                    Pick up your car at the designated location and enjoy your premium driving experience with our
                    top-quality service.
                  </p>
                </div>
              </div>
            </div>

            {/* BLUE SPORTS CAR SHOWCASE */}
            <div className="relative flex items-center justify-center lg:h-[450px]">
              <div className="absolute w-[400px] h-[400px] -right-10 hidden lg:block">
                <img src="./img/Group.png" alt="Group" className="w-auto h-auto object-cover" />
              </div>
              <img
                src="./img/porsche-car.png"
                alt="Blue Sports Car"
                className="relative z-10 w-full lg:w-[800px] lg:max-w-none object-contain transform hover:scale-105 transition-transform duration-500 drop-shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
              />
            </div>
          </div>
          </div>
        </section>

        {/* WHY CHOOSE US SECTION */}
        <section className="bg-[#000000] text-white pt-40 px-6 md:px-8 lg:px-6 py-10 font-sans">
          <div className="max-w-7xl mx-auto w-full relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center w-full">
            {/* AUDI SHOWCASE */}
            <div className="relative flex items-center justify-center lg:h-[500px] lg:-ml-8">
              <div className="absolute inset-0 hidden lg:block">
                <img src="./img/Vector.png" alt="vector" className="w-[700px] h-full object-cover" />
              </div>
              <img
                src="./img/audi-r8.png"
                alt="Audi R8"
                className="relative z-10 w-full lg:w-[800px] lg:max-w-none object-contain transform hover:scale-105 transition-transform duration-500 drop-shadow-[0_25px_60px_rgba(0,0,0,0.6)]"
              />
            </div>

            {/* ACCORDION REASONS */}
            <div className="flex flex-col justify-center">
              <span className="text-sky-500 uppercase text-xs font-bold tracking-widest mb-3">Why Choose Us</span>
              <h2 className="tracking-tight mb-8 text-2xl md:text-3xl font-bold">
                We offer the best experience with our <br className="hidden md:block" />
                <span className="text-sky-500">rental deals</span>
              </h2>

              <div className="flex flex-col space-y-4">
                {[
                  { title: 'Best price guaranteed', desc: 'Find a lower price? We\'ll refund 100% of the difference.', icon: './img/Frame35.png' },
                  { title: 'Experience driver', desc: 'Don\'t have a driver? Don\'t worry, we have many experienced drivers for you.', icon: './img/Frame36.png' },
                  { title: '24 hour car delivery', desc: 'Book your car anytime and we will deliver it directly to you.', icon: './img/Frame37.png' },
                  { title: '24/7 technical support', desc: 'Have a question? Contact Rent cars support any time when you have a problem.', icon: './img/Frame38.png' },
                ].map((item, index) => (
                  <div
                    key={index}
                    className="flex items-start gap-5 p-3 rounded-xl hover:bg-white/5 transition-all duration-300 group cursor-pointer"
                  >
                    <div className="text-[#0080B4] shrink-0 transition-transform group-hover:scale-110 duration-300">
                      <img src={item.icon} alt="icon" className="w-14 h-14 object-contain" />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white mb-1 group-hover:text-sky-400 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-gray-400 text-[11px] leading-relaxed">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
          </div>
        </section>

        {/* MAP SECTION */}
        <section className="bg-black text-white py-10 md:py-14 overflow-hidden">
          <div className="max-w-7xl mx-auto w-full px-6 md:px-8 lg:px-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-10">
              <div>
                <p className="text-[#0080B4] text-sm font-semibold uppercase mb-3">Find Cars Near You</p>
                <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold leading-tight mb-4">Finds Cars on Map</h2>
                <p className="text-gray-400 max-w-2xl text-[11px] leading-relaxed">
                  Explore available rental cars around your location in real time. Choose nearby vehicles, compare
                  options, and book instantly with ease.
                </p>
              </div>

              {/* MAP STATUS LIST */}
              <div className="flex flex-wrap items-center gap-6">
                <div
                  className="flex items-center gap-2 cursor-pointer"
                  onClick={() => setCurrentPage('cars')}
                >
                  <img src="./img/Group141.png" alt="blue" className="w-8 h-8 object-contain" />
                  <p className="text-[11px] text-gray-300 whitespace-nowrap">All Cars</p>
                </div>
                <div
                  className="flex items-center gap-2 cursor-pointer"
                  onClick={() => setCurrentPage('cars')}
                >
                  <img src="./img/Group141(1).png" alt="green" className="w-8 h-8 object-contain" />
                  <p className="text-[11px] text-gray-300 whitespace-nowrap">Available</p>
                </div>
                <div
                  className="flex items-center gap-2 cursor-pointer"
                  onClick={() => setCurrentPage('cars')}
                >
                  <img src="./img/Group141(2).png" alt="yellow" className="w-8 h-8 object-contain" />
                  <p className="text-[11px] text-gray-300 whitespace-nowrap">Limited</p>
                </div>
                <div
                  className="flex items-center gap-2 cursor-pointer"
                  onClick={() => setCurrentPage('cars')}
                >
                  <img src="./img/Group141(3).png" alt="red" className="w-8 h-8 object-contain" />
                  <p className="text-[11px] text-gray-300 whitespace-nowrap">Booked</p>
                </div>
              </div>
            </div>

            {/* INTERACTIVE MAP CONTAINER */}
            <div className="relative rounded-[30px] overflow-hidden border border-cyan-500/20 h-[500px] md:h-[650px]">
              {/* ZOOMABLE MAP IMAGE */}
              <img
                src="./img/Rectangle98.png"
                alt="Map"
                className="w-full h-full object-cover transition-transform duration-300"
                style={{ transform: `scale(${mapZoom})`, transformOrigin: 'center center' }}
              />

              <div className="absolute inset-0 bg-black/20 pointer-events-none"></div>

              {/* SEARCH BAR */}
              <div className="absolute top-4 left-4 md:top-8 md:left-8 z-20">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    setCurrentPage('cars');
                  }}
                  className="bg-white rounded-xl px-4 py-3 w-64 sm:w-80 md:w-96 flex items-center gap-3 shadow-lg"
                >
                  <button type="submit" className="focus:outline-none">
                    <img src="./img/search-lg.png" alt="search" className="w-6 h-6 object-contain" />
                  </button>
                  <input
                    type="text"
                    placeholder="Search Location ..."
                    value={mapSearch}
                    onChange={(e) => setMapSearch(e.target.value)}
                    className="w-full bg-transparent outline-none text-black text-[11px]"
                  />
                </form>
              </div>

              {/* MAP PINS */}
              {/* PIN 1: Nexon */}
              <div
                className="absolute top-[38%] left-[18%] z-10 cursor-pointer transform hover:scale-110 transition-transform"
                onClick={() => setActiveMapCarKey('nexon')}
              >
                <img
                  src="./img/Ellipse33(3).png"
                  alt="pin"
                  className={`w-12 h-12 object-contain rounded-full border-2 ${
                    activeMapCarKey === 'nexon' ? 'border-sky-500 animate-pulse' : 'border-transparent'
                  }`}
                />
              </div>

              {/* PIN 2: Swift */}
              <div
                className="absolute top-[48%] left-[40%] z-10 cursor-pointer transform hover:scale-110 transition-transform"
                onClick={() => setActiveMapCarKey('swift')}
              >
                <img
                  src="./img/Ellipse33.png"
                  alt="pin"
                  className={`w-12 h-12 object-contain rounded-full border-2 ${
                    activeMapCarKey === 'swift' ? 'border-sky-500 animate-pulse' : 'border-transparent'
                  }`}
                />
              </div>

              {/* PIN 3: Honda City */}
              <div
                className="absolute top-[74%] left-[28%] z-10 cursor-pointer transform hover:scale-110 transition-transform"
                onClick={() => setActiveMapCarKey('honda')}
              >
                <img
                  src="./img/Ellipse33.png"
                  alt="pin"
                  className={`w-12 h-12 object-contain rounded-full border-2 ${
                    activeMapCarKey === 'honda' ? 'border-sky-500 animate-pulse' : 'border-transparent'
                  }`}
                />
              </div>

              {/* PIN 4: Creta */}
              <div
                className="absolute top-[70%] right-[25%] z-10 cursor-pointer transform hover:scale-110 transition-transform"
                onClick={() => setActiveMapCarKey('creta')}
              >
                <img
                  src="./img/Ellipse33(1).png"
                  alt="pin"
                  className={`w-12 h-12 object-contain rounded-full border-2 ${
                    activeMapCarKey === 'creta' ? 'border-sky-500 animate-pulse' : 'border-transparent'
                  }`}
                />
              </div>

              {/* PIN 5: Altroz */}
              <div
                className="absolute top-[25%] right-[18%] z-10 cursor-pointer transform hover:scale-110 transition-transform"
                onClick={() => setActiveMapCarKey('altroz')}
              >
                <img
                  src="./img/Ellipse33.png"
                  alt="pin"
                  className={`w-12 h-12 object-contain rounded-full border-2 ${
                    activeMapCarKey === 'altroz' ? 'border-sky-500 animate-pulse' : 'border-transparent'
                  }`}
                />
              </div>

              {/* MAP CAR DETAILS CARD */}
              <div className="absolute bottom-4 left-4 md:bottom-8 md:left-8 z-20">
                <div className="bg-black/60 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex items-center gap-4 w-[320px] shadow-2xl">
                  <img
                    src={MAP_CARS[activeMapCarKey].image}
                    className="w-24 h-24 rounded-xl object-cover border border-white/5"
                    alt={MAP_CARS[activeMapCarKey].name}
                  />
                  <div>
                    <h3 className="text-lg font-bold mb-1">{MAP_CARS[activeMapCarKey].name}</h3>
                    <p className="text-green-400 text-[11px] mb-2">● {MAP_CARS[activeMapCarKey].status}</p>
                    <p className="text-gray-400 text-[11px] mb-3">{MAP_CARS[activeMapCarKey].distance}</p>
                    <button
                      onClick={() => setCurrentPage('cars')}
                      className="text-cyan-400 text-[11px] underline cursor-pointer"
                    >
                      View details
                    </button>
                  </div>
                </div>
              </div>

              {/* MAP CONTROLS */}
              <div className="absolute right-4 bottom-10 md:right-8 md:bottom-16 flex flex-col gap-4 z-20">
                <button
                  className="w-14 h-14 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur text-white flex items-center justify-center cursor-pointer border border-white/10"
                  onClick={handleZoomIn}
                  title="Zoom In"
                >
                  <img src="./img/plus.png" alt="plus" className="w-5 h-5 object-contain" />
                </button>
                <button
                  className="w-14 h-14 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur text-white flex items-center justify-center cursor-pointer border border-white/10"
                  onClick={handleZoomOut}
                  title="Zoom Out"
                >
                  <img src="./img/minus.png" alt="minus" className="w-5 h-5 object-contain" />
                </button>
                <button
                  className="w-14 h-14 rounded-xl bg-black/80 hover:bg-black backdrop-blur text-white flex items-center justify-center cursor-pointer border border-white/10"
                  onClick={handleNavigationReset}
                  title="Reset Map"
                >
                  <img src="./img/navigation.png" alt="Navigation" className="w-8 h-8 object-contain" />
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* CUSTOMER REVIEWS SECTION */}
        <section className="bg-[#000000] text-white px-6 md:px-6 lg:px-6 py-18 font-sans w-full">
          <div className="max-w-7xl mx-auto w-full relative z-10">
            <div className="text-center mb-16">
            <h2 className="text-2xl md:text-3xl font-bold mb-4">Customer Reviews</h2>
            <p className="text-gray-400 text-[11px] mb-8">
              See what our customers say about their rental experiences with RentDrive
            </p>

            <div className="flex flex-wrap items-center justify-center gap-6 text-[11px] font-medium">
              <div className="flex items-center gap-2">
                <img src="./img/5star.png" alt="5star" className="h-6 w-25 object-contain" />
                <span className="text-xl font-bold">4.9</span>
                <span className="text-gray-500">out of 5</span>
              </div>
              <div className="text-gray-400">
                <span className="text-white font-bold">12,847</span> verified reviews
              </div>
              <div className="text-gray-400">
                <span className="text-white font-bold">98%</span> recommend us
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white p-6 rounded-2xl flex flex-col justify-between shadow-xl border border-gray-100"
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={rev.avatar}
                        alt={rev.author}
                        className="w-12 h-12 rounded-full object-cover border-2 border-gray-100"
                      />
                      <div>
                        <h4 className="text-gray-900 font-bold text-xs">{rev.author}</h4>
                        <p className="text-gray-500 text-[11px]">{rev.role}</p>
                      </div>
                    </div>
                    <img src="./img/5star.png" alt="5 star" className="h-4 w-20 object-contain" />
                  </div>

                  <span className="inline-block px-3 py-1 bg-sky-50 text-sky-600 rounded-full text-[10px] font-bold mb-4 uppercase tracking-wider">
                    {rev.car}
                  </span>

                  <p className="text-gray-600 text-[11px] leading-relaxed mb-4 italic">{rev.text}</p>
                </div>

                <div className="flex justify-between items-center pt-4 border-t border-gray-100">
                  <span className="text-gray-400 text-[11px]">{rev.time}</span>
                  <div className="flex items-center gap-4 text-gray-400">
                    <button
                      onClick={() => handleReviewLike(rev.id)}
                      className={`flex items-center gap-1.5 text-[11px] hover:text-sky-500 transition-colors cursor-pointer ${
                        rev.hasLiked ? 'text-sky-500 font-bold' : ''
                      }`}
                    >
                      <img
                        src="./img/Frame(1).png"
                        alt="like"
                        className={`h-5 w-3 object-contain ${rev.hasLiked ? 'filter sepia hue-rotate-180' : ''}`}
                      />
                      {rev.likes}
                    </button>
                    <button
                      onClick={() => handleReply(rev.author)}
                      className="flex items-center gap-1.5 text-[11px] hover:text-sky-500 transition-colors cursor-pointer"
                    >
                      <img src="./img/svg.png" alt="reply" className="h-3 w-3 object-contain" />
                      Reply
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
          </div>
        </section>
      </main>

      {/* FOOTER PART */}
      <footer className="bg-[#000000] text-gray-400 text-xs font-semibold font-sans relative overflow-hidden">
        <div className="absolute bottom-0 left-1/2 w-[300px] h-40 bg-[#0080B4] opacity-15 blur-3xl rounded-full -translate-x-1/2 my-15"></div>

        <div className="w-full max-w-7xl mx-auto px-6 md:px-8 lg:px-6 py-10 grid grid-cols-1 md:grid-cols-4 gap-6 relative z-10">
          <div className="flex flex-col space-y-8">
            <a href="#" className="text-white text-2xl font-black tracking-wider flex items-center gap-1">
              <img src="./img/logo.png" alt="SnapCars" className="w-30 h-15 object-contain" />
            </a>
            <p className="text-gray-400 leading-relaxed max-w-xs">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Maecenas diam nisi, commodo quis orci quis, iaculis
              porta felis.
            </p>
          </div>

          <div className="flex flex-col space-y-6 lg:pl-20">
            <h3 className="text-[#0080B4] font-bold text-base whitespace-nowrap">Quick Link</h3>
            <ul className="space-y-3">
              {(['home', 'cars', 'my_booking', 'contact', 'about'] as const).map((page) => (
                <li key={page}>
                  <button
                    onClick={() => setCurrentPage(page)}
                    className="hover:text-white transition-colors text-xs"
                  >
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
                <img src="./img/typcn_location.png" alt="location" className="w-4 h-4 object-contain" />
                <span className="text-gray-400 text-xs leading-relaxed">
                  45 Park Street,
                  <br className="hidden md:block lg:hidden" /> Kolkata - 700016
                </span>
              </li>
              <li className="flex items-center gap-3">
                <img src="./img/ic_baseline-phone.png" alt="phone" className="w-4 h-4 object-contain" />
                <span className="text-gray-400 text-xs">+91 9123456789</span>
              </li>
              <li className="flex items-center gap-3">
                <img src="./img/mingcute_mail-line.png" alt="mail" className="w-4 h-4 object-contain" />
                <span className="text-gray-400 text-xs">first@lane.com</span>
              </li>
            </ul>
          </div>

          <div className="flex flex-col space-y-6">
            <h3 className="text-[#0080B4] font-bold text-base whitespace-nowrap">Follow Us</h3>
            <div className="flex items-center gap-3">
              <a href="#" className="hover:opacity-80 transition-opacity">
                <img src="./img/uil_facebook.png" alt="facebook" className="h-6 w-6 object-contain" />
              </a>
              <a href="#" className="hover:opacity-80 transition-opacity">
                <img src="./img/Vector2.png" alt="twitter" className="h-6 w-6 object-contain" />
              </a>
              <a href="#" className="hover:opacity-80 transition-opacity">
                <img src="./img/Vector(1).png" alt="linkedin" className="h-6 w-6 object-contain" />
              </a>
              <a href="#" className="hover:opacity-80 transition-opacity">
                <img src="./img/Vector(2).png" alt="instagram" className="h-6 w-6 object-contain" />
              </a>
            </div>

            <form onSubmit={handleSubscribe} className="flex gap-2">
              <div className="relative max-w-sm w-full">
                <input
                  type="email"
                  placeholder="Join Our newsletter"
                  required
                  className="w-full bg-[#111827] border border-white/10 rounded-lg py-2.5 px-4 text-xs text-white placeholder-gray-500 focus:outline-none focus:border-[#0080B4]/50 transition-all"
                />
              </div>
              <button
                type="submit"
                className="px-3 py-2.5 bg-[#0080B4] text-white font-medium text-xs rounded-lg hover:bg-sky-500 transition-colors duration-300 shadow-lg cursor-pointer whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>
          </div>
        </div>

        <div className="bg-[#0080B4] flex justify-between px-6 md:px-8 lg:px-6">
          <div className="text-white text-center py-4 text-xs">
            &copy; 2026{' '}
            <a href="#" className="underline">
              SnapCars.
            </a>{' '}
            All rights reserved.
          </div>
          <div className="text-white text-center py-4 text-xs flex gap-2">
            <button onClick={() => setCurrentPage('privacy')} className="flex whitespace-nowrap gap-1 items-center hover:underline">
              <img src="./img/Ellipse1.png" alt="dot" className="h-1.5 w-1.5" />
              Privacy Policy
            </button>
            <button onClick={() => setCurrentPage('about')} className="flex gap-1 items-center hover:underline">
              <img src="./img/Ellipse1.png" alt="dot" className="h-1.5 w-1.5" />
              Blogs
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
