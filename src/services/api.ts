import axios from 'axios';
import { User, Car, Insurance, Contract, Payment } from '../types';

const API_BASE_URL = 'http://localhost:5001';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// User API
export const userAPI = {
  getAllUsers: (): Promise<User[]> => 
    api.get('/users/getAllUsers').then(res => res.data),
  
  getUserById: (id: string): Promise<User> => 
    api.get(`/users/getUserById/${id}`).then(res => res.data),
  
  register: (userData: any): Promise<User> => 
    api.post('/users/addClient', userData).then(res => res.data),
  
  login: (credentials: { email: string; password: string }): Promise<{ user: User; token: string }> => 
    api.post('/users/login', credentials).then(res => res.data),
  
  logout: (): Promise<void> => 
    api.post('/users/logout').then(res => res.data),
  
  searchUsers: (username: string): Promise<User[]> => 
    api.get(`/users/searchUsersByUsername?username=${username}`).then(res => res.data),
};

// Insurance API
export const insuranceAPI = {
  getAllInsurances: (): Promise<Insurance[]> => 
    api.get('/assurances/getAllassurances').then(res => res.data),
  
  getInsuranceById: (id: string): Promise<Insurance> => 
    api.get(`/assurances/getassuranceById/${id}`).then(res => res.data),
  
  createInsurance: (insuranceData: Partial<Insurance>): Promise<Insurance> => 
    api.post('/assurances/createassurance', insuranceData).then(res => res.data),
};

// Contract API
export const contractAPI = {
  getAllContracts: (): Promise<Contract[]> => 
    api.get('/contrats/getAllContrat').then(res => res.data),
  
  getContractById: (id: string): Promise<Contract> => 
    api.get(`/contrats/getContratById/${id}`).then(res => res.data),
  
  createContract: (contractData: Partial<Contract>): Promise<Contract> => 
    api.post('/contrats/createContrat', contractData).then(res => res.data),
  
  updateContract: (id: string, contractData: Partial<Contract>): Promise<Contract> => 
    api.put(`/contrats/updateContrat/${id}`, contractData).then(res => res.data),
};

// Payment API
export const paymentAPI = {
  getAllPayments: (): Promise<Payment[]> => 
    api.get('/paiements/getAllPaiements').then(res => res.data),
  
  createPayment: (paymentData: Partial<Payment>): Promise<Payment> => 
    api.post('/paiements/createPaiement', paymentData).then(res => res.data),
};

// Mock Car API (since cars endpoint doesn't exist in backend)
export const carAPI = {
  getAllCars: (): Promise<Car[]> => {
    // Mock data since the backend doesn't have car endpoints yet
    return Promise.resolve([
      {
        _id: '1',
        name: 'Mercedes -Benz C-Class',
        brand: 'Mercedes',
        model: '3 Series',
        year: 2023,
        price: 45000,
        description: 'Luxury sedan with premium features and excellent performance.',
        image: 'https://images.pexels.com/photos/112460/pexels-photo-112460.jpeg',
        mileage: 15000,
        fuelType: 'petrol',
        transmission: 'automatic',
        bodyType: 'sedan',
        color: 'Black',
        features: ['GPS Navigation', 'Heated Seats', 'Sunroof', 'Premium Audio'],
        isAvailable: true,
      },
      {
        _id: '2',
        name: 'Range Rover Evoke',
        brand: 'Range Rover',
        model: 'C-Class',
        year: 2022,
        price: 52000,
        description: 'Elegant and powerful luxury sedan with advanced technology.',
        image: 'https://images.pexels.com/photos/116675/pexels-photo-116675.jpeg',
        mileage: 8000,
        fuelType: 'petrol',
        transmission: 'automatic',
        bodyType: 'sedan',
        color: 'White',
        features: ['Adaptive Cruise Control', 'Leather Seats', 'Wireless Charging', 'Premium Sound'],
        isAvailable: true,
      },
      {
        _id: '3',
        name: 'jeep',
        brand: 'jeep',
        model: 'A4',
        year: 2023,
        price: 48000,
        description: 'Sporty luxury sedan with all-wheel drive and premium interior.',
        image: 'https://images.pexels.com/photos/1638459/pexels-photo-1638459.jpeg',
        mileage: 12000,
        fuelType: 'petrol',
        transmission: 'automatic',
        bodyType: 'sedan',
        color: 'Silver',
        features: ['All-Wheel Drive', 'Virtual Cockpit', 'Sport Seats', 'Bang & Olufsen Audio'],
        isAvailable: true,
      },
      {
        _id: '4',
        name: 'Audi A4',
        brand: 'Audi',
        model: 'Model 3',
        year: 2023,
        price: 55000,
        description: 'Electric luxury sedan with autopilot and cutting-edge technology.',
        image: 'https://images.pexels.com/photos/1719648/pexels-photo-1719648.jpeg',
        mileage: 5000,
        fuelType: 'electric',
        transmission: 'automatic',
        bodyType: 'sedan',
        color: 'Red',
        features: ['Autopilot', 'Supercharging', 'Over-the-air Updates', 'Glass Roof'],
        isAvailable: true,
      },
      {
        _id: '5',
        name: 'Porsche Cayenne',
        brand: 'Porsche',
        model: 'Cayenne',
        year: 2022,
        price: 75000,
        description: 'Luxury SUV with sports car performance and premium amenities.',
        image: 'https://images.pexels.com/photos/919073/pexels-photo-919073.jpeg',
        mileage: 18000,
        fuelType: 'petrol',
        transmission: 'automatic',
        bodyType: 'suv',
        color: 'Blue',
        features: ['Sport Chrono', 'Air Suspension', 'Panoramic Roof', 'Bose Sound System'],
        isAvailable: true,
      },
      {
        _id: '6',
        name: 'BMW M5',
        brand: 'BMW',
        model: 'Range Rover Evoque',
        year: 2023,
        price: 42000,
        description: 'Compact luxury SUV with distinctive design and off-road capability.',
        image: 'https://www.autoscout24.fr/cms-content-assets/2X1sGqYig1KBitfkp4C1pw-6decc81794dc670a7a1934d7e81adf62-bmw-m5-cs-l-01-1100.jpg',
        mileage: 7000,
        fuelType: 'petrol',
        transmission: 'automatic',
        bodyType: 'suv',
        color: 'Gray',
        features: ['Terrain Response', 'Meridian Audio', 'ClearSight Mirror', 'Configurable Ambient Lighting'],
        isAvailable: true,
      },
    ]);
  },
  
  getCarById: (id: string): Promise<Car | undefined> => {
    return carAPI.getAllCars().then(cars => cars.find(car => car._id === id));
  },
  
  searchCars: (query: string): Promise<Car[]> => {
    return carAPI.getAllCars().then(cars => 
      cars.filter(car => 
        car.name.toLowerCase().includes(query.toLowerCase()) ||
        car.brand.toLowerCase().includes(query.toLowerCase()) ||
        car.model.toLowerCase().includes(query.toLowerCase())
      )
    );
  },
};