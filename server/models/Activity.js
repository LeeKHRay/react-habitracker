const mongoose = require('mongoose');
const MessageSchema = require('./Message');

const ActivitySchema = mongoose.Schema({
    aid: { type: Number, required: true, unique: true },
    host: { type: String, required: true },
    name: { type: String, required: true },
    repetition: { type: Number, required: true },
    dateTime: { type: String },
    dayTime: {
        type: [{
            day: { type: String, required: true },
            time: { type: String, required: true }
        }],
        default: undefined
    },
    location: { type: String, required: true },
    dateTimeRemark: { type: String, default: "" },
    generalRemark: { type: String, default: "" },
    open: { type: Boolean, required: true, default: true },
    members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    messages: [MessageSchema]
});

module.exports = mongoose.model('Activity', ActivitySchema);
