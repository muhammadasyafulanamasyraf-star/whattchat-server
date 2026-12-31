const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });
let users = {};
let allMessages = [];
app.get('/', (req, res) => res.send('WhattChat Server ONLINE'));
app.get('/messages', (req, res) => res.json(allMessages));
io.on('connection', (socket) => {
  socket.on('join', (user) => {
    users[socket.id] = user;
    socket.emit('chat-history', allMessages);
  });
  socket.on('send-message', (data) => {
    const msg = {
      id: Date.now().toString(),
      from: data.from,
      to: data.to || 'all',
      chatId: data.chatId || 'global',
      text: data.text,
      type: data.type || 'text',
      time: new Date().toLocaleTimeString('id-ID', {hour:'2-digit', minute:'2-digit'}),
      timestamp: Date.now()
    };
    allMessages.push(msg);
    if (allMessages.length > 500) allMessages.shift();
    io.emit('new-message', msg);
  });
  socket.on('disconnect', () => { delete users[socket.id]; });
});
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log('Jalan di ' + PORT));
