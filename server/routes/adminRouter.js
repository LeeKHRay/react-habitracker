const express = require("express");
const router = express.Router();
const fs = require("fs");
const jwt = require("jsonwebtoken");

const sendEmail = require("../email");

const User = require("../models/User");
const Goal = require("../models/Goal");
const Activity = require("../models/Activity");
const Report = require("../models/Report");

router.use((req, res, next) => {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ msg: "Unauthorized" });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);

        if (payload.role !== "admin") {
            return res.status(401).json({ msg: "Unauthorized" });
        }

        req.user = payload;
        next();
    }
    catch (err) {
        console.error(err);
        return res.status(401).json({ msg: "Unauthorized" });
    }
});

// get goal/activity reports 
router.get('/reports', async (req, res) => {
    const { type } = req.query;

    try {
        const reports = await Report.find({ type })
            .select("-_id rid reportTime reporter owner itemID itemName reason deleted dismissed resolved")
            .sort({ resolved: 1, reportTime: 1 })
            .exec();

        res.json(reports);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

// dismiss/resolve a report
router.patch('/reports/:rid', async (req, res) => {
    const { rid } = req.params;
    const data = req.body;

    try {
        const { type } = await Report.findOneAndUpdate({ rid }, data).select("_id type");
        res.json({ type });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

// get all users
router.get('/users', async (req, res) => {
    try {
        const users = await User.find()
            .select('-_id uid username firstName lastName email')
            .exec();

        return res.json(users);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

// get all goals
router.get('/goals', async (req, res) => {
    try {
        const goals = await Goal.find()
            .populate({ path: 'owner', select: "-_id username" })
            .select('-_id gid owner name description subtask')
            .exec();

        return res.json(goals);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

// get all activities
router.get('/activities', async (req, res) => {
    try {
        const activities = await Activity.find()
            .select('-_id aid host name location dateTimeRemark generalRemark')
            .exec();

        return res.json(activities);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

// delete a goal and send email notification
router.delete('/goals/:gid', async (req, res) => {
    const { gid } = req.params;

    try {
        const { _id, name, owner } = await Goal.findOneAndDelete({ gid })
            .populate({ path: "owner", select: "-_id username email" })
            .select("_id name owner")
            .exec();

        await Promise.all([
            User.updateOne({ username: owner.username }, { $pull: { goals: _id } }).exec(),
            Report.updateMany({ itemID: gid, type: 'goal' }, { deleted: true }).exec()
        ]);

        // send email notification to user
        const message = `
            <p>Dear ${owner.username},</p>
            <p>We have deleted your goal "${name}" because it contains inappropriate content.</p>
            <p>Please send an email to habitracker.noreply@gmail.com if you have any queries.</p>
        `;
        sendEmail(owner.email, '[Habitracker] Your goal has been deleted', message);

        return res.json();
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

// delete a activity and send email notification
router.delete('/activities/:aid', async (req, res) => {
    const { aid } = req.params;

    try {
        const { _id, name, host } = await Activity.findOneAndDelete({ aid }).select("_id name host").exec();

        const [{ email }] = await Promise.all([
            User.findOne({ username: host }).select("-_id email").exec(),
            User.updateMany({ activities: _id }, { $pull: { activities: _id } }).exec(),
            Report.updateMany({ itemID: aid, type: 'activity' }, { deleted: true }).exec()
        ]);

        // send email notification to user
        const message = `
            <p>Dear ${host},</p>
            <p>We have deleted your activity "${name}" because it contains inappropriate content.</p>
            <p>Please send an email to habitracker.noreply@gmail.com if you have any queries.</p>
        `;
        sendEmail(email, '[Habitracker] Your activity has been deleted', message);

        return res.json();
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

// delete an account and its goals & activities, and send email notification
router.delete('/users/:uid', async (req, res) => {
    const { uid } = req.params;

    try {
        const { _id, username, email, goals, activities, avatar } = await User.findOneAndDelete({ uid }).select("_id username email goals activities avatar").exec();

        const [gids, aids] = await Promise.all([
            Goal.find({ _id: { $in: goals } }).select("-_id gid").exec(),
            Activity.find({ _id: { $in: activities } }).select("-_id aid").exec()
        ]);

        await Promise.all([
            Report.updateMany({
                $or: [
                    { itemID: { $in: gids.map(({ gid }) => gid) }, type: 'goal' },
                    { itemID: { $in: aids.map(({ aid }) => aid) }, type: 'activity' }
                ]
            }, { deleted: true }).exec(), // mark goals/activities as deleted in reports
            Activity.updateMany({ members: _id }, { $pull: { members: _id } }).exec() // remove the deleted user from other activities' member list
        ]);

        await Promise.all([
            Goal.deleteMany({ _id: { $in: goals } }).exec(), // delete all goals created by the user
            Activity.deleteMany({ _id: { $in: activities } }).exec(), // delete all activities hosted by the user
            User.updateMany({ activities: { $in: activities } }, { $pull: { activities } }).exec(), // remove the deleted activities from other users' activity list
        ]);

        await Promise.all([
            Activity.updateMany({ "messages.from": username }, { $pull: { messages: { from: username } } }).exec(), // remove private chat messages
            User.updateMany({ "messages.to": username }, { $pull: { messages: { to: username } } }).exec() // remove group chat messages
        ]);

        if (avatar !== "avatar_default.jpg") {
            const avatarPath = __dirname + "/../public/avatar/" + avatar;
            if (fs.existsSync(avatarPath)) {
                fs.unlink(avatarPath, (err) => console.error(err));
            }
        }

        const message = `
            <p>Dear ${username},</p>
            <p>We have deleted your account because you keep creating goals/activities that contain inappropriate content.</p>
            <p>Please send an email to habitracker.noreply@gmail.com if you have any queries.</p>
        `;
        sendEmail(email, '[Habitracker] Your account has been deleted', message);

        return res.json();
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

module.exports = router;