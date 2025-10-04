const mongoose = require('mongoose');

const MessageSchema = mongoose.Schema({
    from: { type: String, required: true },
    to: { type: String },
    message: { type: String, required: true },
    time: { type: String, required: true }
}, { _id: false });

module.exports = MessageSchema;
