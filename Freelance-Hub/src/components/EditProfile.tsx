import { useState, useRef } from 'react';
import { X, Upload, MapPin, Phone, Mail, User, Star, Clock, Tag, Save, Camera } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { Card, CardHeader, CardTitle, CardContent } from './ui/card';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import type { FreelancerProfile } from '../types';
import { formatRupiah } from '../utils/currency';
import { toast } from 'sonner';

interface EditProfileProps {
  profile: FreelancerProfile;
  onSave: (updatedProfile: FreelancerProfile) => void;
  onCancel: () => void;
}

const skillOptions = [
  'React', 'Node.js', 'TypeScript', 'JavaScript', 'Python', 'Java', 'PHP', 'Go',
  'Vue.js', 'Angular', 'Laravel', 'Django', 'Spring Boot', 'Express.js',
  'MongoDB', 'PostgreSQL', 'MySQL', 'Redis', 'GraphQL', 'REST API',
  'AWS', 'Docker', 'Kubernetes', 'Git', 'CI/CD', 'Figma', 'Photoshop',
  'Illustrator', 'After Effects', 'Premiere Pro', 'Blender', '3D Modeling',
  'UI/UX Design', 'Web Design', 'Mobile Design', 'Brand Design',
  'Content Writing', 'SEO', 'Digital Marketing', 'Social Media',
  'Copywriting', 'Translation', 'Video Editing', 'Audio Editing'
];

const experienceOptions = [
  'Kurang dari 1 tahun',
  '1-2 tahun', 
  '3-5 tahun',
  '6-10 tahun',
  'Lebih dari 10 tahun'
];

const locationOptions = [
  'Jakarta, Indonesia',
  'Bandung, Indonesia', 
  'Surabaya, Indonesia',
  'Yogyakarta, Indonesia',
  'Semarang, Indonesia',
  'Medan, Indonesia',
  'Makassar, Indonesia',
  'Palembang, Indonesia',
  'Denpasar, Indonesia',
  'Tangerang, Indonesia',
  'Bekasi, Indonesia',
  'Depok, Indonesia',
  'Bogor, Indonesia'
];

