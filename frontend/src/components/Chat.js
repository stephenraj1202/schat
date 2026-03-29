import React, { useState, useEffect, useRef } from 'react';
import { Box, Paper, List, ListItem, ListItemText, TextField, IconButton, Avatar, Typography, Drawer, AppBar, Toolbar, Button, Dialog, DialogTitle, DialogContent, DialogActions, Chip, Badge, Divider, InputAdornment, Popover } from '@mui/material';
import { Send, Group, Add, Menu as MenuIcon, Logout, Search, EmojiEmotions, Close } from '@mui/icons-material';
import EmojiPicker from 'emoji-picker-react';
import { useNavigate } from 'react-router-dom';
import { users, messages, groups } from '../api';

export default function Chat() {
  const [conversations, setConversations] = useState([]);
  const [groupList, setGroupList] = useState([]);
  const [selectedChat, setSelectedChat] = useState(null);
  const [messageList, setMessageList] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [ws, setWs] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [createGroupOpen, setCreateGroupOpen] = useState(false);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [groupName, setGroupName] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [emojiAnchor, setEmojiAnchor] = useState(null);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem('user'));

  useEffect(() => {
    loadConversations();
    loadGroups();
    loadUsers();
    connectWebSocket();
    return () => ws?.close();
  }, []);

  useEffect(() => {
    if (selectedChat) loadMessages();
  }, [selectedChat]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messageList]);

  const connectWebSocket = () => {
    const token = localStorage.getItem('token');
    const socket = new WebSocket(`wss://schat.datapilot.co.in/api/ws?token=${token}`);
    socket.onopen = () => console.log('WebSocket Connected');
    socket.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      console.log('Received:', msg);
      if (msg.type === 'message') {
        setMessageList(prev => {
          const exists = prev.some(m => m.id === msg.data.id);
          if (exists) return prev;
          return [...prev, msg.data];
        });
      }
    };
    socket.onerror = (err) => console.error('WebSocket error:', err);
    socket.onclose = () => {
      console.log('WebSocket closed, reconnecting...');
      setTimeout(connectWebSocket, 3000);
    };
    setWs(socket);
  };

  const loadConversations = async () => {
    try {
      const { data } = await messages.getConversations();
      setConversations(data.conversations || []);
    } catch (err) {
      console.error('Failed to load conversations', err);
    }
  };

  const loadGroups = async () => {
    try {
      const { data } = await groups.getAll();
      setGroupList(data.groups || []);
    } catch (err) {
      console.error('Failed to load groups', err);
    }
  };

  const loadUsers = async () => {
    try {
      const { data } = await users.getAll();
      setAllUsers(data.users?.filter(u => u.id !== currentUser.id) || []);
    } catch (err) {
      console.error('Failed to load users', err);
    }
  };

  const loadMessages = async () => {
    try {
      const params = selectedChat.type === 'group' 
        ? { group_id: selectedChat.id }
        : { receiver_id: selectedChat.id };
      const { data } = await messages.get(params);
      setMessageList(data.messages || []);
    } catch (err) {
      console.error('Failed to load messages', err);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    
    const tempId = `temp-${Date.now()}`;
    const tempMsg = {
      id: tempId,
      content: newMessage,
      sender_id: currentUser.id,
      created_at: new Date().toISOString(),
      temp: true
    };
    
    setMessageList(prev => [...prev, tempMsg]);
    const msgToSend = newMessage;
    setNewMessage('');
    
    const payload = {
      content: msgToSend,
      type: 'text',
      ...(selectedChat.type === 'group' ? { group_id: selectedChat.id } : { receiver_id: selectedChat.id })
    };
    
    try {
      const { data } = await messages.send(payload);
      console.log('Message sent:', data);
      setMessageList(prev => prev.map(m => m.id === tempId ? data.message : m));
    } catch (err) {
      console.error('Failed to send message', err);
      setMessageList(prev => prev.filter(m => m.id !== tempId));
    }
  };

  const handleEmojiClick = (emojiData) => {
    setNewMessage(prev => prev + emojiData.emoji);
    setEmojiAnchor(null);
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim() || selectedMembers.length === 0) return;
    try {
      await groups.create({ name: groupName, members: selectedMembers });
      setCreateGroupOpen(false);
      setGroupName('');
      setSelectedMembers([]);
      loadGroups();
    } catch (err) {
      console.error('Failed to create group', err);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    ws?.close();
    navigate('/login');
  };

  const filteredUsers = allUsers.filter(u => 
    u.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Box sx={{ display: 'flex', height: '100vh', bgcolor: '#0d1117' }}>
      <AppBar position="fixed" elevation={0} sx={{ bgcolor: '#161b22', borderBottom: '1px solid #30363d' }}>
        <Toolbar sx={{ minHeight: '60px !important', px: 2 }}>
          <IconButton size="small" onClick={() => setDrawerOpen(true)} sx={{ mr: 2, color: '#58a6ff' }}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 800, fontSize: '1.3rem', color: '#58a6ff' }}>
            💬 SChat
          </Typography>
          <Chip 
            avatar={<Avatar sx={{ bgcolor: '#58a6ff', width: 28, height: 28, fontSize: '0.75rem' }}>{currentUser?.name?.[0]}</Avatar>}
            label={currentUser?.name}
            size="small"
            sx={{ mr: 2, bgcolor: '#21262d', color: '#c9d1d9', fontWeight: 600 }}
          />
          <Button size="small" variant="outlined" startIcon={<Logout />} onClick={handleLogout} sx={{ color: '#f85149', borderColor: '#f85149', '&:hover': { borderColor: '#f85149', bgcolor: 'rgba(248,81,73,0.1)' } }}>
            Logout
          </Button>
        </Toolbar>
      </AppBar>

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} PaperProps={{ sx: { width: 300, bgcolor: '#161b22', color: '#c9d1d9', borderRight: '1px solid #30363d' } }}>
        <Box sx={{ p: 2, mt: 8 }}>
          <TextField
            fullWidth
            size="small"
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: <InputAdornment position="start"><Search sx={{ color: '#8b949e' }} /></InputAdornment>
            }}
            sx={{ mb: 3, '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: '#0d1117', color: '#c9d1d9', '& fieldset': { borderColor: '#30363d' }, '&:hover fieldset': { borderColor: '#58a6ff' } } }}
          />
          
          <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 2, color: '#58a6ff', display: 'flex', alignItems: 'center' }}>
            💬 Direct Messages
          </Typography>
          <List dense sx={{ maxHeight: 280, overflow: 'auto', mb: 3 }}>
            {(searchQuery ? filteredUsers : conversations).map(conv => (
              <ListItem 
                button 
                key={conv.user_id || conv.id} 
                onClick={() => { setSelectedChat({ id: conv.user_id || conv.id, name: conv.name, type: 'user' }); setDrawerOpen(false); }}
                sx={{ 
                  borderRadius: 2, 
                  mb: 1, 
                  bgcolor: selectedChat?.id === (conv.user_id || conv.id) ? 'rgba(88,166,255,0.15)' : 'transparent',
                  '&:hover': { bgcolor: 'rgba(88,166,255,0.1)' },
                  border: selectedChat?.id === (conv.user_id || conv.id) ? '1px solid #58a6ff' : '1px solid transparent'
                }}
              >
                <Badge color="success" variant="dot" invisible={conv.status !== 'online'} sx={{ mr: 2 }}>
                  <Avatar sx={{ width: 40, height: 40, bgcolor: '#58a6ff', fontWeight: 700 }}>{conv.name?.[0]?.toUpperCase()}</Avatar>
                </Badge>
                <ListItemText 
                  primary={<Typography variant="body2" sx={{ fontWeight: 600, color: '#c9d1d9' }}>{conv.name}</Typography>} 
                  secondary={<Typography variant="caption" sx={{ color: '#8b949e' }}>{conv.last_message || conv.email}</Typography>}
                  primaryTypographyProps={{ noWrap: true }}
                  secondaryTypographyProps={{ noWrap: true }}
                />
              </ListItem>
            ))}
          </List>
          
          <Divider sx={{ my: 2, borderColor: '#30363d' }} />
          
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: '#a371f7', display: 'flex', alignItems: 'center' }}>
              👥 Groups
            </Typography>
            <IconButton size="small" onClick={() => setCreateGroupOpen(true)} sx={{ bgcolor: 'rgba(163,113,247,0.15)', color: '#a371f7', '&:hover': { bgcolor: 'rgba(163,113,247,0.25)' } }}>
              <Add />
            </IconButton>
          </Box>
          <List dense>
            {groupList.map(grp => (
              <ListItem 
                button 
                key={grp.id} 
                onClick={() => { setSelectedChat({ id: grp.id, name: grp.name, type: 'group' }); setDrawerOpen(false); }}
                sx={{ 
                  borderRadius: 2, 
                  mb: 1, 
                  bgcolor: selectedChat?.id === grp.id && selectedChat?.type === 'group' ? 'rgba(163,113,247,0.15)' : 'transparent',
                  '&:hover': { bgcolor: 'rgba(163,113,247,0.1)' },
                  border: selectedChat?.id === grp.id && selectedChat?.type === 'group' ? '1px solid #a371f7' : '1px solid transparent'
                }}
              >
                <Avatar sx={{ width: 40, height: 40, bgcolor: '#a371f7', mr: 2 }}><Group /></Avatar>
                <ListItemText 
                  primary={<Typography variant="body2" sx={{ fontWeight: 600, color: '#c9d1d9' }}>{grp.name}</Typography>} 
                  secondary={<Typography variant="caption" sx={{ color: '#8b949e' }}>{grp.member_count || 0} members</Typography>}
                />
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>

      <Box sx={{ flexGrow: 1, mt: 8, display: 'flex', flexDirection: 'column', height: 'calc(100vh - 60px)' }}>
        {selectedChat ? (
          <>
            <Paper elevation={0} sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', bgcolor: '#161b22', borderBottom: '1px solid #30363d', borderRadius: 0 }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <Avatar sx={{ width: 45, height: 45, mr: 2, bgcolor: selectedChat.type === 'group' ? '#a371f7' : '#58a6ff', fontWeight: 700 }}>
                  {selectedChat.type === 'group' ? <Group /> : selectedChat.name?.[0]?.toUpperCase()}
                </Avatar>
                <Box>
                  <Typography variant="h6" sx={{ color: '#c9d1d9', fontWeight: 700 }}>{selectedChat.name}</Typography>
                  <Typography variant="caption" sx={{ color: '#8b949e' }}>
                    {selectedChat.type === 'group' ? 'Group Chat' : 'Active now'}
                  </Typography>
                </Box>
              </Box>
              <IconButton size="small" onClick={() => setSelectedChat(null)} sx={{ color: '#8b949e' }}>
                <Close />
              </IconButton>
            </Paper>
            
            <Box sx={{ flexGrow: 1, overflow: 'auto', p: 3, bgcolor: '#0d1117' }}>
              {messageList.length === 0 ? (
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', flexDirection: 'column' }}>
                  <Typography variant="h3" sx={{ mb: 2 }}>💬</Typography>
                  <Typography variant="h6" sx={{ color: '#8b949e', fontWeight: 600 }}>No messages yet</Typography>
                  <Typography variant="body2" sx={{ color: '#6e7681', mt: 1 }}>Start the conversation!</Typography>
                </Box>
              ) : (
                messageList.map((msg, idx) => (
                  <Box key={msg.id || idx} sx={{ display: 'flex', justifyContent: msg.sender_id === currentUser.id ? 'flex-end' : 'flex-start', mb: 2 }}>
                    {msg.sender_id !== currentUser.id && (
                      <Avatar sx={{ width: 32, height: 32, mr: 1, bgcolor: '#58a6ff', fontSize: '0.875rem' }}>
                        {selectedChat.type === 'group' ? (msg.sender_name?.[0] || 'U') : selectedChat.name?.[0]}
                      </Avatar>
                    )}
                    <Box sx={{ maxWidth: '60%' }}>
                      {selectedChat.type === 'group' && msg.sender_id !== currentUser.id && (
                        <Typography variant="caption" sx={{ color: '#58a6ff', fontWeight: 600, ml: 1, display: 'block', mb: 0.5 }}>
                          {msg.sender_name || 'Unknown'}
                        </Typography>
                      )}
                      <Paper 
                        elevation={0}
                        sx={{ 
                          p: 2, 
                          bgcolor: msg.sender_id === currentUser.id ? '#238636' : '#21262d',
                          borderRadius: 3,
                          opacity: msg.temp ? 0.6 : 1,
                          border: '1px solid',
                          borderColor: msg.sender_id === currentUser.id ? '#2ea043' : '#30363d'
                        }}
                      >
                        <Typography variant="body1" sx={{ color: '#c9d1d9', wordBreak: 'break-word', fontSize: '0.95rem' }}>
                          {msg.content}
                        </Typography>
                        <Typography variant="caption" sx={{ color: msg.sender_id === currentUser.id ? 'rgba(255,255,255,0.6)' : '#6e7681', display: 'block', textAlign: 'right', mt: 0.5, fontSize: '0.7rem' }}>
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Typography>
                      </Paper>
                    </Box>
                    {msg.sender_id === currentUser.id && (
                      <Avatar sx={{ width: 32, height: 32, ml: 1, bgcolor: '#238636', fontSize: '0.875rem' }}>
                        {currentUser.name?.[0]}
                      </Avatar>
                    )}
                  </Box>
                ))
              )}
              <div ref={messagesEndRef} />
            </Box>
            
            <Paper elevation={0} sx={{ p: 2, display: 'flex', gap: 1.5, alignItems: 'flex-end', bgcolor: '#161b22', borderTop: '1px solid #30363d', borderRadius: 0 }}>
              <IconButton 
                size="medium" 
                onClick={(e) => setEmojiAnchor(e.currentTarget)}
                sx={{ color: '#58a6ff', '&:hover': { bgcolor: 'rgba(88,166,255,0.1)' } }}
              >
                <EmojiEmotions />
              </IconButton>
              <TextField 
                fullWidth 
                multiline
                maxRows={4}
                value={newMessage} 
                onChange={(e) => setNewMessage(e.target.value)} 
                onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), sendMessage())} 
                placeholder="Type your message..." 
                sx={{ 
                  '& .MuiOutlinedInput-root': { 
                    borderRadius: 3, 
                    bgcolor: '#0d1117', 
                    color: '#c9d1d9', 
                    fontSize: '0.95rem',
                    '& fieldset': { borderColor: '#30363d' },
                    '&:hover fieldset': { borderColor: '#58a6ff' },
                    '&.Mui-focused fieldset': { borderColor: '#58a6ff' }
                  } 
                }}
              />
              <IconButton 
                size="large"
                onClick={sendMessage} 
                disabled={!newMessage.trim()}
                sx={{ 
                  bgcolor: '#238636', 
                  color: 'white', 
                  '&:hover': { bgcolor: '#2ea043' },
                  '&:disabled': { bgcolor: '#21262d', color: '#6e7681' },
                  width: 48,
                  height: 48
                }}
              >
                <Send />
              </IconButton>
            </Paper>

            <Popover
              open={Boolean(emojiAnchor)}
              anchorEl={emojiAnchor}
              onClose={() => setEmojiAnchor(null)}
              anchorOrigin={{ vertical: 'top', horizontal: 'left' }}
              transformOrigin={{ vertical: 'bottom', horizontal: 'left' }}
            >
              <EmojiPicker onEmojiClick={handleEmojiClick} theme="dark" />
            </Popover>
          </>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', flexDirection: 'column' }}>
            <Typography variant="h1" sx={{ mb: 3, fontSize: '5rem' }}>💬</Typography>
            <Typography variant="h4" sx={{ color: '#c9d1d9', fontWeight: 700, mb: 1 }}>Welcome to SChat</Typography>
            <Typography variant="body1" sx={{ color: '#8b949e' }}>Select a conversation to start messaging</Typography>
          </Box>
        )}
      </Box>

      <Dialog open={createGroupOpen} onClose={() => setCreateGroupOpen(false)} maxWidth="sm" fullWidth PaperProps={{ sx: { bgcolor: '#161b22', color: '#c9d1d9', borderRadius: 3 } }}>
        <DialogTitle sx={{ bgcolor: '#21262d', color: '#c9d1d9', fontWeight: 700, borderBottom: '1px solid #30363d' }}>
          👥 Create New Group
        </DialogTitle>
        <DialogContent sx={{ mt: 3 }}>
          <TextField 
            fullWidth 
            label="Group Name" 
            value={groupName} 
            onChange={(e) => setGroupName(e.target.value)} 
            margin="normal"
            sx={{ 
              '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: '#0d1117', color: '#c9d1d9', '& fieldset': { borderColor: '#30363d' } },
              '& .MuiInputLabel-root': { color: '#8b949e' }
            }}
          />
          <Typography variant="subtitle2" sx={{ mt: 3, mb: 2, color: '#58a6ff', fontWeight: 600 }}>Select Members:</Typography>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {allUsers.map(user => (
              <Chip 
                key={user.id} 
                avatar={<Avatar sx={{ bgcolor: '#58a6ff' }}>{user.name?.[0]?.toUpperCase()}</Avatar>}
                label={user.name} 
                onClick={() => setSelectedMembers(prev => prev.includes(user.id) ? prev.filter(id => id !== user.id) : [...prev, user.id])} 
                sx={{ 
                  bgcolor: selectedMembers.includes(user.id) ? 'rgba(88,166,255,0.2)' : '#21262d',
                  color: '#c9d1d9',
                  border: selectedMembers.includes(user.id) ? '1px solid #58a6ff' : '1px solid #30363d',
                  '&:hover': { bgcolor: selectedMembers.includes(user.id) ? 'rgba(88,166,255,0.3)' : '#30363d' }
                }}
              />
            ))}
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: '1px solid #30363d' }}>
          <Button onClick={() => setCreateGroupOpen(false)} sx={{ color: '#8b949e' }}>Cancel</Button>
          <Button 
            onClick={handleCreateGroup} 
            variant="contained" 
            disabled={!groupName.trim() || selectedMembers.length === 0}
            sx={{ bgcolor: '#238636', '&:hover': { bgcolor: '#2ea043' } }}
          >
            Create Group
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
