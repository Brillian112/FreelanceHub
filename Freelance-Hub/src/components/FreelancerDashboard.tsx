import { useState, useEffect, useMemo } from 'react';
import { Plus, User, Briefcase, LogOut, Edit, ShoppingBag, Receipt, TrendingUp, Users, MessageCircle, Sparkles, Search, Package, Download, Star } from 'lucide-react';
import { Navbar } from './Navbar';
import { getCurrentUser } from '../utils/api';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Badge } from './ui/badge';
import { PortfolioPostCard } from './PortfolioPostCard';
import { CreatePortfolioPost } from './CreatePortfolioPost';
import { UploadAssetModal } from './UploadAssetModal';
import { AssetCard } from './AssetCard';
import type { FreelancerProfile, PortfolioPost, CreativeAsset } from '../types';
import { mockOrders, creativeAssets } from '../data/mockData';
import { formatRupiah } from '../utils/currency';

interface FreelancerDashboardProps {
  profile: FreelancerProfile;
  onLogout: () => void;
  onViewOrders?: () => void;
  onViewAnalytics?: () => void;
  onBrowseFreelancers?: () => void;
  onSocialFeed?: () => void;
  onCommunityHub?: () => void;
  onAssetMarketplace?: () => void;
  onViewTransactions?: () => void;
}

