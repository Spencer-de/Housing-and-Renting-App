export interface Property {
  id: number;
  title: string;
  location: string;
  price: number;
  rating: number;
  bedrooms: number;
  bathrooms: number;
  area: number;
  image: string;
  featured?: boolean;
}

export const featuredProperties: Property[] = [
  {
    id: 1,
    title: 'Modern Apartment in Downtown',
    location: 'Downtown, City Center',
    price: 1200,
    rating: 4.8,
    bedrooms: 2,
    bathrooms: 2,
    area: 850,
    image: 'https://images.pexels.com/photos/1396122/pexels-photo-1396122.jpeg?auto=compress&cs=tinysrgb&w=800',
    featured: true,
  },
  {
    id: 2,
    title: 'Cozy Studio Near University',
    location: 'University District',
    price: 800,
    rating: 4.6,
    bedrooms: 1,
    bathrooms: 1,
    area: 450,
    image: 'https://images.pexels.com/photos/106399/pexels-photo-106399.jpeg?auto=compress&cs=tinysrgb&w=800',
    featured: true,
  },
  {
    id: 3,
    title: 'Luxury Penthouse with View',
    location: 'Skyline District',
    price: 2500,
    rating: 4.9,
    bedrooms: 3,
    bathrooms: 3,
    area: 1200,
    image: 'https://images.pexels.com/photos/1115804/pexels-photo-1115804.jpeg?auto=compress&cs=tinysrgb&w=800',
    featured: true,
  },
  {
    id: 4,
    title: 'Charming House with Garden',
    location: 'Riverside',
    price: 1800,
    rating: 4.7,
    bedrooms: 3,
    bathrooms: 2,
    area: 1100,
    image: 'https://images.pexels.com/photos/1396132/pexels-photo-1396132.jpeg?auto=compress&cs=tinysrgb&w=800',
    featured: false,
  },
  {
    id: 5,
    title: 'Contemporary Loft',
    location: 'Arts District',
    price: 1600,
    rating: 4.5,
    bedrooms: 2,
    bathrooms: 1,
    area: 900,
    image: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=800',
    featured: false,
  },
];

export const categories = [
  { id: 1, name: 'Apartment', icon: 'building' },
  { id: 2, name: 'House', icon: 'home' },
  { id: 3, name: 'Studio', icon: 'square' },
  { id: 4, name: 'Condo', icon: 'building-2' },
];