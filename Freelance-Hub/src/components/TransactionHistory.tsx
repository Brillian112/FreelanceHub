import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { ArrowLeft, Download, CreditCard, Smartphone, Building2 } from 'lucide-react';
import { paymentsAPI } from '../utils/api';

interface Transaction {
  id: string;
  orderId: string;
  amount: number;
  platformFee: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
}

interface TransactionHistoryProps {
  userId: string;
  onBack: () => void;
}

export function TransactionHistory({ userId, onBack }: TransactionHistoryProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTransactions();
  }, [userId]);

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const response = await paymentsAPI.getTransactions(userId);
      setTransactions(response.transactions || []);
    } catch (error) {
      console.error('Failed to load transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const getPaymentIcon = (method: string) => {
    switch (method) {
      case 'credit-card':
        return <CreditCard className="h-4 w-4" />;
      case 'e-wallet':
        return <Smartphone className="h-4 w-4" />;
      case 'bank-transfer':
        return <Building2 className="h-4 w-4" />;
      default:
        return <CreditCard className="h-4 w-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="min-h-screen p-6 md:p-8 relative z-10">
      <div className="max-w-5xl mx-auto">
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
            <CardTitle>Histori Transaksi</CardTitle>
            <CardDescription className="text-white/70">
              Riwayat pembayaran dan transaksi Anda
            </CardDescription>
          </CardHeader>
        </Card>

        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-white border-r-transparent"></div>
            <p className="mt-4 text-white/80">Memuat transaksi...</p>
          </div>
        ) : transactions.length === 0 ? (
          <Card className="bg-black/60 backdrop-blur-md border-white/20 text-white">
            <CardContent className="py-12 text-center">
              <p className="text-white/70">Belum ada transaksi</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {transactions.map((transaction) => (
              <Card 
                key={transaction.id}
                className="bg-black/60 backdrop-blur-md border-white/20 text-white hover:bg-black/70 transition-all"
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <div className="p-2 rounded-lg bg-white/10">
                          {getPaymentIcon(transaction.paymentMethod)}
                        </div>
                        <div>
                          <p className="text-sm text-white/60">ID Transaksi</p>
                          <p className="font-mono text-sm">{transaction.id}</p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
                        <div>
                          <p className="text-xs text-white/60 mb-1">Total Pembayaran</p>
                          <p className="text-lg">Rp {transaction.amount.toLocaleString('id-ID')}</p>
                        </div>
                        <div>
                          <p className="text-xs text-white/60 mb-1">Biaya Platform (5%)</p>
                          <p className="text-lg">Rp {transaction.platformFee.toLocaleString('id-ID')}</p>
                        </div>
                        <div>
                          <p className="text-xs text-white/60 mb-1">Metode Pembayaran</p>
                          <p className="capitalize">
                            {transaction.paymentMethod.replace('-', ' ')}
                          </p>
                        </div>
                      </div>

                      <div className="mt-4 pt-4 border-t border-white/10">
                        <p className="text-xs text-white/60">
                          {formatDate(transaction.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-3">
                      <Badge 
                        className={
                          transaction.status === 'success'
                            ? 'bg-green-500/20 text-green-300 border-green-500/30'
                            : 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30'
                        }
                      >
                        {transaction.status === 'success' ? 'Berhasil' : 'Pending'}
                      </Badge>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-white/20 text-white hover:bg-white/10"
                      >
                        <Download className="h-4 w-4 mr-2" />
                        Unduh Invoice
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