export function EditProfile({ profile, onSave, onCancel }: EditProfileProps) {
  const [formData, setFormData] = useState<FreelancerProfile>({
    ...profile,
    skills: [...profile.skills]
  });
  const [newSkill, setNewSkill] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [avatarPreview, setAvatarPreview] = useState(profile.avatar || '');
  const [coverPreview, setCoverPreview] = useState(profile.coverImage || '');
  
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);

  const handleInputChange = (field: keyof FreelancerProfile, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addSkill = (skill: string) => {
    if (skill && !formData.skills.includes(skill)) {
      setFormData(prev => ({
        ...prev,
        skills: [...prev.skills, skill]
      }));
      setNewSkill('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.filter(skill => skill !== skillToRemove)
    }));
  };

  const handleImageUpload = (type: 'avatar' | 'cover', file: File) => {
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string;
        if (type === 'avatar') {
          setAvatarPreview(imageUrl);
          handleInputChange('avatar', imageUrl);
        } else {
          setCoverPreview(imageUrl);
          handleInputChange('coverImage', imageUrl);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setIsLoading(true);
    
    // Validasi form
    if (!formData.fullName.trim()) {
      toast.error('Nama lengkap wajib diisi');
      setIsLoading(false);
      return;
    }
    
    if (!formData.title.trim()) {
      toast.error('Judul profil wajib diisi');
      setIsLoading(false);
      return;
    }
    
    if (!formData.bio.trim()) {
      toast.error('Bio wajib diisi');
      setIsLoading(false);
      return;
    }
    
    if (formData.skills.length === 0) {
      toast.error('Minimal satu keahlian harus ditambahkan');
      setIsLoading(false);
      return;
    }

    try {
      // Simulasi API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      onSave(formData);
      toast.success('Profil berhasil diperbarui!');
    } catch (error) {
      toast.error('Gagal memperbarui profil');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Edit Profil</h1>
            <p className="text-gray-600">Perbarui informasi profil freelancer Anda</p>
          </div>
          <Button 
            variant="outline" 
            onClick={onCancel}
            className="flex items-center gap-2"
          >
            <X className="w-4 h-4" />
            Batal
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Foto & Cover Image */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Camera className="w-5 h-5" />
                  Foto Profil
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Avatar */}
                <div className="text-center">
                  <div className="relative inline-block">
                    <Avatar className="w-32 h-32 mx-auto">
                      <AvatarImage src={avatarPreview} />
                      <AvatarFallback className="text-2xl">
                        {formData.fullName.split(' ').map(n => n[0]).join('')}
                      </AvatarFallback>
                    </Avatar>
                    <Button
                      size="sm"
                      className="absolute -bottom-2 left-1/2 transform -translate-x-1/2"
                      onClick={() => avatarInputRef.current?.click()}
                    >
                      <Upload className="w-4 h-4 mr-1" />
                      Upload
                    </Button>
                  </div>
                  <input
                    ref={avatarInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageUpload('avatar', file);
                    }}
                  />
                  <p className="text-sm text-gray-500 mt-2">
                    JPG, PNG max 5MB
                  </p>
                </div>

                {/* Cover Image */}
                <div>
                  <label className="block text-sm font-medium mb-2">Cover Image</label>
                  <div className="relative">
                    <div 
                      className="w-full h-32 bg-gray-100 rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:bg-gray-50"
                      onClick={() => coverInputRef.current?.click()}
                    >
                      {coverPreview ? (
                        <img 
                          src={coverPreview} 
                          alt="Cover" 
                          className="w-full h-full object-cover rounded-lg"
                        />
                      ) : (
                        <div className="text-center">
                          <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-sm text-gray-500">Klik untuk upload cover</p>
                        </div>
                      )}
                    </div>
                    <input
                      ref={coverInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageUpload('cover', file);
                      }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Form Data */}
          <div className="lg:col-span-2 space-y-6">
            {/* Informasi Dasar */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-5 h-5" />
                  Informasi Dasar
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Nama Lengkap *</label>
                    <Input
                      value={formData.fullName}
                      onChange={(e) => handleInputChange('fullName', e.target.value)}
                      placeholder="Masukkan nama lengkap"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Judul Profil *</label>
                    <Input
                      value={formData.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      placeholder="e.g. Full Stack Developer"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Bio *</label>
                  <Textarea
                    value={formData.bio}
                    onChange={(e) => handleInputChange('bio', e.target.value)}
                    placeholder="Ceritakan tentang diri Anda dan keahlian yang dimiliki..."
                    rows={4}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Pengalaman</label>
                    <Select 
                      value={formData.experience || ''} 
                      onValueChange={(value) => handleInputChange('experience', value)}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih pengalaman" />
                      </SelectTrigger>
                      <SelectContent>
                        {experienceOptions.map((exp) => (
                          <SelectItem key={exp} value={exp}>{exp}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Rate per Jam</label>
                    <Input
                      type="number"
                      value={formData.hourlyRate || ''}
                      onChange={(e) => handleInputChange('hourlyRate', parseInt(e.target.value) || 0)}
                      placeholder="250000"
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      {formData.hourlyRate ? formatRupiah(formData.hourlyRate) + '/jam' : 'Contoh: Rp 250.000/jam'}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Kontak & Lokasi */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="w-5 h-5" />
                  Kontak & Lokasi
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Email</label>
                    <Input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleInputChange('email', e.target.value)}
                      placeholder="email@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Nomor Telepon</label>
                    <Input
                      value={formData.phone || ''}
                      onChange={(e) => handleInputChange('phone', e.target.value)}
                      placeholder="+62 812-3456-7890"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1">Lokasi</label>
                  <Select 
                    value={formData.location || ''} 
                    onValueChange={(value) => handleInputChange('location', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih lokasi" />
                    </SelectTrigger>
                    <SelectContent>
                      {locationOptions.map((location) => (
                        <SelectItem key={location} value={location}>{location}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardContent>
            </Card>

            {/* Keahlian */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="w-5 h-5" />
                  Keahlian
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Tambah Keahlian</label>
                  <div className="flex gap-2">
                    <Select value={newSkill} onValueChange={setNewSkill}>
                      <SelectTrigger className="flex-1">
                        <SelectValue placeholder="Pilih keahlian..." />
                      </SelectTrigger>
                      <SelectContent>
                        {skillOptions
                          .filter(skill => !formData.skills.includes(skill))
                          .map((skill) => (
                            <SelectItem key={skill} value={skill}>{skill}</SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    <Button 
                      onClick={() => addSkill(newSkill)}
                      disabled={!newSkill}
                    >
                      Tambah
                    </Button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Keahlian Dipilih ({formData.skills.length})</label>
                  <div className="flex flex-wrap gap-2">
                    {formData.skills.map((skill) => (
                      <Badge 
                        key={skill} 
                        variant="secondary" 
                        className="flex items-center gap-1 cursor-pointer hover:bg-red-100"
                        onClick={() => removeSkill(skill)}
                      >
                        {skill}
                        <X className="w-3 h-3" />
                      </Badge>
                    ))}
                  </div>
                  {formData.skills.length === 0 && (
                    <p className="text-sm text-gray-500 italic">Belum ada keahlian yang ditambahkan</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Rating Info (Read Only) */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="w-5 h-5" />
                  Statistik
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{formData.rating?.toFixed(1) || '0.0'}</div>
                    <p className="text-sm text-gray-500">Rating</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{formData.reviewCount || 0}</div>
                    <p className="text-sm text-gray-500">Review</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">{formData.likes || 0}</div>
                    <p className="text-sm text-gray-500">Likes</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">{formData.followers || 0}</div>
                    <p className="text-sm text-gray-500">Followers</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            <div className="flex gap-3 justify-end">
              <Button 
                variant="outline" 
                onClick={onCancel}
                disabled={isLoading}
              >
                Batal
              </Button>
              <Button 
                onClick={handleSave}
                disabled={isLoading}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Menyimpan...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Save className="w-4 h-4" />
                    Simpan Perubahan
                  </div>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}