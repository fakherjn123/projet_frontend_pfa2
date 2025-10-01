import React, { createContext, useContext, useState, ReactNode } from 'react';
import { CartItem, Car, Insurance } from '../types';

interface CartContextType {
  items: CartItem[];
  addToCart: (car: Car, insurance?: Insurance) => void;
  removeFromCart: (carId: string) => void;
  clearCart: () => void;
  getTotalPrice: () => number;
  getItemCount: () => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

interface CartProviderProps {
  children: ReactNode;
}

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>([]);

  const addToCart = (car: Car, insurance?: Insurance) => {
    setItems(prevItems => {
      const existingItem = prevItems.find(item => item.car._id === car._id);
      if (existingItem) {
        return prevItems.map(item =>
          item.car._id === car._id
            ? { ...item, insurance, quantity: item.quantity + 1 }
            : item
        );
      } else {
        return [...prevItems, { car, insurance, quantity: 1 }];
      }
    });
  };

  const removeFromCart = (carId: string) => {
    setItems(prevItems => prevItems.filter(item => item.car._id !== carId));
  };

  const clearCart = () => {
    setItems([]);
  };

  const getTotalPrice = () => {
    return items.reduce((total, item) => {
      const carPrice = item.car.price * item.quantity;
      const insurancePrice = item.insurance ? item.insurance.price * item.quantity : 0;
      return total + carPrice + insurancePrice;
    }, 0);
  };

  const getItemCount = () => {
    return items.reduce((count, item) => count + item.quantity, 0);
  };

  const value: CartContextType = {
    items,
    addToCart,
    removeFromCart,
    clearCart,
    getTotalPrice,
    getItemCount,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};