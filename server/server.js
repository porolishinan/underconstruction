const { Server } = require("socket.io");
const express = require("express");
const http = require("http");
const wordBank = require("./words.json");
const snippets = require("./snippets");

const app = express();
const rooms = new Map();
const characters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
// 6 digit code
function generateRoomCode() {
    let code = "";

    do {
        code = "";

        for (let i = 0; i<6; i++) {
            const randomIndex = Math.floor(Math.random() * characters.length);

            code += characters[randomIndex];
        }

    } while (rooms.has(code));

    return code;
}

const PLAYER_COLORS = [
    "#F87171", // Red
    "#FBBF24", // Yellow
    "#34D399", // Green
    "#38BDF8", // Blue
    "#A78BFA", // Purple
    "#F472B6", // Pink
    "#FB923C", // Orange
    "#2DD4BF"  // Teal
];

function getAvailablePlayerColor(players) {
    const usedColors = new Set(
        players.map(player => player.color)
    );

    return PLAYER_COLORS.find(
        color => !usedColors.has(color)
    ) || PLAYER_COLORS[players.length % PLAYER_COLORS.length];
}

const PLAYER_ANIMALS = [
    "🦊",
    "🐼",
    "🐯",
    "🐸",
    "🦉",
    "🐺",
    "🐙",
    "🐧"
];

function getAvailablePlayerAnimal(players) {
    const usedAnimals = new Set(
        players.map(player => player.animal)
    );

    return PLAYER_ANIMALS.find(
        animal => !usedAnimals.has(animal)
    ) || PLAYER_ANIMALS[players.length % PLAYER_ANIMALS.length];
}   

// random passage generator
function generatePassage(wordCount = 50) {
    const selectedWords = [];

    for (let i = 0; i < wordCount; i++) {
        const randomIndex = Math.floor(Math.random() * wordBank.length);

        selectedWords.push(wordBank[randomIndex]);
    }

    return selectedWords.join(" ");
}

