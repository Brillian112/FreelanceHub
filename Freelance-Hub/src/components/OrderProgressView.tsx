import { useState, useEffect } from 'react';
import { ArrowLeft, Clock, CheckCircle2, Circle, Upload, Download, MessageSquare, FileText, AlertCircle, XCircle } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';
import { Textarea } from './ui/textarea';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Separator } from './ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { toast } from 'sonner';
import { ordersAPI, getCurrentUser } from '../utils/api';

interface OrderProgressProps {
  orderId: string;
  onBack: () => void;
  userRole: 'client' | 'freelancer';
}

interface OrderMilestone {
  id: string;
  title: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'rejected';
  completedAt?: string;
  deliverables?: string[];
  feedback?: string;
}

interface OrderUpdate {
  id: string;
  message: string;
  createdBy: string;
  createdByName: string;
  createdAt: string;
  type: 'status' | 'comment' | 'file';
  file?: string;
}

export function OrderProgressView({ orderId, onBack, userRole }: OrderProgressProps) {
  const [order, setOrder] = useState<any>(null);
  const [milestones, setMilestones] = useState<OrderMilestone[]>([]);
  const [updates, setUpdates] = useState<OrderUpdate[]>([]);
  const [loading, setLoading] = useState(true);
  const [newComment, setNewComment] = useState('');
  const [uploadingFile, setUploadingFile] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [milestoneTitle, setMilestoneTitle] = useState('');
  const [milestoneDesc, setMilestoneDesc] = useState('');
  const [showAddMilestone, setShowAddMilestone] = useState(false);

  useEffect(() => {
    loadOrderDetails();
    // Refresh every 10 seconds
    const interval = setInterval(loadOrderDetails, 10000);
    return () => clearInterval(interval);
  }, [orderId]);

  const loadOrderDetails = async () => {
    try {
      setLoading(true);
      const response = await ordersAPI.getOrderById(orderId);
      
      if (!response || !response.order) {
        console.error('No order data in response:', response);
        toast.error('Order tidak ditemukan');
        setLoading(false);
        return;
      }

      setOrder(response.order);
      
      // Load milestones from order data
      if (response.order.milestones && Array.isArray(response.order.milestones)) {
        setMilestones(response.order.milestones);
      } else {
        // Set default milestones based on order status
        setDefaultMilestones(response.order.status, response.order);
      }

      // Load updates/timeline
      if (response.order.updates && Array.isArray(response.order.updates)) {
        setUpdates(response.order.updates);
      } else {
        setUpdates([]);
      }
    } catch (error: any) {
      console.error('Failed to load order details:', error);
      toast.error(`Gagal memuat detail pesanan: ${error.message || 'Unknown error'}`);
    } finally {
      setLoading(false);
    }
  };

  const setDefaultMilestones = (status: string, orderData?: any) => {
    const currentOrder = orderData || order;
    const defaultMilestones: OrderMilestone[] = [
      {
        id: '1',
        title: 'Pesanan Dibuat',
        description: 'Pesanan telah dibuat dan menunggu konfirmasi freelancer',
        status: 'completed',
        completedAt: currentOrder?.createdAt || new Date().toISOString()
      },
      {
        id: '2',
        title: 'Pembayaran Dikonfirmasi',
        description: 'Pembayaran telah dikonfirmasi dan dana disimpan di escrow',
        status: status === 'pending' ? 'in-progress' : 'completed',
        completedAt: status !== 'pending' ? new Date().toISOString() : undefined
      },
      {
        id: '3',
        title: 'Freelancer Sedang Mengerjakan',
        description: 'Freelancer sedang mengerjakan proyek Anda',
        status: status === 'in-progress' ? 'in-progress' : status === 'completed' || status === 'delivered' || status === 'in-review' ? 'completed' : 'pending'
      },
      {
        id: '4',
        title: 'Hasil Dikirim',
        description: 'Freelancer telah mengirimkan hasil pekerjaan',
        status: status === 'delivered' || status === 'in-review' || status === 'completed' ? 'completed' : 'pending'
      },
      {
        id: '5',
        title: 'Pesanan Selesai',
        description: 'Pesanan telah selesai dan dana telah ditransfer',
        status: status === 'completed' ? 'completed' : 'pending',
        completedAt: status === 'completed' ? currentOrder?.completedAt : undefined
      }
    ];
    setMilestones(defaultMilestones);
  };

  const handleAddComment = async () => {
    if (!newComment.trim()) {
      toast.error('Komentar tidak boleh kosong');
      return;
    }

    try {
      const update = {
        message: newComment,
        type: 'comment'
      };

      await ordersAPI.addOrderUpdate(orderId, update);
      toast.success('Komentar ditambahkan');
      setNewComment('');
      await loadOrderDetails();
    } catch (error) {
      console.error('Failed to add comment:', error);
      toast.error('Gagal menambahkan komentar');
    }
  };

  const handleFileUpload = async () => {
    if (!selectedFile) {
      toast.error('Pilih file terlebih dahulu');
      return;
    }

    try {
      setUploadingFile(true);
      
      // In production, upload to storage
      // For now, simulate upload
      const update = {
        message: `Mengunggah file: ${selectedFile.name}`,
        type: 'file',
        file: selectedFile.name
      };

      await ordersAPI.addOrderUpdate(orderId, update);
      toast.success('File berhasil diunggah');
      setSelectedFile(null);
      await loadOrderDetails();
    } catch (error) {
      console.error('Failed to upload file:', error);
      toast.error('Gagal mengunggah file');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleAddMilestone = async () => {
    if (!milestoneTitle.trim()) {
      toast.error('Judul milestone tidak boleh kosong');
      return;
    }

    try {
      const newMilestone: OrderMilestone = {
        id: Date.now().toString(),
        title: milestoneTitle,
        description: milestoneDesc,
        status: 'pending'
      };

      const updatedMilestones = [...milestones, newMilestone];
      
      // Update order with new milestones
      await ordersAPI.updateOrder(orderId, { milestones: updatedMilestones });
      
      toast.success('Milestone ditambahkan');
      setShowAddMilestone(false);
      setMilestoneTitle('');
      setMilestoneDesc('');
      await loadOrderDetails();
    } catch (error) {
      console.error('Failed to add milestone:', error);
      toast.error('Gagal menambahkan milestone');
    }
  };

  const handleCompleteMilestone = async (milestoneId: string) => {
    if (userRole !== 'freelancer') {
      toast.error('Hanya freelancer yang bisa menyelesaikan milestone');
      return;
    }

    try {
      const updatedMilestones = milestones.map(m => 
        m.id === milestoneId 
          ? { ...m, status: 'completed' as const, completedAt: new Date().toISOString() }
          : m
      );

      await ordersAPI.updateOrder(orderId, { milestones: updatedMilestones });
      toast.success('Milestone diselesaikan');
      await loadOrderDetails();
    } catch (error) {
      console.error('Failed to complete milestone:', error);
      toast.error('Gagal menyelesaikan milestone');
    }
  };

  const getProgressPercentage = () => {
    if (milestones.length === 0) return 0;
    const completedCount = milestones.filter(m => m.status === 'completed').length;
    return Math.round((completedCount / milestones.length) * 100);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'in-progress': return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'delivered': return 'bg-purple-100 text-purple-800 border-purple-300';
      case 'completed': return 'bg-green-100 text-green-800 border-green-300';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getMilestoneIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle2 className="h-6 w-6 text-green-600" />;
      case 'in-progress': return <Clock className="h-6 w-6 text-blue-600" />;
      case 'rejected': return <XCircle className="h-6 w-6 text-red-600" />;
      default: return <Circle className="h-6 w-6 text-gray-400" />;
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    try {
      return new Date(dateString).toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (e) {
      return dateString;
    }
  };

  if (loading && !order) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
          <p className="mt-4 text-gray-600 text-lg">Memuat detail pesanan...</p>
        </div>
      </div>
    );
  }

  if (!loading && !order) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
        <div className="text-center max-w-md">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Pesanan Tidak Ditemukan</h2>
          <p className="text-gray-600 mb-6">Order ID: {orderId}</p>
          <Button onClick={onBack} className="bg-blue-500 hover:bg-blue-600">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Kembali ke Daftar Order
          </Button>
        </div>
      </div>
    );
  }

  const progressPercentage = getProgressPercentage();
  
  // Safe access to order properties
  const orderTitle = order?.serviceTitle || order?.projectDescription || 'Order';
  const orderStatus = order?.status || 'pending';
  const orderId_display = order?.id || orderId;
  const orderCreatedAt = order?.createdAt || new Date().toISOString();
  const freelancerName = order?.freelancerName || 'Freelancer';
  const freelancerAvatar = order?.freelancerAvatar;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <Button
            variant="ghost"
            onClick={onBack}
            className="mb-4 bg-white/90 hover:bg-white text-gray-700 shadow-sm"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Kembali
          </Button>

          <Card className="bg-white/95 backdrop-blur-sm shadow-xl border-gray-200">
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-3">
                    <CardTitle className="text-2xl text-gray-900">
                      {orderTitle}
                    </CardTitle>
                    <Badge className={`${getStatusColor(orderStatus)} border font-medium`}>
                      {orderStatus === 'pending' && 'Menunggu'}
                      {orderStatus === 'in-progress' && 'Sedang Dikerjakan'}
                      {orderStatus === 'in-review' && 'Review'}
                      {orderStatus === 'delivered' && 'Terkirim'}
                      {orderStatus === 'completed' && 'Selesai'}
                      {orderStatus === 'cancelled' && 'Dibatalkan'}
                      {!['pending', 'in-progress', 'in-review', 'delivered', 'completed', 'cancelled'].includes(orderStatus) && orderStatus}
                    </Badge>
                  </div>
                  <CardDescription className="text-gray-600">
                    Order ID: {orderId_display} • Dibuat: {formatDate(orderCreatedAt)}
                  </CardDescription>
                </div>

                <div className="flex items-center gap-3">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={freelancerAvatar} />
                    <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                      {freelancerName.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-gray-900">{freelancerName}</p>
                    <p className="text-sm text-gray-500">
                      {userRole === 'client' ? 'Freelancer' : 'Client'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="mt-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Progress Keseluruhan</span>
                  <span className="text-sm font-bold text-blue-600">{progressPercentage}%</span>
                </div>
                <Progress value={progressPercentage} className="h-3" />
              </div>
            </CardHeader>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Timeline */}
          <div className="lg:col-span-2 space-y-6">
            {/* Milestones Timeline */}
            <Card className="bg-white/95 backdrop-blur-sm shadow-lg border-gray-200">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-gray-900">Timeline Progress</CardTitle>
                  {userRole === 'freelancer' && (
                    <Dialog open={showAddMilestone} onOpenChange={setShowAddMilestone}>
                      <DialogTrigger asChild>
                        <Button size="sm" variant="outline">
                          + Milestone
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-white">
                        <DialogHeader>
                          <DialogTitle className="text-gray-900">Tambah Milestone</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <div>
                            <Label className="text-gray-700">Judul</Label>
                            <Input
                              value={milestoneTitle}
                              onChange={(e) => setMilestoneTitle(e.target.value)}
                              placeholder="Contoh: Desain Logo"
                              className="bg-white border-gray-300 text-gray-900"
                            />
                          </div>
                          <div>
                            <Label className="text-gray-700">Deskripsi</Label>
                            <Textarea
                              value={milestoneDesc}
                              onChange={(e) => setMilestoneDesc(e.target.value)}
                              placeholder="Detail milestone..."
                              className="bg-white border-gray-300 text-gray-900"
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button
                              variant="outline"
                              onClick={() => setShowAddMilestone(false)}
                              className="flex-1"
                            >
                              Batal
                            </Button>
                            <Button
                              onClick={handleAddMilestone}
                              className="flex-1 bg-blue-500 hover:bg-blue-600"
                            >
                              Tambah
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {milestones.map((milestone, index) => (
                    <div key={milestone.id} className="relative">
                      {/* Connector Line */}
                      {index < milestones.length - 1 && (
                        <div className="absolute left-3 top-10 bottom-0 w-0.5 bg-gray-200" />
                      )}
                      
                      <div className="flex gap-4">
                        <div className="flex-shrink-0 relative z-10 bg-white">
                          {getMilestoneIcon(milestone.status)}
                        </div>
                        
                        <div className="flex-1 pb-6">
                          <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-semibold text-gray-900">{milestone.title}</h4>
                              {milestone.status === 'pending' && userRole === 'freelancer' && (
                                <Button
                                  size="sm"
                                  onClick={() => handleCompleteMilestone(milestone.id)}
                                  className="bg-green-500 hover:bg-green-600 text-white"
                                >
                                  <CheckCircle2 className="h-4 w-4 mr-1" />
                                  Selesai
                                </Button>
                              )}
                            </div>
                            <p className="text-sm text-gray-600 mb-2">{milestone.description}</p>
                            {milestone.completedAt && (
                              <p className="text-xs text-gray-500">
                                Selesai: {formatDate(milestone.completedAt)}
                              </p>
                            )}
                            {milestone.deliverables && milestone.deliverables.length > 0 && (
                              <div className="mt-3 flex flex-wrap gap-2">
                                {milestone.deliverables.map((file, idx) => (
                                  <Badge key={idx} variant="outline" className="bg-white">
                                    <FileText className="h-3 w-3 mr-1" />
                                    {file}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Activity Updates */}
            <Card className="bg-white/95 backdrop-blur-sm shadow-lg border-gray-200">
              <CardHeader>
                <CardTitle className="text-gray-900">Activity & Updates</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {updates.length === 0 ? (
                    <div className="text-center py-8">
                      <MessageSquare className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                      <p className="text-gray-500">Belum ada update</p>
                    </div>
                  ) : (
                    updates.map((update) => (
                      <div key={update.id} className="flex gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="bg-gray-200 text-gray-600 text-xs">
                            {update.createdByName?.charAt(0) || 'U'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="bg-gray-50 rounded-lg p-3 border border-gray-200">
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-medium text-sm text-gray-900">{update.createdByName}</span>
                              <span className="text-xs text-gray-500">{formatDate(update.createdAt)}</span>
                            </div>
                            <p className="text-sm text-gray-700">{update.message}</p>
                            {update.type === 'file' && update.file && (
                              <Button size="sm" variant="outline" className="mt-2">
                                <Download className="h-3 w-3 mr-1" />
                                {update.file}
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <Separator className="my-4" />

                {/* Add Comment */}
                <div className="space-y-3">
                  <Textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Tulis komentar atau update..."
                    className="bg-white border-gray-300 text-gray-900 placeholder:text-gray-400"
                    rows={3}
                  />
                  <Button
                    onClick={handleAddComment}
                    className="w-full bg-blue-500 hover:bg-blue-600"
                  >
                    <MessageSquare className="h-4 w-4 mr-2" />
                    Kirim Komentar
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Order Info & Actions */}
          <div className="space-y-6">
            {/* Order Details */}
            <Card className="bg-white/95 backdrop-blur-sm shadow-lg border-gray-200">
              <CardHeader>
                <CardTitle className="text-gray-900">Detail Pesanan</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-gray-600 text-sm">Harga</Label>
                  <p className="text-2xl font-bold text-gray-900">
                    Rp {(order?.price || order?.amount || 0).toLocaleString('id-ID')}
                  </p>
                </div>

                <Separator />

                <div>
                  <Label className="text-gray-600 text-sm">Deskripsi</Label>
                  <p className="text-gray-800 text-sm mt-1">
                    {order?.description || order?.projectDescription || 'Tidak ada deskripsi'}
                  </p>
                </div>

                <Separator />

                <div>
                  <Label className="text-gray-600 text-sm">Deadline</Label>
                  <p className="text-gray-800 font-medium">
                    {order?.deadline ? formatDate(order.deadline) : 'Tidak ada deadline'}
                  </p>
                </div>

                {order?.customRequirements && (
                  <>
                    <Separator />
                    <div>
                      <Label className="text-gray-600 text-sm">Persyaratan Khusus</Label>
                      <p className="text-gray-800 text-sm mt-1">{order.customRequirements}</p>
                    </div>
                  </>
                )}

                {order?.paymentMethod && (
                  <>
                    <Separator />
                    <div>
                      <Label className="text-gray-600 text-sm">Metode Pembayaran</Label>
                      <p className="text-gray-800 font-medium capitalize">{order.paymentMethod}</p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* File Upload (Freelancer Only) */}
            {userRole === 'freelancer' && (
              <Card className="bg-white/95 backdrop-blur-sm shadow-lg border-gray-200">
                <CardHeader>
                  <CardTitle className="text-gray-900">Upload File</CardTitle>
                  <CardDescription>Upload hasil pekerjaan Anda</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Input
                    type="file"
                    onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                    className="bg-white border-gray-300 text-gray-900"
                  />
                  <Button
                    onClick={handleFileUpload}
                    disabled={!selectedFile || uploadingFile}
                    className="w-full bg-green-500 hover:bg-green-600"
                  >
                    {uploadingFile ? (
                      <>
                        <Clock className="h-4 w-4 mr-2 animate-spin" />
                        Mengunggah...
                      </>
                    ) : (
                      <>
                        <Upload className="h-4 w-4 mr-2" />
                        Upload File
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Quick Actions */}
            <Card className="bg-white/95 backdrop-blur-sm shadow-lg border-gray-200">
              <CardHeader>
                <CardTitle className="text-gray-900">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => {
                    toast.info('Chat feature coming soon...');
                  }}
                >
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Chat dengan {userRole === 'client' ? 'Freelancer' : 'Client'}
                </Button>
                
                {(orderStatus === 'delivered' || orderStatus === 'in-review') && userRole === 'client' && (
                  <Button
                    className="w-full justify-start bg-green-500 hover:bg-green-600 text-white"
                    onClick={async () => {
                      try {
                        await ordersAPI.updateOrderStatus(orderId, 'completed');
                        toast.success('Pesanan ditandai selesai!');
                        await loadOrderDetails();
                      } catch (error) {
                        console.error('Failed to complete order:', error);
                        toast.error('Gagal menyelesaikan pesanan');
                      }
                    }}
                  >
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    Terima & Selesaikan
                  </Button>
                )}

                {orderStatus === 'in-progress' && userRole === 'freelancer' && (
                  <Button
                    className="w-full justify-start bg-purple-500 hover:bg-purple-600 text-white"
                    onClick={async () => {
                      try {
                        await ordersAPI.updateOrderStatus(orderId, 'in-review');
                        toast.success('Status diubah ke Review!');
                        await loadOrderDetails();
                      } catch (error) {
                        console.error('Failed to mark as delivered:', error);
                        toast.error('Gagal mengubah status');
                      }
                    }}
                  >
                    <Upload className="h-4 w-4 mr-2" />
                    Tandai Terkirim
                  </Button>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
