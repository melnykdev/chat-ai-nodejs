import Message from "../models/Message.js";
import { askBot } from "../bot.js";

export const getAllMessages = async(req, res) => {
    const messages = await Message.find({ chanelID: req.params.id });
    res.json(messages);
};

export const createMessage = async(req, res) => {
    const chanelID = req.params.id;

        const newMessage = new Message({
            chanelID: chanelID,
            userID: req.session.userId,
            userName: req.session.userName,
            message: req.body.message,
            type: "human",
            timeStamp: new Date()
        });
        await newMessage.save();
        res.json(newMessage);

        if (req.body.askAI) {
            answerWithAI(req.app.get("io"), chanelID, req.body.message);
        }
};

async function answerWithAI(io, chanelID, question) {
    try{
        io.to(chanelID).emit("botTyping", true);

        const answer = await askBot(question);

        const botMessage = new Message({
            chanelID: chanelID,
            userID: "bot",
            userName: "IA",
            message: answer,
            type: "IA",
            timeStamp: new Date()
        });
        await botMessage.save();

        io.to(chanelID).emit("newMessage");
    } catch (error){
        console.log("Error de la IA:", error.message);
        io.to(chanelID).emit("botError", "La IA no esta disponible de momento.");
    } finally {
        io.to(chanelID).emit("botTyping", false);
    }
}

export const saveMessage = async (message, chanelID, userID, userName) => {
        const save = new Message({
            chanelID,
            userID,
            userName,
            message,
        });
        await save.save();
        return save;
};