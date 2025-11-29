import { useState, useEffect } from 'react';
import {
  Bell,
  Menu,
  X,
  User,
  LogOut,
  MessageSquare,
  Briefcase,
  ShoppingBag,
  TrendingUp,
  Users,
  Home,
  BarChart3
} from 'lucide-react';

import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from './ui/dropdown-menu';

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger
} from './ui/sheet';

import { NotificationsPanel } from './NotificationsPanel';
import { getCurrentUser } from '../utils/api';

interface NavbarProps {
  userRole: 'client' | 'freelancer' | 'admin';
  userName?: string;
  userAvatar?: string;
  onLogout: () => void;
  onNavigate?: (view: string) => void;
  currentView?: string;
}

export function Navbar({
  userRole,
  userName = 'User',
  userAvatar,
  onLogout,
  onNavigate,
  currentView
}: NavbarProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationCount, setNotificationCount] = useState(0);

  const currentUser = getCurrentUser();

  useEffect(() => {
    setNotificationCount(3); // Simulate notification count
  }, []);

  const getNavItems = () => {
    if (userRole === 'admin') {
      return [
        { icon: Home, label: 'Dashboard', view: 'admin-dashboard' },
        { icon: Users, label: 'Pengguna', view: 'admin-users' },
        { icon: BarChart3, label: 'Analitik', view: 'admin-analytics' }
      ];
    }

    if (userRole === 'client') {
      return [
        { icon: Home, label: 'Dashboard', view: 'client-dashboard' },
        { icon: Users, label: 'Cari Freelancer', view: 'browse-freelancers' },
        { icon: MessageSquare, label: 'Feed Sosial', view: 'social-feed' },
        { icon: ShoppingBag, label: 'Marketplace', view: 'asset-marketplace' },
        { icon: Briefcase, label: 'Pesanan Saya', view: 'orders-list' }
      ];
    }

    return [
      { icon: Home, label: 'Dashboard', view: 'freelancer-dashboard' },
      { icon: Users, label: 'Freelancer Lain', view: 'browse-freelancers' },
      { icon: MessageSquare, label: 'Feed Sosial', view: 'social-feed' },
      { icon: ShoppingBag, label: 'Marketplace', view: 'asset-marketplace' },
      { icon: Briefcase, label: 'Pesanan', view: 'orders-list' },
      { icon: TrendingUp, label: 'Analitik', view: 'revenue-analytics' }
    ];
  };

  const handleNavigate = (view: string) => {
    if (onNavigate) onNavigate(view);
    setMobileMenuOpen(false);
  };

  const navItems = getNavItems();

  return (
    <>
      <nav className="sticky top-0 z-50 backdrop-blur-xl bg-white/95 border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">

            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0">
                <div className="h-10 w-10 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center">
                  <span className="text-white text-xl">F</span>
                </div>
              </div>

              <div className="hidden md:block">
                <h1 className="text-xl text-gray-900">FreelancePro</h1>
                <p className="text-xs text-gray-500 capitalize">{userRole} Portal</p>
              </div>
            </div>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-1">
              {navItems.map((item) => (
                <Button
                  key={item.view}
                  onClick={() => handleNavigate(item.view)}
                  className={
                    currentView === item.view
                      ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white'
                      : 'text-gray-700 bg-transparent hover:bg-gray-100'
                  }
                >

                  <item.icon className="h-4 w-4 mr-2" />
                  {item.label}
                </Button>
              ))}
            </div>

            {/* Right Section */}
            <div className="flex items-center gap-2">

              {/* Notifications */}
              <div className="relative">
                <Button size="icon" className="relative bg-transparent text-gray-700 hover:bg-gray-100">

                  <Bell className="h-5 w-5" />
                  {notificationCount > 0 && (
                    <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-red-500 text-white text-xs">
                      {notificationCount}
                    </Badge>
                  )}
                </Button>
              </div>

              {/* User Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                 <Button size="icon" className="relative bg-transparent text-gray-700 hover:bg-gray-100">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={userAvatar} />
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-indigo-600 text-white">
                        {userName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="hidden md:block text-left">
                      <p className="text-sm font-medium text-gray-900">{userName}</p>
                      <p className="text-xs text-gray-500 capitalize">{userRole}</p>
                    </div>
                  </Button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>Akun Saya</DropdownMenuLabel>
                  <DropdownMenuSeparator />

                  <DropdownMenuItem onClick={() => handleNavigate('profile')}>
                    <User className="mr-2 h-4 w-4" />
                    <span>Pengaturan Profil</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem onClick={() => handleNavigate('orders-list')}>
                    <Briefcase className="mr-2 h-4 w-4" />
                    <span>Pesanan Saya</span>
                  </DropdownMenuItem>

                  {userRole === 'client' && (
                    <DropdownMenuItem onClick={() => handleNavigate('transaction-history')}>
                      <TrendingUp className="mr-2 h-4 w-4" />
                      <span>Transaksi</span>
                    </DropdownMenuItem>
                  )}

                  {userRole === 'freelancer' && (
                    <DropdownMenuItem onClick={() => handleNavigate('revenue-analytics')}>
                      <TrendingUp className="mr-2 h-4 w-4" />
                      <span>Analitik</span>
                    </DropdownMenuItem>
                  )}

                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onLogout} className="text-red-600">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Keluar</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Mobile Menu */}
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="lg:hidden text-gray-700">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="right" className="w-64">
                  <SheetHeader>
                    <SheetTitle className="text-left">Menu</SheetTitle>
                  </SheetHeader>

                  <div className="flex flex-col gap-2 mt-6">
                    {navItems.map((item) => (
                      <Button
                        key={item.view}
                        variant={currentView === item.view ? 'default' : 'ghost'}
                        onClick={() => handleNavigate(item.view)}
                        className={`justify-start ${
                          currentView === item.view
                            ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white'
                            : 'text-gray-700'
                        }`}
                      >
                        <item.icon className="h-4 w-4 mr-2" />
                        {item.label}
                      </Button>
                    ))}
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </div>
      </nav>

      {/* Notifications Panel */}
      {showNotifications && currentUser && (
        <div className="fixed top-16 right-4 z-50 w-96 max-w-[calc(100vw-2rem)]">
          <div className="backdrop-blur-xl bg-white/95 rounded-lg shadow-2xl border border-gray-200">
            <NotificationsPanel
              userId={currentUser.id}
              onClose={() => setShowNotifications(false)}
              isOpen={false}
            />
          </div>
        </div>
      )}
    </>
  );
}
