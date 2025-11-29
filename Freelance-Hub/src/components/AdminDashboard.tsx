import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Badge } from './ui/badge';
import { Alert, AlertDescription } from './ui/alert';
import { 
  LogOut, Users, Briefcase, DollarSign, TrendingUp, UserCheck, UserPlus, 
  Download, Activity, Database, Shield, AlertCircle, CheckCircle, 
  XCircle, Clock, BarChart3, Package, ShoppingCart, TrendingDown,
  RefreshCw, Search, Filter, Ban, CheckSquare
} from 'lucide-react';
import { Navbar } from './Navbar';
import { getCurrentUser } from '../utils/api';
import { toast } from 'sonner';
import { projectId, publicAnonKey } from '../utils/supabase/info';
import { formatRupiah } from '../utils/currency';

interface AdminStats {
  totalUsers: number;
  totalClients: number;
  totalFreelancers: number;
  totalOrders: number;
  completedOrders: number;
  pendingOrders: number;
  inProgressOrders: number;
  totalRevenue: number;
  totalTransactionValue: number;
  averageOrderValue: number;
  totalAssets: number;
  totalPurchases: number;
  assetRevenue: number;
}

interface User {
  id: string;
  email: string;
  fullName: string;
  role: string;
  location?: string;
  createdAt: string;
  orderCount: number;
  totalEarnings?: number;
  status: 'active' | 'suspended';
  suspended?: boolean;
  suspensionReason?: string;
}

interface Transaction {
  id: string;
  type: 'service' | 'asset';
  amount: number;
  platformFee: number;
  status: string;
  createdAt: string;
  clientName?: string;
  freelancerName?: string;
  paymentMethod?: string;
  escrowStatus?: string;
}

interface Analytics {
  growth: {
    newUsers30d: number;
    newOrders30d: number;
    revenue30d: number;
  };
  topFreelancers: Array<{
    id: string;
    fullName: string;
    totalEarnings: number;
    completedProjects: number;
    rating: number;
  }>;
  ordersByStatus: {
    pending: number;
    inProgress: number;
    completed: number;
    cancelled: number;
  };
}

interface HealthCheck {
  status: string;
  timestamp: string;
  checks: {
    database: { status: string; message: string };
    auth: { status: string; message: string };
    api: { status: string; message: string };
  };
  metrics: {
    totalUsers: number;
    totalOrders: number;
    uptime: string;
    lastBackup: string | null;
  };
}

