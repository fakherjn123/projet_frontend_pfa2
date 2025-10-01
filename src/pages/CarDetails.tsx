import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Fuel, Gauge, Calendar, Palette, Cog, ShoppingCart, Shield } from 'lucide-react';
import { Car, Insurance } from '../types';
import { carAPI, insuranceAPI } from '../services/api';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

const CarDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [car, setCar] = useState<Car | null>(null);
  const [insurances, setInsurances] = useState<Insurance[]>([]);
  const [selectedInsurance, setSelectedInsurance] = useState<Insurance | null>(null);
  const [loading, setLoading] = useState(true);
  const [insuranceLoading, setInsuranceLoading] = useState(false);
  
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    const fetchCarDetails = async () => {
      if (!id) return;
      
      try {
        const carData = await carAPI.getCarById(id);
        setCar(carData || null);
      } catch (error) {
        console.error('Error fetching car details:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCarDetails();
  }, [id]);

  useEffect(() => {
    const fetchInsurances = async () => {
      setInsuranceLoading(true);
      try {
        const insuranceData = await insuranceAPI.getAllInsurances();
        // Ensure insuranceData is an array
        if (Array.isArray(insuranceData)) {
          setInsurances(insuranceData);
        } else {
          // If the API returns an object with data property, adjust accordingly
          setInsurances([]);
        }
      } catch (error) {
        console.error('Error fetching insurances:', error);
        // Mock insurance data if API fails
        const mockInsurances: Insurance[] = [
          {
            _id: '1',
            type: 'Basic Coverage',
            provider: 'AutoInsure Pro',
            coverage: 'Liability, Collision, Comprehensive',
            price: 1200,
            duration: '12 months',
            description: 'Essential protection for your vehicle with comprehensive coverage.',
          },
          {
            _id: '2',
            type: 'Premium Coverage',
            provider: 'AutoInsure Pro',
            coverage: 'Full Coverage + Extended Warranty',
            price: 2400,
            duration: '12 months',
            description: 'Complete protection with extended warranty and premium benefits.',
          },
          {
            _id: '3',
            type: 'Luxury Coverage',
            provider: 'Elite Insurance',
            coverage: 'All-Inclusive + Concierge Service',
            price: 3600,
            duration: '12 months',
            description: 'Ultimate protection with luxury benefits and concierge service.',
          },
        ];
        setInsurances(mockInsurances);
      } finally {
        setInsuranceLoading(false);
      }
    };

    fetchInsurances();
  }, []);

  const handleAddToCart = () => {
    if (car && isAuthenticated) {
      addToCart(car, selectedInsurance || undefined);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(price);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse">
            <div className="bg-gray-200 h-96 rounded-lg mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="space-y-4">
                <div className="bg-gray-200 h-8 rounded"></div>
                <div className="bg-gray-200 h-6 rounded"></div>
                <div className="bg-gray-200 h-20 rounded"></div>
              </div>
              <div className="bg-gray-200 h-64 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!car) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Car not found</h1>
          <Link
            to="/cars"
            className="text-blue-600 hover:text-blue-700 inline-flex items-center"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Cars
          </Link>
        </div>
      </div>
    );
  }

  const totalPrice = car.price + (selectedInsurance?.price || 0);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Back Button */}
        <Link
          to="/cars"
          className="inline-flex items-center text-blue-600 hover:text-blue-700 mb-6"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Cars
        </Link>

        {/* Car Image */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden mb-8">
          <img
            src={car.image}
            alt={car.name}
            className="w-full h-96 object-cover"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Car Details */}
          <div className="lg:col-span-2 space-y-8">
            {/* Basic Info */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <div className="flex flex-col sm:flex-row justify-between items-start mb-4">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{car.name}</h1>
                  <div className="flex items-center space-x-4 text-gray-600">
                    <span className="text-lg">{car.brand} • {car.model}</span>
                    <span className="text-lg">{car.year}</span>
                  </div>
                </div>
                <div className="text-right mt-4 sm:mt-0">
                  <p className="text-4xl font-bold text-blue-600">{formatPrice(car.price)}</p>
                  {!car.isAvailable && (
                    <p className="text-red-500 font-semibold">Currently Unavailable</p>
                  )}
                </div>
              </div>
              <p className="text-gray-700 text-lg leading-relaxed">{car.description}</p>
            </div>

            {/* Specifications */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Specifications</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
                <div className="flex items-center space-x-3">
                  <Gauge className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Mileage</p>
                    <p className="font-semibold">{car.mileage.toLocaleString()} km</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Fuel className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Fuel Type</p>
                    <p className="font-semibold capitalize">{car.fuelType}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Cog className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Transmission</p>
                    <p className="font-semibold capitalize">{car.transmission}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Calendar className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Body Type</p>
                    <p className="font-semibold capitalize">{car.bodyType}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <Palette className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-500">Color</p>
                    <p className="font-semibold">{car.color}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Features */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Features & Equipment</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {car.features && car.features.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Insurance Options */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
                <Shield className="h-5 w-5 mr-2 text-blue-600" />
                Insurance Options
              </h3>
              
              {insuranceLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="bg-gray-200 h-16 rounded animate-pulse"></div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="border rounded-lg p-3">
                    <label className="flex items-start cursor-pointer">
                      <input
                        type="radio"
                        name="insurance"
                        value=""
                        checked={!selectedInsurance}
                        onChange={() => setSelectedInsurance(null)}
                        className="mt-1 mr-3"
                      />
                      <div>
                        <p className="font-semibold">No Insurance</p>
                        <p className="text-sm text-gray-600">Purchase without insurance</p>
                        <p className="text-green-600 font-semibold">Free</p>
                      </div>
                    </label>
                  </div>
                  
                  {Array.isArray(insurances) && insurances.map((insurance) => (
                    <div key={insurance._id} className="border rounded-lg p-3">
                      <label className="flex items-start cursor-pointer">
                        <input
                          type="radio"
                          name="insurance"
                          value={insurance._id}
                          checked={selectedInsurance?._id === insurance._id}
                          onChange={() => setSelectedInsurance(insurance)}
                          className="mt-1 mr-3"
                        />
                        <div className="flex-1">
                          <div className="flex justify-between items-start mb-1">
                            <p className="font-semibold">{insurance.type}</p>
                            <p className="text-blue-600 font-bold">{formatPrice(insurance.price)}</p>
                          </div>
                          <p className="text-sm text-gray-600 mb-1">{insurance.provider}</p>
                          <p className="text-xs text-gray-500">{insurance.description}</p>
                          <p className="text-xs text-gray-500 mt-1">Duration: {insurance.duration}</p>
                        </div>
                      </label>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Price Summary & Purchase */}
            <div className="bg-white rounded-lg shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Price Summary</h3>
              
              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span>Vehicle Price:</span>
                  <span className="font-semibold">{formatPrice(car.price)}</span>
                </div>
                
                {selectedInsurance && (
                  <div className="flex justify-between">
                    <span>Insurance ({selectedInsurance.type}):</span>
                    <span className="font-semibold">{formatPrice(selectedInsurance.price)}</span>
                  </div>
                )}
                
                <hr className="my-2" />
                
                <div className="flex justify-between text-lg font-bold text-blue-600">
                  <span>Total:</span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
              </div>

              {isAuthenticated ? (
                car.isAvailable ? (
                  <button
                    onClick={handleAddToCart}
                    className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors flex items-center justify-center"
                  >
                    <ShoppingCart className="h-5 w-5 mr-2" />
                    Add to Cart
                  </button>
                ) : (
                  <button
                    disabled
                    className="w-full bg-gray-300 text-gray-500 py-3 rounded-lg font-semibold cursor-not-allowed"
                  >
                    Currently Unavailable
                  </button>
                )
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-gray-600 text-center">
                    Please log in to purchase this vehicle
                  </p>
                  <Link
                    to="/login"
                    className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors block text-center"
                  >
                    Login to Purchase
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CarDetails;