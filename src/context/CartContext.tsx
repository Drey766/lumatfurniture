"use client";

import {
  createContext,
  useContext,
  useReducer,
  useEffect,
  type ReactNode,
} from "react";
import type { CartState, CartAction, CartItem } from "@/types";

// ── Reducer — pure function, handles all cart mutations ────────────────
function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case "ADD": {
      const existing = state.items.findIndex(
        (i) => i.product.slug === action.item.product.slug
      );
      if (existing >= 0) {
        // Increment quantity if product already in cart
        const items = [...state.items];
        items[existing] = {
          ...items[existing],
          quantity: items[existing].quantity + action.item.quantity,
        };
        return { ...state, items };
      }
      return { ...state, items: [...state.items, action.item] };
    }

    case "REMOVE":
      return {
        ...state,
        items: state.items.filter((i) => i.product.slug !== action.slug),
      };

    case "UPDATE_QTY": {
      if (action.quantity <= 0) {
        return {
          ...state,
          items: state.items.filter((i) => i.product.slug !== action.slug),
        };
      }
      return {
        ...state,
        items: state.items.map((i) =>
          i.product.slug === action.slug
            ? { ...i, quantity: action.quantity }
            : i
        ),
      };
    }

    case "CLEAR":
      return { ...state, items: [] };

    case "TOGGLE_CART":
      return { ...state, isOpen: !state.isOpen };

    default:
      return state;
  }
}

// ── Context ────────────────────────────────────────────────────────────
interface CartContextValue {
  state: CartState;
  dispatch: React.Dispatch<CartAction>;
  addItem: (item: CartItem) => void;
  removeItem: (slug: string) => void;
  updateQty: (slug: string, quantity: number) => void;
  clearCart: () => void;
  toggleCart: () => void;
  itemCount: number;
  subtotal: number;
}

const CartContext = createContext<CartContextValue | null>(null);

const STORAGE_KEY = "lumat_cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, {
    items: [],
    isOpen: false,
  });

  // Hydrate from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        parsed.forEach((item) =>
          dispatch({ type: "ADD", item })
        );
      }
    } catch {
      // Ignore parse errors — start with empty cart
    }
  }, []);

  // Persist items to localStorage whenever they change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
  }, [state.items]);

  const addItem = (item: CartItem) => dispatch({ type: "ADD", item });
  const removeItem = (slug: string) => dispatch({ type: "REMOVE", slug });
  const updateQty = (slug: string, quantity: number) =>
    dispatch({ type: "UPDATE_QTY", slug, quantity });
  const clearCart = () => dispatch({ type: "CLEAR" });
  const toggleCart = () => dispatch({ type: "TOGGLE_CART" });

  // Derived totals
  const itemCount = state.items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = state.items.reduce(
    (sum, i) => sum + i.product.price * i.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{ state, dispatch, addItem, removeItem, updateQty, clearCart, toggleCart, itemCount, subtotal }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
