import mongoose from 'mongoose';

var Schema = mongoose.Schema;

var messageSchema = new Schema({
    chanelID: String,
    userID: String,
    userName: String,
    message: String,
    type: String,
    Timestamp: {
        type: Date,
        default: Date.now
    }
});

export default mongoose.model('Message', messageSchema);
