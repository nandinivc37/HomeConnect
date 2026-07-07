export type UserRole = 'tenant' | 'landlord' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  profileImage: string;
  role: UserRole;
  isVerified: boolean;
  isSuspended: boolean;
  createdAt: string;
  bio?: string;
  companyName?: string;
  preferredCity?: string;
  budget?: number;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Property {
  id: string;
  title: string;
  description: string;
  rent: number;
  deposit: number;
  address: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
  latitude: number;
  longitude: number;
  images: string[];
  ownerId: string;
  bedrooms: number;
  bathrooms: number;
  balcony: number;
  parking: boolean;
  furnished: 'unfurnished' | 'semi-furnished' | 'fully-furnished';
  petFriendly: boolean;
  availableFrom: string;
  propertyType: 'apartment' | 'house' | 'villa' | 'studio';
  amenities: string[];
  status: 'active' | 'rented' | 'paused';
  createdAt: string;
  views?: number;
  owner?: {
    name: string;
    email: string;
    phone: string;
  };
}

export interface Favorite {
  id: string;
  propertyId: string;
  userId: string;
  createdAt: string;
  propertyDetails?: Property;
}

export interface ContactRequest {
  id: string;
  tenantId: string;
  landlordId: string;
  propertyId: string;
  message: string;
  createdAt: string;
  // Hydrated fields for UI
  tenantDetails?: {
    name: string;
    email: string;
    phone: string;
  };
  propertyDetails?: {
    title: string;
    city: string;
  };
}
