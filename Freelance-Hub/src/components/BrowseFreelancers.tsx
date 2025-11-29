import { useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { FreelancerCard } from './FreelancerCard';
import { mockFreelancers, skillCategories } from '../data/mockData';

interface BrowseFreelancersProps {
  onBack: () => void;
  onViewProfile: (id: string) => void;
  userRole?: 'client' | 'freelancer';
}

export function BrowseFreelancers({ onBack, onViewProfile, userRole }: BrowseFreelancersProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFreelancers = mockFreelancers.filter(freelancer => {
    const matchesCategory = selectedCategory === 'All' || 
      freelancer.skills.some(skill => skill.toLowerCase().includes(selectedCategory.toLowerCase()));
    
    const matchesSearch = searchQuery === '' ||
      freelancer.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      freelancer.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      freelancer.skills.some(skill => skill.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesCategory && matchesSearch;
  });

  return (
    <div className="min-h-screen relative z-10">
      <div className="container mx-auto px-6 py-8">

        <Button 
          variant="ghost" 
          onClick={onBack}
          className="mb-6 backdrop-blur-sm bg-white/50 hover:bg-white/70"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Kembali
        </Button>

        <div className="backdrop-blur-sm bg-white/90 border-white/20 shadow-xl rounded-lg p-8 mb-6">
          <h1 className="mb-2">
            {userRole === 'freelancer' ? 'Jelajahi Freelancer Lain' : 'Cari Freelancer'}
          </h1>
          <p className="text-muted-foreground mb-6">
            {userRole === 'freelancer' 
              ? 'Temukan & follow freelancer lain untuk networking dan kolaborasi'
              : 'Temukan freelancer yang tepat untuk proyek Anda'
            }
          </p>

          <div className="relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Cari berdasarkan nama, judul, atau keahlian..."
              className="pl-10 bg-white"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="backdrop-blur-sm bg-white/90 border-white/20 shadow-xl rounded-lg p-6 mb-6">
          <h3 className="mb-4">Filter Berdasarkan Keahlian</h3>
          <div className="flex flex-wrap gap-2">
            {skillCategories.map((category) => (
              <Badge
                key={category.name}
                variant={selectedCategory === category.name ? 'default' : 'outline'}
                className="cursor-pointer hover:bg-primary hover:text-primary-foreground transition-colors px-4 py-2"
                onClick={() => setSelectedCategory(category.name)}
              >
                {category.name} ({category.count})
              </Badge>
            ))}
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredFreelancers.map((freelancer) => (
            <FreelancerCard
              key={freelancer.id}
              freelancer={freelancer}
              onViewProfile={onViewProfile}
              userRole={userRole}
            />
          ))}
        </div>

        {filteredFreelancers.length === 0 && (
          <div className="text-center py-12 backdrop-blur-sm bg-white/90 rounded-lg">
            <p className="text-muted-foreground">Tidak ada freelancer yang sesuai dengan kriteria pencarian</p>
          </div>
        )}
      </div>
    </div>
  );
}
