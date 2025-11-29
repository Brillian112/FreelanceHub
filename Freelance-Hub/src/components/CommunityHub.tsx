import { useState, useEffect } from 'react';
import { ArrowLeft, Calendar, Users, MessageSquare, Heart, Send, Plus } from 'lucide-react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from './ui/card';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from './ui/dialog';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { forumAPI, getCurrentUser } from '../utils/api';
import { toast } from 'sonner';

interface ForumPost {
  id: string;
  userId: string;
  title: string;
  content: string;
  category: string;
  likes: number;
  comments: any[];
  createdAt: string;
}

interface CommunityHubProps {
  onBack: () => void;
}

export function CommunityHub({ onBack }: CommunityHubProps) {
  const [forumPosts, setForumPosts] = useState<ForumPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [newPostOpen, setNewPostOpen] = useState(false);
  const [newPostData, setNewPostData] = useState({
    title: '',
    content: '',
    category: 'discussion'
  });
  const [expandedPost, setExpandedPost] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');
  const currentUser = getCurrentUser();

  useEffect(() => {
    loadForumPosts();
  }, [selectedCategory]);

  const loadForumPosts = async () => {
    try {
      setLoading(true);
      const category = selectedCategory === 'all' ? undefined : selectedCategory;
      const response = await forumAPI.getPosts(category);
      setForumPosts(response.posts || []);
    } catch (error) {
      console.error('Failed to load forum posts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async () => {
    if (!currentUser) {
      toast.error('Silakan login terlebih dahulu');
      return;
    }

    if (!newPostData.title.trim() || !newPostData.content.trim()) {
      toast.error('Judul dan konten harus diisi');
      return;
    }

    try {
      await forumAPI.createPost(newPostData);
      toast.success('Post berhasil dibuat!');
      setNewPostOpen(false);
      setNewPostData({ title: '', content: '', category: 'discussion' });
      await loadForumPosts();
    } catch (error) {
      console.error('Failed to create post:', error);
      toast.error('Gagal membuat post');
    }
  };

  const handleAddComment = async (postId: string) => {
    if (!currentUser) {
      toast.error('Silakan login terlebih dahulu');
      return;
    }

    if (!newComment.trim()) {
      return;
    }

    try {
      await forumAPI.addComment(postId, newComment);
      toast.success('Komentar ditambahkan!');
      setNewComment('');
      await loadForumPosts();
    } catch (error) {
      console.error('Failed to add comment:', error);
      toast.error('Gagal menambahkan komentar');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const categories = [
    { id: 'all', name: 'Semua', color: 'bg-slate-100 text-slate-800 hover:bg-slate-200' },
    { id: 'discussion', name: 'Diskusi', color: 'bg-blue-100 text-blue-800 hover:bg-blue-200' },
    { id: 'question', name: 'Pertanyaan', color: 'bg-amber-100 text-amber-800 hover:bg-amber-200' },
    { id: 'showcase', name: 'Showcase', color: 'bg-purple-100 text-purple-800 hover:bg-purple-200' },
    { id: 'opportunity', name: 'Peluang', color: 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200' },
  ];

  const events = [
    {
      id: '1',
      title: 'Webinar: Freelancing Success Tips',
      description: 'Belajar strategi sukses menjadi freelancer profesional',
      date: new Date('2025-11-01'),
      type: 'webinar',
      participants: 156
    },
    {
      id: '2',
      title: 'Workshop: Personal Branding',
      description: 'Bangun brand personal yang kuat di industri kreatif',
      date: new Date('2025-11-05'),
      type: 'workshop',
      participants: 89
    },
    {
      id: '3',
      title: 'Networking Meetup Jakarta',
      description: 'Bertemu dan berkolaborasi dengan freelancer lokal',
      date: new Date('2025-11-10'),
      type: 'networking',
      participants: 42
    }
  ];

  return (
    <div className="min-h-screen w-full px-0 py-0 relative z-10">
      <div className="w-full px-0 py-8">
        {/* Header with solid background */}
        <div className="mb-6">
          <Button
            
            onClick={onBack}
            className="mb-4 backdrop-blur-md bg-white/90 hover:bg-white text-gray-700 hover:text-gray-900 shadow-sm"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Kembali
          </Button>

          <div className="backdrop-blur-xl bg-white/95 border border-gray-200 rounded-xl p-8 shadow-2xl">
            <h1 className="text-4xl text-gray-900 mb-3">Community Hub</h1>
            <p className="text-lg text-gray-600">Terhubung, belajar, dan berkembang bersama komunitas</p>
          </div>
        </div>

        {/* Tabs with better visibility */}
        <Tabs defaultValue="forum" className="space-y-6 w-full">

          <TabsList className="bg-white/95 backdrop-blur-md border border-gray-200 p-1.5 shadow-lg w-full justify-start">

            <TabsTrigger 
              value="forum" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-blue-500 data-[state=active]:to-indigo-600 data-[state=active]:text-white text-gray-700"
            >
              <MessageSquare className="h-4 w-4 mr-2" />
              Forum Diskusi
            </TabsTrigger>
            <TabsTrigger 
              value="events" 
              className="data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-500 data-[state=active]:to-pink-600 data-[state=active]:text-white text-gray-700"
            >
              <Calendar className="h-4 w-4 mr-2" />
              Events & Webinar
            </TabsTrigger>
          </TabsList>

          {/* Forum Tab */}
          <TabsContent value="forum" className="space-y-6">
            {/* Filter & Create Button */}
            <div className="backdrop-blur-xl bg-white/95 border border-gray-200 rounded-xl p-5 shadow-lg">
              <div className="flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <Badge
                      key={cat.id}
                      className={`cursor-pointer transition-all font-medium px-4 py-2 ${
                        selectedCategory === cat.id
                          ? cat.color + ' ring-2 ring-offset-2 ring-blue-500 scale-105'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                      onClick={() => setSelectedCategory(cat.id)}
                    >
                      {cat.name}
                    </Badge>
                  ))}
                </div>

                <Dialog open={newPostOpen} onOpenChange={setNewPostOpen}>
                  <DialogTrigger asChild>
                    <Button className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all">
                      <Plus className="h-4 w-4 mr-2" />
                      Buat Post Baru
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-white text-gray-900 border-gray-200">
                    <DialogHeader>
                      <DialogTitle className="text-gray-900 text-2xl">Buat Post Forum</DialogTitle>
                      <DialogDescription className="text-gray-600">
                        Bagikan pengalaman, ajukan pertanyaan, atau diskusikan topik menarik dengan komunitas
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                      <div>
                        <Label className="text-gray-700">Judul</Label>
                        <Input
                          value={newPostData.title}
                          onChange={(e) => setNewPostData({ ...newPostData, title: e.target.value })}
                          placeholder="Judul diskusi..."
                          className="bg-white border-gray-300 text-gray-900 placeholder:text-gray-400"
                        />
                      </div>
                      <div>
                        <Label className="text-gray-700">Kategori</Label>
                        <Select
                          value={newPostData.category}
                          onValueChange={(value) => setNewPostData({ ...newPostData, category: value })}
                        >
                          <SelectTrigger className="bg-white border-gray-300 text-gray-900">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {categories.filter(c => c.id !== 'all').map((cat) => (
                              <SelectItem key={cat.id} value={cat.id}>
                                {cat.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label className="text-gray-700">Konten</Label>
                        <Textarea
                          value={newPostData.content}
                          onChange={(e) => setNewPostData({ ...newPostData, content: e.target.value })}
                          placeholder="Tulis diskusi Anda..."
                          className="bg-white border-gray-300 text-gray-900 placeholder:text-gray-400 min-h-[150px]"
                        />
                      </div>
                      <div className="flex gap-3">
                        <Button
                          variant="outline"
                          onClick={() => setNewPostOpen(false)}
                          className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-100"
                        >
                          Batal
                        </Button>
                        <Button
                          onClick={handleCreatePost}
                          className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
                        >
                          Post
                        </Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>
            </div>

            {/* Forum Posts */}
            {loading ? (
              <div className="w-full backdrop-blur-xl bg-white/95 border border-gray-200 rounded-xl p-8 shadow-2xl">

                <div className="text-center">
                  <div className="inline-block h-10 w-10 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
                  <p className="mt-4 text-gray-600 text-lg">Memuat forum...</p>
                </div>
              </div>
            ) : forumPosts.length === 0 ? (
              <div className="backdrop-blur-xl bg-white/95 border border-gray-200 rounded-xl p-16 shadow-lg">
                <div className="text-center">
                  <MessageSquare className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                  <p className="text-gray-600 text-lg mb-4">Belum ada post di kategori ini</p>
                  <Button
                    onClick={() => setNewPostOpen(true)}
                    className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700"
                  >
                    Buat Post Pertama
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {forumPosts.map((post) => {
                  const category = categories.find(c => c.id === post.category);
                  const isExpanded = expandedPost === post.id;
                  
                  return (
                    <Card key={post.id} className="backdrop-blur-xl bg-white/95 border border-gray-200 hover:shadow-xl transition-all">
                      <CardHeader>
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-3">
                              <Badge className={`${category?.color || 'bg-gray-100 text-gray-800'} font-medium`}>
                                {category?.name || post.category}
                              </Badge>
                              <span className="text-sm text-gray-500">
                                {formatDate(post.createdAt)}
                              </span>
                            </div>
                            <CardTitle className="text-2xl text-gray-900 mb-2">{post.title}</CardTitle>
                            <CardDescription className="text-gray-600 text-base">
                              {post.content.substring(0, 150)}
                              {post.content.length > 150 && '...'}
                            </CardDescription>
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="flex items-center gap-6 mb-4">
                          <button className="flex items-center gap-2 text-gray-600 hover:text-red-600 transition-colors">
                            <Heart className="h-5 w-5" />
                            <span className="font-medium">{post.likes || 0}</span>
                          </button>
                          <button
                            onClick={() => setExpandedPost(isExpanded ? null : post.id)}
                            className="flex items-center gap-2 text-gray-600 hover:text-blue-600 transition-colors"
                          >
                            <MessageSquare className="h-5 w-5" />
                            <span className="font-medium">{post.comments?.length || 0} Komentar</span>
                          </button>
                        </div>

                        {isExpanded && (
                          <div className="mt-6 pt-6 border-t border-gray-200">
                            <p className="text-gray-800 mb-6 whitespace-pre-wrap leading-relaxed">{post.content}</p>
                            
                            {/* Comments */}
                            <div className="space-y-3 mb-6">
                              {post.comments?.map((comment: any, idx: number) => (
                                <div key={idx} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                  <p className="text-gray-800 mb-2">{comment.content}</p>
                                  <p className="text-xs text-gray-500">
                                    {formatDate(comment.createdAt)}
                                  </p>
                                </div>
                              ))}
                            </div>

                            {/* Add Comment */}
                            <div className="flex gap-2">
                              <Input
                                value={newComment}
                                onChange={(e) => setNewComment(e.target.value)}
                                placeholder="Tulis komentar..."
                                className="bg-white border-gray-300 text-gray-900 placeholder:text-gray-400"
                                onKeyPress={(e) => {
                                  if (e.key === 'Enter') {
                                    handleAddComment(post.id);
                                  }
                                }}
                              />
                              <Button
                                onClick={() => handleAddComment(post.id)}
                                size="sm"
                                className="bg-blue-500 hover:bg-blue-600 text-white"
                              >
                                <Send className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </TabsContent>

          {/* Events Tab */}
          <TabsContent value="events" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {events.map((event) => (
                <Card key={event.id} className="backdrop-blur-xl bg-white/95 border border-gray-200 hover:shadow-xl transition-all">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-3">
                      <Badge className="bg-purple-100 text-purple-800 border-purple-300 font-medium">
                        {event.type}
                      </Badge>
                      <div className="text-right">
                        <p className="text-sm text-gray-700 font-medium">
                          {event.date.toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                        </p>
                        <p className="text-xs text-gray-500">
                          {event.date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </div>
                    <CardTitle className="text-xl text-gray-900 mb-2">{event.title}</CardTitle>
                    <CardDescription className="text-gray-600">
                      {event.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 text-gray-600">
                        <Users className="h-4 w-4" />
                        <span className="font-medium">{event.participants} peserta</span>
                      </div>
                      <Button size="sm" className="bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700">
                        Daftar
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
