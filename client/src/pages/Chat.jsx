import React, { useState, useEffect, useRef } from 'react';
import AppLayout from '../components/layout/AppLayout';
import { useSelector } from 'react-redux';
import { Send, Hash, Users, MessageSquare, Loader2, Search } from 'lucide-react';
import socket from '../services/socket';
import api from '../services/api';
import { motion, AnimatePresence } from 'framer-motion';

const Chat = ({ theme, onThemeToggle }) => {
  const { user } = useSelector((state) => state.auth);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [usersList, setUsersList] = useState([]);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    // Fetch initial messages
    const fetchMessages = async () => {
      try {
        const { data } = await api.get('/chat/global');
        setMessages(data.data || []);
      } catch (err) {
        console.error('Failed to fetch messages:', err);
      } finally {
        setLoading(false);
      }
    };

    // Fetch team members with status
    const fetchUsers = async () => {
      try {
        const { data } = await api.get('/auth/users');
        setUsersList(data.data || []);
      } catch (err) {
        console.error('Failed to fetch team members:', err);
      }
    };

    fetchMessages();
    fetchUsers();

    // Listen for new messages
    socket.on('newMessage', (message) => {
      setMessages((prev) => {
        // If message is from current user, we already added it optimistically.
        // We match by content and sender ID to update it with the database version (which has _id).
        const isFromMe = message.sender?.id === (user?.id || user?._id);
        if (isFromMe) {
          const optimisticIndex = prev.findIndex(m => !m._id && m.content === message.content);
          if (optimisticIndex !== -1) {
            const updated = [...prev];
            updated[optimisticIndex] = message;
            return updated;
          }
        }
        
        // Prevent duplicate loads
        const exists = prev.some((m) => m._id === message._id);
        if (exists) return prev;
        return [...prev, message];
      });
    });

    // Listen for real-time presence updates
    socket.on('userStatusChanged', ({ userId, status }) => {
      setUsersList((prev) =>
        prev.map((u) => (u._id === userId ? { ...u, status } : u))
      );
    });

    return () => {
      socket.off('newMessage');
      socket.off('userStatusChanged');
    };
  }, [user]);

  useEffect(scrollToBottom, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const messageData = {
      content: newMessage,
      sender: {
        id: user?.id || user?._id,
        name: user?.name,
        avatar: user?.avatar
      },
      createdAt: new Date().toISOString()
    };

    // Optimistic update (without database _id)
    setMessages((prev) => [...prev, messageData]);
    setNewMessage('');

    try {
      const { data } = await api.post('/chat/global', { content: messageData.content });
      // Emit the returned database message containing the true _id
      socket.emit('sendMessage', data.data || messageData);
    } catch (err) {
      console.error('Failed to send message:', err);
    }
  };

  return (
    <AppLayout title="Team Chat" theme={theme} onThemeToggle={onThemeToggle}>
      <div className="flex h-[calc(100vh-140px)] overflow-hidden p-4 md:p-8 gap-6 max-w-7xl mx-auto w-full">
        
        {/* Chat Sidebar (Groups/Users) */}
        <div className="hidden lg:flex flex-col w-80 glass rounded-3xl border border-white/10 overflow-hidden">
          <div className="p-6 border-b border-white/5">
            <h3 className="text-xl font-bold text-slate-100 flex items-center gap-2">
              <MessageSquare className="text-sky-400" size={24} />
              Channels
            </h3>
            <div className="relative mt-4">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 size-4" />
              <input 
                type="text" 
                placeholder="Find people..." 
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-100 placeholder:text-slate-500"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
            <div className="p-3 bg-white/10 rounded-2xl border border-white/10 cursor-pointer group">
              <div className="flex items-center gap-3">
                <div className="size-10 bg-linear-to-br from-sky-500 to-indigo-600 rounded-xl flex items-center justify-center text-white font-bold">
                  <Hash size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-100">global-hq</p>
                  <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-wider">Active Now</p>
                </div>
              </div>
            </div>
            <p className="px-4 py-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-4">Direct Messages</p>
            <div className="space-y-1">
              <div className="flex items-center gap-3 p-3 hover:bg-white/5 rounded-2xl cursor-pointer transition-colors group">
                  <div className="relative">
                    <img src="https://cdn-icons-png.flaticon.com/512/149/149071.png" className="size-10 rounded-xl border border-white/10" alt="Bot" />
                    <div className="absolute -bottom-1 -right-1 size-3 bg-emerald-500 border-2 border-[#0f172a] rounded-full"></div>
                  </div>
                  <p className="text-sm font-medium text-slate-300 group-hover:text-slate-100 transition-colors">Team Assistant</p>
              </div>

              {usersList
                .filter((u) => u._id !== (user?.id || user?._id))
                .map((member) => (
                  <div key={member._id} className="flex items-center gap-3 p-3 hover:bg-white/5 rounded-2xl cursor-pointer transition-colors group">
                    <div className="relative">
                      <img 
                        src={member.avatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'} 
                        className="size-10 rounded-xl border border-white/10 object-cover" 
                        alt={member.name} 
                      />
                      <div className={`absolute -bottom-1 -right-1 size-3 border-2 border-[#0f172a] rounded-full ${
                        member.status === 'online' ? 'bg-emerald-500' : 'bg-slate-500'
                      }`}></div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-300 group-hover:text-slate-100 transition-colors truncate max-w-[150px]">{member.name}</p>
                      <p className="text-[10px] text-slate-500 capitalize">{member.role}</p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Main Chat Area */}
        <div className="flex-1 flex flex-col glass rounded-3xl border border-white/10 overflow-hidden shadow-2xl relative">
          
          {/* Chat Header */}
          <div className="p-6 border-b border-white/5 flex items-center justify-between bg-white/5 backdrop-blur-md sticky top-0 z-10">
            <div className="flex items-center gap-4">
              <div className="size-12 bg-linear-to-br from-sky-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white">
                <Hash size={24} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-100">global-hq</h2>
                <div className="flex items-center gap-2">
                  <div className="size-2 rounded-full bg-emerald-500"></div>
                  <p className="text-xs text-slate-400 font-medium">Team-wide channel</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden md:flex -space-x-3">
                {[1, 2, 3].map(i => (
                  <img key={i} src={`https://i.pravatar.cc/150?u=${i}`} className="size-8 rounded-full border-2 border-[#0f172a]" alt="Member" />
                ))}
              </div>
              <button className="p-2 text-slate-400 hover:text-slate-100 transition-colors">
                <Users size={20} />
              </button>
            </div>
          </div>

          {/* Messages Container */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar">
            {loading ? (
              <div className="h-full flex items-center justify-center">
                <Loader2 className="animate-spin text-sky-500 size-10" />
              </div>
            ) : (
              <AnimatePresence>
                {messages.map((msg, idx) => {
                  const isMe = msg.sender?.id === (user?.id || user?._id);
                  return (
                    <motion.div 
                      key={idx}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex gap-4 ${isMe ? 'flex-row-reverse' : ''}`}
                    >
                      <img 
                        src={msg.sender?.avatar || 'https://cdn-icons-png.flaticon.com/512/149/149071.png'} 
                        className="size-10 rounded-xl object-cover border border-white/10 shrink-0" 
                        alt="Avatar" 
                      />
                      <div className={`max-w-[70%] space-y-1 ${isMe ? 'items-end' : ''}`}>
                        <div className={`flex items-center gap-2 mb-1 ${isMe ? 'flex-row-reverse' : ''}`}>
                          <span className="text-xs font-bold text-slate-100">{msg.sender?.name}</span>
                          <span className="text-[10px] text-slate-500">{new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                          isMe 
                            ? 'bg-sky-500 text-white rounded-tr-none shadow-lg shadow-sky-500/20' 
                            : 'bg-white/5 text-slate-200 border border-white/5 rounded-tl-none'
                        }`}>
                          {msg.content}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input */}
          <div className="p-6 bg-white/5 border-t border-white/5">
            <form onSubmit={handleSendMessage} className="relative">
              <input 
                type="text" 
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Type your message here..." 
                className="w-full bg-white/5 border border-white/10 rounded-2xl pl-6 pr-16 py-4 text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-sky-500/30 focus:border-sky-500/50 transition-all shadow-inner"
              />
              <button 
                type="submit"
                className="absolute right-3 top-1/2 -translate-y-1/2 size-11 bg-sky-500 text-white rounded-xl flex items-center justify-center hover:bg-sky-400 transition-all active:scale-95 shadow-lg shadow-sky-500/20"
              >
                <Send size={18} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default Chat;
