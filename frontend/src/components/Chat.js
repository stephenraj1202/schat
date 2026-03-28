import React, { useState, useEffect, useRef } from 'react';
import { Box, Grid, Paper, List, ListItem, ListItemText, TextField, IconButton, Avatar, Typography, Drawer, AppBar, Toolbar, Button, Dialog, DialogTitle, DialogContent, DialogActions, Chip } from '@mui/material';
import { Send, VideoCall, Group, Add, Menu as MenuIcon, Logout } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { users, messages, groups, meetings } from '../api';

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
    socket.onmessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.type === 'message') {
        setMessageList(prev => [...prev, msg.data]);
      }
    };
    setWs(socket);
  };

  const loadConversations = async () => {
    const { data } = await messages.getConversations();
    setConversations(data.conversations || []);
  };

  const loadGroups = async () => {
    const { data } = await groups.getAll();
    setGroupList(data.groups || []);
  };

  const loadUsers = async () => {
    const { data } = await users.getAll();
    setAllUsers(data.users || []);
  };

  const loadMessages = async () => {
    const params = selectedChat.type === 'group' 
      ? { group_id: selectedChat.id }
      : { receiver_id: selectedChat.id };
    const { data } = await messages.get(params);
    setMessageList(data.messages || []);
  };

  const sendMessage = async () => {
    if (!newMessage.trim()) return;
    const payload = {
      content: newMessage,
      type: 'text',
      ...(selectedChat.type === 'group' ? { group_id: selectedChat.id } : { receiver_id: selectedChat.id })
    };
    await messages.send(payload);
    setNewMessage('');
    loadMessages();
  };

  const createMeeting = async () => {
    const payload = {
      title: `Meeting - ${selectedChat.name}`,
      ...(selectedChat.type === 'group' && { group_id: selectedChat.id })
    };
    const { data } = await meetings.create(payload);
    window.open(data.meeting.url, '_blank');
  };

  const handleCreateGroup = async () => {
    await groups.create({ name: groupName, members: selectedMembers });
    setCreateGroupOpen(false);
    setGroupName('');
    setSelectedMembers([]);
    loadGroups();
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <Box sx={{ display: 'flex', height: '100vh' }}>
      <AppBar position="fixed" sx={{ background: 'linear-gradient(90deg, #667eea 0%, #764ba2 100%)' }}>
        <Toolbar>
          <IconButton color="inherit" onClick={() => setDrawerOpen(true)} sx={{ mr: 2 }}>
            <MenuIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 'bold' }}>SChat</Typography>
          <Button color="inherit" startIcon={<Logout />} onClick={handleLogout}>Logout</Button>
        </Toolbar>
      </AppBar>

      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 280, p: 2 }}>
          <Typography variant="h6" sx={{ mb: 2 }}>Conversations</Typography>
          <List>
            {conversations.map(conv => (
              <ListItem button key={conv.user_id} onClick={() => { setSelectedChat({ id: conv.user_id, name: conv.name, type: 'user' }); setDrawerOpen(false); }}>
                <Avatar sx={{ mr: 2, bgcolor: '#667eea' }}>{conv.name[0]}</Avatar>
                <ListItemText primary={conv.name} secondary={conv.last_message} />
              </ListItem>
            ))}
          </List>
          <Typography variant="h6" sx={{ mt: 3, mb: 2 }}>Groups</Typography>
          <Button startIcon={<Add />} onClick={() => setCreateGroupOpen(true)} fullWidth variant="outlined" sx={{ mb: 2 }}>
            Create Group
          </Button>
          <List>
            {groupList.map(grp => (
              <ListItem button key={grp.id} onClick={() => { setSelectedChat({ id: grp.id, name: grp.name, type: 'group' }); setDrawerOpen(false); }}>
                <Avatar sx={{ mr: 2, bgcolor: '#764ba2' }}><Group /></Avatar>
                <ListItemText primary={grp.name} secondary={grp.description} />
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>

      <Box sx={{ flexGrow: 1, mt: 8, display: 'flex', flexDirection: 'column' }}>
        {selectedChat ? (
          <>
            <Paper sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'linear-gradient(90deg, #f093fb 0%, #f5576c 100%)' }}>
              <Typography variant="h6" sx={{ color: 'white', fontWeight: 'bold' }}>{selectedChat.name}</Typography>
              <IconButton onClick={createMeeting} sx={{ color: 'white' }}><VideoCall /></IconButton>
            </Paper>
            <Box sx={{ flexGrow: 1, overflow: 'auto', p: 2, bgcolor: '#f5f5f5' }}>
              {messageList.map((msg, idx) => (
                <Box key={idx} sx={{ display: 'flex', justifyContent: msg.sender_id === currentUser.id ? 'flex-end' : 'flex-start', mb: 2 }}>
                  <Paper sx={{ p: 2, maxWidth: '70%', bgcolor: msg.sender_id === currentUser.id ? '#667eea' : 'white', color: msg.sender_id === currentUser.id ? 'white' : 'black' }}>
                    <Typography>{msg.content}</Typography>
                    <Typography variant="caption" sx={{ opacity: 0.7 }}>{new Date(msg.created_at).toLocaleTimeString()}</Typography>
                  </Paper>
                </Box>
              ))}
              <div ref={messagesEndRef} />
            </Box>
            <Paper sx={{ p: 2, display: 'flex', gap: 1 }}>
              <TextField fullWidth value={newMessage} onChange={(e) => setNewMessage(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && sendMessage()} placeholder="Type a message..." />
              <IconButton onClick={sendMessage} sx={{ bgcolor: '#667eea', color: 'white', '&:hover': { bgcolor: '#5568d3' } }}><Send /></IconButton>
            </Paper>
          </>
        ) : (
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <Typography variant="h5" color="textSecondary">Select a conversation to start chatting</Typography>
          </Box>
        )}
      </Box>

      <Dialog open={createGroupOpen} onClose={() => setCreateGroupOpen(false)}>
        <DialogTitle>Create Group</DialogTitle>
        <DialogContent>
          <TextField fullWidth label="Group Name" value={groupName} onChange={(e) => setGroupName(e.target.value)} margin="normal" />
          <Typography sx={{ mt: 2, mb: 1 }}>Select Members:</Typography>
          {allUsers.map(user => (
            <Chip key={user.id} label={user.name} onClick={() => setSelectedMembers(prev => prev.includes(user.id) ? prev.filter(id => id !== user.id) : [...prev, user.id])} color={selectedMembers.includes(user.id) ? 'primary' : 'default'} sx={{ m: 0.5 }} />
          ))}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCreateGroupOpen(false)}>Cancel</Button>
          <Button onClick={handleCreateGroup} variant="contained">Create</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
