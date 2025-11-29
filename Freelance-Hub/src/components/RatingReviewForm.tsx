import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Star } from 'lucide-react';
import { reviewsAPI } from '../utils/api';
import { toast } from 'sonner';

interface RatingReviewFormProps {
  orderId: string;
  freelancerId: string;
  freelancerName: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export function RatingReviewForm({
  orderId,
  freelancerId,
  freelancerName,
  onSuccess,
  onCancel
}: RatingReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error('Silakan berikan rating');
      return;
    }

    try {
      setSubmitting(true);
      await reviewsAPI.create({
        orderId,
        freelancerId,
        rating,
        comment
      });
      
      toast.success('Review berhasil dikirim!');
      onSuccess();
    } catch (error) {
      console.error('Failed to submit review:', error);
      toast.error('Gagal mengirim review. Silakan coba lagi.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="bg-black/70 backdrop-blur-md border-white/20 text-white max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle>Berikan Rating & Ulasan</CardTitle>
        <CardDescription className="text-white/70">
          Bagaimana pengalaman Anda dengan {freelancerName}?
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <label className="block text-sm mb-3">Rating</label>
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoveredRating(star)}
                onMouseLeave={() => setHoveredRating(0)}
                className="transition-transform hover:scale-110"
              >
                <Star
                  className={`h-10 w-10 ${
                    star <= (hoveredRating || rating)
                      ? 'fill-yellow-400 text-yellow-400'
                      : 'text-white/30'
                  }`}
                />
              </button>
            ))}
          </div>
          {rating > 0 && (
            <p className="text-sm text-white/60 mt-2">
              {rating === 1 && 'Sangat Buruk'}
              {rating === 2 && 'Buruk'}
              {rating === 3 && 'Cukup'}
              {rating === 4 && 'Bagus'}
              {rating === 5 && 'Sangat Bagus'}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm mb-3">
            Ulasan (opsional)
          </label>
          <Textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Ceritakan pengalaman Anda bekerja dengan freelancer ini..."
            className="bg-white/20 border-white/30 text-white placeholder:text-white/40 min-h-[120px]"
            maxLength={500}
          />
          <p className="text-xs text-white/50 mt-2">
            {comment.length}/500 karakter
          </p>
        </div>

        <div className="flex gap-3 pt-4">
          <Button
            onClick={onCancel}
            variant="outline"
            className="flex-1 border-white/20 text-white hover:bg-white/10"
            disabled={submitting}
          >
            Batal
          </Button>
          <Button
            onClick={handleSubmit}
            className="flex-1 bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600"
            disabled={submitting || rating === 0}
          >
            {submitting ? 'Mengirim...' : 'Kirim Review'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
