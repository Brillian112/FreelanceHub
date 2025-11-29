import { useState, useEffect } from 'react';
import { ArrowLeft, MapPin, DollarSign, Briefcase, Mail, Phone, MessageCircle, UserPlus, UserCheck, Star } from 'lucide-react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { PortfolioPostCard } from './PortfolioPostCard';
import { DirectHireModal } from './DirectHireModal';
import type { FreelancerProfile } from '../types';
import { userAPI, getCurrentUser } from '../utils/api';
import { toast } from 'sonner';

interface FreelancerProfileViewProps {
  profile: FreelancerProfile;
  onBack: () => void;
  onChat?: (freelancerId: string, freelancerName: string, freelancerAvatar?: string) => void;
}

export function FreelancerProfileView({ profile, onBack, onChat }: FreelancerProfileViewProps) {
  const [isFollowing, setIsFollowing] = useState(false);
  const [followLoading, setFollowLoading] = useState(false);
  const [showDirectHire, setShowDirectHire] = useState(false);
  const currentUser = getCurrentUser();

  const handleFollow = async () => {
    if (!currentUser) {
      toast.error('Silakan login terlebih dahulu');
      return;
    }

    try {
      setFollowLoading(true);
      await userAPI.follow(profile.id, isFollowing ? 'unfollow' : 'follow');
      setIsFollowing(!isFollowing);
      toast.success(isFollowing ? 'Berhasil unfollow' : 'Berhasil follow!');
    } catch (error) {
      console.error('Follow error:', error);
      toast.error('Gagal melakukan aksi follow');
    } finally {
      setFollowLoading(false);
    }
  };

  const handleSendMessage = () => {
    if (!currentUser) {
      toast.error('Silakan login terlebih dahulu');
      return;
    }
    
    if (onChat) {
      onChat(profile.id, profile.fullName, profile.avatar);
    }
  };

  return (
    <>
      <DirectHireModal
        open={showDirectHire}
        freelancer={{
          id: profile.id,
          name: profile.fullName,
          avatar: profile.avatar,
          skills: profile.skills,
          hourlyRate: profile.hourlyRate,
          rating: profile.rating,
          completedProjects: profile.completedProjects
        }}
        onClose={() => setShowDirectHire(false)}
      />

      <div className="min-h-screen relative z-10">
        <div className="w-full px-6 py-8">


          <Button 
            
            onClick={onBack}
            className="mb-6 backdrop-blur-sm bg-white/50 hover:bg-white/70"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Kembali
          </Button>

        {/* Profile Header */}
        <div className="backdrop-blur-sm bg-white/90 border-white/20 shadow-xl rounded-lg overflow-hidden mb-6">
          <div className="h-40 bg-gradient-to-r from-blue-400 to-indigo-500"></div>
          <div className="px-8 pb-8 -mt-20">
            <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6">
              <Avatar className="h-32 w-32 border-4 border-white shadow-lg">
                <AvatarImage src={profile.avatar} />
                <AvatarFallback className="text-2xl">{profile.fullName.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex gap-2 flex-wrap">
                <Button 
                  onClick={() => setShowDirectHire(true)}
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
                >
                  <UserPlus className="h-4 w-4 mr-2" />
                  Pekerjakan Langsung
                </Button>
                <Button 
                  onClick={handleFollow}
                  disabled={followLoading}
                  variant={isFollowing ? "secondary" : "default"}
                  className={isFollowing 
                    ? "bg-transparent hover:from-indigo-600 hover:to-purple-700" 
                    : "bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                  }
                >
                  {isFollowing ? (
                    <>
                      <UserCheck className="h-4 w-4 mr-2" />
                      Mengikuti
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Ikuti
                    </>
                  )}
                </Button>
                <Button 
                  onClick={handleSendMessage}
                  
                  className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
                >
                  <MessageCircle className="h-4 w-4 mr-2" />
                  Kirim Pesan
                  
                </Button>
              </div>
            </div>

            <h1 className="mb-2">{profile.fullName}</h1>
            <p className="text-muted-foreground mb-3">{profile.title}</p>

            {/* Rating */}
            {profile.rating && (
              <div className="flex items-center gap-3 mb-4">
                <div className="flex items-center gap-1">
                  <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                  <span className="text-xl font-semibold">{profile.rating.toFixed(1)}</span>
                </div>
                {profile.reviewCount && (
                  <span className="text-muted-foreground">
                    ({profile.reviewCount} ulasan)
                  </span>
                )}
              </div>
            )}

            <p className="text-muted-foreground mb-6 max-w-3xl">
              {profile.bio}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {profile.location && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{profile.location}</span>
                </div>
              )}
              {profile.hourlyRate && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <DollarSign className="h-4 w-4" />
                  <span>Rp {profile.hourlyRate.toLocaleString('id-ID')}/jam</span>
                </div>
              )}
              {profile.experience && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Briefcase className="h-4 w-4" />
                  <span>{profile.experience}</span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-6 mb-6 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <strong className="text-foreground">{profile.followers || 0}</strong> Pengikut
              </span>
              <span className="flex items-center gap-1">
                <strong className="text-foreground">{profile.likes || 0}</strong> Suka
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill, idx) => (
                <Badge key={idx} variant="secondary" className="bg-blue-100 text-blue-700">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        </div>

        {/* Portfolio */}
        <div>
          <h2 className="text-2xl text-white mb-6">Portfolio</h2>
          {profile.portfolioPosts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {profile.portfolioPosts.map((post) => (
                <PortfolioPostCard key={post.id} post={post} />
              ))}
            </div>
          ) : (
            <Card className="p-12 text-center backdrop-blur-sm bg-white/80">
              <p className="text-muted-foreground">Belum ada portfolio</p>
            </Card>
          )}
        </div>
      </div>
    </div>
    </>
  );
}
