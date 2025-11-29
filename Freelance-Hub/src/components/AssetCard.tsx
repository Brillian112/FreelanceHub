import type { CreativeAsset } from '../types';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Download, Star, ShoppingCart, Eye, Sparkles } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface AssetCardProps {
  asset: CreativeAsset;
  onPurchase: (asset: CreativeAsset) => void;
  onViewDetails: (asset: CreativeAsset) => void;
}

export function AssetCard({ asset, onPurchase, onViewDetails }: AssetCardProps) {
  return (
    <Card className="overflow-hidden hover:shadow-xl transition-all duration-300 group cursor-pointer backdrop-blur-sm bg-white/95">
      {/* Preview Image */}
      <div className="aspect-video overflow-hidden bg-muted relative" onClick={() => onViewDetails(asset)}>
        <ImageWithFallback
          src={asset.previewImage}
          alt={asset.title}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
        />
        {asset.featured && (
          <Badge className="absolute top-3 right-3 bg-gradient-to-r from-yellow-500 to-orange-500 border-0 gap-1">
            <Sparkles className="h-3 w-3" />
            Featured
          </Badge>
        )}
        {asset.type === 'free' && (
          <Badge className="absolute top-3 left-3 bg-green-500 border-0">
            FREE
          </Badge>
        )}
        
        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
          <Button size="sm" variant="secondary" onClick={(e) => { e.stopPropagation(); onViewDetails(asset); }}>
            <Eye className="h-4 w-4 mr-2" />
            View Details
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="p-4 space-y-3">
        {/* Creator Info */}
        <div className="flex items-center gap-2">
          <Avatar className="h-6 w-6">
            <AvatarImage src={asset.freelancerAvatar} />
            <AvatarFallback className="text-xs">{asset.freelancerName.charAt(0)}</AvatarFallback>
          </Avatar>
          <span className="text-xs text-muted-foreground">{asset.freelancerName}</span>
        </div>

        {/* Title */}
        <h4 className="line-clamp-1 group-hover:text-primary transition-colors">
          {asset.title}
        </h4>

        {/* Description */}
        <p className="text-sm text-muted-foreground line-clamp-2">
          {asset.description}
        </p>

        {/* Category & File Info */}
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Badge variant="outline" className="text-xs capitalize">
            {asset.category.replace('-', ' ')}
          </Badge>
          {asset.fileFormat && (
            <span>• {asset.fileFormat.split(',')[0]}</span>
          )}
        </div>

        {/* Stats */}
        <div className="flex items-center gap-4 text-xs text-muted-foreground">
          <div className="flex items-center gap-1">
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            <span>{asset.rating}</span>
          </div>
          <div className="flex items-center gap-1">
            <Download className="h-3 w-3" />
            <span>{asset.downloads}</span>
          </div>
        </div>

        {/* Price & Purchase */}
        <div className="flex items-center justify-between pt-2 border-t">
          <div>
            {asset.type === 'free' ? (
              <span className="text-green-600">GRATIS</span>
            ) : (
              <span className="text-xl">Rp {asset.price.toLocaleString('id-ID')}</span>
            )}
          </div>
          <Button 
            size="sm"
            onClick={() => onPurchase(asset)}
            className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 gap-2"
          >
            <ShoppingCart className="h-4 w-4" />
            {asset.type === 'free' ? 'Download' : 'Buy Now'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
