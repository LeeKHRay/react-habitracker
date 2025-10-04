const express = require("express");
const router = express.Router();
const dayjs = require("dayjs");
const { body } = require('express-validator');
const mongoose = require('mongoose');
const { checkFormErrors } = require("../middlewares");

const User = require('../models/User');
const Activity = require('../models/Activity');
const Report = require('../models/Report');

// get a single activity
router.get('/:aid', async (req, res) => {
    const { username, userID } = req.user;
    const aid = parseInt(req.params.aid, 10);

    try {
        const [activity] = await Activity.aggregate([
            { $match: { aid } },
            {
                $lookup: {
                    from: "users",
                    localField: "members",
                    foreignField: "_id",
                    as: "members"
                }
            },
            {
                $project: {
                    _id: 0,
                    aid: 1,
                    host: 1,
                    name: 1,
                    repetition: 1,
                    dateTime: 1,
                    dayTime: 1,
                    location: 1,
                    dateTimeRemark: 1,
                    generalRemark: 1,
                    members: { uid: 1, username: 1 },
                    open: 1,
                    joined: {
                        $cond: [{
                            $or: [
                                { $in: [username, "$members.username"] },
                                { $eq: ["$host", username] }
                            ]
                        }, true, false]
                    }
                }
            }
        ])

        res.json(activity);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

// get multiple activities
router.get('/', async (req, res) => {
    const { username, userID } = req.user;
    const { keyword, sortby, order } = req.query

    try {
        if (keyword) {
            const activities = await Activity.aggregate([
                { $match: { name: { $regex: `.*${keyword}.*`, $options: 'i' }, open: true } },
                {
                    $lookup: {
                        from: "users",
                        localField: "host",
                        foreignField: "username",
                        as: "host"
                    }
                },
                { $unwind: "$host" },
                {
                    $project: {
                        _id: 0,
                        aid: 1,
                        uid: "$host.uid",
                        host: "$host.username",
                        name: 1,
                        repetition: 1,
                        dateTime: 1,
                        dayTime: 1,
                        joined: {
                            $cond: [{
                                $or: [
                                    { $in: [new mongoose.Types.ObjectId(userID), "$members"] },
                                    { $eq: ["$host.username", username] }
                                ]
                            }, true, false]
                        }
                    }
                },
                { $sort: { [sortby]: parseInt(order, 10) } }
            ]).exec();

            return res.json(activities);
        }

        const activities = await User.aggregate([
            { $match: { username } },
            {
                $lookup: {
                    from: "activities",
                    localField: "activities",
                    foreignField: "_id",
                    as: "activities"
                }
            },
            { $unwind: "$activities" },
            { $replaceRoot: { newRoot: "$activities" } },
            {
                $lookup: {
                    from: "users",
                    localField: "host",
                    foreignField: "username",
                    as: "host"
                }
            },
            {
                $project: {
                    _id: 0,
                    aid: 1,
                    uid: { $first: "$host.uid" },
                    host: { $first: "$host.username" },
                    name: 1,
                    repetition: 1,
                    dateTime: 1,
                    dayTime: 1
                }
            }
        ])

        res.json(activities);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

// create one-off activity
router.post('/one-off',
    body('name').trim().notEmpty().withMessage("Please field in all required fields."),
    body('date').trim().notEmpty().withMessage("Please field in all required fields."),
    body('time').trim().notEmpty().withMessage("Please field in all required fields."),
    checkFormErrors,
    async (req, res) => {
        const { username } = req.user;
        const { name, date, time, location, dateTimeRemark, generalRemark } = req.body;

        try {
            const activity = await Activity.findOne().sort({ aid: -1 }).select("aid").exec();

            const newActivity = await Activity.create({
                aid: activity ? activity.aid + 1 : 1,
                host: username,
                name,
                repetition: 0,
                dateTime: `${date} ${time}`,
                location,
                dateTimeRemark: dateTimeRemark?.trim(),
                generalRemark: generalRemark?.trim(),
                messages: [],
            });

            // add activity to user's activity list
            await User.updateOne({ username }, { $push: { activities: newActivity._id } }).exec();

            res.json({ msg: "Activity created", aid: newActivity.aid });
        }
        catch (err) {
            console.error(err);
            res.status(500).json({ err: "Internal Server Error" });
        }
    }
);

// create recurring activity
router.post('/recurring',
    body('name').trim().notEmpty().withMessage("Please field in all required fields."),
    body('dayTime').isArray({ min: 1, max: 3 }).withMessage("Please choose 1 - 3 days."),
    body('dayTime.*.time').notEmpty().withMessage("Please select the time."),
    checkFormErrors,
    async (req, res) => {
        const { username } = req.user;
        const { name, dayTime, location, dateTimeRemark, generalRemark } = req.body;

        try {
            const activity = await Activity.findOne().sort({ aid: -1 }).select("aid").exec();

            const newActivity = await Activity.create({
                aid: activity ? activity.aid + 1 : 1,
                host: username,
                name,
                repetition: dayTime.length,
                dayTime,
                location,
                dateTimeRemark: dateTimeRemark?.trim(),
                generalRemark: generalRemark?.trim(),
                messages: [],
            });

            // add activity to user's activity list
            await User.updateOne({ username }, { $push: { activities: newActivity._id } }).exec();

            res.json({ msg: "Activity created", aid: newActivity.aid });
        }
        catch (err) {
            console.error(err);
            res.status(500).json({ err: "Internal Server Error" });
        }
    }
);

// join an activity
router.post('/:aid/join', async (req, res) => {
    const { userID } = req.user;
    const { aid } = req.params;

    try {
        // add user to the member list
        const { _id } = await Activity.findOneAndUpdate({ aid }, { $push: { members: userID } }).exec();
        await User.updateOne({ _id: userID }, { $push: { activities: _id } }).exec();

        res.json();
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

// quit an activity
router.delete('/:aid/join', async (req, res) => {
    const { userID } = req.user;
    const { aid } = req.params;

    try {
        // add user to the member list
        const { _id } = await Activity.findOneAndUpdate({ aid }, { $pull: { members: userID } }).exec();
        await User.updateOne({ _id: userID }, { $pull: { activities: _id } }).exec();

        res.json();
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

// update activity
router.put('/:aid',
    body('name').trim().notEmpty().withMessage("Please field in all required fields."),
    checkFormErrors,
    async (req, res) => {
        const { aid } = req.params;
        const newActivity = req.body;

        try {
            await Promise.all([
                Activity.updateOne({ aid }, newActivity).exec(),
                Report.updateMany({ itemID: aid, deleted: false }, { itemName: newActivity.name }).exec()
            ]);

            res.json({ msg: 'Activity updated' });
        }
        catch (err) {
            console.error(err);
            res.status(500).json({ err: "Internal Server Error" });
        }
    }
);

// delete activity
router.delete('/:aid', async (req, res) => {
    const { aid } = req.params;

    try {
        const deletedActivity = await Activity.findOneAndDelete({ aid }).select("_id").exec();
        await Promise.all([
            User.updateMany({ activities: deletedActivity._id }, { $pull: { activities: deletedActivity._id } }).exec(),
            Report.updateMany({ itemID: aid, type: 'activity' }, { deleted: true }).exec()
        ]);

        res.json();
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

// report inappropriate activity
router.post('/:aid/report',
    body('reason').trim().notEmpty().withMessage("Please provide your reason."),
    checkFormErrors,
    async (req, res) => {
        const { username } = req.user;
        const aid = parseInt(req.params.aid, 10);
        const { itemName, owner, reason } = req.body;

        try {
            const report = await Report.findOne().sort({ rid: -1 }).select("-_id rid").exec();
            const newReport = await Report.create({
                rid: report ? report.rid + 1 : 1,
                type: "activity",
                itemID: aid,
                itemName,
                reporter: username,
                owner,
                reason
            });

            res.json({ msg: 'The activity is reported to the administrator.', rid: newReport.rid });
        }
        catch (err) {
            console.error(err);
            res.status(500).json({ err: "Internal Server Error" });
        }
    }
);

module.exports = router;
