export interface Car {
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

export interface Review {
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

export const LOCATIONS_DATA = [
  'Kolkata, WestBengal',
  'Mumbai, Maharashtra',
  'Delhi, NCR',
  'Bangalore, Karnataka',
  'Chennai, Tamil Nadu',
];

export const BRANDS_DATA = [
  { name: 'Toyota', logo: './img/Toyota_logo.png', cars: '20+ Cars Available', carImg: './img/toyota_car.png' },
  { name: 'Ford', logo: './img/ford_logo.png', cars: '18+ Cars Available', carImg: './img/ford_car.png' },
  { name: 'Tesla', logo: './img/tesla_logo.png', cars: '12+ Cars Available', carImg: './img/tesla_car.png' },
  { name: 'BMW', logo: './img/BMW_logo.png', cars: '15+ Cars Available', carImg: './img/bmw_car.png' },
  { name: 'KIA', logo: './img/kia_logo.png', cars: '16+ Cars Available', carImg: './img/kia_car.png' },
];

export const CARS_DATA: Car[] = [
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

export const MAP_CARS = {
  swift: { name: 'Maruti Suzuki Swift', image: './img/Rectangle8.png', status: 'Available', distance: '0.4 km away' },
  nexon: { name: 'Tata Nexon', image: './img/card.png', status: 'Available', distance: '1.2 km away' },
  honda: { name: 'Honda City', image: './img/card(2).png', status: 'Available', distance: '2.1 km away' },
  creta: { name: 'Hyundai Creta', image: './img/card.png', status: 'Available', distance: '1.8 km away' },
  altroz: { name: 'Tata Altroz', image: './img/card.png', status: 'Available', distance: '0.9 km away' },
};

export const INITIAL_REVIEWS: Review[] = [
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
];
