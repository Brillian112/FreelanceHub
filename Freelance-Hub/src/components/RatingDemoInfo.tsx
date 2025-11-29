import { Alert, AlertDescription, AlertTitle } from './ui/alert';
import { Info, Star } from 'lucide-react';

export function RatingDemoInfo() {
  return (
    <Alert className="mb-4 bg-blue-500/10 border-blue-500/30">
      <Info className="h-4 w-4 text-blue-400" />
      <AlertTitle className="text-blue-300">💡 Info Fitur Rating</AlertTitle>
      <AlertDescription className="text-blue-200/80 space-y-2">
        <p>
          Tombol <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gradient-to-r from-yellow-500 to-orange-500 text-white text-xs">
            <Star className="h-3 w-3" />
            Berikan Rating
          </span> hanya muncul untuk order dengan status <span className="px-2 py-0.5 rounded bg-green-500/20 text-green-300 text-xs">Selesai</span> yang belum direview.
        </p>
        <p className="text-xs">
          Scroll ke bawah untuk melihat <strong>order-002</strong> dan <strong>order-003</strong> yang sudah selesai untuk mencoba fitur rating!
        </p>
      </AlertDescription>
    </Alert>
  );
}
