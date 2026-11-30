import mongoose from 'mongoose'

var Schema = mongoose.Schema;

var chatSchema = new Schema({
    chanelID: String,
    userID: String,
    nameChat: String,
    members: [String],
    visibility: {
        type: String,
        enum: ["public", "private"],
        default: "public"
    },
    password: {
        type: String,
        default: null,
        select: false
    }
});

export default mongoose.model('chat', chatSchema);