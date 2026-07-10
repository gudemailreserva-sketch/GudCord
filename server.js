// server.js
const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Middleware para ler JSON
app.use(express.json());
// Serve arquivos estáticos da pasta 'public'
app.use(express.static('public'));

// ARMAZENAMENTO EM MEMÓRIA (Funciona no Render Grátis)
// Em produção real, use MongoDB ou PostgreSQL.
let usersDatabase = {}; 

// Rota para servir o index.html se não estiver na pasta public
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API de Registro
app.post('/api/register', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ success: false, message: "Usuário e senha obrigatórios." });
    }
    
    if (usersDatabase[username]) {
        return res.status(400).json({ success: false, message: "Usuário já existe." });
    }

    usersDatabase[username] = password;
    console.log(`Novo usuário registrado: ${username}`);
    res.json({ success: true, message: "Usuário criado com sucesso!" });
});

// API de Login
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    
    if (usersDatabase[username] && usersDatabase[username] === password) {
        console.log(`Login bem-sucedido: ${username}`);
        res.json({ success: true, message: "Login bem-sucedido!" });
    } else {
        res.status(401).json({ success: false, message: "Usuário ou senha inválidos." });
    }
});

// Lógica de Chat
io.on('connection', (socket) => {
    console.log('Conexão estabelecida: ' + socket.id);

    socket.on('chat message', (msgData) => {
        if (!msgData.user) msgData.user = "Anônimo";
        io.emit('chat message', msgData);
    });

    socket.on('disconnect', () => {
        console.log('Usuário desconectou');
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
    console.log(`Acesse: https://seu-app.onrender.com`);
});