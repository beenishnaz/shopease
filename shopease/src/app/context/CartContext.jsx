
"use client";

import { createContext, useState, useCallback } from "react";

export const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);

 
const addToCart = useCallback((product) => {
  setCartItems((prev) => {
    const existingProduct = prev.find(
      (item) => item.id === product.id
    );

    if (existingProduct) {
      return prev.map((item) =>
        item.id === product.id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      );
    }

    return [...prev, { ...product, quantity: 1 }];
  });
}, []);


  const removeFromCart = useCallback((indexToRemove) => {
    setCartItems((prev) =>
      prev.filter((item, index) => index !== indexToRemove)
    );
  }, []);

  const cartCount = cartItems.length;

const totalPrice = cartItems.reduce((total, product) => {
  return total + product.price * product .quantity;
}, 0);


const increaseQuantity = useCallback((productId) => {
  setCartItems((prev) =>
    prev.map((item) =>
      item.id === productId
        ? { ...item, quantity: item.quantity + 1 }
        : item
    )
  );
}, []);

const decreaseQuantity = useCallback((productId) => {
  setCartItems((prev) =>
    prev
      .map((item) =>
        item.id === productId
          ? { ...item, quantity: item.quantity - 1 }
          : item
      )
      .filter((item) => item.quantity > 0)
  );
}, []);

  return (
    <CartContext.Provider
      value={{ cartItems, cartCount,totalPrice,increaseQuantity,
decreaseQuantity, addToCart, removeFromCart }}
    >
      {children}
    </CartContext.Provider>
  );
}
