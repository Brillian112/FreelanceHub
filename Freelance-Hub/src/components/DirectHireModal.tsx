import { useState } from 'react';
import { X, Briefcase, DollarSign, Calendar, FileText, Shield, Clock, User } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Separator } from './ui/separator';
import { toast } from 'sonner';
import { ordersAPI, getCurrentUser } from '../utils/api';
import { formatRupiah } from '../utils/currency';

interface DirectHireModalProps {
  open: boolean;
  freelancer: {
    id: string;
    name: string;
    avatar?: string;
    skills: string[];
    hourlyRate?: number;
    rating?: number;
    completedProjects?: number;
  } | null;
  onClose: () => void;
  onSuccess?: () => void;
}

export function DirectHireModal({ open, freelancer, onClose, onSuccess }: DirectHireModalProps) {
  const [loading, setLoading] = useState(false);
  const [projectData, setProjectData] = useState({
    title: '',
    description: '',
    budget: '',
    deadline: '',
    category: '',
    priority: 'medium' as 'low' | 'medium' | 'high',
  });

  const currentUser = getCurrentUser();

  if (!freelancer) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!projectData.title || !projectData.description || !projectData.budget) {
      toast.error('Mohon lengkapi field yang wajib diisi');
      return;
    }

    if (!currentUser) {
      toast.error('Anda harus login terlebih dahulu');
      return;
    }

    try {
      setLoading(true);

      // Create order via API
      const orderPayload = {
        freelancerId: freelancer.id,
        projectTitle: projectData.title,
        projectDescription: projectData.description,
        budget: parseFloat(projectData.budget),
        deadline: projectData.deadline,
        category: projectData.category,
        priority: projectData.priority,
        type: 'direct-hire'
      };

      await ordersAPI.create(orderPayload);

      toast.success('Tawaran pekerjaan berhasil dikirim! Menunggu persetujuan freelancer.');
      
      // Reset form
      setProjectData({
        title: '',
        description: '',
        budget: '',
        deadline: '',
        category: '',
        priority: 'medium',
      });

      onSuccess?.();
      onClose();
    } catch (error: any) {
      console.error('Direct hire error:', error);
      toast.error(error.message || 'Gagal mengirim tawaran pekerjaan');
    } finally {
      setLoading(false);
    }
  };

  const platformFee = projectData.budget ? parseFloat(projectData.budget) * 0.05 : 0;
  const total = projectData.budget ? parseFloat(projectData.budget) + platformFee : 0;

  const categories = [
    'Desain Grafis',
    'UI/UX Design',
    'Web Development',
    'Mobile Development',
    'Content Writing',
    'Digital Marketing',
    'Video Editing',
    'Ilustrasi',
    'Fotografi',
    'Lainnya'
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Briefcase className="h-5 w-5" />
            Pekerjakan Freelancer Langsung
          </DialogTitle>
          <DialogDescription>
            Buat tawaran pekerjaan untuk freelancer pilihan Anda dengan sistem escrow yang aman
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Freelancer Info */}
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg p-4">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={freelancer.avatar} />
                <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                  {freelancer.name.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h3 className="text-lg">{freelancer.name}</h3>
                <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                  {freelancer.rating && (
                    <span className="flex items-center gap-1">
                      ⭐ {freelancer.rating.toFixed(1)}
                    </span>
                  )}
                  {freelancer.completedProjects && (
                    <span>• {freelancer.completedProjects} proyek selesai</span>
                  )}
                  {freelancer.hourlyRate && (
                    <span>• {formatRupiah(freelancer.hourlyRate)}/jam</span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {freelancer.skills.slice(0, 4).map((skill, index) => (
                    <Badge key={index} variant="secondary" className="text-xs">
                      {skill}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Project Details Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Project Title */}
            <div className="space-y-2">
              <Label htmlFor="title">Judul Proyek *</Label>
              <Input
                id="title"
                placeholder="Contoh: Desain Logo untuk Startup Teknologi"
                value={projectData.title}
                onChange={(e) => setProjectData({ ...projectData, title: e.target.value })}
                required
              />
            </div>

            {/* Project Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Deskripsi Proyek *</Label>
              <Textarea
                id="description"
                placeholder="Jelaskan detail proyek, requirement, deliverables, dan ekspektasi Anda..."
                rows={5}
                value={projectData.description}
                onChange={(e) => setProjectData({ ...projectData, description: e.target.value })}
                required
              />
              <p className="text-xs text-muted-foreground">
                💡 Tip: Berikan detail yang lengkap untuk hasil terbaik
              </p>
            </div>

            {/* Category & Priority */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="category">Kategori</Label>
                <Select
                  value={projectData.category}
                  onValueChange={(value) => setProjectData({ ...projectData, category: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih kategori" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((cat) => (
                      <SelectItem key={cat} value={cat}>
                        {cat}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="priority">Prioritas</Label>
                <Select
                  value={projectData.priority}
                  onValueChange={(value) => setProjectData({ ...projectData, priority: value as any })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Rendah</SelectItem>
                    <SelectItem value="medium">Sedang</SelectItem>
                    <SelectItem value="high">Tinggi</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Budget & Deadline */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="budget">Budget (Rp) *</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="budget"
                    type="number"
                    placeholder="500000"
                    className="pl-10"
                    value={projectData.budget}
                    onChange={(e) => setProjectData({ ...projectData, budget: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="deadline">Deadline</Label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="deadline"
                    type="date"
                    className="pl-10"
                    value={projectData.deadline}
                    onChange={(e) => setProjectData({ ...projectData, deadline: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Price Breakdown */}
            {projectData.budget && (
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <h4 className="text-sm">Rincian Biaya:</h4>
                <div className="space-y-1 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Biaya Proyek</span>
                    <span>{formatRupiah(parseFloat(projectData.budget))}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Biaya Platform (5%)</span>
                    <span>{formatRupiah(platformFee)}</span>
                  </div>
                  <Separator className="my-2" />
                  <div className="flex justify-between">
                    <span>Total Pembayaran</span>
                    <span>{formatRupiah(total)}</span>
                  </div>
                </div>
              </div>
            )}

            {/* Escrow Protection Info */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex gap-3">
                <Shield className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-green-900 mb-1">🔒 Proteksi Escrow</h4>
                  <ul className="text-xs text-green-800 space-y-1">
                    <li>✓ Dana Anda aman sampai pekerjaan selesai</li>
                    <li>✓ Review hasil kerja sebelum pembayaran dicairkan</li>
                    <li>✓ Garansi refund jika tidak sesuai</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-xs text-blue-800">
                ℹ️ Tawaran ini akan dikirim ke freelancer. Proyek akan dimulai setelah freelancer menyetujui dan Anda melakukan pembayaran.
              </p>
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button 
                type="button"
                variant="outline" 
                onClick={onClose} 
                className="flex-1"
                disabled={loading}
              >
                Batal
              </Button>
              <Button 
                type="submit"
                className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
                disabled={loading}
              >
                {loading ? 'Mengirim...' : 'Kirim Tawaran'}
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
