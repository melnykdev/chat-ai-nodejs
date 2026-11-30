import mongoose from 'mongoose';

var Schema = mongoose.Schema;

var userSchema = new Schema({
    userName: String,
    userId: String,
    password: String
});
export default mongoose.model('User', userSchema);