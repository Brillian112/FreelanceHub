import type { PortfolioPost } from '../types';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Heart, MessageCircle, Clock, DollarSign, ShoppingCart, Sparkles } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface SocialFeedPostCardProps {
  post: PortfolioPost;
  onOrderService: (post: PortfolioPost) => void;
  onViewFreelancer: (freelancerId: string) => void;
}

export function SocialFeedPostCard({ post, onOrderService, onViewFreelancer }: SocialFeedPostCardProps) {
  return (
    <Card className="overflow-hidden backdrop-blur-sm bg-white/95 border-white/20">
      {/* Freelancer Header */}
      <div className="p-4 flex items-center gap-3 border-b">
        <Avatar 
          className="h-10 w-10 cursor-pointer hover:ring-2 hover:ring-primary transition-all"
          onClick={() => onViewFreelancer(post.freelancerId)}
        >
          <AvatarImage src={post.freelancerAvatar} />
          <AvatarFallback>{post.freelancerName.charAt(0)}</AvatarFallback>
        </Avatar>
        <div className="flex-1">
          <h4 
            className="cursor-pointer hover:text-primary transition-colors"
            onClick={() => onViewFreelancer(post.freelancerId)}
          >
            {post.freelancerName}
          </h4>
          <p className="text-xs text-muted-foreground">
            {new Date(post.createdAt).toLocaleDateString('en-US', {
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            })}
          </p>
        </div>
        <Badge variant="secondary" className="gap-1">
          <Sparkles className="h-3 w-3" />
          Featured
        </Badge>
      </div>

      {/* Post Content */}
      {(post.type === 'image' || (post.type === 'link' && post.thumbnail)) && (
        <div className="aspect-video overflow-hidden bg-muted">
          <ImageWithFallback
            src={post.type === 'image' ? post.content : post.thumbnail!}
            alt={post.title}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}

      {post.type === 'text' && (
        <div className="aspect-video bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-8">
          <div className="text-center max-w-md">
            <h3 className="mb-2">{post.title}</h3>
            <p className="text-sm text-muted-foreground line-clamp-4">
              {post.content}
            </p>
          </div>
        </div>
      )}

      {/* Post Details */}
      <div className="p-4 space-y-4">
        {/* Engagement Stats */}
        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <button className="flex items-center gap-1 hover:text-red-500 transition-colors">
            <Heart className="h-4 w-4" />
            <span>{post.likes}</span>
          </button>
          <button className="flex items-center gap-1 hover:text-blue-500 transition-colors">
            <MessageCircle className="h-4 w-4" />
            <span>{post.comments}</span>
          </button>
        </div>

        {/* Title & Description */}
        <div>
          <h3 className="mb-2">{post.title}</h3>
          <p className="text-sm text-muted-foreground line-clamp-2">
            {post.description}
          </p>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-2">
          {post.tags.map((tag, index) => (
            <Badge key={index} variant="outline" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>

        {/* Pricing & Order Section */}
        {post.price && (
          <div className="pt-4 border-t space-y-3">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span className="text-2xl">Rp {post.price?.toLocaleString('id-ID')}</span>
                </div>
                {post.deliveryTime && (
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="h-3 w-3" />
                    <span>Delivery: {post.deliveryTime}</span>
                  </div>
                )}
              </div>
              <Button 
                size="lg"
                onClick={() => onOrderService(post)}
                className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 gap-2"
              >
                <ShoppingCart className="h-4 w-4" />
                Order Service
              </Button>
            </div>
            <p className="text-xs text-muted-foreground bg-blue-50 p-2 rounded border border-blue-100">
              🔒 Secure payment with escrow protection - Your funds are held safely until work is completed
            </p>
          </div>
        )}
      </div>
    </Card>
  );
}
