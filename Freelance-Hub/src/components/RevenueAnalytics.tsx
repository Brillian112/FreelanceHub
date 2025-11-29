import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { ArrowLeft, TrendingUp, DollarSign, Briefcase, Star } from 'lucide-react';
import { statsAPI } from '../utils/api';
import { mockOrders } from '../data/mockData';
import { Navbar } from './Navbar';

interface FreelancerStats {
  totalEarnings: number;
  monthlyEarnings: number;
  completedProjects: number;
  activeProjects: number;
  rating: number;
  totalReviews: number;
  followers: number;
  portfolioPosts: number;
}

interface RevenueAnalyticsProps {
  freelancerId: string;
  freelancerName?: string;
  freelancerAvatar?: string;
  followers?: number;
  portfolioPostsCount?: number;
  onBack: () => void;
  onLogout?: () => void;
}

export function RevenueAnalytics({ 
  freelancerId, 
  freelancerName,
  freelancerAvatar,
  followers,
  portfolioPostsCount,
  onBack,
  onLogout
}: RevenueAnalyticsProps) {
  const [loading, setLoading] = useState(false);

  // Calculate stats from mockOrders
  const stats = useMemo(() => {
    const freelancerOrders = mockOrders.filter(order => order.freelancerId === freelancerId);
    const completedOrders = freelancerOrders.filter(order => order.status === 'completed' && order.escrowStatus === 'released');
    const activeOrders = freelancerOrders.filter(order => 
      order.status === 'in-progress' || order.status === 'pending'
    );
    
    // Total earnings from completed orders
    const totalEarnings = completedOrders.reduce((sum, order) => sum + order.freelancerAmount, 0);
    
    // This month's data
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    
    const completedThisMonth = completedOrders.filter(order => {
      const orderDate = new Date(order.updatedAt);
      return orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear;
    });
    
    const monthlyEarnings = completedThisMonth.reduce((sum, order) => sum + order.freelancerAmount, 0);
    
    // Average rating from reviewed orders
    const reviewedOrders = completedOrders.filter(order => order.reviewed && order.rating);
    const averageRating = reviewedOrders.length > 0
      ? reviewedOrders.reduce((sum, order) => sum + (order.rating || 0), 0) / reviewedOrders.length
      : 0;
    
    return {
      totalEarnings,
      monthlyEarnings,
      completedProjects: completedOrders.length,
      activeProjects: activeOrders.length,
      rating: averageRating,
      totalReviews: reviewedOrders.length,
      followers: followers || 0,
      portfolioPosts: portfolioPostsCount || 0
    };
  }, [freelancerId, followers, portfolioPostsCount]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50">
      <Navbar 
        userRole="freelancer"
        userName={freelancerName}
        userAvatar={freelancerAvatar}
        onLogout={onLogout || (() => {})}
        onNavigate={(view) => {
          if (view === 'freelancer-dashboard') {
            onBack();
          }
        }}
        currentView="revenue-analytics"
      />
      
      <div className="container mx-auto px-6 py-8">

        <div className="mb-6">
          <Button
            variant="outline"
            onClick={onBack}
            className="mb-4"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Kembali ke Dashboard
          </Button>

          <h1 className="mb-2">Statistik Pendapatan & Performa</h1>
          <p className="text-muted-foreground">Analisis lengkap performa dan pendapatan Anda</p>
        </div>

        {/* Main Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white border-none shadow-lg">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm opacity-90">Total Pendapatan</CardTitle>
                <DollarSign className="h-5 w-5 opacity-80" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl mb-1">
                Rp {(stats.totalEarnings / 1000000).toFixed(2)}jt
              </div>
              <p className="text-xs opacity-80">
                Dari {stats.completedProjects} order selesai
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-none shadow-lg">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm opacity-90">Bulan Ini</CardTitle>
                <TrendingUp className="h-5 w-5 opacity-80" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl mb-1">
                {stats.monthlyEarnings >= 1000000 
                  ? `Rp ${(stats.monthlyEarnings / 1000000).toFixed(2)}jt`
                  : `Rp ${(stats.monthlyEarnings / 1000).toFixed(0)}rb`
                }
              </div>
              <p className="text-xs opacity-80">
                {new Date().toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })}
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white border-none shadow-lg">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm opacity-90">Proyek</CardTitle>
                <Briefcase className="h-5 w-5 opacity-80" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl mb-1">
                {stats.completedProjects}
              </div>
              <p className="text-xs opacity-80">
                {stats.activeProjects} proyek aktif
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-yellow-500 to-yellow-600 text-white border-none shadow-lg">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm opacity-90">Rating</CardTitle>
                <Star className="h-5 w-5 opacity-80" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl mb-1">
                {stats.rating > 0 ? stats.rating.toFixed(1) : '0.0'} ⭐
              </div>
              <p className="text-xs opacity-80">
                {stats.totalReviews} ulasan
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Detailed Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="backdrop-blur-sm bg-white/90 border-white/20 shadow-xl">
            <CardHeader>
              <CardTitle>Breakdown Pendapatan</CardTitle>
              <CardDescription>
                Sumber pendapatan Anda
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Service Orders</span>
                    <span className="font-semibold">
                      Rp {((stats.totalEarnings || 0) / 1000000).toFixed(2)}jt
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full" style={{ width: '100%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Digital Assets</span>
                    <span className="font-semibold">
                      Rp 0
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-purple-500 rounded-full" style={{ width: '0%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-muted-foreground">Direct Hire</span>
                    <span className="font-semibold">
                      Rp 0
                    </span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 rounded-full" style={{ width: '0%' }} />
                  </div>
                </div>
              </div>

              <div className="mt-6 pt-6 border-t">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Total Diterima</span>
                  <span className="text-xl font-semibold text-green-600">
                    Rp {(stats.totalEarnings / 1000000).toFixed(2)}jt
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Setelah platform fee 5% (sudah dipotong)
                </p>
              </div>
            </CardContent>
          </Card>

          <Card className="backdrop-blur-sm bg-white/90 border-white/20 shadow-xl">
            <CardHeader>
              <CardTitle>Performa</CardTitle>
              <CardDescription>
                Metrik kunci Anda
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex items-center justify-between pb-4 border-b">
                  <div>
                    <p className="text-sm text-muted-foreground">Portfolio Posts</p>
                    <p className="text-2xl mt-1">{stats.portfolioPosts}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Followers</p>
                    <p className="text-2xl mt-1">{stats.followers}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pb-4 border-b">
                  <div>
                    <p className="text-sm text-muted-foreground">Completed</p>
                    <p className="text-2xl mt-1">{stats.completedProjects}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">In Progress</p>
                    <p className="text-2xl mt-1">{stats.activeProjects}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pb-4 border-b">
                  <div>
                    <p className="text-sm text-muted-foreground">Rata-rata per Order</p>
                    <p className="text-2xl mt-1">
                      Rp {stats.completedProjects 
                        ? ((stats.totalEarnings / stats.completedProjects) / 1000).toFixed(0)
                        : 0}rb
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">Success Rate</p>
                    <p className="text-2xl mt-1 text-green-600">
                      {stats.completedProjects 
                        ? Math.round((stats.completedProjects / (stats.completedProjects + stats.activeProjects)) * 100)
                        : 0}%
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-2">Rating Breakdown</p>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={`h-5 w-5 ${
                          star <= Math.round(stats.rating)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      />
                    ))}
                    <span className="ml-2">
                      {stats.rating > 0 ? stats.rating.toFixed(1) : '0.0'} / 5.0
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Dari {stats.totalReviews} ulasan terverifikasi
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Order Details Table */}
        <Card className="backdrop-blur-sm bg-white/90 border-white/20 shadow-xl mt-6">
          <CardHeader>
            <CardTitle>Rincian Orderan Selesai</CardTitle>
            <CardDescription>
              Daftar orderan yang sudah selesai dan dibayarkan
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockOrders
                .filter(order => order.freelancerId === freelancerId && order.status === 'completed' && order.escrowStatus === 'released')
                .map(order => (
                  <div key={order.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <p className="font-medium">{order.postTitle}</p>
                      <p className="text-sm text-muted-foreground">{order.clientName}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(order.updatedAt).toLocaleDateString('id-ID', { 
                          day: 'numeric',
                          month: 'long', 
                          year: 'numeric' 
                        })}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-green-600">
                        Rp {order.freelancerAmount.toLocaleString('id-ID')}
                      </p>
                      {order.reviewed && order.rating && (
                        <p className="text-sm text-yellow-600">
                          ⭐ {order.rating.toFixed(1)}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              {mockOrders.filter(order => order.freelancerId === freelancerId && order.status === 'completed' && order.escrowStatus === 'released').length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  Belum ada orderan yang selesai
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Tips */}
        <Card className="backdrop-blur-sm bg-white/90 border-white/20 shadow-xl mt-6">
          <CardHeader>
            <CardTitle>💡 Tips Meningkatkan Pendapatan</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <span className="text-green-600 mt-0.5">✓</span>
                <span>Lengkapi portfolio Anda dengan project terbaik untuk menarik lebih banyak client</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 mt-0.5">✓</span>
                <span>Respon cepat terhadap order dan pertanyaan client untuk meningkatkan rating</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 mt-0.5">✓</span>
                <span>Upload digital assets di marketplace untuk mendapatkan passive income</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 mt-0.5">✓</span>
                <span>Aktif di community hub untuk networking dan mendapatkan referral</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 mt-0.5">✓</span>
                <span>Update portfolio secara berkala dengan project terbaru Anda</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
