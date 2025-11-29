import { useState } from 'react';
import { ArrowLeft, TrendingUp, Sparkles } from 'lucide-react';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { SocialFeedPostCard } from './SocialFeedPostCard';
import { AISmartSearch } from './AISmartSearch';
import { OrderServiceModal } from './OrderServiceModal';
import { allPortfolioPosts } from '../data/mockData';
import type { PortfolioPost, PaymentMethod } from '../types';

interface SocialFeedProps {
  onBack: () => void;
  onViewFreelancer: (id: string) => void;
  onCommunity: () => void;
}

export function SocialFeed({ onBack, onViewFreelancer, onCommunity }: SocialFeedProps) {
  const [selectedPost, setSelectedPost] = useState<PortfolioPost | null>(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'trending'>('all');

  const handleOrderService = (post: PortfolioPost) => {
    setSelectedPost(post);
    setShowOrderModal(true);
  };

  const handleConfirmOrder = (paymentMethod: PaymentMethod) => {
    console.log('Order confirmed with payment:', paymentMethod);
    // Handle order creation
    alert('Order placed successfully! The freelancer will be notified.');
  };

  const handleAISearch = (query: string) => {
    console.log('AI Search:', query);
    alert(`AI is analyzing your request: "${query}"\n\nIn production, this would show matched freelancers based on AI analysis.`);
  };

  const sortedPosts = [...allPortfolioPosts].sort((a, b) => {
    if (filter === 'trending') {
      return (b.likes || 0) - (a.likes || 0);
    }
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  return (
    <div className="min-h-screen relative z-10">
      <div className="container mx-auto px-6 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <Button 
            
            onClick={onBack}
            className="backdrop-blur-sm bg-white/50 hover:bg-white/70"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>

          <Button 
            onClick={onCommunity}
            
            className="backdrop-blur-sm bg-white/80 hover:bg-white gap-2"
          >
            <Sparkles className="h-4 w-4" />
            Community & Events
          </Button>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Main Feed */}
          <div className="lg:col-span-2 space-y-6">
            {/* Header */}
            <div className="backdrop-blur-sm bg-white/90 border-white/20 shadow-xl rounded-lg p-6">
              <h1 className="mb-2">Discover Services</h1>
              <p className="text-muted-foreground mb-4">
                Browse portfolio posts and order services directly
              </p>

              {/* Filter */}
              <div className="flex gap-2">
                <Badge
                  variant={filter === 'all' ? 'default' : 'outline'}
                  className="cursor-pointer px-4 py-2"
                  onClick={() => setFilter('all')}
                >
                  Latest
                </Badge>
                <Badge
                  variant={filter === 'trending' ? 'default' : 'outline'}
                  className="cursor-pointer px-4 py-2 gap-1"
                  onClick={() => setFilter('trending')}
                >
                  <TrendingUp className="h-3 w-3" />
                  Trending
                </Badge>
              </div>
            </div>

            {/* Posts */}
            <div className="space-y-6">
              {sortedPosts.map((post) => (
                <SocialFeedPostCard
                  key={post.id}
                  post={post}
                  onOrderService={handleOrderService}
                  onViewFreelancer={onViewFreelancer}
                />
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* AI Smart Search */}
            <AISmartSearch onSearch={handleAISearch} />

            {/* Platform Benefits */}
            <div className="backdrop-blur-sm bg-white/90 border-white/20 shadow-xl rounded-lg p-6 space-y-4">
              <h3>Why Choose Us?</h3>
              
              <div className="space-y-3">
                <div className="flex gap-3">
                  <div className="h-8 w-8 rounded-full bg-green-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm">💰</span>
                  </div>
                  <div>
                    <h4 className="text-sm">Lowest Fees</h4>
                    <p className="text-xs text-muted-foreground">Only 5% vs 20% elsewhere</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm">🔒</span>
                  </div>
                  <div>
                    <h4 className="text-sm">Escrow Protection</h4>
                    <p className="text-xs text-muted-foreground">100% secure payments</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="h-8 w-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm">⚡</span>
                  </div>
                  <div>
                    <h4 className="text-sm">Direct Orders</h4>
                    <p className="text-xs text-muted-foreground">Order instantly from posts</p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm">🤖</span>
                  </div>
                  <div>
                    <h4 className="text-sm">AI Matching</h4>
                    <p className="text-xs text-muted-foreground">Find perfect freelancers</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <OrderServiceModal
        open={showOrderModal}
        post={selectedPost}
        onClose={() => setShowOrderModal(false)}
        onConfirmOrder={handleConfirmOrder}
      />
    </div>
  );
}
