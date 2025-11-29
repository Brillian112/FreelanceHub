import { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle2, Clock, Circle } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { toast } from 'sonner';
import { ordersAPI } from '../utils/api';

interface Props {
  orderId: string;
  order?: any; // Optional order object to avoid API call
  onBack: () => void;
  userRole: 'client' | 'freelancer';
}

export function OrderProgressView({ orderId, order: initialOrder, onBack, userRole }: Props) {
  const [order, setOrder] = useState<any>(initialOrder || null);
  const [loading, setLoading] = useState(!initialOrder);

  useEffect(() => {
    // Only fetch from API if order wasn't provided
    if (!initialOrder) {
      loadOrder();
    }
  }, [orderId, initialOrder]);

  const loadOrder = async () => {
    try {
      setLoading(true);
      const response = await ordersAPI.getOrderById(orderId);
      setOrder(response.order || null);
    } catch (error: any) {
      console.error('Load error:', error);
      toast.error('Gagal memuat order');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen p-6 md:p-8 relative z-10 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-white border-r-transparent"></div>
          <p className="mt-4 text-white/80">Memuat data...</p>
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen p-6 md:p-8 relative z-10 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl text-white mb-4">Order Tidak Ditemukan</h2>
          <p className="text-white/60 mb-6">Order ID: {orderId}</p>
          <Button onClick={onBack} className="bg-white/10 hover:bg-white/20 text-white">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Kembali
          </Button>
        </div>
      </div>
    );
  }

  const status = order.status || 'pending';
  const milestones = [
    { id: '1', title: 'Pesanan Dibuat', status: 'completed' },
    { id: '2', title: 'Pembayaran Dikonfirmasi', status: status === 'pending' ? 'pending' : 'completed' },
    { id: '3', title: 'Sedang Dikerjakan', status: status === 'in-progress' ? 'in-progress' : status === 'in-review' || status === 'completed' ? 'completed' : 'pending' },
    { id: '4', title: 'Terkirim', status: status === 'in-review' || status === 'completed' ? 'completed' : 'pending' },
    { id: '5', title: 'Selesai', status: status === 'completed' ? 'completed' : 'pending' }
  ];

  const completed = milestones.filter(m => m.status === 'completed').length;
  const progress = Math.round((completed / milestones.length) * 100);

  const statusLabels: Record<string, string> = {
    pending: 'Pending',
    'in-progress': 'Dalam Proses',
    'in-review': 'Review',
    completed: 'Selesai',
    cancelled: 'Dibatalkan',
  };

  return (
    <div className="min-h-screen p-6 md:p-8 relative z-10 max-w-7xl mx-auto">
      <div className="max-w-4xl mx-auto">
        <Button 
          onClick={onBack} 
          className="mb-6 text-white/80 hover:text-white hover:bg-white/10"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Kembali
        </Button>

        <Card className="bg-black/60 backdrop-blur-md border-white/20 text-white mb-6">
          <CardHeader>
            <div className="flex items-center justify-between mb-4">
              <CardTitle className="text-2xl">Progress Order</CardTitle>
              <Badge className={
                status === 'pending' ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30' :
                status === 'in-progress' ? 'bg-blue-500/20 text-blue-300 border-blue-500/30' :
                status === 'in-review' ? 'bg-purple-500/20 text-purple-300 border-purple-500/30' :
                status === 'completed' ? 'bg-green-500/20 text-green-300 border-green-500/30' :
                'bg-gray-500/20 text-gray-300 border-gray-500/30'
              }>
                {statusLabels[status] || status}
              </Badge>
            </div>
            <div className="space-y-2">
              <p className="text-sm text-white/60">Order ID: {order.id}</p>
              <p className="text-sm text-white/60">Total: Rp {(order.amount || 0).toLocaleString('id-ID')}</p>
              {order.projectDescription && (
                <p className="text-sm text-white/80 mt-3">{order.projectDescription}</p>
              )}
            </div>
            <div className="mt-4">
              <div className="flex justify-between mb-2">
                <span className="text-sm">Progress</span>
                <span className="text-sm text-blue-400">{progress}%</span>
              </div>
              <Progress value={progress} className="h-3" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {milestones.map((milestone, index) => (
                <div key={milestone.id} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    {milestone.status === 'completed' ? (
                      <CheckCircle2 className="h-6 w-6 text-green-400" />
                    ) : milestone.status === 'in-progress' ? (
                      <Clock className="h-6 w-6 text-blue-400 animate-pulse" />
                    ) : (
                      <Circle className="h-6 w-6 text-white/30" />
                    )}
                    {index < milestones.length - 1 && (
                      <div className="w-0.5 h-12 bg-white/20 my-2" />
                    )}
                  </div>
                  <div className="flex-1 pb-8">
                    <h4 className={`${
                      milestone.status === 'completed' ? 'text-white' : 'text-white/50'
                    }`}>
                      {milestone.title}
                    </h4>
                  </div>
                </div>
              ))}
            </div>

            {status === 'in-review' && userRole === 'client' && (
              <Button
                className="w-full mt-6 bg-green-500 hover:bg-green-600"
                onClick={async () => {
                  try {
                    await ordersAPI.updateOrderStatus(orderId, 'completed');
                    toast.success('Order selesai!');
                    // Update local state
                    setOrder({ ...order, status: 'completed' });
                  } catch (error) {
                    console.error('Error completing order:', error);
                    toast.error('Gagal menyelesaikan order. Ini adalah demo mode.');
                    // Still update locally for demo purposes
                    setOrder({ ...order, status: 'completed' });
                  }
                }}
              >
                <CheckCircle2 className="mr-2 h-4 w-4" />
                Terima & Selesaikan
              </Button>
            )}

            {status === 'in-progress' && userRole === 'freelancer' && (
              <Button
                className="w-full mt-6 bg-purple-500 hover:bg-purple-600"
                onClick={async () => {
                  try {
                    await ordersAPI.updateOrderStatus(orderId, 'in-review');
                    toast.success('Ditandai sebagai terkirim!');
                    // Update local state
                    setOrder({ ...order, status: 'in-review' });
                  } catch (error) {
                    console.error('Error updating status:', error);
                    toast.error('Gagal mengupdate status. Ini adalah demo mode.');
                    // Still update locally for demo purposes
                    setOrder({ ...order, status: 'in-review' });
                  }
                }}
              >
                Tandai Sebagai Terkirim
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
