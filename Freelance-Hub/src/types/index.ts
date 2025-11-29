
// Local type definitions (duplicate re-exports removed)




export interface FreelancerProfile {
  completedProjects: number | undefined;
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  location?: string;
  title: string;
  bio: string;
  hourlyRate?: number;
  skills: string[];
  experience?: string;
  avatar?: string;
  coverImage?: string;
  portfolioPosts: PortfolioPost[];
  likes?: number;
  followers?: number;
  rating?: number; // Average rating (0-5)
  reviewCount?: number; // Total number of reviews
}

export interface PortfolioPost {
  id: string;
  freelancerId: string;
  freelancerName: string;
  freelancerAvatar?: string;
  type: 'image' | 'video' | 'text' | 'link';
  title: string;
  description: string;
  content: string; // URL for image/video, text content, or link
  thumbnail?: string;
  tags: string[];
  createdAt: Date;
  price?: number;
  deliveryTime?: string; // e.g., "3 days", "1 week"
  likes?: number;
  comments?: number;
}

export interface Order {
  id: string;
  postId: string;
  clientId: string;
  freelancerId: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  amount: number;
  createdAt: Date;
  escrowStatus: 'pending' | 'held' | 'released' | 'refunded';
}

export type OrderStatus = 'pending' | 'in-progress' | 'in-review' | 'completed' | 'cancelled';
export type PaymentMethod = 'credit-card' | 'bank-transfer' | 'e-wallet' | 'paypal';

export interface CommunityEvent {
  id: string;
  title: string;
  description: string;
  date: Date;
  type: 'webinar' | 'workshop' | 'networking' | 'collaboration';
  participants: number;
  image?: string;
}

export interface CreativeAsset {
  id: string;
  freelancerId: string;
  freelancerName: string;
  freelancerAvatar?: string;
  title: string;
  description: string;
  category: AssetCategory;
  type: AssetType;
  price: number;
  previewImage: string;
  fileFormat?: string; // e.g., "PSD, AI, PNG"
  fileSize?: string; // e.g., "2.5 MB"
  downloads: number;
  rating: number;
  tags: string[];
  createdAt: Date;
  featured?: boolean;
}

export type AssetCategory = 
  | 'logo' 
  | 'mockup' 
  | 'ui-kit' 
  | 'illustration' 
  | 'icon-set' 
  | 'template' 
  | 'font'
  | 'photo'
  | 'vector';

export type AssetType = 'premium' | 'free';

export type AppView = 
  | 'selection' 
  | 'client-auth' 
  | 'freelancer-auth' 
  | 'client-dashboard' 
  | 'freelancer-dashboard' 
  | 'browse-freelancers'
  | 'social-feed'
  | 'community'
  | 'order-service'
  | 'asset-marketplace'
  | 'freelancer-profile-view'
  | 'chat'
  | 'orders-list'
  | 'transaction-history'
  | 'revenue-analytics'
  | 'admin-dashboard';
