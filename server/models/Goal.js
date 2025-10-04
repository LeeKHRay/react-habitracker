const mongoose = require('mongoose');

const GoalSchema = mongoose.Schema({
    gid: { type: Number, required: true, unique: true },
    name: { type: String, required: true },
    description: { type: String, default: "" },
    subtask: { type: String, default: "" },
    endDate: { type: Date },
    startTime: { type: String },
    endTime: { type: String },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    public: { type: Boolean, required: true },
    completed: { type: Boolean, required: true, default: false },
    streaks: { type: Number, required: true, default: 0 },
    streaksLastWeek: { type: Number, required: true, default: 0 },
});

module.exports = mongoose.model('Goal', GoalSchema);
