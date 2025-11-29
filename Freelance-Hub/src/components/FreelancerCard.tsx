import { useState } from 'react';
import type { FreelancerProfile } from '../types';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import { MapPin, DollarSign, Briefcase, UserPlus, Star, UserCheck } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { DirectHireModal } from './DirectHireModal';
import { toast } from 'sonner';
import { getCurrentUser } from '../utils/api';

interface FreelancerCardProps {
  freelancer: FreelancerProfile;
  onViewProfile: (id: string) => void;
  showHireButton?: boolean;
  userRole?: 'client' | 'freelancer';
}

export function FreelancerCard({ freelancer, onViewProfile, showHireButton = true, userRole }: FreelancerCardProps) {
  const [showDirectHire, setShowDirectHire] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);
  const currentUser = getCurrentUser();

  const handleFollow = () => {
    setIsFollowing(!isFollowing);
    toast.success(isFollowing ? `Berhenti mengikuti ${freelancer.fullName}` : `Sekarang mengikuti ${freelancer.fullName}`);
  };

  return (
    <>
      <DirectHireModal
        open={showDirectHire}
        freelancer={{
          id: freelancer.id,
          name: freelancer.fullName,
          avatar: freelancer.avatar,
          skills: freelancer.skills,
          hourlyRate: freelancer.hourlyRate,
          rating: freelancer.rating,
          completedProjects: freelancer.completedProjects
        }}
        onClose={() => setShowDirectHire(false)}
      />
    
      <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      {freelancer.coverImage && (
        <div className="h-24 bg-gradient-to-r from-blue-400 to-indigo-500 overflow-hidden">
          <ImageWithFallback
            src={freelancer.coverImage}
            alt="Cover"
            className="w-full h-full object-cover"
          />
        </div>
      )}
      {!freelancer.coverImage && (
        <div className="h-24 bg-gradient-to-r from-blue-400 to-indigo-500"></div>
      )}
      
      <div className="p-6 -mt-12">
        <Avatar className="h-20 w-20 border-4 border-white shadow-lg mb-4">
          <AvatarImage src={freelancer.avatar} />
          <AvatarFallback>{freelancer.fullName.charAt(0)}</AvatarFallback>
        </Avatar>

        <h3 className="mb-1">{freelancer.fullName}</h3>
        <p className="text-muted-foreground mb-2">{freelancer.title}</p>

        {/* Rating */}
        {freelancer.rating && (
          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              <span className="font-semibold">{freelancer.rating.toFixed(1)}</span>
            </div>
            {freelancer.reviewCount && (
              <span className="text-sm text-muted-foreground">
                ({freelancer.reviewCount} ulasan)
              </span>
            )}
          </div>
        )}

        <p className="text-sm text-muted-foreground line-clamp-2 mb-4">
          {freelancer.bio}
        </p>

        <div className="space-y-2 mb-4">
          {freelancer.location && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              <span>{freelancer.location}</span>
            </div>
          )}
          {freelancer.hourlyRate && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <DollarSign className="h-4 w-4" />
              <span>Rp {freelancer.hourlyRate.toLocaleString('id-ID')}/jam</span>
            </div>
          )}
          {freelancer.experience && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Briefcase className="h-4 w-4" />
              <span>{freelancer.experience} experience</span>
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          {freelancer.skills.slice(0, 4).map((skill, index) => (
            <Badge key={index} variant="secondary" className="text-xs">
              {skill}
            </Badge>
          ))}
          {freelancer.skills.length > 4 && (
            <Badge variant="outline" className="text-xs">
              +{freelancer.skills.length - 4}
            </Badge>
          )}
        </div>

        <div className="space-y-2">
          <Button 
            variant="outline"
            className="w-full" 
            onClick={() => onViewProfile(freelancer.id)}
          >
            Lihat Profil
          </Button>

          <div className="flex gap-2">
            {/* Follow Button - untuk semua user (client & freelancer) */}
            <Button
              variant={isFollowing ? "secondary" : "outline"}
              className="flex-1"
              onClick={handleFollow}
            >
              {isFollowing ? (
                <>
                  <UserCheck className="h-4 w-4 mr-2" />
                  Mengikuti
                </>
              ) : (
                <>
                  <UserPlus className="h-4 w-4 mr-2" />
                  Follow
                </>
              )}
            </Button>

            {/* Hire Button - hanya untuk client atau jika showHireButton true */}
            {(showHireButton || userRole === 'client') && (
              <Button 
                className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700" 
                onClick={() => setShowDirectHire(true)}
              >
                Pekerjakan
              </Button>
            )}
          </div>
        </div>
      </div>
    </Card>
  </>
  );
}
