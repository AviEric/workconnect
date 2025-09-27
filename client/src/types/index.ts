export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'worker' | 'admin';
  isVerified: boolean;
  profilePicture?: string;
  address?: {
    street?: string;
    city?: string;
    state?: string;
    pincode?: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  preferences?: {
    language: string;
    notifications: {
      email: boolean;
      sms: boolean;
      push: boolean;
    };
  };
}

export interface Worker {
  _id: string;
  userId: string;
  skills: Array<{
    name: string;
    experience: number;
    description?: string;
  }>;
  primarySkill: string;
  dailyRate: number;
  hourlyRate?: number;
  availability: {
    days: string[];
    timeSlots: Array<{
      start: string;
      end: string;
    }>;
    isAvailable: boolean;
  };
  workRadius: number;
  languages: string[];
  verificationStatus: {
    aadhaar: boolean;
    pan: boolean;
    profile: boolean;
    overall: boolean;
  };
  rating: {
    average: number;
    count: number;
  };
  completedJobs: number;
  totalEarnings: number;
  bio?: string;
  isActive: boolean;
}

export interface Job {
  _id: string;
  customerId: string;
  title: string;
  description: string;
  skillRequired: string;
  location: {
    address: string;
    city: string;
    state: string;
    pincode: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  schedule: {
    preferredDate: string;
    preferredTime: {
      start: string;
      end: string;
    };
    duration: number;
    isFlexible: boolean;
  };
  budget: {
    min: number;
    max: number;
    type: 'hourly' | 'daily' | 'project';
  };
  status: 'open' | 'assigned' | 'in_progress' | 'completed' | 'cancelled';
  assignedWorker?: string;
  applications: Array<{
    workerId: string;
    proposedRate: number;
    message?: string;
    appliedAt: string;
    status: 'pending' | 'accepted' | 'rejected';
  }>;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  estimatedCost?: number;
  actualCost?: number;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  completionDate?: string;
  feedback?: {
    customerRating?: number;
    customerReview?: string;
    workerRating?: number;
    workerReview?: string;
  };
}

export interface Booking {
  _id: string;
  customerId: string;
  workerId: string;
  jobId?: string;
  serviceType: string;
  location: {
    address: string;
    city: string;
    state: string;
    pincode: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
  };
  schedule: {
    date: string;
    startTime: string;
    endTime: string;
    duration: number;
  };
  pricing: {
    hourlyRate?: number;
    dailyRate?: number;
    totalAmount: number;
    serviceFee: number;
    tax: number;
    finalAmount: number;
  };
  status: 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentMethod: 'cash' | 'online' | 'card';
  notes?: {
    customer?: string;
    worker?: string;
  };
  cancellationReason?: string;
  cancelledBy?: 'customer' | 'worker' | 'admin';
  cancellationDate?: string;
  completionNotes?: string;
  images?: string[];
  feedback?: {
    customerRating?: number;
    customerReview?: string;
    workerRating?: number;
    workerReview?: string;
    submittedAt?: string;
  };
  tracking: Array<{
    status: string;
    timestamp: string;
    notes?: string;
  }>;
}

export interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

export interface RegisterData {
  name: string;
  email: string;
  phone: string;
  password: string;
  role: 'customer' | 'worker';
  primarySkill?: string;
  dailyRate?: number;
}

export interface SearchFilters {
  skill?: string;
  city?: string;
  minRate?: number;
  maxRate?: number;
  availability?: boolean;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}
