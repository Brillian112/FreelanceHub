import { useState } from 'react';
import { X, CreditCard, Building2, Wallet, CheckCircle2, Shield, Clock, DollarSign } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import type { PortfolioPost, PaymentMethod } from '../types';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { ordersAPI, paymentsAPI, getCurrentUser } from '../utils/api';
import { toast } from 'sonner';

interface OrderServiceModalProps {
  open: boolean;
  post: PortfolioPost | null;
  onClose: () => void;
  onConfirmOrder?: (paymentMethod: PaymentMethod) => void;
  onSuccess?: () => void;
}

export function OrderServiceModal({ open, post, onClose, onConfirmOrder, onSuccess }: OrderServiceModalProps) {
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>('credit-card');
  const [step, setStep] = useState<'payment' | 'confirm'>('payment');
  const [projectDescription, setProjectDescription] = useState('');
  const [processing, setProcessing] = useState(false);
  const currentUser = getCurrentUser();

  if (!post) return null;

  const platformFee = post.price ? post.price * 0.05 : 0; // 5% platform fee
  const total = post.price ? post.price + platformFee : 0;

  const paymentMethods = [
    { id: 'credit-card' as PaymentMethod, name: 'Kartu Kredit/Debit', icon: CreditCard, desc: 'Visa, Mastercard, Amex' },
    { id: 'bank-transfer' as PaymentMethod, name: 'Transfer Bank', icon: Building2, desc: 'BCA, Mandiri, BNI, BRI' },
    { id: 'e-wallet' as PaymentMethod, name: 'E-Wallet', icon: Wallet, desc: 'GoPay, OVO, Dana, ShopeePay' }
  ];

  const handleConfirm = async () => {
    if (!currentUser || !post.price) {
      toast.error('Unable to process order');
      return;
    }

    if (!projectDescription.trim()) {
      toast.error('Silakan berikan deskripsi proyek');
      return;
    }

    try {
      setProcessing(true);

      // Create order
      const orderResponse = await ordersAPI.create({
        postId: post.id,
        freelancerId: post.freelancerId,
        amount: total,
        paymentMethod: selectedPayment,
        projectDescription
      });

      // Process payment
      await paymentsAPI.process({
        orderId: orderResponse.order.id,
        paymentMethod: selectedPayment,
        paymentDetails: {
          mockPayment: true
        }
      });

      toast.success('Order berhasil dibuat! Menunggu freelancer untuk memulai.');
      
      // Legacy callback
      if (onConfirmOrder) {
        onConfirmOrder(selectedPayment);
      }
      
      if (onSuccess) {
        onSuccess();
      }
      
      setStep('payment');
      setProjectDescription('');
      onClose();
    } catch (error) {
      console.error('Order creation error:', error);
      toast.error('Gagal membuat order. Silakan coba lagi.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Order Service</DialogTitle>
          <DialogDescription>
            Lengkapi detail order dan lakukan pembayaran dengan sistem escrow yang aman
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Service Details */}
          <Card className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50">
            <div className="flex gap-4">
              <Avatar className="h-12 w-12">
                <AvatarImage src={post.freelancerAvatar} />
                <AvatarFallback>{post.freelancerName.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h4 className="mb-1">{post.title}</h4>
                <p className="text-sm text-muted-foreground mb-2">{post.freelancerName}</p>
                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center gap-1">
                    <DollarSign className="h-3 w-3" />
                    <span>Rp {post.price?.toLocaleString('id-ID')}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>{post.deliveryTime}</span>
                  </div>
                </div>
              </div>
            </div>
          </Card>

          {/* Escrow Protection Info */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex gap-3">
              <Shield className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-green-900 mb-1">🔒 Jaminan Proteksi Escrow</h4>
                <p className="text-sm text-green-800 mb-2">
                  Pembayaran Anda 100% aman dengan sistem escrow kami:
                </p>
                <ul className="text-sm text-green-800 space-y-1 list-disc list-inside">
                  <li>Dana disimpan aman sampai pekerjaan selesai</li>
                  <li>Anda review dan approve pekerjaan sebelum dana dicairkan</li>
                  <li>Refund penuh jika pekerjaan tidak sesuai</li>
                  <li>Resolusi sengketa tersedia 24/7</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Project Description */}
          <div className="space-y-2">
            <Label>Deskripsi Proyek *</Label>
            <Textarea
              value={projectDescription}
              onChange={(e) => setProjectDescription(e.target.value)}
              placeholder="Jelaskan detail proyek Anda, requirement, dan ekspektasi..."
              className="min-h-[100px]"
              required
            />
            <p className="text-xs text-muted-foreground">
              Berikan detail yang jelas untuk membantu freelancer memahami kebutuhan Anda
            </p>
          </div>

          {/* Payment Method Selection */}
          <div className="space-y-3">
            <h4>Pilih Metode Pembayaran</h4>
            <div className="grid gap-3">
              {paymentMethods.map((method) => (
                <Card
                  key={method.id}
                  className={`p-4 cursor-pointer transition-all ${
                    selectedPayment === method.id
                      ? 'border-blue-500 bg-blue-50'
                      : 'hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedPayment(method.id)}
                >
                  <div className="flex items-center gap-3">
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                      selectedPayment === method.id
                        ? 'bg-blue-100'
                        : 'bg-gray-100'
                    }`}>
                      <method.icon className={`h-5 w-5 ${
                        selectedPayment === method.id ? 'text-blue-600' : 'text-gray-600'
                      }`} />
                    </div>
                    <div className="flex-1">
                      <h4>{method.name}</h4>
                      <p className="text-sm text-muted-foreground">{method.desc}</p>
                    </div>
                    {selectedPayment === method.id && (
                      <CheckCircle2 className="h-5 w-5 text-blue-600" />
                    )}
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Price Breakdown */}
          <Card className="p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span>Harga Service</span>
              <span>Rp {post.price?.toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between text-sm text-green-600">
              <span>Platform Fee (Hanya 5%! 🎉)</span>
              <span>Rp {platformFee.toLocaleString('id-ID')}</span>
            </div>
            <Separator />
            <div className="flex justify-between">
              <span>Total</span>
              <span className="text-xl">Rp {total.toLocaleString('id-ID')}</span>
            </div>
          </Card>

          {/* Benefits */}
          <div className="bg-blue-50 rounded-lg p-4 space-y-2">
            <p className="text-sm">✨ Kenapa pilih platform kami?</p>
            <ul className="text-xs text-muted-foreground space-y-1">
              <li>✓ Biaya transaksi terendah (5% vs 20% di platform lain)</li>
              <li>✓ Customer support dan resolusi sengketa 24/7</li>
              <li>✓ Sistem escrow aman melindungi kedua belah pihak</li>
              <li>✓ Proses pembayaran cepat</li>
            </ul>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Batal
            </Button>
            <Button 
              onClick={handleConfirm}
              className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
            >
              Konfirmasi & Bayar Rp {total.toLocaleString('id-ID')}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
