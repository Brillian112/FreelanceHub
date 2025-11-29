import type { UserType } from '../App';
import { Briefcase, Users } from 'lucide-react';
import { Card } from './ui/card';
import { Button } from './ui/button';

interface UserSelectionProps {
  onSelectUserType: (type: UserType) => void;
}

export function UserSelection({ onSelectUserType }: UserSelectionProps) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative z-10">
      <div className="max-w-4xl w-full">
        <div className="text-center mb-12">
          <h1 className="mb-4">Selamat Datang di FreelanceHub</h1>
          <p className="text-muted-foreground">
            Pilih bagaimana Anda ingin melanjutkan
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="p-8 hover:shadow-xl transition-all duration-300 cursor-pointer group backdrop-blur-sm bg-white/80 border-white/20 hover:scale-105"
                onClick={() => onSelectUserType('client')}>
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="h-20 w-20 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center group-hover:from-blue-500 group-hover:to-blue-700 transition-all shadow-lg">
                <Users className="h-10 w-10 text-white" />
              </div>
              <h2>Saya Klien</h2>
              <p className="text-muted-foreground">
                Mencari freelancer berbakat untuk proyek Anda
              </p>
              <Button className="w-full mt-4 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700">
                Lanjut sebagai Klien
              </Button>
            </div>
          </Card>

          <Card className="p-8 hover:shadow-xl transition-all duration-300 cursor-pointer group backdrop-blur-sm bg-white/80 border-white/20 hover:scale-105"
                onClick={() => onSelectUserType('freelancer')}>
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="h-20 w-20 rounded-full bg-gradient-to-br from-indigo-400 to-purple-600 flex items-center justify-center group-hover:from-indigo-500 group-hover:to-purple-700 transition-all shadow-lg">
                <Briefcase className="h-10 w-10 text-white" />
              </div>
              <h2>Saya Freelancer</h2>
              <p className="text-muted-foreground">
                Siap showcase skill Anda dan temukan proyek menarik
              </p>
              <Button className="w-full mt-4 bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700">
                Lanjut sebagai Freelancer
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
