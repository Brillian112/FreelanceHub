import { useState } from 'react';
import { X, CreditCard, Building2, Wallet, CheckCircle2, Shield, Download, File } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Separator } from './ui/separator';
import type { CreativeAsset, PaymentMethod } from '../types';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface PurchaseAssetModalProps {
  open: boolean;
  asset: CreativeAsset | null;
  onClose: () => void;
  onConfirmPurchase: (paymentMethod: PaymentMethod) => void;
}

export function PurchaseAssetModal({ open, asset, onClose, onConfirmPurchase }: PurchaseAssetModalProps) {
  const [selectedPayment, setSelectedPayment] = useState<PaymentMethod>('credit-card');

  if (!asset) return null;

  const isFree = asset.type === 'free';
  const platformFee = !isFree ? asset.price * 0.05 : 0;
  const total = !isFree ? asset.price + platformFee : 0;

  const paymentMethods = [
    { id: 'credit-card' as PaymentMethod, name: 'Kartu Kredit/Debit', icon: CreditCard, desc: 'Visa, Mastercard, Amex' },
    { id: 'bank-transfer' as PaymentMethod, name: 'Transfer Bank', icon: Building2, desc: 'Transfer bank langsung' },
    { id: 'e-wallet' as PaymentMethod, name: 'E-Wallet', icon: Wallet, desc: 'GoPay, OVO, Dana, dll' }
  ];

  const handleConfirm = () => {
    onConfirmPurchase(selectedPayment);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isFree ? 'Download Asset' : 'Beli Asset'}</DialogTitle>
          <DialogDescription>
            {isFree ? 'Download aset gratis untuk proyek Anda' : 'Lakukan pembayaran untuk mendapatkan akses ke aset digital'}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Asset Preview */}
          <Card className="p-4 bg-gradient-to-br from-blue-50 to-indigo-50">
            <div className="flex gap-4">
              <div className="w-24 h-24 rounded-lg overflow-hidden bg-muted flex-shrink-0">
                <ImageWithFallback
                  src={asset.previewImage}
                  alt={asset.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1">
                <h4 className="mb-1">{asset.title}</h4>
                <p className="text-sm text-muted-foreground mb-2">by {asset.freelancerName}</p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="text-xs capitalize">
                    {asset.category.replace('-', ' ')}
                  </Badge>
                  {asset.fileFormat && (
                    <Badge variant="secondary" className="text-xs">
                      {asset.fileFormat}
                    </Badge>
                  )}
                  {asset.fileSize && (
                    <Badge variant="secondary" className="text-xs">
                      {asset.fileSize}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {/* What's Included */}
          <div className="space-y-3">
            <h4>Yang Termasuk</h4>
            <div className="grid gap-2">
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span>Lisensi komersial penuh</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span>Update dan support selamanya</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span>Semua source file</span>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <span>Download instan setelah pembelian</span>
              </div>
            </div>
          </div>

          {!isFree && (
            <>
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
                  <span>Harga Asset</span>
                  <span>Rp {asset.price.toLocaleString('id-ID')}</span>
                </div>
                <div className="flex justify-between text-sm text-green-600">
                  <span>Platform Fee (5%)</span>
                  <span>Rp {platformFee.toLocaleString('id-ID')}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span>Total</span>
                  <span className="text-xl">Rp {total.toLocaleString('id-ID')}</span>
                </div>
              </Card>
            </>
          )}

          {/* Secure Purchase Info */}
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex gap-3">
              <Shield className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
              <div>
                <h4 className="text-green-900 mb-1">Download Aman</h4>
                <p className="text-sm text-green-800">
                  {isFree 
                    ? 'Asset ini gratis untuk didownload. Anda akan mendapat akses instan ke semua file setelah konfirmasi.'
                    : 'Pembayaran Anda 100% aman. File akan tersedia untuk download instan setelah pembayaran berhasil.'
                  }
                </p>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handleConfirm}
              className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 gap-2"
            >
              {isFree ? (
                <>
                  <Download className="h-4 w-4" />
                  Download Sekarang
                </>
              ) : (
                <>
                  <ShoppingCart className="h-4 w-4" />
                  Beli Rp {total.toLocaleString('id-ID')}
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ShoppingCart({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    </svg>
  );
}
