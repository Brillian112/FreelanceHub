import { useState } from 'react';
import { Toaster } from './components/ui/sonner';
import { UserSelection } from './components/UserSelection';
import { ClientAuth } from './components/ClientAuth';
import { FreelancerAuth } from './components/FreelancerAuth';
import { Background } from './components/Background';
import { ClientDashboard } from './components/ClientDashboard';
import { FreelancerDashboard } from './components/FreelancerDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { BrowseFreelancers } from './components/BrowseFreelancers';
import { FreelancerProfileView } from './components/FreelancerProfileView';
import { SocialFeed } from './components/SocialFeed';
import { CommunityHub } from './components/CommunityHub';
import { AssetMarketplace } from './components/AssetMarketplace';
import { ChatInterface } from './components/ChatInterface';
import { OrdersList } from './components/OrdersList';
import { TransactionHistory } from './components/TransactionHistory';
import { RevenueAnalytics } from './components/RevenueAnalytics';
import { RatingReviewForm } from './components/RatingReviewForm';
import type { AppView } from './types';
import { mockFreelancers } from './data/mockData';
import { getCurrentUser, removeAuthToken } from './utils/api';
// src/app/layout.tsx
import "../src/styles/globals.css";

export type UserType = 'client' | 'freelancer' | 'admin' | null;

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('selection');
  const [userType, setUserType] = useState<UserType>(null);
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);
  const [loggedInUser, setLoggedInUser] = useState<any>(null);
  
  // Chat state
  const [chatRecipient, setChatRecipient] = useState<{
    id: string;
    name: string;
    avatar?: string;
    orderId?: string;
  } | null>(null);

  // Review state
  const [reviewOrder, setReviewOrder] = useState<any>(null);

  const handleSelectUserType = (type: UserType) => {
    setUserType(type);
    if (type === 'client') {
      setCurrentView('client-auth');
    } else if (type === 'freelancer') {
      setCurrentView('freelancer-auth');
    } else if (type === 'admin') {
      setCurrentView('client-auth'); // Reuse client auth for admin
    }
  };

  const handleClientLogin = (userData?: any) => {
    const user = userData || getCurrentUser();
    setLoggedInUser(user);
    
    if (user?.role === 'admin') {
      setUserType('admin');
      setCurrentView('admin-dashboard');
    } else {
      setUserType('client');
      setCurrentView('client-dashboard');
    }
  };

  const handleFreelancerLogin = (userData?: any) => {
    const user = userData || getCurrentUser();
    setLoggedInUser(user);
    setUserType('freelancer');
    setCurrentView('freelancer-dashboard');
  };

  const handleBrowseFreelancers = () => {
    setCurrentView('browse-freelancers');
  };

  const handleSocialFeed = () => {
    setCurrentView('social-feed');
  };

  const handleCommunity = () => {
    setCurrentView('community');
  };

  const handleAssetMarketplace = () => {
    setCurrentView('asset-marketplace');
  };

  const handleViewProfile = (id: string) => {
    setSelectedProfileId(id);
    setCurrentView('freelancer-profile-view');
  };

  const handleOpenChat = (recipientId: string, recipientName: string, recipientAvatar?: string, orderId?: string) => {
    setChatRecipient({ id: recipientId, name: recipientName, avatar: recipientAvatar, orderId });
    setCurrentView('chat');
  };

  const handleViewOrders = () => {
    setCurrentView('orders-list');
  };

  const handleViewTransactions = () => {
    setCurrentView('transaction-history');
  };

  const handleViewAnalytics = () => {
    setCurrentView('revenue-analytics');
  };

  const handleReviewOrder = (order: any) => {
    setReviewOrder(order);
  };

  const handleLogout = () => {
    removeAuthToken();
    setLoggedInUser(null);
    setUserType(null);
    setCurrentView('selection');
    setSelectedProfileId(null);
    setChatRecipient(null);
    setReviewOrder(null);
  };

  const handleBack = () => {
    setCurrentView('selection');
    setUserType(null);
  };

  const selectedProfile = selectedProfileId 
    ? mockFreelancers.find(f => f.id === selectedProfileId)
    : null;

  return (
    <>
      <div className="min-h-screen relative">
        <Background />
        
        {currentView === 'selection' && (
          <UserSelection onSelectUserType={handleSelectUserType} />
        )}
        
        {currentView === 'client-auth' && (
          <ClientAuth onBack={handleBack} onLogin={handleClientLogin} />
        )}
        
        {currentView === 'freelancer-auth' && (
          <FreelancerAuth onBack={handleBack} onLogin={handleFreelancerLogin} />
        )}
        
        {currentView === 'admin-dashboard' && (
          <AdminDashboard onLogout={handleLogout} />
        )}
        
        {currentView === 'client-dashboard' && loggedInUser && (
          <ClientDashboard 
            onLogout={handleLogout} 
            onBrowseFreelancers={handleBrowseFreelancers}
            onSocialFeed={handleSocialFeed}
            onAssetMarketplace={handleAssetMarketplace}
            onViewOrders={handleViewOrders}
            onViewTransactions={handleViewTransactions}
            userId={loggedInUser.id}
          />
        )}
        
        {currentView === 'social-feed' && (
          <SocialFeed 
            onBack={() => setCurrentView(userType === 'client' ? 'client-dashboard' : 'freelancer-dashboard')}
            onViewFreelancer={handleViewProfile}
            onCommunity={handleCommunity}
          />
        )}
        
        {currentView === 'community' && (
          <CommunityHub 
            onBack={() => setCurrentView('social-feed')}
          />
        )}
        
        {currentView === 'asset-marketplace' && (
          <AssetMarketplace 
            onBack={() => setCurrentView(userType === 'client' ? 'client-dashboard' : 'freelancer-dashboard')}
          />
        )}
        
        {currentView === 'freelancer-dashboard' && loggedInUser && (
          <FreelancerDashboard 
            profile={loggedInUser}
            onLogout={handleLogout}
            onViewOrders={handleViewOrders}
            onViewAnalytics={handleViewAnalytics}
            onBrowseFreelancers={handleBrowseFreelancers}
            onSocialFeed={handleSocialFeed}
            onCommunityHub={handleCommunity}
            onAssetMarketplace={handleAssetMarketplace}
            onViewTransactions={handleViewTransactions}
          />
        )}
        
        {currentView === 'browse-freelancers' && (
          <BrowseFreelancers 
            onBack={() => setCurrentView(userType === 'client' ? 'client-dashboard' : 'freelancer-dashboard')}
            onViewProfile={handleViewProfile}
            userRole={userType === 'client' ? 'client' : 'freelancer'}
          />
        )}
        
        {currentView === 'freelancer-profile-view' && selectedProfile && (
          <FreelancerProfileView 
            profile={selectedProfile}
            onBack={() => setCurrentView('browse-freelancers')}
            onChat={handleOpenChat}
          />
        )}

        {currentView === 'chat' && chatRecipient && loggedInUser && (
          <ChatInterface
            recipientId={chatRecipient.id}
            recipientName={chatRecipient.name}
            recipientAvatar={chatRecipient.avatar}
            orderId={chatRecipient.orderId}
            onBack={() => {
              setChatRecipient(null);
              setCurrentView(userType === 'client' ? 'client-dashboard' : 'freelancer-dashboard');
            }}
          />
        )}

        {currentView === 'orders-list' && loggedInUser && (
          <OrdersList
            userId={loggedInUser.id}
            userRole={userType === 'client' ? 'client' : 'freelancer'}
            onBack={() => setCurrentView(userType === 'client' ? 'client-dashboard' : 'freelancer-dashboard')}
            onChat={handleOpenChat}
            onReview={handleReviewOrder}
          />
        )}

        {currentView === 'transaction-history' && loggedInUser && (
          <TransactionHistory
            userId={loggedInUser.id}
            onBack={() => setCurrentView('client-dashboard')}
          />
        )}

        {currentView === 'revenue-analytics' && loggedInUser && (
          <RevenueAnalytics
            freelancerId={loggedInUser.id}
            freelancerName={loggedInUser.fullName}
            freelancerAvatar={loggedInUser.avatar}
            followers={loggedInUser.followers}
            portfolioPostsCount={loggedInUser.portfolioPosts?.length || 0}
            onBack={() => setCurrentView('freelancer-dashboard')}
            onLogout={handleLogout}
          />
        )}

        {/* Review Modal Overlay */}
        {reviewOrder && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-2xl">
              <RatingReviewForm
                orderId={reviewOrder.id}
                freelancerId={reviewOrder.freelancerId}
                freelancerName={reviewOrder.freelancerName || 'Freelancer'}
                onSuccess={() => {
                  setReviewOrder(null);
                  handleViewOrders();
                }}
                onCancel={() => setReviewOrder(null)}
              />
            </div>
          </div>
        )}
      </div>
      <Toaster position="top-right" />
    </>
  );
}
