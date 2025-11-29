import { useState } from 'react';
import { X, Upload, Link2, FileText, Image as ImageIcon, Video } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import type { PortfolioPost } from '../types';

interface CreatePortfolioPostProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (post: Omit<PortfolioPost, 'id' | 'createdAt'>) => void;
}

export function CreatePortfolioPost({ open, onClose, onSubmit }: CreatePortfolioPostProps) {
  const [type, setType] = useState<'image' | 'video' | 'text' | 'link'>('image');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [thumbnail, setThumbnail] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    onSubmit({
      type,
      title,
      description,
      content,
      thumbnail: thumbnail || undefined,
      tags,
      freelancerId: '',
      freelancerName: ''
    });

    // Reset form
    setTitle('');
    setDescription('');
    setContent('');
    setThumbnail('');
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

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add to Portfolio</DialogTitle>
          <DialogDescription>
            Tambahkan karya terbaik Anda ke portfolio untuk menarik lebih banyak klien
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6">
          <Tabs value={type} onValueChange={(v) => setType(v as any)}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="image" className="flex items-center gap-2">
                <ImageIcon className="h-4 w-4" />
                Image
              </TabsTrigger>
              <TabsTrigger value="video" className="flex items-center gap-2">
                <Video className="h-4 w-4" />
                Video
              </TabsTrigger>
              <TabsTrigger value="link" className="flex items-center gap-2">
                <Link2 className="h-4 w-4" />
                Link
              </TabsTrigger>
              <TabsTrigger value="text" className="flex items-center gap-2">
                <FileText className="h-4 w-4" />
                Text
              </TabsTrigger>
            </TabsList>

            <div className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Project Title *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter project title"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe your project"
                  rows={3}
                  required
                />
              </div>

              <TabsContent value="image" className="space-y-2 mt-0">
                <Label htmlFor="imageUrl">Image URL *</Label>
                <div className="flex gap-2">
                  <Input
                    id="imageUrl"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    required={type === 'image'}
                  />
                  <Button type="button" variant="outline" size="icon">
                    <Upload className="h-4 w-4" />
                  </Button>
                </div>
              </TabsContent>

              <TabsContent value="video" className="space-y-2 mt-0">
                <Label htmlFor="videoUrl">Video URL *</Label>
                <Input
                  id="videoUrl"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                  required={type === 'video'}
                />
              </TabsContent>

              <TabsContent value="link" className="space-y-4 mt-0">
                <div className="space-y-2">
                  <Label htmlFor="projectLink">Project Link *</Label>
                  <Input
                    id="projectLink"
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="https://yourproject.com"
                    required={type === 'link'}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="thumbnailUrl">Thumbnail URL (Optional)</Label>
                  <Input
                    id="thumbnailUrl"
                    value={thumbnail}
                    onChange={(e) => setThumbnail(e.target.value)}
                    placeholder="https://example.com/thumbnail.jpg"
                  />
                </div>
              </TabsContent>

              <TabsContent value="text" className="space-y-2 mt-0">
                <Label htmlFor="textContent">Content *</Label>
                <Textarea
                  id="textContent"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Write your content here..."
                  rows={6}
                  required={type === 'text'}
                />
              </TabsContent>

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
            </div>
          </Tabs>

          <div className="flex gap-3 pt-4">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button type="submit" className="flex-1">
              Add to Portfolio
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
