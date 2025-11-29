import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { ArrowLeft, MessageSquare, CheckCircle, Star, Eye } from 'lucide-react';
import { ordersAPI } from '../utils/api';
import { toast } from 'sonner';
import { OrderProgressView } from './OrderProgressViewSimple';
import { mockOrders } from '../data/mockData';
import { RatingDemoInfo } from './RatingDemoInfo';

interface Order {
  id: string;
  postId: string;
  clientId: string;
  clientName?: string;
  freelancerId: string;
  freelancerName?: string;
  status: string;
  escrowStatus: string;
  amount: number;
  platformFee: number;
  freelancerAmount: number;
  paymentMethod: string;
  projectDescription?: string;
  createdAt: string;
  updatedAt: string;
  reviewed?: boolean;
}

interface OrdersListProps {
  userId: string;
  userRole: 'client' | 'freelancer';
  onBack: () => void;
  onChat?: (orderId: string, otherUserId: string) => void;
  onReview?: (order: Order) => void;
}

export function OrdersList({ userId, userRole, onBack, onChat, onReview }: OrdersListProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    loadOrders();
  }, [userId]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await ordersAPI.getUserOrders(userId);
      const apiOrders = response.orders || [];
      
      // If no orders from API, use mock orders for demo
      if (apiOrders.length === 0) {
        setOrders(mockOrders as Order[]);
      } else {
        setOrders(apiOrders);
      }
    } catch (error) {
      console.error('Failed to load orders:', error);
      // If API fails, show mock orders as fallback
      setOrders(mockOrders as Order[]);
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      setUpdating(orderId);
      await ordersAPI.updateStatus(orderId, newStatus);
      toast.success('Status order berhasil diupdate');
      await loadOrders();
    } catch (error) {
      console.error('Failed to update order status:', error);
      toast.error('Gagal mengupdate status order. Ini adalah demo mode.');
      // Update local state for demo purposes
      setOrders(prevOrders => 
        prevOrders.map(order => 
          order.id === orderId ? { ...order, status: newStatus, updatedAt: new Date().toISOString() } : order
        )
      );
    } finally {
      setUpdating(null);
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      pending: 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
      'in-progress': 'bg-blue-500/20 text-blue-300 border-blue-500/30',
      'in-review': 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      completed: 'bg-green-500/20 text-green-300 border-green-500/30',
      cancelled: 'bg-red-500/20 text-red-300 border-red-500/30',
    };

    const labels: Record<string, string> = {
      pending: 'Pending',
      'in-progress': 'Dalam Proses',
      'in-review': 'Review',
      completed: 'Selesai',
      cancelled: 'Dibatalkan',
    };

    return (
      <Badge className={variants[status] || variants.pending}>
        {labels[status] || status}
      </Badge>
    );
  };

  const getEscrowBadge = (escrowStatus?: string) => {
    if (!escrowStatus) return null;
    
    const safeStatus = escrowStatus || 'pending';
    const variants: Record<string, string> = {
      pending: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
      held: 'bg-orange-500/20 text-orange-300 border-orange-500/30',
      released: 'bg-green-500/20 text-green-300 border-green-500/30',
      refunded: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
    };

    const labels: Record<string, string> = {
      pending: 'Pending',
      held: 'Di-Hold',
      released: 'Dirilis',
      refunded: 'Dikembalikan',
    };

    return (
      <Badge className={variants[safeStatus] || variants.pending}>
        Escrow: {labels[safeStatus] || safeStatus}
      </Badge>
    );
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch (e) {
      return 'Invalid Date';
    }
  };

  const getNextActions = (order: Order) => {
    if (userRole === 'freelancer') {
      if (order.status === 'in-progress') {
        return (
          <Button
            size="sm"
            onClick={() => updateOrderStatus(order.id, 'in-review')}
            disabled={updating === order.id}
            className="bg-purple-500 hover:bg-purple-600"
          >
            <CheckCircle className="h-4 w-4 mr-2" />
            Submit Review
          </Button>
        );
      }
    } else {
      // Client actions
      if (order.status === 'in-review') {
        return (
          <div className="flex gap-2">
            <Button
              size="sm"
              onClick={() => updateOrderStatus(order.id, 'completed')}
              disabled={updating === order.id}
              className="bg-green-500 hover:bg-green-600"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Approve
            </Button>
          </div>
        );
      } else if (order.status === 'completed' && !order.reviewed) {
        return (
          <Button
            size="sm"
            onClick={() => onReview?.(order)}
            className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600"
          >
            <Star className="h-4 w-4 mr-2" />
            Berikan Rating
          </Button>
        );
      }
    }
    return null;
  };

  // Show order progress view if order is selected
  if (selectedOrderId && selectedOrder) {
    return (
      <OrderProgressView 
        orderId={selectedOrderId}
        order={selectedOrder}
        onBack={() => {
          setSelectedOrderId(null);
          setSelectedOrder(null);
        }}
        userRole={userRole}
      />
    );
  }

  return (
    <div className="min-h-screen p-6 md:p-8 relative z-10">
      <div className="container mx-auto px-6 py-8">
        <Button
          variant="ghost"
          onClick={onBack}
          className="mb-6 text-white/80 hover:text-white"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Kembali
        </Button>

        <Card className="bg-black/60 backdrop-blur-md border-white/20 text-white mb-6">
          <CardHeader>
            <CardTitle>Daftar Order</CardTitle>
          </CardHeader>
        </Card>

        {/* Rating Demo Info - hanya tampil jika user adalah client */}
        {userRole === 'client' && <RatingDemoInfo />}

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-white border-r-transparent"></div>
            <p className="mt-4 text-white/80">Memuat orders...</p>
          </div>
        ) : orders.length === 0 ? (
          <Card className="bg-black/60 backdrop-blur-md border-white/20 text-white">
            <CardContent className="py-12 text-center">
              <p className="text-white/70">Belum ada order</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {orders.filter(order => order !== null && order !== undefined).map((order) => (
              <Card 
                key={order.id}
                className="bg-black/60 backdrop-blur-md border-white/20 text-white hover:bg-black/70 transition-all"
              >
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3 flex-wrap">
                        {getStatusBadge(order?.status || 'pending')}
                        {getEscrowBadge(order?.escrowStatus || 'pending')}
                        {order?.reviewed && (
                          <Badge className="bg-green-500/20 text-green-300 border-green-500/30">
                            <Star className="h-3 w-3 mr-1 fill-green-300" />
                            Sudah Direview
                          </Badge>
                        )}
                      </div>

                      <div className="space-y-2 mb-4">
                        <div>
                          <p className="text-xs text-white/60">ID Order</p>
                          <p className="font-mono text-sm">{order.id}</p>
                        </div>
                        
                        {(order.freelancerName || order.clientName) && (
                          <div>
                            <p className="text-xs text-white/60">
                              {userRole === 'client' ? 'Freelancer' : 'Client'}
                            </p>
                            <p className="text-sm">
                              {userRole === 'client' ? order.freelancerName : order.clientName}
                            </p>
                          </div>
                        )}
                        
                        {order.projectDescription && (
                          <div>
                            <p className="text-xs text-white/60">Deskripsi Proyek</p>
                            <p className="text-sm">{order.projectDescription}</p>
                          </div>
                        )}

                        <div className="grid grid-cols-2 gap-4 mt-3">
                          <div>
                            <p className="text-xs text-white/60">Total</p>
                            <p className="text-lg">Rp {(order?.amount || 0).toLocaleString('id-ID')}</p>
                          </div>
                          {userRole === 'freelancer' && order?.freelancerAmount && (
                            <div>
                              <p className="text-xs text-white/60">Pendapatan (95%)</p>
                              <p className="text-lg text-green-400">
                                Rp {order.freelancerAmount.toLocaleString('id-ID')}
                              </p>
                            </div>
                          )}
                        </div>

                        <div className="pt-3 border-t border-white/10">
                          <p className="text-xs text-white/60">
                            Dibuat: {order?.createdAt ? formatDate(order.createdAt) : 'N/A'}
                          </p>
                          <p className="text-xs text-white/60">
                            Terakhir diupdate: {order?.updatedAt ? formatDate(order.updatedAt) : 'N/A'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col gap-2">
                      <Button
                        size="sm"
                        onClick={() => {
                          setSelectedOrderId(order?.id || '');
                          setSelectedOrder(order);
                        }}
                        className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        Lihat Progress
                      </Button>
                      
                      {order && getNextActions(order)}
                      
                      {onChat && order && (order.status === 'in-progress' || order.status === 'in-review') && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => onChat(
                            order.id, 
                            userRole === 'client' ? order.freelancerId : order.clientId
                          )}
                          className="border-white/20 text-white hover:bg-white/10"
                        >
                          <MessageSquare className="h-4 w-4 mr-2" />
                          Chat
                        </Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}</div>
        )}
      </div>
    </div>
  );
}
