import { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import axios from "axios"; // UPDATED: axios instead of fetch

// IMPORTANT: use the same base URL your login page already uses
const API_URL = import.meta.env.VITE_API_URL;

export type CartItem = {
  productId: number;
  name: string;
  price: number; // comes from the database, for display only
  quantity: number;
};

type CartContextType = {
  items: CartItem[];
  loading: boolean;
  addToCart: (product: { id: number }) => Promise<void>;
  removeFromCart: (productId: number) => Promise<void>;
  updateQuantity: (productId: number, quantity: number) => Promise<void>;
  clearCart: () => Promise<void>; // empties the cart in the database too
  loadCart: () => Promise<void>; // call after login
  resetCart: () => void; // call on logout (clears memory only, database cart is kept)
  itemCount: number;
  subtotal: number;
};

const CartContext = createContext<CartContextType | null>(null);

// UPDATED: sends a request to the backend with axios and the user's token.
// axios throws an error by itself when the server answers 4xx or 5xx,
// and it turns the body into JSON for us.
async function cartRequest(
  method: "get" | "post" | "patch" | "delete",
  path: string,
  data?: unknown
) {
  const token = localStorage.getItem("token");
  const response = await axios.request<{ items: CartItem[] }>({
    method,
    url: `${API_URL}/cart${path}`,
    data,
    headers: { Authorization: `Bearer ${token}` },
  });
  return response.data;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  // UPDATED: starts as true when the user is logged in, so pages like checkout
  // wait for the cart to load after a refresh instead of thinking it is empty
  const [loading, setLoading] = useState(() => !!localStorage.getItem("token"));

  // get this user's cart from the database
  const loadCart = useCallback(async () => {
    if (!localStorage.getItem("token")) {
      setItems([]);
      return;
    }
    setLoading(true);
    try {
      const data = await cartRequest("get", ""); // UPDATED
      setItems(data.items);
    } catch (error) {
      console.error(error);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // when the app starts, load the cart if the user is already logged in
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadCart();
  }, [loadCart]);

  const addToCart = async (product: { id: number }) => {
    try {
      const data = await cartRequest("post", "/items", {
        productId: product.id,
        quantity: 1,
      }); // UPDATED
      setItems(data.items);
    } catch (error) {
      console.error(error);
    }
  };

  const removeFromCart = async (productId: number) => {
    try {
      const data = await cartRequest("delete", `/items/${productId}`); // UPDATED
      setItems(data.items);
    } catch (error) {
      console.error(error);
    }
  };

  const updateQuantity = async (productId: number, quantity: number) => {
    try {
      const data = await cartRequest("patch", `/items/${productId}`, { quantity }); // UPDATED
      setItems(data.items);
    } catch (error) {
      console.error(error);
    }
  };

  const clearCart = async () => {
    try {
      const data = await cartRequest("delete", ""); // UPDATED
      setItems(data.items);
    } catch (error) {
      console.error(error);
    }
  };

  // logout: empty the screen only. The cart stays saved in the database.
  const resetCart = () => setItems([]);

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        loading,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        loadCart,
        resetCart,
        itemCount,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside <CartProvider>");
  return context;
}