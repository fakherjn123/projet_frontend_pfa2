export interface Car {
  _id: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  price: number;
  description: string;
  image: string;
  mileage: number;
  fuelType: 'petrol' | 'diesel' | 'electric' | 'hybrid';
  transmission: 'manual' | 'automatic';
  bodyType: string;
  color: string;
  features: string[];
  isAvailable: boolean;
  sellerId?: string;
}

export interface User {
  _id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  phone?: string;
  address?: string;
  role: 'client' | 'admin';
  createdAt: string;
}

export interface Insurance {
  _id: string;
  type: string;
  provider: string;
  coverage: string;
  price: number;
  duration: string;
  description: string;
}

export interface Contract {
  _id: string;
  carId: string;
  buyerId: string;
  sellerId: string;
  price: number;
  insuranceId?: string;
  status: 'pending' | 'active' | 'completed' | 'cancelled';
  createdAt: string;
  terms: string;
}

export interface Payment {
  _id: string;
  contractId: string;
  amount: number;
  method: 'card' | 'bank_transfer' | 'cash';
  status: 'pending' | 'completed' | 'failed';
  createdAt: string;
}

export interface CartItem {
  car: Car;
  insurance?: Insurance;
  quantity: number;
}