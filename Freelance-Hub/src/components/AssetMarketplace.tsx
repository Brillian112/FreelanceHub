import { useState } from 'react';
import { ArrowLeft, Search, TrendingUp, Download, Star } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Card } from './ui/card';
import { AssetCard } from './AssetCard';
import { PurchaseAssetModal } from './PurchaseAssetModal';
import { creativeAssets, assetCategories } from '../data/mockData';
import type { CreativeAsset, PaymentMethod } from '../types';

interface AssetMarketplaceProps {
  onBack: () => void;
}

export function AssetMarketplace({ onBack }: AssetMarketplaceProps) {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedAsset, setSelectedAsset] = useState<CreativeAsset | null>(null);
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [filter, setFilter] = useState<'all' | 'premium' | 'free'>('all');

  const handlePurchase = (asset: CreativeAsset) => {
    setSelectedAsset(asset);
    setShowPurchaseModal(true);
  };

  const handleViewDetails = (asset: CreativeAsset) => {
    setSelectedAsset(asset);
    // In a real app, this would navigate to a detail page
    alert(`Viewing details for: ${asset.title}\n\nIn production, this would show a detailed view with more images, reviews, and information.`);
  };

  const handleConfirmPurchase = (paymentMethod: PaymentMethod) => {
    if (selectedAsset) {
      console.log('Purchase confirmed:', selectedAsset.title, paymentMethod);
      alert(`${selectedAsset.type === 'free' ? 'Download' : 'Purchase'} successful!\n\nAsset: ${selectedAsset.title}\nDownloading files...`);
    }
  };

  const filteredAssets = creativeAssets.filter(asset => {
    const matchesCategory = selectedCategory === 'all' || asset.category === selectedCategory;
    const matchesSearch = searchQuery === '' ||
      asset.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      asset.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesFilter = filter === 'all' || asset.type === filter;

    return matchesCategory && matchesSearch && matchesFilter;
  });

  const featuredAssets = creativeAssets.filter(a => a.featured);

  return (
    <div className="min-h-screen relative z-10">
      <div className="container mx-auto px-6 py-8">

        <Button 
          variant="ghost" 
          onClick={onBack}
          className="mb-6 backdrop-blur-sm bg-white/50 hover:bg-white/70"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Dashboard
        </Button>

        {/* Header */}
        <div className="backdrop-blur-sm bg-white/90 border-white/20 shadow-xl rounded-lg p-8 mb-6">
          <h1 className="mb-2">Creative Asset Marketplace</h1>
          <p className="text-muted-foreground mb-6">
            Buy and download premium creative assets from talented freelancers
          </p>

          {/* Search */}
          <div className="relative max-w-2xl">
            <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search assets by name, category, or tags..."
              className="pl-10 bg-white"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        {/* Stats */}
        <div className="grid md:grid-cols-4 gap-4 mb-6">
          <Card className="p-4 backdrop-blur-sm bg-white/90">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                <span className="text-xl">🎨</span>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Assets</p>
                <p className="text-xl">{creativeAssets.length}</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 backdrop-blur-sm bg-white/90">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-green-100 flex items-center justify-center">
                <Download className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Downloads</p>
                <p className="text-xl">12.5K+</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 backdrop-blur-sm bg-white/90">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-yellow-100 flex items-center justify-center">
                <Star className="h-5 w-5 text-yellow-600 fill-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Avg. Rating</p>
                <p className="text-xl">4.8/5.0</p>
              </div>
            </div>
          </Card>

          <Card className="p-4 backdrop-blur-sm bg-white/90">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Free Assets</p>
                <p className="text-xl">{creativeAssets.filter(a => a.type === 'free').length}</p>
              </div>
            </div>
          </Card>
        </div>

        {/* Categories */}
        <div className="backdrop-blur-sm bg-white/90 border-white/20 shadow-xl rounded-lg p-6 mb-6">
          <h3 className="mb-4">Browse by Category</h3>
          <div className="flex flex-wrap gap-2">
            {assetCategories.map((cat) => (
              <Badge
                key={cat.id}
                variant={selectedCategory === cat.id ? 'default' : 'outline'}
                className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors px-4 py-2 text-sm"
                onClick={() => setSelectedCategory(cat.id)}
              >
                <span className="mr-2">{cat.icon}</span>
                {cat.name} ({cat.count})
              </Badge>
            ))}
          </div>
        </div>

        {/* Filters */}
        <div className="backdrop-blur-sm bg-white/90 border-white/20 shadow-xl rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <Badge
                variant={filter === 'all' ? 'default' : 'outline'}
                className="cursor-pointer px-4 py-2"
                onClick={() => setFilter('all')}
              >
                All
              </Badge>
              <Badge
                variant={filter === 'premium' ? 'default' : 'outline'}
                className="cursor-pointer px-4 py-2"
                onClick={() => setFilter('premium')}
              >
                Premium
              </Badge>
              <Badge
                variant={filter === 'free' ? 'default' : 'outline'}
                className="cursor-pointer px-4 py-2"
                onClick={() => setFilter('free')}
              >
                Free
              </Badge>
            </div>
            <p className="text-sm text-muted-foreground">
              {filteredAssets.length} assets found
            </p>
          </div>
        </div>

        {/* Featured Assets */}
        {selectedCategory === 'all' && filter === 'all' && (
          <div className="mb-8">
            <h2 className="mb-4">⭐ Featured Assets</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredAssets.slice(0, 3).map((asset) => (
                <AssetCard
                  key={asset.id}
                  asset={asset}
                  onPurchase={handlePurchase}
                  onViewDetails={handleViewDetails}
                />
              ))}
            </div>
          </div>
        )}

        {/* All Assets */}
        <div>
          <h2 className="mb-4">All Assets</h2>
          {filteredAssets.length > 0 ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredAssets.map((asset) => (
                <AssetCard
                  key={asset.id}
                  asset={asset}
                  onPurchase={handlePurchase}
                  onViewDetails={handleViewDetails}
                />
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center backdrop-blur-sm bg-white/90">
              <p className="text-muted-foreground">
                No assets found matching your criteria
              </p>
            </Card>
          )}
        </div>
      </div>

      <PurchaseAssetModal
        open={showPurchaseModal}
        asset={selectedAsset}
        onClose={() => setShowPurchaseModal(false)}
        onConfirmPurchase={handleConfirmPurchase}
      />
    </div>
  );
}
