import { useState } from 'react';
import { X, Upload, DollarSign } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import type { AssetCategory } from '../types';

interface UploadAssetModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (assetData: any) => void;
}

export function UploadAssetModal({ open, onClose, onSubmit }: UploadAssetModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<AssetCategory>('logo');
  const [price, setPrice] = useState('');
  const [isFree, setIsFree] = useState(false);
  const [fileFormat, setFileFormat] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    onSubmit({
      title,
      description,
      category,
      price: isFree ? 0 : parseFloat(price),
      type: isFree ? 'free' : 'premium',
      fileFormat,
      tags
    });

    // Reset form
    setTitle('');
    setDescription('');
    setPrice('');
    setIsFree(false);
    setFileFormat('');
    setTags([]);
    setTagInput('');
    onClose();
  };

  const addTag = () => {
    if (tagInput.trim() && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const categories: { value: AssetCategory; label: string }[] = [
    { value: 'logo', label: 'Logo' },
    { value: 'mockup', label: 'Mockup' },
    { value: 'ui-kit', label: 'UI Kit' },
    { value: 'illustration', label: 'Illustration' },
    { value: 'icon-set', label: 'Icon Set' },
    { value: 'template', label: 'Template' },
    { value: 'font', label: 'Font' },
    { value: 'photo', label: 'Photo' },
    { value: 'vector', label: 'Vector' }
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Upload Creative Asset</DialogTitle>
          <DialogDescription>
            Jual aset kreatif Anda dan dapatkan passive income dari komunitas
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* File Upload */}
          <div className="space-y-2">
            <Label>Preview Image *</Label>
            <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary transition-colors cursor-pointer">
              <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground mb-2">
                Click to upload or drag and drop
              </p>
              <p className="text-xs text-muted-foreground">
                PNG, JPG up to 10MB
              </p>
            </div>
          </div>

          {/* Title */}
          <div className="space-y-2">
            <Label htmlFor="title">Asset Title *</Label>
            <Input
              id="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Modern Minimalist Logo Pack"
              required
            />
          </div>

          {/* Description */}
          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your asset, what's included, and its features..."
              rows={4}
              required
            />
          </div>

          {/* Category */}
          <div className="space-y-2">
            <Label htmlFor="category">Category *</Label>
            <Select value={category} onValueChange={(value) => setCategory(value as AssetCategory)}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.value} value={cat.value}>
                    {cat.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* File Format */}
          <div className="space-y-2">
            <Label htmlFor="fileFormat">File Format *</Label>
            <Input
              id="fileFormat"
              value={fileFormat}
              onChange={(e) => setFileFormat(e.target.value)}
              placeholder="e.g., AI, PSD, PNG, SVG"
              required
            />
          </div>

          {/* Pricing */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="isFree"
                checked={isFree}
                onChange={(e) => setIsFree(e.target.checked)}
                className="rounded"
              />
              <Label htmlFor="isFree" className="cursor-pointer">
                Offer as FREE asset
              </Label>
            </div>

            {!isFree && (
              <div className="space-y-2">
                <Label htmlFor="price">Price (USD) *</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="price"
                    type="number"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="29"
                    className="pl-10"
                    min="1"
                    required={!isFree}
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Platform fee: 5% • You'll receive: ${price ? (parseFloat(price) * 0.95).toFixed(2) : '0.00'}
                </p>
              </div>
            )}
          </div>

          {/* Tags */}
          <div className="space-y-2">
            <Label htmlFor="tags">Tags</Label>
            <div className="flex gap-2">
              <Input
                id="tags"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                placeholder="Add a tag"
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag();
                  }
                }}
              />
              <Button type="button" variant="outline" onClick={addTag}>
                Add
              </Button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {tags.map((tag, index) => (
                  <Badge key={index} variant="secondary" className="pl-3 pr-1 py-1">
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      className="ml-2 hover:bg-muted rounded-full p-0.5"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* File Upload for actual files */}
          <div className="space-y-2">
            <Label>Upload Files *</Label>
            <div className="border-2 border-dashed rounded-lg p-6 text-center hover:border-primary transition-colors cursor-pointer">
              <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">
                Upload your source files (ZIP recommended)
              </p>
            </div>
          </div>

          {/* Info */}
          <div className="bg-blue-50 rounded-lg p-4 text-sm">
            <p className="mb-2">📌 Tips for successful uploads:</p>
            <ul className="space-y-1 text-muted-foreground list-disc list-inside">
              <li>Use high-quality preview images</li>
              <li>Write clear, detailed descriptions</li>
              <li>Include all necessary file formats</li>
              <li>Price competitively based on market</li>
            </ul>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700">
              Upload Asset
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