interface AdminDashboardProps {
  onLogout: () => void;
}

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [currentUser] = useState(getCurrentUser());
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<User[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [health, setHealth] = useState<HealthCheck | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');

  useEffect(() => {
    loadAllData();
    // Refresh data every 60 seconds
    const interval = setInterval(loadAllData, 60000);
    return () => clearInterval(interval);
  }, []);

  const loadAllData = async () => {
    try {
      await Promise.all([
        loadStats(),
        loadUsers(),
        loadTransactions(),
        loadAnalytics(),
        loadHealth()
      ]);
    } catch (error) {
      console.error('Failed to load data:', error);
      toast.error('Gagal memuat data dashboard');
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      console.log('🔄 Loading stats...');
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b8ab8d29/admin/dashboard`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );
      const data = await response.json();
      console.log('Stats response:', data);
      if (data.stats) {
        console.log(`✅ Stats loaded:`, data.stats);
        setStats(data.stats);
      }
    } catch (error) {
      console.error('❌ Failed to load stats:', error);
    }
  };

  const loadUsers = async () => {
    try {
      console.log('🔄 Loading users...');
      const url = `https://${projectId}.supabase.co/functions/v1/make-server-b8ab8d29/admin/users`;
      console.log('URL:', url);
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });
      
      console.log('Response status:', response.status);
      const data = await response.json();
      console.log('Response data:', data);
      
      if (data.users) {
        console.log(`✅ Loaded ${data.users.length} users`);
        setUsers(data.users);
      } else {
        console.warn('⚠️ No users in response');
        setUsers([]);
      }
    } catch (error) {
      console.error('❌ Failed to load users:', error);
      setUsers([]);
    }
  };

  const loadTransactions = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b8ab8d29/admin/transactions`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );
      const data = await response.json();
      if (data.transactions) {
        setTransactions(data.transactions);
      }
    } catch (error) {
      console.error('Failed to load transactions:', error);
    }
  };

  const loadAnalytics = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b8ab8d29/admin/analytics`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );
      const data = await response.json();
      if (data.analytics) {
        setAnalytics(data.analytics);
      }
    } catch (error) {
      console.error('Failed to load analytics:', error);
    }
  };

  const loadHealth = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b8ab8d29/admin/health`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );
      const data = await response.json();
      if (data.health) {
        setHealth(data.health);
      }
    } catch (error) {
      console.error('Failed to load health:', error);
    }
  };

  const handleSuspendUser = async (userId: string, suspend: boolean, reason?: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b8ab8d29/admin/users/${userId}/status`,
        {
          method: 'PUT',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ 
            suspended: suspend,
            reason: reason || 'Admin action'
          })
        }
      );
      
      const data = await response.json();
      if (data.success) {
        toast.success(suspend ? 'User berhasil disuspend' : 'User berhasil diaktifkan');
        loadUsers();
      } else {
        toast.error(data.error || 'Gagal mengubah status user');
      }
    } catch (error) {
      console.error('Failed to suspend user:', error);
      toast.error('Gagal mengubah status user');
    }
  };

  const handleBackupData = async () => {
    try {
      toast.info('Memulai backup data...');
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b8ab8d29/admin/backup`,
        {
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );
      
      const data = await response.json();
      
      if (data.success && data.backup) {
        // Create downloadable JSON file
        const blob = new Blob([JSON.stringify(data.backup, null, 2)], { 
          type: 'application/json' 
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `platform-backup-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        toast.success('Backup berhasil diunduh!');
      } else {
        toast.error('Gagal membuat backup');
      }
    } catch (error) {
      console.error('Backup error:', error);
      toast.error('Gagal membuat backup');
    }
  };

  const handleRefresh = () => {
    setLoading(true);
    loadAllData();
    toast.info('Memperbarui data...');
  };

  const handleTestEndpoint = async () => {
    try {
      console.log('🧪 Testing endpoint directly...');
      const url = `https://${projectId}.supabase.co/functions/v1/make-server-b8ab8d29/admin/users`;
      console.log('URL:', url);
      console.log('Auth:', `Bearer ${publicAnonKey.substring(0, 20)}...`);
      
      const response = await fetch(url, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`
        }
      });
      
      console.log('Response status:', response.status);
      const text = await response.text();
      console.log('Response text:', text);
      
      try {
        const data = JSON.parse(text);
        console.log('Response data:', data);
        toast.info(`Test endpoint: ${response.status} - ${data.users?.length || 0} users`);
      } catch (e) {
        console.error('Failed to parse response as JSON');
        toast.error(`Test failed: ${response.status} - ${text.substring(0, 100)}`);
      }
    } catch (error) {
      console.error('Test endpoint error:', error);
      toast.error('Test endpoint failed: ' + (error instanceof Error ? error.message : 'Unknown'));
    }
  };

  const handleCheckDummyData = async () => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b8ab8d29/admin/check-dummy-data`,
        {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );
      
      const data = await response.json();
      console.log('Dummy data check:', data);
      
      if (data.exists) {
        toast.info(`Data dummy sudah ada: ${data.counts.users} users, ${data.counts.orders} orders, ${data.counts.assets} assets`);
      } else {
        toast.info('Belum ada data dummy');
      }
      
      return data;
    } catch (error) {
      console.error('Check dummy data error:', error);
      toast.error('Gagal mengecek data dummy');
      return null;
    }
  };

  const handleSeedDummyData = async (force = false) => {
    try {
      // First check if data exists
      if (!force) {
        const checkData = await handleCheckDummyData();
        if (checkData?.exists) {
          const confirmForce = confirm('Data dummy sudah ada. Apakah Anda ingin menghapus dan membuat ulang?');
          if (!confirmForce) return;
          force = true;
        }
      }
      
      const endpoint = force ? 'force-seed-dummy-data' : 'seed-dummy-data';
      toast.info(force ? 'Menghapus dan membuat ulang data dummy...' : 'Menambahkan data dummy...');
      
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-b8ab8d29/admin/${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`
          }
        }
      );
      
      const data = await response.json();
      console.log('Seed response:', data);
      
      if (data.success) {
        toast.success('Data dummy berhasil ditambahkan! 🎉');
        // Reload all data
        setTimeout(() => {
          handleRefresh();
        }, 1500);
      } else {
        toast.error(data.error || 'Gagal menambahkan data dummy');
        console.error('Seed error details:', data.details);
      }
    } catch (error) {
      console.error('Seed dummy data error:', error);
      toast.error('Gagal menambahkan data dummy');
    }
  };

  // Filter users based on search and filters
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.fullName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = filterRole === 'all' || user.role === filterRole;
    const matchesStatus = filterStatus === 'all' || user.status === filterStatus;
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Filter transactions
  const filteredTransactions = transactions.filter(tx => 
    searchTerm === '' || 
    tx.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.clientName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    tx.freelancerName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading && !stats) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-white border-r-transparent"></div>
          <p className="mt-4 text-white/80">Memuat dashboard admin...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navbar 
        userRole="admin"
        userName={currentUser?.fullName || 'Admin'}
        userAvatar={currentUser?.avatar}
        onLogout={onLogout}
        currentView="admin-dashboard"
      />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="backdrop-blur-sm bg-white/90 border-white/20 shadow-xl rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="mb-2 flex items-center gap-2">
                <Shield className="h-8 w-8 text-blue-600" />
                Admin Dashboard
              </h1>
              <p className="text-muted-foreground">Monitor dan kelola platform freelancer</p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => handleSeedDummyData(false)}
                variant="outline"
                size="sm"
                className="bg-purple-600 text-white hover:bg-purple-700 border-purple-600"
              >
                <Database className="mr-2 h-4 w-4" />
                Generate Data Dummy
              </Button>
              <Button
                onClick={handleCheckDummyData}
                variant="outline"
                size="sm"
                className="border-purple-300"
              >
                <AlertCircle className="mr-2 h-4 w-4" />
                Cek Status
              </Button>
              <Button
                onClick={handleTestEndpoint}
                variant="outline"
                size="sm"
                className="border-orange-300"
              >
                🧪 Test
              </Button>
              <Button
                onClick={handleRefresh}
                variant="outline"
                size="sm"
                disabled={loading}
              >
                <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
              <Button
                onClick={onLogout}
                variant="outline"
                size="sm"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white/90 backdrop-blur-sm p-1">
            <TabsTrigger value="overview" className="gap-2">
              <BarChart3 className="h-4 w-4" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="users" className="gap-2">
              <Users className="h-4 w-4" />
              Users
            </TabsTrigger>
            <TabsTrigger value="transactions" className="gap-2">
              <DollarSign className="h-4 w-4" />
              Transaksi
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-2">
              <TrendingUp className="h-4 w-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="system" className="gap-2">
              <Activity className="h-4 w-4" />
              System
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-blue-500/20 to-blue-600/20 backdrop-blur-md border-white/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm text-white">Total Pengguna</CardTitle>
                    <Users className="h-5 w-5 text-blue-300" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl text-white mb-2">{stats?.totalUsers || 0}</div>
                  <div className="flex items-center gap-4 text-xs text-white/70">
                    <span className="flex items-center gap-1">
                      <UserCheck className="h-3 w-3" />
                      {stats?.totalClients || 0} Klien
                    </span>
                    <span className="flex items-center gap-1">
                      <UserPlus className="h-3 w-3" />
                      {stats?.totalFreelancers || 0} Freelancer
                    </span>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-500/20 to-purple-600/20 backdrop-blur-md border-white/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm text-white">Total Order</CardTitle>
                    <Briefcase className="h-5 w-5 text-purple-300" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl text-white mb-2">{stats?.totalOrders || 0}</div>
                  <div className="text-xs text-white/70">
                    {stats?.completedOrders || 0} selesai • {stats?.pendingOrders || 0} pending
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-green-500/20 to-green-600/20 backdrop-blur-md border-white/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm text-white">Platform Revenue</CardTitle>
                    <DollarSign className="h-5 w-5 text-green-300" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl text-white mb-2">
                    {formatRupiah(stats?.totalRevenue || 0)}
                  </div>
                  <div className="text-xs text-white/70">
                    Fee platform (5%)
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-500/20 to-orange-600/20 backdrop-blur-md border-white/20">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm text-white">Rata-rata Order</CardTitle>
                    <TrendingUp className="h-5 w-5 text-orange-300" />
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl text-white mb-2">
                    {formatRupiah(stats?.averageOrderValue || 0)}
                  </div>
                  <div className="text-xs text-white/70">
                    Per transaksi
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Additional Stats */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="bg-white/90 backdrop-blur-md border-white/20">
                <CardHeader>
                  <CardTitle>Statistik Platform</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                      <span className="text-muted-foreground">Completion Rate</span>
                      <span className="text-lg">
                        {stats?.totalOrders 
                          ? Math.round((stats.completedOrders / stats.totalOrders) * 100)
                          : 0}%
                      </span>
                    </div>
                    <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                      <span className="text-muted-foreground">Order Aktif</span>
                      <span className="text-lg text-blue-600">{stats?.inProgressOrders || 0}</span>
                    </div>
                    <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                      <span className="text-muted-foreground">Total Aset Digital</span>
                      <span className="text-lg text-purple-600">{stats?.totalAssets || 0}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-muted-foreground">Total Value Transaksi</span>
                      <span className="text-lg">
                        {formatRupiah(stats?.totalTransactionValue || 0)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/90 backdrop-blur-md border-white/20">
                <CardHeader>
                  <CardTitle>Revenue Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                      <span className="text-muted-foreground">Service Orders</span>
                      <span className="text-lg">
                        {formatRupiah((stats?.totalRevenue || 0) * 0.7)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                      <span className="text-muted-foreground">Creative Assets</span>
                      <span className="text-lg">
                        {formatRupiah(stats?.assetRevenue || 0)}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pb-3 border-b border-gray-200">
                      <span className="text-muted-foreground">Total Purchases</span>
                      <span className="text-lg text-green-600">{stats?.totalPurchases || 0}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Total Platform Revenue</span>
                      <span className="text-xl text-green-600">
                        {formatRupiah(stats?.totalRevenue || 0)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users" className="space-y-6">
            <Card className="bg-white/90 backdrop-blur-md border-white/20">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>User Management</CardTitle>
                    <CardDescription>Kelola semua pengguna platform</CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <select
                      value={filterRole}
                      onChange={(e) => setFilterRole(e.target.value)}
                      className="px-3 py-2 border rounded-md text-sm"
                    >
                      <option value="all">Semua Role</option>
                      <option value="client">Client</option>
                      <option value="freelancer">Freelancer</option>
                      <option value="admin">Admin</option>
                    </select>
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="px-3 py-2 border rounded-md text-sm"
                    >
                      <option value="all">Semua Status</option>
                      <option value="active">Active</option>
                      <option value="suspended">Suspended</option>
                    </select>
                  </div>
                </div>
                <div className="mt-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Cari user berdasarkan nama atau email..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border rounded-md"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Nama</TableHead>
                        <TableHead>Email</TableHead>
                        <TableHead>Role</TableHead>
                        <TableHead>Lokasi</TableHead>
                        <TableHead>Orders</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Bergabung</TableHead>
                        <TableHead>Aksi</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredUsers.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                            Tidak ada user yang ditemukan
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredUsers.map((user) => (
                          <TableRow key={user.id}>
                            <TableCell>{user.fullName || '-'}</TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {user.email}
                            </TableCell>
                            <TableCell>
                              <Badge variant={
                                user.role === 'admin' ? 'default' : 
                                user.role === 'freelancer' ? 'secondary' : 
                                'outline'
                              }>
                                {user.role}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm">
                              {user.location || '-'}
                            </TableCell>
                            <TableCell>{user.orderCount || 0}</TableCell>
                            <TableCell>
                              {user.suspended ? (
                                <Badge variant="destructive">Suspended</Badge>
                              ) : (
                                <Badge variant="default" className="bg-green-600">Active</Badge>
                              )}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {user.createdAt ? new Date(user.createdAt).toLocaleDateString('id-ID') : '-'}
                            </TableCell>
                            <TableCell>
                              {user.role !== 'admin' && (
                                <Button
                                  size="sm"
                                  variant={user.suspended ? "default" : "destructive"}
                                  onClick={() => handleSuspendUser(user.id, !user.suspended)}
                                >
                                  {user.suspended ? (
                                    <>
                                      <CheckSquare className="h-3 w-3 mr-1" />
                                      Aktifkan
                                    </>
                                  ) : (
                                    <>
                                      <Ban className="h-3 w-3 mr-1" />
                                      Suspend
                                    </>
                                  )}
                                </Button>
                              )}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
                <div className="mt-4 text-sm text-muted-foreground">
                  Menampilkan {filteredUsers.length} dari {users.length} pengguna
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Transactions Tab */}
          <TabsContent value="transactions" className="space-y-6">
            <Card className="bg-white/90 backdrop-blur-md border-white/20">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Riwayat Transaksi</CardTitle>
                    <CardDescription>Semua transaksi platform</CardDescription>
                  </div>
                  <Button onClick={handleBackupData} size="sm">
                    <Download className="h-4 w-4 mr-2" />
                    Export Data
                  </Button>
                </div>
                <div className="mt-4">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Cari transaksi..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border rounded-md"
                    />
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>ID</TableHead>
                        <TableHead>Tipe</TableHead>
                        <TableHead>Jumlah</TableHead>
                        <TableHead>Platform Fee</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Client</TableHead>
                        <TableHead>Freelancer</TableHead>
                        <TableHead>Tanggal</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredTransactions.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                            Tidak ada transaksi
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredTransactions.slice(0, 50).map((tx) => (
                          <TableRow key={tx.id}>
                            <TableCell className="font-mono text-xs">
                              {tx.id.substring(0, 12)}...
                            </TableCell>
                            <TableCell>
                              <Badge variant={tx.type === 'service' ? 'default' : 'secondary'}>
                                {tx.type === 'service' ? 'Service' : 'Asset'}
                              </Badge>
                            </TableCell>
                            <TableCell>{formatRupiah(tx.amount)}</TableCell>
                            <TableCell className="text-green-600">
                              {formatRupiah(tx.platformFee)}
                            </TableCell>
                            <TableCell>
                              <Badge variant={
                                tx.status === 'completed' ? 'default' :
                                tx.status === 'pending' ? 'secondary' :
                                tx.status === 'in_progress' ? 'outline' :
                                'destructive'
                              }>
                                {tx.status}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-sm">
                              {tx.clientName || '-'}
                            </TableCell>
                            <TableCell className="text-sm">
                              {tx.freelancerName || '-'}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {new Date(tx.createdAt).toLocaleDateString('id-ID')}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
                <div className="mt-4 text-sm text-muted-foreground">
                  Menampilkan {Math.min(filteredTransactions.length, 50)} dari {transactions.length} transaksi
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="bg-white/90 backdrop-blur-md border-white/20">
                <CardHeader>
                  <CardTitle className="text-sm">Pertumbuhan 30 Hari</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <div className="text-muted-foreground text-sm">Pengguna Baru</div>
                    <div className="text-2xl text-blue-600">{analytics?.growth.newUsers30d || 0}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-sm">Order Baru</div>
                    <div className="text-2xl text-purple-600">{analytics?.growth.newOrders30d || 0}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-sm">Revenue 30d</div>
                    <div className="text-2xl text-green-600">
                      {formatRupiah(analytics?.growth.revenue30d || 0)}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white/90 backdrop-blur-md border-white/20 lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-sm">Top Freelancers</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {analytics?.topFreelancers.slice(0, 5).map((freelancer, index) => (
                      <div key={freelancer.id} className="flex items-center justify-between pb-3 border-b border-gray-100 last:border-0">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                            {index + 1}
                          </div>
                          <div>
                            <div>{freelancer.fullName}</div>
                            <div className="text-xs text-muted-foreground">
                              {freelancer.completedProjects} projects • ⭐ {freelancer.rating.toFixed(1)}
                            </div>
                          </div>
                        </div>
                        <div className="text-green-600">
                          {formatRupiah(freelancer.totalEarnings)}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-white/90 backdrop-blur-md border-white/20">
              <CardHeader>
                <CardTitle>Order Status Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-yellow-50 rounded-lg">
                    <div className="text-3xl mb-2">{analytics?.ordersByStatus.pending || 0}</div>
                    <div className="text-sm text-muted-foreground">Pending</div>
                  </div>
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-3xl mb-2">{analytics?.ordersByStatus.inProgress || 0}</div>
                    <div className="text-sm text-muted-foreground">In Progress</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-3xl mb-2">{analytics?.ordersByStatus.completed || 0}</div>
                    <div className="text-sm text-muted-foreground">Completed</div>
                  </div>
                  <div className="text-center p-4 bg-red-50 rounded-lg">
                    <div className="text-3xl mb-2">{analytics?.ordersByStatus.cancelled || 0}</div>
                    <div className="text-sm text-muted-foreground">Cancelled</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* System Health Tab */}
          <TabsContent value="system" className="space-y-6">
            <Card className="bg-white/90 backdrop-blur-md border-white/20">
              <CardHeader>
                <CardTitle>System Health Check</CardTitle>
                <CardDescription>Monitor kesehatan dan status sistem</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <div className={`w-3 h-3 rounded-full ${health?.status === 'healthy' ? 'bg-green-500' : 'bg-red-500'} animate-pulse`} />
                    <span className="text-lg">
                      Status: <strong className={health?.status === 'healthy' ? 'text-green-600' : 'text-red-600'}>
                        {health?.status || 'Unknown'}
                      </strong>
                    </span>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Alert className={health?.checks.database.status === 'ok' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                      <Database className="h-4 w-4" />
                      <AlertDescription>
                        <div className="font-semibold mb-1">Database</div>
                        <div className="text-sm">{health?.checks.database.message}</div>
                        <div className="flex items-center gap-1 mt-2">
                          {health?.checks.database.status === 'ok' ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-600" />
                          )}
                          <span className="text-xs">{health?.checks.database.status}</span>
                        </div>
                      </AlertDescription>
                    </Alert>

                    <Alert className={health?.checks.auth.status === 'ok' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                      <Shield className="h-4 w-4" />
                      <AlertDescription>
                        <div className="font-semibold mb-1">Authentication</div>
                        <div className="text-sm">{health?.checks.auth.message}</div>
                        <div className="flex items-center gap-1 mt-2">
                          {health?.checks.auth.status === 'ok' ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-600" />
                          )}
                          <span className="text-xs">{health?.checks.auth.status}</span>
                        </div>
                      </AlertDescription>
                    </Alert>

                    <Alert className={health?.checks.api.status === 'ok' ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}>
                      <Activity className="h-4 w-4" />
                      <AlertDescription>
                        <div className="font-semibold mb-1">API</div>
                        <div className="text-sm">{health?.checks.api.message}</div>
                        <div className="flex items-center gap-1 mt-2">
                          {health?.checks.api.status === 'ok' ? (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-600" />
                          )}
                          <span className="text-xs">{health?.checks.api.status}</span>
                        </div>
                      </AlertDescription>
                    </Alert>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t">
                  <div>
                    <div className="text-muted-foreground text-sm mb-1">Total Users</div>
                    <div className="text-2xl">{health?.metrics.totalUsers || 0}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-sm mb-1">Total Orders</div>
                    <div className="text-2xl">{health?.metrics.totalOrders || 0}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-sm mb-1">Uptime</div>
                    <div className="text-2xl text-green-600">{health?.metrics.uptime || 'N/A'}</div>
                  </div>
                  <div>
                    <div className="text-muted-foreground text-sm mb-1">Last Check</div>
                    <div className="text-sm">
                      {health?.timestamp ? new Date(health.timestamp).toLocaleTimeString('id-ID') : 'N/A'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/90 backdrop-blur-md border-white/20">
              <CardHeader>
                <CardTitle>Data Management</CardTitle>
                <CardDescription>Backup dan restore data platform</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription>
                      Backup akan mengunduh semua data platform dalam format JSON. 
                      Simpan file backup dengan aman untuk keperluan recovery.
                    </AlertDescription>
                  </Alert>
                  
                  <div className="flex gap-3">
                    <Button onClick={handleBackupData} className="gap-2">
                      <Download className="h-4 w-4" />
                      Download Backup
                    </Button>
                    <Button variant="outline" className="gap-2" disabled>
                      <Database className="h-4 w-4" />
                      Restore Backup
                      <Badge variant="secondary" className="ml-2">Coming Soon</Badge>
                    </Button>
                  </div>

                  <div className="text-sm text-muted-foreground mt-4">
                    Last backup: {health?.metrics.lastBackup || 'Belum ada backup'}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-white/90 backdrop-blur-md border-white/20">
              <CardHeader>
                <CardTitle>Demo Data Generator</CardTitle>
                <CardDescription>Generate data dummy untuk testing</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Alert className="border-purple-200 bg-purple-50">
                    <Database className="h-4 w-4 text-purple-600" />
                    <AlertDescription>
                      Klik tombol di bawah untuk generate data dummy yang mencakup:
                      <ul className="list-disc list-inside mt-2 text-sm">
                        <li>25 Freelancer dengan berbagai spesialisasi</li>
                        <li>20 Client dari berbagai industri</li>
                        <li>60 Orders dengan status berbeda</li>
                        <li>40 Creative Assets (logo, template, dll)</li>
                        <li>35 Asset Purchases</li>
                      </ul>
                    </AlertDescription>
                  </Alert>
                  
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <div className="grid grid-cols-2 gap-4 mb-4">
                      <div>
                        <div className="text-sm text-muted-foreground">Total Users</div>
                        <div className="text-2xl">{stats?.totalUsers || 0}</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Total Orders</div>
                        <div className="text-2xl">{stats?.totalOrders || 0}</div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button 
                        onClick={() => handleSeedDummyData(false)} 
                        className="flex-1 bg-purple-600 hover:bg-purple-700"
                      >
                        <Database className="mr-2 h-4 w-4" />
                        Generate Data Dummy
                      </Button>
                      <Button 
                        onClick={handleCheckDummyData} 
                        variant="outline"
                        className="border-purple-300"
                      >
                        <AlertCircle className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <div className="text-sm text-muted-foreground">
                    💡 Data dummy menggunakan konteks Indonesia (nama, kota, metode pembayaran, dll)
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
