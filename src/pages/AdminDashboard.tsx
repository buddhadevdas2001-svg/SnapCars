import React, { useState, useMemo, useEffect } from 'react';
import { adminService, DashboardStats } from '../services/api';

interface AdminDashboardProps {
  onNavigate: (page: string) => void;
  onLogout: () => void;
}

interface BookingRow {
  id: string;
  customerName: string;
  customerEmail: string;
  carName: string;
  carType: string;
  carImage: string;
  pickupDate: string;
  pickupTime: string;
  returnDate: string;
  returnTime: string;
  status: 'Confirmed' | 'Upcoming' | 'Completed';
  paymentStatus: 'Paid' | 'Pending';
  total: number;
}



const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate, onLogout }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [bookings, setBookings] = useState<BookingRow[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All Status');
  const [paymentFilter, setPaymentFilter] = useState('All Payment Status');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, bookingsRes] = await Promise.all([
          adminService.getDashboardStats(),
          adminService.getBookings()
        ]);
        if (statsRes.success) setStats(statsRes.data);
        if (bookingsRes.success) {
          const mapped: BookingRow[] = bookingsRes.data.map((b: any) => ({
            id: b._id,
            customerName: b.user?.userName || 'Unknown',
            customerEmail: b.user?.email || 'N/A',
            carName: b.vehicle ? `${b.vehicle.make} ${b.vehicle.model}` : 'Unknown Car',
            carType: b.vehicle?.type || 'Unknown',
            carImage: b.vehicle?.vehicleImage || './img/image79.png',
            pickupDate: b.startDate.split('T')[0],
            pickupTime: '10:00 AM',
            returnDate: b.endDate.split('T')[0],
            returnTime: '10:00 AM',
            status: b.status === 'confirmed' ? 'Confirmed' : b.status === 'cancelled' ? 'Upcoming' : 'Completed',
            paymentStatus: 'Paid',
            total: b.totalAmount
          }));
          setBookings(mapped);
        }
      } catch (err) {
        console.error('Failed to fetch admin data:', err);
      }
    };
    fetchData();
  }, []);

  // Pagination states
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  // Active Context Menu for row items
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // New Booking Modal States
  const [isNewBookingModalOpen, setIsNewBookingModalOpen] = useState(false);
  const [newCustomerName, setNewCustomerName] = useState('');
  const [newCustomerEmail, setNewCustomerEmail] = useState('');
  const [newCarName, setNewCarName] = useState('');
  const [newCarType, setNewCarType] = useState('SUV');
  const [newPickupDate, setNewPickupDate] = useState('');
  const [newReturnDate, setNewReturnDate] = useState('');
  const [newTotal, setNewTotal] = useState('');

  // Filter logic
  const filteredBookings = useMemo(() => {
    return bookings.filter(booking => {
      const matchesSearch =
        booking.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        booking.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        booking.customerEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
        booking.carName.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus = statusFilter === 'All Status' || booking.status === statusFilter;
      const matchesPayment = paymentFilter === 'All Payment Status' || booking.paymentStatus === paymentFilter;
      
      const matchesFromDate = !fromDate || booking.pickupDate >= fromDate;
      const matchesToDate = !toDate || booking.pickupDate <= toDate;

      return matchesSearch && matchesStatus && matchesPayment && matchesFromDate && matchesToDate;
    });
  }, [bookings, searchQuery, statusFilter, paymentFilter, fromDate, toDate]);

  // Paginated bookings
  const paginatedBookings = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredBookings.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredBookings, currentPage]);

  const totalPages = Math.ceil(filteredBookings.length / itemsPerPage) || 1;

  const handleExport = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(filteredBookings, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "snapcars_bookings_export.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustomerName || !newCustomerEmail || !newCarName || !newPickupDate || !newReturnDate || !newTotal) {
      alert('Please fill out all the fields.');
      return;
    }
    const newBooking: BookingRow = {
      id: `#BK${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: newCustomerName,
      customerEmail: newCustomerEmail,
      carName: newCarName,
      carType: newCarType,
      carImage: './img/image79.png', // Default preview image
      pickupDate: newPickupDate,
      pickupTime: '10:00 AM',
      returnDate: newReturnDate,
      returnTime: '10:00 AM',
      status: 'Upcoming',
      paymentStatus: 'Pending',
      total: parseFloat(newTotal) || 0
    };
    setBookings([newBooking, ...bookings]);
    setIsNewBookingModalOpen(false);
    // Reset inputs
    setNewCustomerName('');
    setNewCustomerEmail('');
    setNewCarName('');
    setNewCarType('SUV');
    setNewPickupDate('');
    setNewReturnDate('');
    setNewTotal('');
  };

  const handleDeleteBooking = (id: string) => {
    if (confirm(`Are you sure you want to delete booking ${id}?`)) {
      setBookings(prev => prev.filter(b => b.id !== id));
      setActiveMenuId(null);
    }
  };

  const handleUpdateStatus = (id: string, newStatus: 'Confirmed' | 'Upcoming' | 'Completed') => {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, status: newStatus } : b));
    setActiveMenuId(null);
  };

  const handleUpdatePayment = (id: string, newPayStatus: 'Paid' | 'Pending') => {
    setBookings(prev => prev.map(b => b.id === id ? { ...b, paymentStatus: newPayStatus } : b));
    setActiveMenuId(null);
  };

  const navItems = [
    { key: 'dashboard', label: 'Dashboard', icon: './img/Vector24.png', active: true },
    { key: 'my_booking', label: 'My Bookings', icon: './img/Header_Icon.png' },
    { key: 'cars', label: 'Cars', icon: './img/Header_Icon(7).png' },
    { key: 'customer', label: 'Customer', icon: './img/Header_Icon(9).png' },
    { key: 'drivers', label: 'Drivers', icon: './img/Header_Icon(11).png' },
    { key: 'payment', label: 'Payment', icon: './img/HeaderIcon(3)1.png' },
    { key: 'coupons', label: 'Coupons', icon: './img/Header_Icon(8).png' },
    { key: 'reports', label: 'Reports', icon: './img/Header_Icon(12).png' },
    { key: 'review', label: 'Review', icon: './img/Header_Icon(13).png' },
    { key: 'settings', label: 'Settings', icon: './img/HeaderIcon(6)4.png' },
    { key: 'users', label: 'Users', icon: './img/Header_Icon(9).png' },
  ];

  return (
    <div className="min-h-screen w-full bg-[#050b16] text-gray-100 font-sans flex overflow-hidden">
      
      {/* Scrollbar style */}
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { height: 6px; width: 6px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: rgba(255, 255, 255, 0.02); }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255, 255, 255, 0.15); border-radius: 4px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: #0082C4; }
      `}</style>

      {/* ── SIDEBAR CONTAINER ── */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#01141C] border-r border-white/5 flex flex-col justify-between transform transition-transform duration-300 ease-in-out lg:translate-x-0 lg:static lg:shrink-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex flex-col overflow-y-auto pt-5 pb-4 px-4 space-y-6">
          
          {/* Brand Logo Header */}
          <div className="flex items-center justify-center gap-3 px-2">
            <button onClick={() => onNavigate('home')} className="focus:outline-none">
              <img src="./img/logo.png" alt="logo" className="h-12 w-auto object-contain" />
            </button>
          </div>

          {/* Navigation Menu */}
          <nav className="space-y-1">
            {navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => {
                  if (item.key === 'dashboard') return;
                  onNavigate(item.key);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs transition-all ${
                  item.active
                    ? 'bg-[#0082C4] text-white font-bold shadow-md'
                    : 'text-gray-400 hover:bg-white/5 hover:text-white font-semibold'
                }`}
              >
                <img src={item.icon} alt={item.label} className="w-4 h-4 object-contain" onError={(e) => { (e.target as HTMLImageElement).style.opacity='0.5'; }} />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Logout button */}
        <div className="p-4 border-t border-white/5">
          <button
            onClick={onLogout}
            className="w-full text-rose-400 hover:bg-rose-500/10 flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold transition-all text-left"
          >
            <img src="./img/log-out.png" alt="logout" className="w-4 h-4 object-contain" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Backdrop */}
      {isSidebarOpen && (
        <button
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 z-35 bg-black/60 lg:hidden focus:outline-none"
        />
      )}

      {/* ── CORE DASHBOARD MAIN CONTAINER ── */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto relative z-10">
        
        {/* TOP APP HEADER */}
        <header className="bg-[#01141C] border-b border-white/5 h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8 shrink-0 sticky top-0 z-20">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2 -ml-2 rounded-lg text-gray-400 hover:bg-white/5 hover:text-white lg:hidden cursor-pointer"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-wide">Admin Dashboard</h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Notifications */}
            <button
              onClick={() => alert('You have 5 notifications')}
              className="relative p-2 text-gray-400 hover:text-white transition-colors"
            >
              <span className="absolute top-1 right-1.5 w-4 h-4 bg-rose-500 rounded-full text-[9px] font-bold text-white flex items-center justify-center">5</span>
              <img src="./img/Vectort534.png" alt="bell" onError={(e) => { (e.target as HTMLImageElement).style.display='none'; }} />
            </button>

            {/* Admin identity */}
            <div className="flex items-center gap-3 pl-2 border-l border-white/10">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-bold text-white leading-tight">Rohit</p>
                <p className="text-[10px] text-gray-400 font-medium">rohit123@gmail.com</p>
              </div>
              <img src="./img/Ellipse183.png" alt="Admin Profile Avatar" className="w-9 h-9 rounded-full object-cover border border-white/10" onError={(e) => { (e.target as HTMLImageElement).src='https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'; }} />
            </div>
          </div>
        </header>

        {/* CENTRAL WORKING HUB SPACE */}
        <div className="p-4 sm:p-6 lg:p-8 space-y-8 w-full max-w-7xl mx-auto flex-grow bg-[#000000]">
          
          {/* Welcome and Dates */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white">Welcome Back, Rohit</h3>
              <p className="text-xs text-gray-400 font-medium">Here's What's Happening With Your Car Rental Business Today.</p>
            </div>
            
            <div className="bg-[#01141C] border border-white/10 rounded-xl px-4 py-2 flex items-center gap-3 text-xs font-semibold text-gray-300 self-start sm:self-center">
              <img src="./img/calendar(5)1.png" alt="calendar" onError={(e) => { (e.target as HTMLImageElement).style.display='none'; }} />
              <span>April 20 - April 28, 2026</span>
              <img src="./img/chevron-down.png" alt="arrow" className="w-3" />
            </div>
          </div>

          {/* METRICS PERFORMANCE GRID */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
            
            {/* Metric 1 */}
            <div className="bg-[#01141C] border border-white/5 rounded-2xl p-4 flex flex-col justify-between space-y-3 shadow-lg">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Bookings</span>
                  <p className="text-2xl font-black tracking-tight text-white">{stats ? stats.totalBookings : 0}</p>
                </div>
                <div className="w-9 h-9 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-lg text-sky-400">
                  <img src="./img/Header_Icon(7).png" alt="car" className="w-4" />
                </div>
              </div>
              <div className="text-[11px] font-medium text-emerald-400 flex items-center gap-1">
                <span>▲ 12.5%</span> <span className="text-gray-500">vs last week</span>
              </div>
            </div>

            {/* Metric 2 */}
            <div className="bg-[#01141C] border border-white/5 rounded-2xl p-4 flex flex-col justify-between space-y-3 shadow-lg">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Cars</span>
                  <p className="text-2xl font-black tracking-tight text-white">{stats ? stats.totalVehicles : 0}</p>
                </div>
                <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-lg text-cyan-400">
                  <img src="./img/Header_Icon(7).png" alt="car" className="w-4" />
                </div>
              </div>
              <div className="text-[11px] font-medium text-emerald-400 flex items-center gap-1">
                <span>▲ 3.2%</span> <span className="text-gray-500">vs last week</span>
              </div>
            </div>

            {/* Metric 3 */}
            <div className="bg-[#01141C] border border-white/5 rounded-2xl p-4 flex flex-col justify-between space-y-3 shadow-lg">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Customers</span>
                  <p className="text-2xl font-black tracking-tight text-white">{stats ? stats.totalUsers : 0}</p>
                </div>
                <div className="w-9 h-9 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-lg text-purple-400">
                  <img src="./img/Header_Icon(9).png" alt="customers" className="w-4" />
                </div>
              </div>
              <div className="text-[11px] font-medium text-emerald-400 flex items-center gap-1">
                <span>▲ 8.5%</span> <span className="text-gray-500">vs last week</span>
              </div>
            </div>

            {/* Metric 4 */}
            <div className="bg-[#01141C] border border-white/5 rounded-2xl p-4 flex flex-col justify-between space-y-3 shadow-lg">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Total Revenue</span>
                  <p className="text-2xl font-black tracking-tight text-white">
                    ₹{stats ? stats.totalRevenue.toLocaleString('en-IN') : 0}
                  </p>
                </div>
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-lg text-emerald-400">
                  <img src="./img/badge-indian-rupee.png" alt="rupee" className="w-4" onError={(e) => { (e.target as HTMLImageElement).src='https://img.icons8.com/material-sharp/24/ffffff/rupee.png'; }} />
                </div>
              </div>
              <div className="text-[11px] font-medium text-emerald-400 flex items-center gap-1">
                <span>▲ 15.6%</span> <span className="text-gray-500">vs last week</span>
              </div>
            </div>

            {/* Metric 5 */}
            <div className="bg-[#01141C] border border-white/5 rounded-2xl p-4 flex flex-col justify-between space-y-3 shadow-lg">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Today's Bookings</span>
                  <p className="text-2xl font-black tracking-tight text-white">{bookings.filter(b => b.status === 'Upcoming').length + 2}</p>
                </div>
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-lg text-amber-400">
                  <img src="./img/Header_Icon.png" alt="calendar" className="w-4" />
                </div>
              </div>
              <div className="text-[11px] font-medium text-emerald-400 flex items-center gap-1">
                <span>▲ 5.0%</span> <span className="text-gray-500">vs yesterday</span>
              </div>
            </div>

          </div>

          {/* MANAGE BOOKINGS GRID CONTAINER */}
          <div className="bg-[#01141C] rounded-2xl border border-white/5 overflow-hidden shadow-2xl flex flex-col">
            
            {/* Filter control header bar */}
            <div className="p-5 border-b border-white/5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <h4 className="text-base font-bold text-white tracking-wide">Manage Bookings</h4>
              <div className="flex items-center gap-3 self-end sm:self-center">
                <button
                  onClick={handleExport}
                  className="bg-white/5 hover:bg-white/10 text-gray-300 font-bold text-xs px-4 py-2.5 rounded-xl border border-white/5 transition-colors flex items-center gap-2"
                >
                  <img src="./img/arrow-down-to-line.png" alt="export" className="w-3" onError={(e) => { (e.target as HTMLImageElement).style.display='none'; }} /> Export
                </button>
                <button
                  onClick={() => setIsNewBookingModalOpen(true)}
                  className="bg-[#0082C4] hover:bg-[#0072ad] text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-colors flex items-center gap-2 shadow-md"
                >
                  <img src="./img/plus2.png" alt="add" className="w-3" onError={(e) => { (e.target as HTMLImageElement).style.display='none'; }} /> New Booking
                </button>
              </div>
            </div>

            {/* Filter inputs */}
            <div className="p-5 bg-black/10 border-b border-white/5 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3.5">
              
              <div className="relative xl:col-span-2">
                <span className="absolute inset-y-0 left-3.5 flex items-center text-gray-500 text-xs">
                  <img src="./img/search.png" alt="search" className="h-4 w-4" />
                </span>
                <input
                  type="text"
                  placeholder="Search by booking ID, customer or car..."
                  value={searchQuery}
                  onChange={(e) => { setSearchQuery(e.target.value); setCurrentPage(1); }}
                  className="w-full bg-[#050b16] border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-xs font-medium text-white placeholder-gray-500 focus:outline-none focus:border-[#0082C4]/80 transition-colors"
                />
              </div>

              <div>
                <select
                  value={statusFilter}
                  onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                  className="w-full bg-[#050b16] border border-white/10 rounded-xl py-2.5 px-3 text-xs font-medium text-gray-300 focus:outline-none focus:border-[#0082C4]/80 cursor-pointer"
                >
                  <option value="All Status">All Status</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Upcoming">Upcoming</option>
                  <option value="Completed">Completed</option>
                </select>
              </div>

              <div>
                <select
                  value={paymentFilter}
                  onChange={(e) => { setPaymentFilter(e.target.value); setCurrentPage(1); }}
                  className="w-full bg-[#050b16] border border-white/10 rounded-xl py-2.5 px-3 text-xs font-medium text-gray-300 focus:outline-none focus:border-[#0082C4]/80 cursor-pointer"
                >
                  <option value="All Payment Status">All Payment Status</option>
                  <option value="Paid">Paid</option>
                  <option value="Pending">Pending</option>
                </select>
              </div>

              <div className="relative">
                <input
                  type="date"
                  value={fromDate}
                  onChange={(e) => { setFromDate(e.target.value); setCurrentPage(1); }}
                  placeholder="From Date"
                  className="w-full bg-[#050b16] border border-white/10 rounded-xl py-2.5 px-3 text-xs font-medium text-gray-300 focus:outline-none focus:border-[#0082C4]/80"
                />
              </div>

              <div className="relative">
                <input
                  type="date"
                  value={toDate}
                  onChange={(e) => { setToDate(e.target.value); setCurrentPage(1); }}
                  placeholder="To Date"
                  className="w-full bg-[#050b16] border border-white/10 rounded-xl py-2.5 px-3 text-xs font-medium text-gray-300 focus:outline-none focus:border-[#0082C4]/80"
                />
              </div>

            </div>

            {/* TABULAR DATAGRID */}
            <div className="overflow-x-auto custom-scrollbar">
              <table className="w-full text-left border-collapse min-w-[1000px]">
                <thead>
                  <tr className="border-b border-white/5 bg-black/5 text-[11px] font-bold text-gray-400 uppercase tracking-wider">
                    <th className="py-4 px-6">Booking ID</th>
                    <th className="py-4 px-6">Customer</th>
                    <th className="py-4 px-6">Car</th>
                    <th className="py-4 px-6">Pickup Date</th>
                    <th className="py-4 px-6">Return Date</th>
                    <th className="py-4 px-6">Status</th>
                    <th className="py-4 px-6">Payment</th>
                    <th className="py-4 px-6">Total</th>
                    <th className="py-4 px-6 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs">
                  {paginatedBookings.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-8 text-center text-gray-500 font-medium">
                        No bookings found matching filters.
                      </td>
                    </tr>
                  ) : (
                    paginatedBookings.map((booking) => (
                      <tr key={booking.id} className="hover:bg-white/5 transition-colors">
                        <td className="py-4 px-6 font-mono font-bold text-gray-400">{booking.id}</td>
                        <td className="py-4 px-6">
                          <div className="font-bold text-white">{booking.customerName}</div>
                          <div className="text-[10px] text-gray-500 font-medium">{booking.customerEmail}</div>
                        </td>
                        <td className="py-2 px-6">
                          <div className="flex items-center gap-3">
                            <div className="w-16 h-12 overflow-hidden flex items-center justify-center bg-black/20 rounded">
                              <img
                                src={booking.carImage}
                                alt={booking.carName}
                                className="w-full h-full object-contain"
                                onError={(e) => {
                                  // Fallback mock car thumbnail
                                  (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=150&q=80';
                                }}
                              />
                            </div>
                            <div>
                              <div className="font-bold text-white">{booking.carName}</div>
                              <div className="text-[10px] text-gray-500 font-medium">{booking.carType}</div>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-gray-300 font-medium">
                          {booking.pickupDate}<br />
                          <span className="text-[10px] text-gray-500">{booking.pickupTime}</span>
                        </td>
                        <td className="py-4 px-6 text-gray-300 font-medium">
                          {booking.returnDate}<br />
                          <span className="text-[10px] text-gray-500">{booking.returnTime}</span>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border ${
                            booking.status === 'Confirmed'
                              ? 'bg-emerald-950/60 text-emerald-400 border-emerald-800/30'
                              : booking.status === 'Upcoming'
                              ? 'bg-indigo-950/60 text-indigo-400 border-indigo-800/30'
                              : 'bg-gray-950/60 text-gray-400 border-gray-800/30'
                          }`}>
                            {booking.status}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider border ${
                            booking.paymentStatus === 'Paid'
                              ? 'bg-sky-950/60 text-sky-400 border-sky-800/30'
                              : 'bg-amber-950/60 text-amber-400 border-amber-800/30'
                          }`}>
                            {booking.paymentStatus}
                          </span>
                        </td>
                        <td className="py-4 px-6 font-bold text-white text-sm">₹{booking.total}</td>
                        <td className="py-4 px-6 text-center relative">
                          <button
                            onClick={() => setActiveMenuId(activeMenuId === booking.id ? null : booking.id)}
                            className="text-gray-400 hover:text-white text-lg font-bold p-1 rounded hover:bg-white/5 transition-all w-8 h-8 focus:outline-none"
                          >
                            ⋮
                          </button>
                          
                          {/* Inline Action Dropdown Menu */}
                          {activeMenuId === booking.id && (
                            <div className="absolute right-12 top-2 mt-2 w-44 rounded-xl bg-[#01141C] border border-white/10 shadow-2xl z-30 py-1 font-sans text-left">
                              <button
                                onClick={() => handleUpdateStatus(booking.id, 'Confirmed')}
                                className="block w-full px-4 py-2 text-xs text-emerald-400 hover:bg-white/5 transition-all text-left"
                              >
                                Mark Confirmed
                              </button>
                              <button
                                onClick={() => handleUpdateStatus(booking.id, 'Completed')}
                                className="block w-full px-4 py-2 text-xs text-gray-400 hover:bg-white/5 transition-all text-left"
                              >
                                Mark Completed
                              </button>
                              <button
                                onClick={() => handleUpdatePayment(booking.id, 'Paid')}
                                className="block w-full px-4 py-2 text-xs text-sky-400 hover:bg-white/5 transition-all text-left"
                              >
                                Mark Paid
                              </button>
                              <button
                                onClick={() => handleUpdatePayment(booking.id, 'Pending')}
                                className="block w-full px-4 py-2 text-xs text-amber-400 hover:bg-white/5 transition-all text-left"
                              >
                                Mark Pending
                              </button>
                              <hr className="border-white/5 my-1" />
                              <button
                                onClick={() => handleDeleteBooking(booking.id)}
                                className="block w-full px-4 py-2 text-xs text-rose-400 hover:bg-rose-500/10 transition-all text-left"
                              >
                                Delete Booking
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* PAGINATION FOOTER */}
            <div className="p-4 bg-black/5 border-t border-white/5 flex items-center justify-between text-xs text-gray-400 font-medium">
              <span>Showing {filteredBookings.length === 0 ? 0 : (currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredBookings.length)} of {filteredBookings.length} entries</span>
              <div className="flex items-center gap-1">
                <button
                  onClick={() => setCurrentPage(p => Math.max(p - 1, 1))}
                  disabled={currentPage === 1}
                  className="p-2 rounded bg-white/5 hover:bg-white/10 text-gray-300 transition-all border border-white/5 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  ◀
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    onClick={() => setCurrentPage(p)}
                    className={`px-3 py-1.5 rounded transition-all font-bold ${currentPage === p ? 'bg-[#0082C4] text-white' : 'hover:bg-white/5 text-gray-400'}`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="p-2 rounded bg-white/5 hover:bg-white/10 text-gray-300 transition-all border border-white/5 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  ▶
                </button>
              </div>
            </div>

          </div>
        </div>
      </main>

      {/* ── NEW BOOKING MODAL DIALOG ── */}
      {isNewBookingModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#01141C] border border-white/10 rounded-2xl p-6 sm:p-8 space-y-6 shadow-2xl relative">
            <button
              onClick={() => setIsNewBookingModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white text-xl font-semibold focus:outline-none"
            >
              ✕
            </button>
            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-white">New Booking</h3>
              <p className="text-xs text-gray-400">Fill in booking metrics to append a record manually</p>
            </div>

            <form onSubmit={handleCreateBooking} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Customer Name</label>
                  <input
                    type="text"
                    required
                    value={newCustomerName}
                    onChange={(e) => setNewCustomerName(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#0082C4]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Customer Email</label>
                  <input
                    type="email"
                    required
                    value={newCustomerEmail}
                    onChange={(e) => setNewCustomerEmail(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#0082C4]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Car Name</label>
                  <input
                    type="text"
                    required
                    value={newCarName}
                    onChange={(e) => setNewCarName(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#0082C4]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Car Type</label>
                  <select
                    value={newCarType}
                    onChange={(e) => setNewCarType(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#0082C4]"
                  >
                    <option value="SUV">SUV</option>
                    <option value="Sedan">Sedan</option>
                    <option value="Luxury">Luxury</option>
                    <option value="Hatchback">Hatchback</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Pickup Date</label>
                  <input
                    type="date"
                    required
                    value={newPickupDate}
                    onChange={(e) => setNewPickupDate(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#0082C4]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Return Date</label>
                  <input
                    type="date"
                    required
                    value={newReturnDate}
                    onChange={(e) => setNewReturnDate(e.target.value)}
                    className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#0082C4]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block">Total Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={newTotal}
                  onChange={(e) => setNewTotal(e.target.value)}
                  className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-sm text-white focus:outline-none focus:border-[#0082C4]"
                />
              </div>

              <div className="pt-4 flex gap-4">
                <button
                  type="button"
                  onClick={() => setIsNewBookingModalOpen(false)}
                  className="flex-1 bg-white/5 hover:bg-white/10 text-white font-bold py-3.5 rounded-xl transition-all border border-white/10"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-[#0082C4] hover:bg-[#0072ad] text-white font-bold py-3.5 rounded-xl transition-all shadow-lg"
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AdminDashboard;
