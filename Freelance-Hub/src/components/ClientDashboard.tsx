import {
  LogOut,
  Search,
  TrendingUp,
  Users,
  Briefcase,
  Sparkles,
  ShoppingBag,
  Receipt,
  CreditCard
} from 'lucide-react';

import { Button } from './ui/button';
import { Card } from './ui/card';
import { Navbar } from './Navbar';
import { getCurrentUser } from '../utils/api';

interface ClientDashboardProps {
  onLogout: () => void;
  onBrowseFreelancers: () => void;
  onSocialFeed: () => void;
  onAssetMarketplace: () => void;
  onViewOrders?: () => void;
  onViewTransactions?: () => void;
  userId?: string;
}

export function ClientDashboard({
  onLogout,
  onBrowseFreelancers,
  onSocialFeed,
  onAssetMarketplace,
  onViewOrders,
  onViewTransactions,
  userId
}: ClientDashboardProps) {
  const currentUser = getCurrentUser();

  const handleNavigation = (view: string) => {
    if (view === 'browse-freelancers') onBrowseFreelancers();
    else if (view === 'social-feed') onSocialFeed();
    else if (view === 'asset-marketplace') onAssetMarketplace();
    else if (view === 'orders-list' && onViewOrders) onViewOrders();
    else if (view === 'transaction-history' && onViewTransactions) onViewTransactions();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <Navbar
        userRole="client"
        userName={currentUser?.fullName || 'Client User'}
        userAvatar={currentUser?.avatar}
        onLogout={onLogout}
        onNavigate={handleNavigation}
        currentView="client-dashboard"
      />

      <div className="container mx-auto px-6 py-8">

        {/* Hero Section */}
        <div className="backdrop-blur-sm bg-white/90 border-white/20 shadow-xl rounded-lg p-8 mb-6">
          <div className="mb-6">
            <h1 className="mb-2">Welcome Back, {currentUser?.fullName || 'Client'}! 👋</h1>
            <p className="text-muted-foreground">
              Find the perfect freelancer for your project.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              size="lg"
              onClick={onSocialFeed}
              className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
            >
              <Sparkles className="h-5 w-5 mr-2" />
              Jelajahi Service
            </Button>

            <Button
              size="lg"
             
              onClick={onAssetMarketplace}
              className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
            >
              <ShoppingBag className="h-5 w-5 mr-2" />
              Marketplace Asset
            </Button>

            <Button
              size="lg"
              
              onClick={onBrowseFreelancers}
              className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700"
            >
              <Search className="h-5 w-5 mr-2" />
              Cari Freelancer
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-6 mb-6">
          <Card className="p-6 backdrop-blur-sm bg-white/90 border-white/20">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-blue-100 flex items-center justify-center">
                <Users className="h-6 w-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Freelancer Tersedia</p>
                <h3>1,234+</h3>
              </div>
            </div>
          </Card>

          <Card className="p-6 backdrop-blur-sm bg-white/90 border-white/20">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center">
                <Briefcase className="h-6 w-6 text-indigo-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Proyek Aktif</p>
                <h3>0</h3>
              </div>
            </div>
          </Card>

          <Card className="p-6 backdrop-blur-sm bg-white/90 border-white/20">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-full bg-purple-100 flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Tingkat Keberhasilan</p>
                <h3>100%</h3>
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="backdrop-blur-sm bg-white/90 border-white/20 shadow-xl rounded-lg p-8">
          <h2 className="mb-6">Quick Actions</h2>

          <div className="grid md:grid-cols-3 gap-6">

            <Card
              className="p-6 hover:shadow-lg transition-shadow cursor-pointer group"
              onClick={onSocialFeed}
            >
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Sparkles className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h4 className="mb-2">Discover Services</h4>
                  <p className="text-sm text-muted-foreground">
                    Browse social feed of services and order directly from posts.
                  </p>
                </div>
              </div>
            </Card>

            <Card
              className="p-6 hover:shadow-lg transition-shadow cursor-pointer group"
              onClick={onAssetMarketplace}
            >
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-green-400 to-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <ShoppingBag className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h4 className="mb-2">Asset Marketplace</h4>
                  <p className="text-sm text-muted-foreground">
                    Buy creative assets like logos, mockups, and designs instantly.
                  </p>
                </div>
              </div>
            </Card>

            <Card
              className="p-6 hover:shadow-lg transition-shadow cursor-pointer group"
              onClick={onBrowseFreelancers}
            >
              <div className="flex items-start gap-4">
                <div className="h-12 w-12 rounded-lg bg-gradient-to-br from-indigo-400 to-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Search className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h4 className="mb-2">Browse Freelancers</h4>
                  <p className="text-sm text-muted-foreground">
                    Search through freelancer profiles and portfolios.
                  </p>
                </div>
              </div>
            </Card>

          </div>
        </div>
      </div>
    </div>
  );
}

function Badge({
  children,
  className = ''
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs bg-secondary text-secondary-foreground ${className}`}
    >
      {children}
    </span>
  );
}