export function FreelancerDashboard({ 
  profile, 
  onLogout, 
  onViewOrders, 
  onViewAnalytics,
  onBrowseFreelancers,
  onSocialFeed,
  onCommunityHub,
  onAssetMarketplace,
  onViewTransactions
}: FreelancerDashboardProps) {
  const [showCreatePost, setShowCreatePost] = useState(false);
  const [showUploadAsset, setShowUploadAsset] = useState(false);
  const [portfolioPosts, setPortfolioPosts] = useState<PortfolioPost[]>(profile.portfolioPosts || []);
  const [activeTab, setActiveTab] = useState('overview');
  const currentUser = getCurrentUser();

  // Get assets for this freelancer
  const freelancerAssets = useMemo(() => {
    return creativeAssets.filter(asset => asset.freelancerId === profile.id);
  }, [profile.id]);

  // Calculate statistics from actual orders
  const orderStats = useMemo(() => {
    const freelancerOrders = mockOrders.filter(order => order.freelancerId === profile.id);
    const completedOrders = freelancerOrders.filter(order => order.status === 'completed' && order.escrowStatus === 'released');
    
    // Total earnings from completed orders
    const totalEarnings = completedOrders.reduce((sum, order) => sum + order.freelancerAmount, 0);
    
    // This month's data
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const ordersThisMonth = freelancerOrders.filter(order => {
      const orderDate = new Date(order.createdAt);
      return orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear;
    });
    
    const completedThisMonth = ordersThisMonth.filter(order => order.status === 'completed' && order.escrowStatus === 'released');
    const earningsThisMonth = completedThisMonth.reduce((sum, order) => sum + order.freelancerAmount, 0);
    
    // Average rating from reviewed orders
    const reviewedOrders = completedOrders.filter(order => order.reviewed && order.rating);
    const averageRating = reviewedOrders.length > 0
      ? reviewedOrders.reduce((sum, order) => sum + (order.rating || 0), 0) / reviewedOrders.length
      : profile.rating || 0;
    
    return {
      totalOrders: freelancerOrders.length,
      completedOrders: completedOrders.length,
      ordersThisMonth: ordersThisMonth.length,
      totalEarnings,
      earningsThisMonth,
      averageRating,
      reviewCount: reviewedOrders.length || profile.reviewCount || 0
    };
  }, [profile.id, profile.rating, profile.reviewCount]);

  const handleNavigation = (view: string) => {
    if (view === 'orders-list' && onViewOrders) onViewOrders();
    else if (view === 'revenue-analytics' && onViewAnalytics) onViewAnalytics();
    else if (view === 'browse-freelancers' && onBrowseFreelancers) onBrowseFreelancers();
    else if (view === 'social-feed' && onSocialFeed) onSocialFeed();
    else if (view === 'community-hub' && onCommunityHub) onCommunityHub();
    else if (view === 'asset-marketplace' && onAssetMarketplace) onAssetMarketplace();
    else if (view === 'transaction-history' && onViewTransactions) onViewTransactions();
  };

  const handleAddPost = (postData: Omit<PortfolioPost, 'id' | 'createdAt'>) => {
    const newPost: PortfolioPost = {
      ...postData,
      id: Date.now().toString(),
      createdAt: new Date()
    };
    setPortfolioPosts([newPost, ...portfolioPosts]);
  };

  const handleUploadAsset = (assetData: any) => {
    console.log('Asset uploaded:', assetData);
    alert('Asset uploaded successfully! It will be reviewed and published shortly.');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50">
      <Navbar 
        userRole="freelancer"
        userName={currentUser?.fullName || profile.fullName}
        userAvatar={currentUser?.avatar || profile.avatar}
        onLogout={onLogout}
        onNavigate={handleNavigation}
        currentView="freelancer-dashboard"
      />

      <div className="container mx-auto px-6 py-8">

        {/* Content Tabs */}
        <div className="backdrop-blur-sm bg-white/90 border-white/20 shadow-xl rounded-lg p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="overview">
                <Sparkles className="h-4 w-4 mr-2" />
                Dashboard
              </TabsTrigger>
              <TabsTrigger value="portfolio">
                <Briefcase className="h-4 w-4 mr-2" />
                Portfolio
              </TabsTrigger>
              <TabsTrigger value="assets">
                <ShoppingBag className="h-4 w-4 mr-2" />
                My Assets
              </TabsTrigger>
              <TabsTrigger value="profile">
                <User className="h-4 w-4 mr-2" />
                Profile
              </TabsTrigger>
            </TabsList>

            {/* Overview/Dashboard Tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Hero Section */}
              <div className="backdrop-blur-sm bg-gradient-to-r from-purple-100 to-indigo-100 rounded-lg p-8 mb-6">
                <div className="flex items-center gap-6 mb-6">
                  <Avatar className="h-20 w-20 border-4 border-white shadow-lg">
                    <AvatarImage src={profile.avatar} />
                    <AvatarFallback>{profile.fullName.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h1 className="mb-1">Selamat Datang, {profile.fullName}! 👋</h1>
                    <p className="text-muted-foreground">{profile.title}</p>
                  </div>
                  <Button variant="outline" size="sm" className="bg-white/80">
                    <Edit className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Button>
                </div>

                <p className="text-muted-foreground mb-6 max-w-3xl">
                  {profile.bio}
                </p>

                <div className="flex flex-wrap gap-6 mb-4 text-sm">
                  {profile.location && (
                    <div className="text-muted-foreground">
                      📍 {profile.location}
                    </div>
                  )}
                  {profile.hourlyRate && (
                    <div className="text-muted-foreground">
                      💰 Rp {profile.hourlyRate.toLocaleString('id-ID')}/jam
                    </div>
                  )}
                  {profile.experience && (
                    <div className="text-muted-foreground">
                      💼 {profile.experience} pengalaman
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {profile.skills && profile.skills.length > 0 ? (
                    profile.skills.map((skill, index) => (
                      <Badge key={index} variant="secondary">
                        {skill}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-muted-foreground text-sm">
                      Belum ada skills ditambahkan
                    </p>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div>
                <h3 className="mb-4">Aksi Cepat</h3>
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <Card 
                    className="p-6 hover:shadow-lg transition-shadow cursor-pointer group"
                    onClick={() => onSocialFeed?.()}
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-lg bg-blue-100 text-blue-600 group-hover:bg-blue-200 transition-colors">
                        <Sparkles className="h-6 w-6" />
                      </div>
                      <div className="flex-1">
                        <h4 className="mb-1">Social Feed</h4>
                        <p className="text-sm text-muted-foreground">
                          Lihat dan posting portfolio Anda
                        </p>
                      </div>
                    </div>
                  </Card>

                  <Card 
                    className="p-6 hover:shadow-lg transition-shadow cursor-pointer group"
                    onClick={() => onBrowseFreelancers?.()}
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-lg bg-purple-100 text-purple-600 group-hover:bg-purple-200 transition-colors">
                        <Users className="h-6 w-6" />
                      </div>
                      <div className="flex-1">
                        <h4 className="mb-1">Jelajahi Freelancer</h4>
                        <p className="text-sm text-muted-foreground">
                          Temukan & follow freelancer lain
                        </p>
                      </div>
                    </div>
                  </Card>

                  <Card 
                    className="p-6 hover:shadow-lg transition-shadow cursor-pointer group"
                    onClick={() => onCommunityHub?.()}
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-lg bg-green-100 text-green-600 group-hover:bg-green-200 transition-colors">
                        <MessageCircle className="h-6 w-6" />
                      </div>
                      <div className="flex-1">
                        <h4 className="mb-1">Community Hub</h4>
                        <p className="text-sm text-muted-foreground">
                          Diskusi & networking dengan komunitas
                        </p>
                      </div>
                    </div>
                  </Card>

                  <Card 
                    className="p-6 hover:shadow-lg transition-shadow cursor-pointer group"
                    onClick={() => onAssetMarketplace?.()}
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-lg bg-orange-100 text-orange-600 group-hover:bg-orange-200 transition-colors">
                        <Package className="h-6 w-6" />
                      </div>
                      <div className="flex-1">
                        <h4 className="mb-1">Marketplace Asset</h4>
                        <p className="text-sm text-muted-foreground">
                          Jual & beli aset kreatif
                        </p>
                      </div>
                    </div>
                  </Card>

                  <Card 
                    className="p-6 hover:shadow-lg transition-shadow cursor-pointer group"
                    onClick={() => onViewOrders?.()}
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-lg bg-indigo-100 text-indigo-600 group-hover:bg-indigo-200 transition-colors">
                        <Receipt className="h-6 w-6" />
                      </div>
                      <div className="flex-1">
                        <h4 className="mb-1">Daftar Order</h4>
                        <p className="text-sm text-muted-foreground">
                          Kelola order klien Anda
                        </p>
                      </div>
                    </div>
                  </Card>

                  <Card 
                    className="p-6 hover:shadow-lg transition-shadow cursor-pointer group"
                    onClick={() => onViewAnalytics?.()}
                  >
                    <div className="flex items-start gap-4">
                      <div className="p-3 rounded-lg bg-pink-100 text-pink-600 group-hover:bg-pink-200 transition-colors">
                        <TrendingUp className="h-6 w-6" />
                      </div>
                      <div className="flex-1">
                        <h4 className="mb-1">Analytics</h4>
                        <p className="text-sm text-muted-foreground">
                          Lihat performa & pendapatan Anda
                        </p>
                      </div>
                    </div>
                  </Card>
                </div>
              </div>

              {/* Stats Overview */}
              <div>
                <h3 className="mb-4">Statistik</h3>
                <div className="grid md:grid-cols-4 gap-4">
                  <Card className="p-6">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm text-muted-foreground">Total Order</p>
                      <Receipt className="h-5 w-5 text-blue-500" />
                    </div>
                    <p className="text-3xl">{orderStats.totalOrders}</p>
                    <p className="text-xs text-green-600 mt-1">
                      +{orderStats.ordersThisMonth} bulan ini
                    </p>
                  </Card>

                  <Card className="p-6">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm text-muted-foreground">Rating</p>
                      <Sparkles className="h-5 w-5 text-yellow-500" />
                    </div>
                    <p className="text-3xl">{orderStats.averageRating.toFixed(1)} ⭐</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Dari {orderStats.reviewCount} review
                    </p>
                  </Card>

                  <Card className="p-6">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm text-muted-foreground">Followers</p>
                      <Users className="h-5 w-5 text-purple-500" />
                    </div>
                    <p className="text-3xl">{profile.followers || 0}</p>
                    <p className="text-xs text-muted-foreground mt-1">Pengikut Anda</p>
                  </Card>

                  <Card className="p-6">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm text-muted-foreground">Pendapatan</p>
                      <TrendingUp className="h-5 w-5 text-green-500" />
                    </div>
                    <p className="text-3xl">
                      {orderStats.earningsThisMonth >= 1000000 
                        ? `Rp ${(orderStats.earningsThisMonth / 1000000).toFixed(1)}jt`
                        : `Rp ${(orderStats.earningsThisMonth / 1000).toFixed(0)}rb`
                      }
                    </p>
                    <p className="text-xs text-green-600 mt-1">Bulan ini</p>
                  </Card>
                </div>
              </div>

              {/* Recent Portfolio */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3>Portfolio Terbaru</h3>
                  <Button variant="outline" onClick={() => setActiveTab('portfolio')}>
                    Lihat Semua
                  </Button>
                </div>
                {portfolioPosts.length > 0 ? (
                  <div className="grid md:grid-cols-3 gap-4">
                    {portfolioPosts.slice(0, 3).map((post) => (
                      <PortfolioPostCard key={post.id} post={post} />
                    ))}
                  </div>
                ) : (
                  <Card className="p-8 text-center">
                    <Briefcase className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-muted-foreground mb-4">
                      Belum ada portfolio. Mulai tambahkan project Anda!
                    </p>
                    <Button onClick={() => setActiveTab('portfolio')}>
                      <Plus className="h-4 w-4 mr-2" />
                      Tambah Portfolio
                    </Button>
                  </Card>
                )}
              </div>
            </TabsContent>

            <TabsContent value="portfolio" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3>Portfolio Saya</h3>
                  <p className="text-sm text-muted-foreground">
                    Showcase karya terbaik Anda dan tarik lebih banyak client
                  </p>
                </div>
                <Button onClick={() => setShowCreatePost(true)} className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Tambah Portfolio
                </Button>
              </div>

              {portfolioPosts.length > 0 ? (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {portfolioPosts.map((post) => (
                    <PortfolioPostCard key={post.id} post={post} />
                  ))}
                </div>
              ) : (
                <Card className="p-12 text-center">
                  <div className="max-w-md mx-auto">
                    <Briefcase className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="mb-2">Belum Ada Portfolio</h3>
                    <p className="text-muted-foreground mb-4">
                      Mulai bangun portfolio Anda dengan menambahkan project pertama
                    </p>
                    <Button onClick={() => setShowCreatePost(true)} className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Tambah Portfolio Pertama
                    </Button>
                  </div>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="assets" className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3>Asset Kreatif Saya</h3>
                  <p className="text-sm text-muted-foreground">
                    Jual karya kreatif Anda dan dapatkan passive income
                  </p>
                </div>
                <Button onClick={() => setShowUploadAsset(true)} className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Upload Asset
                </Button>
              </div>

              {freelancerAssets.length > 0 ? (
                <div>
                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                    {freelancerAssets.map((asset) => (
                      <Card key={asset.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                        <div className="relative h-48 bg-gradient-to-br from-purple-100 to-indigo-100">
                          <img 
                            src={asset.previewImage} 
                            alt={asset.title}
                            className="w-full h-full object-cover"
                          />
                          {asset.featured && (
                            <Badge className="absolute top-2 right-2 bg-yellow-500">
                              ⭐ Featured
                            </Badge>
                          )}
                        </div>
                        <div className="p-4">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="line-clamp-1">{asset.title}</h4>
                            <Badge variant={asset.type === 'free' ? 'secondary' : 'default'}>
                              {asset.type === 'free' ? 'GRATIS' : 'Premium'}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                            {asset.description}
                          </p>
                          <div className="flex items-center justify-between mb-3 text-sm text-muted-foreground">
                            <div className="flex items-center gap-1">
                              <Download className="h-4 w-4" />
                              {asset.downloads}
                            </div>
                            <div className="flex items-center gap-1">
                              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                              {asset.rating}
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <div>
                              {asset.type === 'free' ? (
                                <span className="text-green-600">GRATIS</span>
                              ) : (
                                <span>{formatRupiah(asset.price)}</span>
                              )}
                            </div>
                            <Badge variant="outline" className="text-xs">
                              {asset.category}
                            </Badge>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>

                  <Card className="p-6 bg-gradient-to-r from-green-50 to-emerald-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="mb-1">Ingin Upload Asset Lagi?</h4>
                        <p className="text-sm text-muted-foreground">
                          Tambah lebih banyak asset untuk meningkatkan passive income Anda
                        </p>
                      </div>
                      <Button onClick={() => setShowUploadAsset(true)} className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700">
                        <Plus className="h-4 w-4 mr-2" />
                        Upload Asset Baru
                      </Button>
                    </div>
                  </Card>
                </div>
              ) : (
                <Card className="p-12 text-center">
                  <div className="max-w-md mx-auto">
                    <ShoppingBag className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                    <h3 className="mb-2">Mulai Jual Asset Anda</h3>
                    <p className="text-muted-foreground mb-4">
                      Upload logo, mockup, UI kit, dan lainnya untuk mendapat passive income
                    </p>
                    <div className="bg-green-50 rounded-lg p-4 mb-4 text-sm">
                      <p className="mb-2">💰 Dapatkan hingga 95% dari setiap penjualan!</p>
                      <p className="text-muted-foreground">Fee platform hanya 5% - tertinggi di industri</p>
                    </div>
                    <Button onClick={() => setShowUploadAsset(true)} className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700">
                      <Plus className="h-4 w-4 mr-2" />
                      Upload Asset Pertama
                    </Button>
                  </div>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="profile" className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="p-6">
                  <h4 className="mb-4">Informasi Kontak</h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Email</p>
                      <p>{profile.email}</p>
                    </div>
                    {profile.phone && (
                      <div>
                        <p className="text-sm text-muted-foreground">Telepon</p>
                        <p>{profile.phone}</p>
                      </div>
                    )}
                    {profile.location && (
                      <div>
                        <p className="text-sm text-muted-foreground">Lokasi</p>
                        <p>{profile.location}</p>
                      </div>
                    )}
                  </div>
                </Card>

                <Card className="p-6">
                  <h4 className="mb-4">Detail Profesional</h4>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Judul</p>
                      <p>{profile.title}</p>
                    </div>
                    {profile.experience && (
                      <div>
                        <p className="text-sm text-muted-foreground">Pengalaman</p>
                        <p>{profile.experience}</p>
                      </div>
                    )}
                    {profile.hourlyRate && (
                      <div>
                        <p className="text-sm text-muted-foreground">Tarif Per Jam</p>
                        <p>Rp {profile.hourlyRate.toLocaleString('id-ID')}/jam</p>
                      </div>
                    )}
                  </div>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      <CreatePortfolioPost
        open={showCreatePost}
        onClose={() => setShowCreatePost(false)}
        onSubmit={handleAddPost}
      />

      <UploadAssetModal
        open={showUploadAsset}
        onClose={() => setShowUploadAsset(false)}
        onSubmit={handleUploadAsset}
      />
    </div>
  );
}
