import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { ArrowLeft, Send, User } from 'lucide-react';
import { chatAPI, getCurrentUser } from '../utils/api';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

interface Message {
  id: string;
  senderId: string;
  recipientId: string;
  message: string;
  read: boolean;
  createdAt: string;
}

interface ChatInterfaceProps {
  recipientId: string;
  recipientName: string;
  recipientAvatar?: string;
  orderId?: string;
  onBack: () => void;
}

export function ChatInterface({ 
  recipientId, 
  recipientName, 
  recipientAvatar,
  orderId,
  onBack 
}: ChatInterfaceProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentUser = getCurrentUser();

  useEffect(() => {
    loadMessages();
    // Poll for new messages every 5 seconds
    const interval = setInterval(loadMessages, 5000);
    return () => clearInterval(interval);
  }, [recipientId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadMessages = async () => {
    if (!currentUser) return;
    
    try {
      const response = await chatAPI.getMessages(currentUser.id, recipientId);
      setMessages(response.messages || []);
      setLoading(false);
    } catch (error) {
      console.error('Failed to load messages:', error);
      setLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !currentUser || sending) return;

    try {
      setSending(true);
      await chatAPI.sendMessage({
        recipientId,
        message: newMessage,
        orderId,
      });
      
      setNewMessage('');
      await loadMessages();
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setSending(false);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'Hari ini';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'Kemarin';
    } else {
      return date.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      });
    }
  };

  // Group messages by date
  const groupedMessages: { [key: string]: Message[] } = {};
  messages.forEach(msg => {
    const dateKey = new Date(msg.createdAt).toDateString();
    if (!groupedMessages[dateKey]) {
      groupedMessages[dateKey] = [];
    }
    groupedMessages[dateKey].push(msg);
  });

  return (
    <div className="min-h-screen p-4 md:p-6 relative z-10">
      <div className="max-w-4xl mx-auto h-[calc(100vh-2rem)] flex flex-col">
        <Card className="bg-black/60 backdrop-blur-md border-white/20 text-white flex-shrink-0">
          <CardHeader className="p-4">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={onBack}
                className="text-white/80 hover:text-white p-2"
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              
              <Avatar className="h-10 w-10 border-2 border-white/20">
                <AvatarImage src={recipientAvatar} />
                <AvatarFallback className="bg-white/20">
                  <User className="h-5 w-5" />
                </AvatarFallback>
              </Avatar>
              
              <div className="flex-1">
                <CardTitle className="text-lg">{recipientName}</CardTitle>
                {orderId && (
                  <p className="text-xs text-white/60">Order #{orderId.slice(-8)}</p>
                )}
              </div>
            </div>
          </CardHeader>
        </Card>

        <Card className="bg-black/60 backdrop-blur-md border-white/20 text-white mt-4 flex-1 flex flex-col overflow-hidden">
          <CardContent className="p-4 flex-1 overflow-y-auto">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-white border-r-transparent"></div>
              </div>
            ) : messages.length === 0 ? (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <p className="text-white/60">Belum ada pesan</p>
                  <p className="text-sm text-white/40 mt-2">Mulai percakapan dengan mengirim pesan</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {Object.entries(groupedMessages).map(([dateKey, msgs]) => (
                  <div key={dateKey}>
                    <div className="flex items-center justify-center my-4">
                      <span className="px-3 py-1 rounded-full bg-white/20 text-xs text-white/60">
                        {formatDate(msgs[0].createdAt)}
                      </span>
                    </div>
                    
                    {msgs.map((message) => {
                      const isOwn = message.senderId === currentUser?.id;
                      return (
                        <div
                          key={message.id}
                          className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-3`}
                        >
                          <div
                            className={`
                              max-w-[70%] rounded-2xl px-4 py-2
                              ${isOwn 
                                ? 'bg-blue-500 text-white rounded-br-sm' 
                                : 'bg-white/20 text-white rounded-bl-sm'
                              }
                            `}
                          >
                            <p className="break-words">{message.message}</p>
                            <p className={`text-xs mt-1 ${isOwn ? 'text-blue-100' : 'text-white/50'}`}>
                              {formatTime(message.createdAt)}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>
            )}
          </CardContent>

          <div className="p-4 border-t border-white/10">
            <div className="flex gap-2">
              <Input
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Ketik pesan..."
                className="bg-white/20 border-white/30 text-white placeholder:text-white/40"
                disabled={sending}
              />
              <Button
                onClick={sendMessage}
                disabled={!newMessage.trim() || sending}
                className="bg-blue-500 hover:bg-blue-600"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
