import type { PortfolioPost } from '../types';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Link2, FileText, Image as ImageIcon, Video } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface PortfolioPostCardProps {
  post: PortfolioPost;
}

export function PortfolioPostCard({ post }: PortfolioPostCardProps) {
  const getIcon = () => {
    switch (post.type) {
      case 'image':
        return <ImageIcon className="h-5 w-5" />;
      case 'video':
        return <Video className="h-5 w-5" />;
      case 'link':
        return <Link2 className="h-5 w-5" />;
      case 'text':
        return <FileText className="h-5 w-5" />;
    }
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow group cursor-pointer">
      {(post.type === 'image' || (post.type === 'link' && post.thumbnail)) && (
        <div className="aspect-video overflow-hidden bg-muted">
          <ImageWithFallback
            src={post.type === 'image' ? post.content : post.thumbnail!}
            alt={post.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}
      {post.type === 'video' && (
        <div className="aspect-video bg-muted flex items-center justify-center">
          <Video className="h-16 w-16 text-muted-foreground" />
        </div>
      )}
      {post.type === 'text' && (
        <div className="aspect-video bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center p-6">
          <FileText className="h-16 w-16 text-indigo-600" />
        </div>
      )}
      
      <div className="p-4">
        <div className="flex items-start gap-2 mb-2">
          <div className="text-muted-foreground mt-1">{getIcon()}</div>
          <div className="flex-1">
            <h4 className="mb-1">{post.title}</h4>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {post.description}
            </p>
          </div>
        </div>
        
        <div className="flex flex-wrap gap-2 mt-3">
          {post.tags.map((tag, index) => (
            <Badge key={index} variant="secondary" className="text-xs">
              {tag}
            </Badge>
          ))}
        </div>
        
        <p className="text-xs text-muted-foreground mt-3">
          {new Date(post.createdAt).toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: 'numeric'
          })}
        </p>
      </div>
    </Card>
  );
}
