const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http, { cors: { origin: "*" } });

const players = {};

io.on('connection', (socket) => {
    console.log('Player connected:', socket.id);

    // Create a new player entry
    players[socket.id] = {
        x: 0, y: 0, z: 0,
        ry: 0, // Rotation
        hp: 100,
        color: Math.random() * 0xffffff
    };

    // Send the current player list to the new player
    socket.emit('currentPlayers', players);

    // Inform others a new player joined
    socket.broadcast.emit('newPlayer', { id: socket.id, info: players[socket.id] });

    // Handle movement updates
    socket.on('playerMovement', (movementData) => {
        if (players[socket.id]) {
            players[socket.id].x = movementData.x;
            players[socket.id].z = movementData.z;
            players[socket.id].ry = movementData.ry;
            socket.broadcast.emit('playerMoved', { id: socket.id, ...movementData });
        }
    });

    // Handle firing
    socket.on('fire', (bulletData) => {
        socket.broadcast.emit('bulletFired', bulletData);
    });

    socket.on('disconnect', () => {
        delete players[socket.id];
        io.emit('playerDisconnected', socket.id);
        console.log('Player disconnected:', socket.id);
    });
});

http.listen(3000, () => {
    console.log('Server running on port 3000');
});