import express from 'express';
import path from 'path';
import baseRouter from './routes/base.js';
import mongoose from 'mongoose';
import MongoStore from 'connect-mongo';
import session from 'express-session';
import messagesRouter from './routes/messages.js';
import registerRouter from './routes/register.js';
import loginRouter from './routes/login.js';
import chatsRouter from './routes/chats.js';
import chat from './models/chat.js';
import User from './models/User.js';
import { createServer } from 'http';
import { Server } from 'socket.io';

// create an express application
var app = express();

const MONGO_URI = process.env.MONGO_URI;

// ejs configuration
app.set('view engine', 'ejs');
app.set('views', path.resolve('views'));

// parse form data into req.body
app.use(express.urlencoded({ extended: true }));
// serve public static files
app.use(express.json());
app.use(express.static('public'));

// system health check
app.get('/health', (req, res) => {
    if (mongoose.connection.readyState === 1) {
        res.status(200).send('ok');
    } else {
        res.status(503).send('error');
    }
});

mongoose.connect(MONGO_URI)
    .then(() => console.log('Database Online MongoDB'))
    .catch((err) => {
        console.error('ERROR connecting to Database:', err);
        process.exit(1);
    });

//session middleware
const oneDay = 1000 * 60 * 60 * 24;
const sessionMiddleware = session({
    secret: "thisismysecrctekeyfhrgfgrfrty84fwir767",
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: oneDay,
        secure: false
    },
    store: MongoStore.create({
        mongoUrl: MONGO_URI,
        collectionName: 'sessions',
        ttl: oneDay
    })
});

app.use(sessionMiddleware);

// logged user o null
app.use((req, res, next) => {
    res.locals.userName = req.session.userName || null;
    res.locals.userId = req.session.userId || null;
    next();
});

// register routes under /base
app.use('/base', baseRouter);

app.get('/', (req, res) => {
    res.redirect('/base/menu');
});

// router de mensajes
app.use('/messages', messagesRouter);
app.use('/chats', chatsRouter);
app.use('/base', registerRouter);
app.use('/base', loginRouter);

// handle controller errors
app.use(function(err, req, res, next) {
    console.log(err);
    res.status(500).send("Error: " + err.message);
});

// start the server on port 3000

const server = createServer(app);
const io = new Server(server);
app.set("io", io);
io.engine.use(sessionMiddleware);

const connectedUsers = {};

io.on("connection", (socket) => {
    console.log("Nuevo cliente conectado");

    const userName = socket.request.session.userName;

    if (userName) {
        connectedUsers[socket.id] = userName;
        io.emit("onlineUsers", [...new Set(Object.values(connectedUsers))]);
    }

    socket.emit("connected", {
        msg: `Bienvenido ${userName}, te has conectado correctamente`
    });

    socket.on("joinRoom", async(chanelID) => {
        const room = await chat.findOne({ chanelID: chanelID, members: socket.request.session.userId });
        if (room) {
            socket.join(chanelID);

            const otherUserIds = room.members.filter(id => id.toString() !== socket.request.session.userId);
            let roomMembers = [];

            if (otherUserIds.length > 0) {
                const otherUsers = await User.find({ _id: { $in: otherUserIds } });
                roomMembers = otherUsers.map(u => u.userName);
            }

            socket.emit("roomInfo", {
                roomMembers: roomMembers,
                onlineUsers: [...new Set(Object.values(connectedUsers))]
            });
        }
    });

    socket.on("sendMessage", (data) => {
        socket.to(data.chanelID).emit("newMessage");
    });

    socket.on("disconnect", () => {
        delete connectedUsers[socket.id];
        io.emit("onlineUsers", [...new Set(Object.values(connectedUsers))]);
    });

    socket.on("newRoom", () => {
        io.emit("roomCreated");
    });
});

server.listen(3000, () => {
    console.log("Example app listening on port 3000!");
});