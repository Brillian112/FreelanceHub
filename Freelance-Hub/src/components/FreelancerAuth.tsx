import { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { FreelancerRegistration } from './FreelancerRegistration';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { authAPI } from '../utils/api';
import { toast } from 'sonner';

interface FreelancerAuthProps {
  onBack: () => void;
  onLogin: (userData?: any) => void;
}

export function FreelancerAuth({ onBack, onLogin }: FreelancerAuthProps) {
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  const [loading, setLoading] = useState(false);

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!loginEmail || !loginPassword) {
      toast.error('Email dan password harus diisi');
      return;
    }

    try {
      setLoading(true);
      const response = await authAPI.login(loginEmail, loginPassword);
      
      if (response.user.role !== 'freelancer') {
        toast.error('Akun ini bukan akun freelancer');
        return;
      }
      
      toast.success('Login berhasil!');
      onLogin(response.user);
    } catch (error: any) {
      console.error('Login error:', error);
      
      // Better error messages
      if (error.message?.includes('Invalid login credentials')) {
        toast.error('Email atau password salah. Coba email demo: rina.kurniawan@example.com (password: apa saja)');
      } else if (error.message?.includes('Email not confirmed')) {
        toast.error('Email belum dikonfirmasi');
      } else {
        toast.error(error.message || 'Login gagal. Silakan coba lagi.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSuccess = (email: string) => {
    toast.success('Akun berhasil dibuat! Silakan login.');
    setActiveTab('login');
    setLoginEmail(email);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative z-10">
      <div className="w-full max-w-2xl">
        <Button
          variant="ghost"
          onClick={onBack}
          className="mb-6 backdrop-blur-sm bg-white/50 hover:bg-white/70"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back
        </Button>

        <Card className="backdrop-blur-md bg-white/90 border-white/20 shadow-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Freelancer Account</CardTitle>
            <CardDescription>
              {activeTab === 'login' 
                ? 'Sign in to your freelancer account' 
                : 'Join our community of talented freelancers'}
            </CardDescription>
            {activeTab === 'login' && (
              <div className="mt-2 p-2 bg-blue-50 rounded-md">
                <p className="text-xs text-blue-700">
                  💡 Belum punya akun? Klik tab "Sign Up" untuk mendaftar terlebih dahulu
                </p>
              </div>
            )}
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'login' | 'signup')}>
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="login">Login</TabsTrigger>
                <TabsTrigger value="signup">Sign Up</TabsTrigger>
              </TabsList>

              <TabsContent value="login">
                {/* Demo Account Hint */}
                <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-md">
                  <p className="text-xs text-green-800 mb-1">
                    <strong>🎯 Demo Accounts (password: apa saja):</strong>
                  </p>
                  <ul className="text-xs text-green-700 space-y-1 ml-4">
                    <li>• rina.kurniawan@example.com (Content Writer - 6 orders)</li>
                    <li>• sari.wijaya@example.com (Full Stack Developer)</li>
                    <li>• budi.santoso@example.com (UI/UX Designer)</li>
                  </ul>
                </div>

                <form onSubmit={handleLogin} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="login-email">Email</Label>
                    <Input
                      id="login-email"
                      type="email"
                      placeholder="your@email.com"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="login-password">Password</Label>
                    <Input
                      id="login-password"
                      type="password"
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      required
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
                    disabled={loading}
                  >
                    {loading ? 'Logging in...' : 'Login'}
                  </Button>
                </form>
              </TabsContent>

              <TabsContent value="signup">
                <FreelancerRegistration onSuccess={handleSignupSuccess} />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        <p className="text-center text-sm text-white/70 mt-4">
          By continuing, you agree to our Terms of Service and Privacy Policy
        </p>
      </div>
    </div>
  );
}
