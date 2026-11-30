import chat from "../models/chat.js";
import Message from '../models/Message.js';
import bcrypt from "bcrypt";

export const getAllRooms = async(req, res, next) => {
    const rooms = await chat.find().select("chanelID nameChat visibility members userID");

    const result = rooms.map(room => ({
        chanelID: room.chanelID,
        nameChat: room.nameChat,
        visibility: room.visibility || "public",
        isMember: room.members.includes(req.session.userId),
        userID: room.userID,
        isOwner: room.userID === req.session.userId
    }));
    
    res.json(result);  
};

export const createRoom = async(req, res, next) => {
    const { chanelID, nameChat, visibility, password } = req.body;

    if(!nameChat || !chanelID){
        return res.json({error: "Falta el nom de la sala"});
    }

    if(visibility !== "public" && visibility !== "private"){
        return res.json({error:"Tipus de sala incorrecte"});
    }

    let hashedPassword = null;

    if (visibility === "private"){
        if(!password){
            return res.json({error:"Introdueix una contrasenya"});
        }
        hashedPassword = await bcrypt.hash(password, 10);
    }

    const newRoom = new chat({
        chanelID,
        userID: req.session.userId,
        nameChat,
        members: [req.session.userId],
        visibility,
        password: hashedPassword
    });

    await newRoom.save();

    const io = req.app.get("io");

    console.log("ROOM CREATED");
    console.log("Socket.IO exists:", !!io);

    io.emit("roomCreated");

    res.json({ message: "Sala creada"});
};

export const joinRoom = async (req, res) => {
    const {chanelID, password } = req.body;
    
    const room = await chat.findOne({ chanelID }).select("+password");

    const isMember = room.members.includes(req.session.userId);

    if (!room) {
        return res.json({ error: "La sala no existeix" });
    }

    const visibility = room.visibility || "public";

    if(visibility === "private" && !isMember){
        if(!room.password || !password){
            return res.json({ error: "Contrasenya incorrecta "});
        }
        
        const passwordCorrect = await bcrypt.compare(
            password || "",
            room.password || ""
        );

        if(!passwordCorrect){
            return res.json({error: "Contrasenya incorrecta"});
        }
    }

    await chat.updateOne(
        { chanelID},
        { $addToSet: { members: req.session.userId } }
    );

    res.json({ message: "T'has unit a la sala" });
};

export const deleteRoom = async (req, res) => {
    const {chanelID} = req.body;

    const room = await chat.findOne({ chanelID });

    if (!room){
        return res.json({ error: "La sala no existeix" });
    }

    if(room.userID !== req.session.userId){
        return res.json({ error: "No tens permís per eliminar aquesta sala "});
    }

    await Message.deleteMany({ chanelID });
    await chat.deleteOne({ chanelID });

    res.json({ message: "Sala eliminada correctament"});
};