function leaveCurrentGameRoom(socket) {

    const currentRooms = [...socket.rooms];

    for (const roomCode of currentRooms) {

        // Ignore the socket's private room
        if (roomCode === socket.id) {
            continue;
        }

        const room = rooms.get(roomCode);

        if (!room) {
            continue;
        }

        // Remove the player from the room
        room.players = room.players.filter(
            (player) => player.id !== socket.id
        );

        // Delete the room if nobody remains
        if (room.players.length === 0) {
            rooms.delete(roomCode);
        } else {

            // Transfer host ownership if necessary
            if (room.hostId === socket.id) {
                room.hostId = room.players[0].id;

                socket.to(roomCode).emit(
                    "host-changed",
                    room.hostId
                );
            }

            // Notify remaining players
            socket.to(roomCode).emit(
                "player-left",
                room.players
            );
        }

        // Actually leave the Socket.IO room
        socket.leave(roomCode);
    }
}

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: [
            "http://localhost:5173",
            "https://keyroyale.vercel.app"
        ],

        methods: ["GET", "POST"]
    }
});
io.on("connection", (socket) => {
    console.log("A player connected:", socket.id);
    
   socket.on("create-room", (data, callback) => {

    const name = data && typeof data.username === "string"
        ? data.username.trim()
        : "";

    const maxPlayers = data?.maxPlayers;
    const wordCount = data?.wordCount;
    const typingMode = data?.typingMode;

    
    if (!name || name.length > 16) {
        if (typeof callback === "function") {
            callback({
                success: false,
                message: "Please enter a valid nickname (1–16 characters)."
            });
        }
        return;
    }

    if (![2, 4, 6, 8].includes(maxPlayers)) {
        callback?.({
            success: false,
            message: "Invalid maximum player count."
        });
        return;
    }

    if (!["random", "code"].includes(typingMode)) {
        callback?.({
            success: false,
            message: "Invalid typing mode."
        });
        return;
    }

    if (typingMode === "random" && ![20, 50, 100].includes(wordCount)) {
        callback?.({
            success: false,
            message: "Invalid word count."
        });
        return;
    }

    leaveCurrentGameRoom(socket);

    const roomCode = generateRoomCode();

    const room = {
        code: roomCode,
        hostId: socket.id,

        // Store the selected room settings
        maxPlayers: maxPlayers,
        wordCount: wordCount,
        typingMode: typingMode,

        players: [
            {
                id: socket.id,
                name: name,
                color: getAvailablePlayerColor([]),
                animal: getAvailablePlayerAnimal([]),
                ready: false,
                progress: 0,
                wpm: 0,
                accuracy: 0,
                finished: false,
                finishTime: null
            }
        ],

        status: "waiting"
    };

    rooms.set(roomCode, room);

    socket.join(roomCode);

    console.log("Room created:", roomCode);
    console.log("Maximum players:", room.maxPlayers);
    console.log("Word count:", room.wordCount);
    console.log("Typing mode:", room.typingMode);

    if (typeof callback === "function") {
        callback({
            success: true,
            roomCode: roomCode,
            players: room.players,
            hostId: room.hostId
        });
    }

});
    socket.on("join-room", (data, callback) => {

        const roomCode = data.roomCode.trim().toUpperCase();

        const room = rooms.get(roomCode);

        if (!room) {
            callback({
                success: false,
                message: "Room not found!"
            });
            return;
        }

        const alreadyJoined = room.players.some(
            (player) => player.id === socket.id
        );

        if (alreadyJoined) {
            if (typeof callback === "function") {
                callback({
                    success: true,
                    roomCode: roomCode,
                    players: room.players,
                    hostId: room.hostId
                });
            }

            return;
        }

        // Only allow new players to join while waiting
        if (room.status !== "waiting") {
            if (typeof callback === "function") {
                callback({
                    success: false,
                    message: "This race has already started. Join after the host returns to the lobby."
                });
            }

            return;
        }

        if (room.players.length >= room.maxPlayers) {
            if (typeof callback === "function") {
                callback({
                    success: false,
                    message: "This room is full!"
                });
            }

            return;
        }

        leaveCurrentGameRoom(socket);
        
        const name = typeof data.username === "string"
            ? data.username.trim()
            : "";

        if (!name || name.length > 16) {
            if (typeof callback === "function") {
                callback({
                    success: false,
                    message: "Please enter a valid nickname (1–16 characters)."
                });
            }

            return;
        }
        const player = {
            id: socket.id,
            name: name,
            color: getAvailablePlayerColor(room.players),
            animal: getAvailablePlayerAnimal(room.players),
            ready: false,
            progress: 0,
            wpm: 0,
            accuracy: 0,
            finished: false,
            finishTime: null
        };

        room.players.push(player);
        socket.join(roomCode);
        if (typeof callback === "function") {
            callback({
                success: true,
                roomCode: roomCode,
                players: room.players,
                hostId: room.hostId
            });
        }
        socket.to(roomCode).emit("player-joined", room.players);

    });

    socket.on("set-ready", (ready, callback) => {

        if (typeof ready !== "boolean") {
            return;
        }

        for (const roomCode of socket.rooms) {

            if (roomCode === socket.id) {
                continue;
            }

            const room = rooms.get(roomCode);

            if (!room) {
                continue;
            }

            const player = room.players.find(
                (player) => player.id === socket.id
            );

            if (!player) {
                continue;
            }

            if (room.status !== "waiting") {
                return;
            }

            player.ready = ready;

            io.to(roomCode).emit("player-list-updated", room.players);

            if (typeof callback === "function") {
                callback({ success: true });
            }

            return;
        }

    });

    socket.on("progress-update", (data, callback) => {

        if (
            !data ||
            !Number.isFinite(data.progress) ||
            !Number.isFinite(data.wpm) ||
            !Number.isFinite(data.accuracy) ||
            data.progress < 0 || data.progress > 100 ||
            data.wpm < 0 ||
            data.accuracy < 0 || data.accuracy > 100
        ) {
            return;
        }
        let roomCode;

        for (const code of socket.rooms) {

            if (code !== socket.id && rooms.has(code)) {
                roomCode = code;
                break;
            }

        }

        if (!roomCode) {
            return;
        }

        const room = rooms.get(roomCode);

        if (room.status !== "racing") {
            return;
        }

        const player = room.players.find(
            (player) => player.id === socket.id
        );

        if (!player) {
            return;
        }

        player.progress = data.progress;
        player.wpm = data.wpm;
        player.accuracy = data.accuracy;
        player.position = data.position ?? 0;

        io.to(roomCode).emit("player-stats-updated", room.players);

        if (typeof callback === "function") {
            callback({ success: true });
        }

    });

    socket.on("player-finished", (data, callback) => {

        if (!data || typeof data.typedText !== "string") {
            return;
        }

        let roomCode;

        for (const code of socket.rooms) {
            if (code !== socket.id && rooms.has(code)) {
                roomCode = code;
                break;
            }
        }

        if (!roomCode) {
            return;
        }

        const room = rooms.get(roomCode);

        if (room.status !== "racing") {
            return;
        }

        const player = room.players.find(
            (player) => player.id === socket.id
        );

        if (!player || player.finished) {
            return;
        }

        if (data.typedText.length !== room.passage.length) {
            callback({
                success: false,
                message: "The passage is not complete."
            });
            return;
        }

        player.finished = true;

        player.finishTime = Date.now() - room.startTime;

        console.log(
            `${player.name} finished in ${player.finishTime / 1000} seconds`
        );

        io.to(roomCode).emit("player-finished", room.players);

        if (typeof callback === "function") {
            callback({
                success: true,
                finishTime: player.finishTime
            });
        }

    });

    socket.on("return-to-lobby", (callback) => {

        let roomCode;

        for (const code of socket.rooms) {
            if (code !== socket.id && rooms.has(code)) {
                roomCode = code;
                break;
            }
        }

        if (!roomCode) return;

        const room = rooms.get(roomCode);

        // Only the host can return everyone to the lobby
        if (room.hostId !== socket.id) {
            callback?.({
                success: false,
                message: "Only the host can return to the lobby."
            });
            return;
        }

        // Everyone must finish before starting another round
        if (!room.players.every(player => player.finished)) {
            callback?.({
                success: false,
                message: "Wait until everyone finishes."
            });
            return;
        }

        room.status = "waiting";
        room.startTime = null;
        room.passage = null;
        room.snippetLanguage = null;

        // Reset every player's race statistics
        room.players.forEach(player => {
            player.ready = false;
            player.progress = 0;
            player.wpm = 0;
            player.accuracy = 0;
            player.finished = false;
            player.finishTime = null;
        });

        io.to(roomCode).emit("returned-to-lobby", {
            players: room.players,
            hostId: room.hostId
        });

        callback?.({ success: true });

    });
    socket.on("start-race", (callback) => {

        let roomCode;

        for (const code of socket.rooms) {
            if (code !== socket.id && rooms.has(code)) {
                roomCode = code;
                break;
            }
        }

        if (!roomCode) {
            callback?.({
                success: false,
                message: "You are not in a room!"
            });
            return;
        }

        const room = rooms.get(roomCode);

        if (room.hostId !== socket.id) {
            callback?.({
                success: false,
                message: "Only the host can start the race!"
            });
            return;
        }

        if (room.status !== "waiting") {
            callback?.({
                success: false,
                message: "The room is not ready to start a race!"
            });
            return;
        }

        if (room.players.length < 2) {
            callback?.({
                success: false,
                message: "At least 2 players are required!"
            });
            return;
        }

        const allReady = room.players.every(
            (player) => player.ready
        );

        if (!allReady) {
            callback?.({
                success: false,
                message: "Not everyone is ready!"
            });
            return;
        }

        room.status = "countdown";

        callback?.({
            success: true,
            message: "Race is starting!"
        });

        let count = 3;

        io.to(roomCode).emit("countdown", count);

        // Store the timer inside the room
        room.countdownTimer = setInterval(() => {

            // Check whether this room still exists
            if (rooms.get(roomCode) !== room || room.status !== "countdown") {
                clearInterval(room.countdownTimer);
                room.countdownTimer = null;
                return;
            }

            // Check whether enough players remain
            const stillReady = room.players.every(
                (player) => player.ready
            );

            if (room.players.length < 2 || !stillReady) {

                clearInterval(room.countdownTimer);
                room.countdownTimer = null;

                room.status = "waiting";

                room.players.forEach((player) => {
                    player.ready = false;
                });

                io.to(roomCode).emit("countdown-cancelled", {
                    message: "Not enough ready players. Countdown cancelled."
                });

                io.to(roomCode).emit("player-list-updated", room.players);

                return;
            }

            count--;

            if (count > 0) {
                io.to(roomCode).emit("countdown", count);
            } else {

                clearInterval(room.countdownTimer);
                room.countdownTimer = null;

                room.status = "racing";
                room.startTime = Date.now();

                if (room.typingMode === "code") {

                    const randomIndex = Math.floor(
                        Math.random() * snippets.length
                    );

                    const selectedSnippet = snippets[randomIndex];

                    room.passage = selectedSnippet.code;
                    room.snippetLanguage = selectedSnippet.language;

                } else {

                    room.passage = generatePassage(room.wordCount);
                    room.snippetLanguage = null;

                }

                io.to(roomCode).emit("race-started", {
                    startTime: room.startTime,
                    passage: room.passage,
                    typingMode: room.typingMode,
                    snippetLanguage: room.snippetLanguage
                });
            }

        }, 1000);

    });

    socket.on("disconnecting", () => {
        console.log("Player is disconnecting:", socket.id);

        for (const roomCode of socket.rooms) {
            if (roomCode === socket.id) {
                continue;
            }

            const room = rooms.get(roomCode);

            if (!room) {
                continue;
            }

            room.players = room.players.filter(
                (player) => player.id !== socket.id
            );

            if (room.players.length === 0) {
                rooms.delete(roomCode);
                continue;
            }

            if (room.hostId === socket.id) {
                room.hostId = room.players[0].id;

                socket.to(roomCode).emit("host-changed", room.hostId);

                console.log("New host:", room.hostId);
            }

            socket.to(roomCode).emit("player-left", room.players);

            console.log("Player removed from room:", roomCode);
        }
    });
});

app.get("/", (req, res) => {
    res.send("Typing Arena backend is running!");
}); 

const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
});