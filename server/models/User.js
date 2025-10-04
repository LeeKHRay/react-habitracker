const mongoose = require('mongoose');
const MessageSchema = require('./Message');

const UserSchema = mongoose.Schema({
    uid: { type: Number, required: true, unique: true },
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    email: { type: String, required: true },
    // email: { type: String, required: true, unique: true },
    firstName: { type: String, default: "" },
    lastName: { type: String, default: "" },
    welcomeMessage: { type: String },
    goals: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Goal' }], // default value: []
    activities: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Activity' }], // default value: []
    avatar: { type: String, default: "avatar_default.jpg" },
    receiveDailyReminder: { type: Boolean, default: false },
    receiveWeeklyReport: { type: Boolean, default: false },
    score: { type: Number, default: 0 },
    messages: [MessageSchema]
});

module.exports = mongoose.model('User', UserSchema);
