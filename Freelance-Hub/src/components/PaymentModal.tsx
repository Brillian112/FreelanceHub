import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Label } from './ui/label';
import { RadioGroup, RadioGroupItem } from './ui/radio-group';
import { CreditCard, Smartphone, Building2, Wallet } from 'lucide-react';
import { paymentsAPI } from '../utils/api';
import { toast } from 'sonner';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string;
  amount: number;
  onSuccess: () => void;
}

export function PaymentModal({ isOpen, onClose, orderId, amount, onSuccess }: PaymentModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<string>('credit-card');
  const [processing, setProcessing] = useState(false);

  const paymentMethods = [
    {
      id: 'credit-card',
      name: 'Kartu Kredit',
      icon: CreditCard,
      description: 'Visa, Mastercard, JCB'
    },
    {
      id: 'e-wallet',
      name: 'E-Wallet',
      icon: Smartphone,
      description: 'GoPay, OVO, Dana, LinkAja'
    },
    {
      id: 'bank-transfer',
      name: 'Transfer Bank',
      icon: Building2,
      description: 'BCA, Mandiri, BNI, BRI'
    },
    {
      id: 'paypal',
      name: 'PayPal',
      icon: Wallet,
      description: 'Pembayaran internasional'
    },
  ];

  const handleProcessPayment = async () => {
    try {
      setProcessing(true);
      
      // Mock payment processing
      const response = await paymentsAPI.process({
        orderId,
        paymentMethod,
        paymentDetails: {
          // Mock payment details
          mockPayment: true
        }
      });

      toast.success('Pembayaran berhasil!');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Payment processing error:', error);
      toast.error('Pembayaran gagal. Silakan coba lagi.');
    } finally {
      setProcessing(false);
    }
  };

  const platformFee = amount * 0.05;
  const totalWithFee = amount;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gradient-to-br from-purple-900/95 to-blue-900/95 backdrop-blur-xl border-white/20 text-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Proses Pembayaran</DialogTitle>
          <DialogDescription className="text-white/70">
            Pilih metode pembayaran untuk melanjutkan order
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Order Summary */}
          <div className="bg-white/10 rounded-lg p-4 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-white/70">Subtotal</span>
              <span>Rp {(amount - platformFee).toLocaleString('id-ID')}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-white/70">Platform Fee (5%)</span>
              <span>Rp {platformFee.toLocaleString('id-ID')}</span>
            </div>
            <div className="h-px bg-white/10 my-2"></div>
            <div className="flex justify-between">
              <span className="font-semibold">Total</span>
              <span className="text-xl font-semibold text-green-400">
                Rp {totalWithFee.toLocaleString('id-ID')}
              </span>
            </div>
          </div>

          {/* Payment Methods */}
          <div>
            <Label className="text-white mb-3 block">Metode Pembayaran</Label>
            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
              <div className="space-y-3">
                {paymentMethods.map((method) => {
                  const Icon = method.icon;
                  return (
                    <label
                      key={method.id}
                      className={`
                        flex items-center gap-3 p-4 rounded-lg border-2 cursor-pointer transition-all
                        ${paymentMethod === method.id
                          ? 'border-blue-400 bg-blue-500/10'
                          : 'border-white/20 bg-white/5 hover:bg-white/10'
                        }
                      `}
                    >
                      <RadioGroupItem value={method.id} id={method.id} />
                      <div className="flex items-center gap-3 flex-1">
                        <div className={`
                          p-2 rounded-lg 
                          ${paymentMethod === method.id ? 'bg-blue-500/20' : 'bg-white/10'}
                        `}>
                          <Icon className="h-5 w-5" />
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{method.name}</p>
                          <p className="text-xs text-white/60">{method.description}</p>
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </RadioGroup>
          </div>

          {/* Security Info */}
          <div className="bg-blue-500/10 border border-blue-400/20 rounded-lg p-4">
            <p className="text-sm text-blue-200">
              🔒 Pembayaran Anda dijamin dengan sistem escrow. Dana akan di-hold hingga proyek selesai.
            </p>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              disabled={processing}
              className="flex-1 border-white/20 text-white hover:bg-white/10"
            >
              Batal
            </Button>
            <Button
              onClick={handleProcessPayment}
              disabled={processing}
              className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
            >
              {processing ? 'Memproses...' : 'Bayar Sekarang'}
            </Button>
          </div>

          {/* Mock Notice */}
          <p className="text-xs text-white/50 text-center">
            * Ini adalah pembayaran mock untuk demo. Tidak ada transaksi real yang terjadi.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
