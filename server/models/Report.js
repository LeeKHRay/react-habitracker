const mongoose = require('mongoose');

const ReportSchema = mongoose.Schema({
    rid: { type: Number, required: true, unique: true },
    type: { type: String, enum: ["goal", "activity"], required: true },
    itemID: { type: Number, required: true },
    itemName: { type: String, required: true },
    reporter: { type: String, required: true },
    owner: { type: String, required: true },
    reason: { type: String, required: true },
    reportTime: { type: Date, required: true, default: new Date() },
    deleted: { type: Boolean, required: true, default: false },
    dismissed: { type: Boolean, required: true, default: false },
    resolved: { type: Boolean, required: true, default: false }
});

module.exports = mongoose.model('Report', ReportSchema);
