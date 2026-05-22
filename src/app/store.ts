import { create } from 'zustand';
import { products as initialProducts } from './data/products';
import { Product } from './context/CartContext';
import { v4 as uuidv4 } from 'uuid';

export type UserRole = 'guest' | 'user' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  password?: string;
  role: UserRole;
}

export interface Reservation {
  id: string;
  date: string;
  time: string;
  organization: string;
  address: string;
  reference: string;
  status: 'pending' | 'confirmed';
  items: any[];
  total: number;
  userId?: string;
  guestName?: string;
  guestPhone?: string;
}

interface AppState {
  user: User | null;
  users: User[];
  products: Product[];
  categories: string[];
  reservations: Reservation[];
  
  // Auth
  login: (user: User) => void;
  logout: () => void;
  register: (user: Omit<User, 'id' | 'role'>) => void;
  updateProfile: (data: Partial<User>) => void;
  
  // Categories Admin
  addCategory: (category: string) => void;
  updateCategory: (oldName: string, newName: string) => void;
  deleteCategory: (name: string) => void;
  
  // Products Admin
  addProduct: (product: Omit<Product, 'id'>) => void;
  updateProduct: (id: string, product: Partial<Product>) => void;
  deleteProduct: (id: string) => void;
  
  // Reservations
  addReservation: (reservation: Omit<Reservation, 'id'>) => void;
  updateReservationStatus: (id: string, status: Reservation['status']) => void;
}

export const useAppStore = create<AppState>((set) => ({
  user: null,
  users: [
    { id: '1', name: 'Admin', email: 'admin@lecheymiel.com', password: 'admin', role: 'admin' },
    { id: '2', name: 'Usuario', email: 'user@lecheymiel.com', password: 'password', phone: '999999999', role: 'user' }
  ],
  products: initialProducts,
  categories: Array.from(new Set(initialProducts.map(p => p.category))),
  reservations: [],

  login: (user) => set({ user }),
  logout: () => set({ user: null }),
  
  register: (userData) => set((state) => {
    const newUser: User = { ...userData, id: uuidv4(), role: 'user' };
    return {
      users: [...state.users, newUser],
      user: newUser
    };
  }),

  updateProfile: (data) => set((state) => {
    if (!state.user) return state;
    const updatedUser = { ...state.user, ...data };
    return {
      user: updatedUser,
      users: state.users.map(u => u.id === state.user!.id ? updatedUser : u)
    };
  }),

  addCategory: (category) => set((state) => ({
    categories: [...state.categories, category]
  })),

  updateCategory: (oldName, newName) => set((state) => ({
    categories: state.categories.map(c => c === oldName ? newName : c),
    products: state.products.map(p => p.category === oldName ? { ...p, category: newName } : p)
  })),

  deleteCategory: (name) => set((state) => ({
    categories: state.categories.filter(c => c !== name)
  })),

  addProduct: (product) => set((state) => ({
    products: [...state.products, { ...product, id: uuidv4() }]
  })),

  updateProduct: (id, updatedProduct) => set((state) => ({
    products: state.products.map(p => p.id === id ? { ...p, ...updatedProduct } : p)
  })),

  deleteProduct: (id) => set((state) => ({
    products: state.products.filter(p => p.id !== id)
  })),

  addReservation: (reservation) => set((state) => ({
    reservations: [{ ...reservation, id: uuidv4() }, ...state.reservations]
  })),

  updateReservationStatus: (id, status) => set((state) => ({
    reservations: state.reservations.map(r => r.id === id ? { ...r, status } : r)
  }))
}));
