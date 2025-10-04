const mongoose = require("mongoose");

const PasswordResetTokenSchema = mongoose.Schema({
	uid: { type: Number, required: true, unique: true },
	token: { type: String, required: true },
	createdAt: { type: Date, default: Date.now, expires: 30 * 60 }, // the document will be deleted automatically 30 minutes after creation
});

module.exports = mongoose.model("PasswordResetToken", PasswordResetTokenSchema);