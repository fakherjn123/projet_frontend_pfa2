import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Minus, Plus, Trash2, ShoppingCart, CreditCard, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { contractAPI, paymentAPI } from '../services/api';

const Cart: React.FC = () => {
  const { items, removeFromCart, clearCart, getTotalPrice } = useCart();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'checkout' | 'success'>('cart');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const handleCheckout = () => {
    if (items.length > 0) {
      setError('');
      setCheckoutStep('checkout');
    }
  };

  const handleConfirmPurchase = async () => {
    if (!user) {
      setError('You must be logged in to complete the purchase');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const createdContracts = [];
      
      // Create contracts for each car in the cart
      for (const item of items) {
        try {
          // Calculate dates (example: 7 days rental period)
          const startDate = new Date();
          const endDate = new Date();
          endDate.setDate(endDate.getDate() + 7);

          const contractData = {
            client: user._id,
            voiture: item.car._id,
            dateDebut: startDate.toISOString().split('T')[0],
            dateFin: endDate.toISOString().split('T')[0],
            type: 'vente',  // Valid values: 'vente' or 'location'
            statut: 'en cours',  // Valid values: 'en cours', 'terminé', 'annulé'
          };

          console.log('Creating contract with data:', JSON.stringify(contractData, null, 2));
          const contract = await contractAPI.createContract(contractData);
          createdContracts.push(contract);

          // Create payment record
          const paymentData = {
  contrat: contract._id,
  montant: item.car.price + (item.insurance?.price || 0),
  mode: 'carte',
  statut: 'payé',
};

          console.log('Creating payment:', paymentData);
          await paymentAPI.createPayment(paymentData);
        } catch (itemError: any) {
          console.error(`Error processing ${item.car.name}:`, itemError);
          throw new Error(`Failed to process ${item.car.name}: ${itemError.response?.data?.message || itemError.message}`);
        }
      }

      clearCart();
      setCheckoutStep('success');
    } catch (error: any) {
      console.error('Checkout error:', error);
      
      let errorMessage = 'There was an error processing your order. ';
      
      if (error.response) {
        // Server responded with error
        errorMessage += error.response.data?.message || `Server error: ${error.response.status}`;
      } else if (error.request) {
        // Request made but no response
        errorMessage += 'Unable to connect to the server. Please check if the backend is running.';
      } else {
        // Other errors
        errorMessage += error.message || 'Please try again.';
      }
      
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  if (checkoutStep === 'success') {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <CreditCard className="h-8 w-8 text-green-600" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900 mb-4">
              Order Successful!
            </h1>
            <p className="text-gray-600 mb-6">
              Thank you for your purchase. Your order has been processed successfully.
              You will receive a confirmation email shortly.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/orders"
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                View Orders
              </Link>
              <Link
                to="/cars"
                className="bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (checkoutStep === 'checkout') {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => {
              setCheckoutStep('cart');
              setError('');
            }}
            className="flex items-center text-blue-600 hover:text-blue-700 mb-6"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Cart
          </button>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Checkout</h1>
            
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4 flex items-start">
                <AlertCircle className="h-5 w-5 text-red-600 mr-3 flex-shrink-0 mt-0.5" />
                <div>
                  <h3 className="text-sm font-medium text-red-800 mb-1">Error</h3>
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            )}
            
            {/* Order Summary */}
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
              <div className="space-y-4">
                {items.map((item) => (
                  <div key={item.car._id} className="flex justify-between items-center py-2 border-b">
                    <div>
                      <p className="font-medium">{item.car.name}</p>
                      {item.insurance && (
                        <p className="text-sm text-gray-600">+ {item.insurance.type}</p>
                      )}
                    </div>
                    <p className="font-semibold">
                      {formatPrice(item.car.price + (item.insurance?.price || 0))}
                    </p>
                  </div>
                ))}
                
                <div className="flex justify-between items-center pt-4 text-lg font-bold text-blue-600">
                  <span>Total:</span>
                  <span>{formatPrice(getTotalPrice())}</span>
                </div>
              </div>
            </div>

            {/* Payment Information */}
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Payment Information</h2>
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <p className="text-blue-800">
                  <strong>Demo Mode:</strong> This is a demonstration. No actual payment will be processed.
                  In a real implementation, you would integrate with a payment provider like Stripe.
                </p>
              </div>
            </div>

            {/* Confirm Purchase */}
            <button
              onClick={handleConfirmPurchase}
              disabled={loading}
              className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
            >
              {loading ? (
                'Processing...'
              ) : (
                <>
                  <CreditCard className="h-5 w-5 mr-2" />
                  Confirm Purchase ({formatPrice(getTotalPrice())})
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <ShoppingCart className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-900 mb-4">Your Cart is Empty</h1>
            <p className="text-gray-600 mb-6">
              Looks like you haven't added any cars to your cart yet.
            </p>
            <Link
              to="/cars"
              className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors inline-block"
            >
              Browse Cars
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center mb-6">
          <Link
            to="/cars"
            className="flex items-center text-blue-600 hover:text-blue-700 mr-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Continue Shopping
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">
            Shopping Cart ({items.length} item{items.length !== 1 ? 's' : ''})
          </h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div key={item.car._id} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex flex-col sm:flex-row">
                  <div className="flex-shrink-0 mb-4 sm:mb-0 sm:mr-6">
                    <img
                      src={item.car.image}
                      alt={item.car.name}
                      className="w-full sm:w-32 h-32 object-cover rounded-lg"
                    />
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {item.car.name}
                      </h3>
                      <button
                        onClick={() => removeFromCart(item.car._id)}
                        className="text-red-500 hover:text-red-700 p-1"
                        title="Remove from cart"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                    
                    <p className="text-gray-600 mb-2">
                      {item.car.year} • {item.car.brand} • {item.car.mileage.toLocaleString()} km
                    </p>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-700">Vehicle Price:</span>
                        <span className="font-semibold">{formatPrice(item.car.price)}</span>
                      </div>
                      
                      {item.insurance && (
                        <div className="flex justify-between items-center">
                          <span className="text-gray-700">
                            Insurance ({item.insurance.type}):
                          </span>
                          <span className="font-semibold">{formatPrice(item.insurance.price)}</span>
                        </div>
                      )}
                      
                      <div className="flex justify-between items-center pt-2 border-t">
                        <span className="font-semibold text-gray-900">Total:</span>
                        <span className="font-bold text-blue-600">
                          {formatPrice(item.car.price + (item.insurance?.price || 0))}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-24">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Order Summary</h2>
              
              <div className="space-y-2 mb-4">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>{formatPrice(getTotalPrice())}</span>
                </div>
                <div className="flex justify-between">
                  <span>Tax:</span>
                  <span>Calculated at checkout</span>
                </div>
                <hr className="my-2" />
                <div className="flex justify-between font-bold text-lg text-blue-600">
                  <span>Total:</span>
                  <span>{formatPrice(getTotalPrice())}</span>
                </div>
              </div>

              <button
                onClick={handleCheckout}
                className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors mb-3"
              >
                Proceed to Checkout
              </button>
              
              <button
                onClick={clearCart}
                className="w-full bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Clear Cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;