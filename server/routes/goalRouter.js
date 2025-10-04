const express = require("express");
const router = express.Router();
const dayjs = require("dayjs");
const { body } = require('express-validator');
const { checkFormErrors } = require("../middlewares");

const User = require('../models/User');
const Goal = require('../models/Goal');
const Report = require('../models/Report');

// get a single goal
router.get('/:gid', async (req, res) => {
    const { gid } = req.params;

    try {
        const goal = await Goal.findOne({ gid })
            .populate({ path: 'owner', select: "-_id username" })
            .select("-_id name description subtask endDate startTime endTime public")
            .exec();
        res.json(goal);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

// get multiple goals
router.get('/', async (req, res) => {
    const { username } = req.user;
    const { incomplete, keyword, sortby, order } = req.query

    try {
        if (incomplete) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const goals = await User.aggregate([
                { $match: { username } },
                {
                    $lookup: {
                        from: "goals",
                        localField: "goals",
                        foreignField: "_id",
                        as: "goals"
                    }
                },
                { $unwind: "$goals" },
                { $replaceRoot: { newRoot: "$goals" } },
                { $match: { endDate: { $gte: today } } },
                {
                    $project: {
                        _id: 0,
                        gid: 1,
                        name: 1,
                        description: 1,
                        subtask: 1,
                        endDate: 1,
                        startTime: 1,
                        endTime: 1,
                        streaks: 1,
                        completed: 1
                    }
                }
            ])
                .exec();

            return res.json(goals);
        }

        if (keyword) {
            const goals = await Goal.aggregate([
                { $match: { name: { $regex: `.*${keyword}.*`, $options: 'i' }, public: true } },
                {
                    $lookup: {
                        from: "users",
                        localField: "owner",
                        foreignField: "_id",
                        as: "owner"
                    }
                },
                { $unwind: "$owner" },
                {
                    $project: {
                        _id: 0,
                        gid: 1,
                        uid: "$owner.uid",
                        owner: "$owner.username",
                        name: 1,
                        description: 1,
                        subtask: 1,
                        endDate: 1,
                        startTime: 1,
                        endTime: 1
                    }
                },
                { $sort: { [sortby]: parseInt(order, 10) } }
            ]).exec();

            return res.json(goals);
        }

        const { goals } = await User.findOne({ username })
            .populate({ path: 'goals', select: "-_id gid name description subtask endDate startTime endTime public" })
            .select('-_id goals')
            .exec();

        res.json(goals);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

// create goal
router.post('/',
    body('name').trim().notEmpty().withMessage("Please field in all required fields."),
    body('duration').trim().notEmpty().withMessage("Please field in all required fields.").
        isInt({ min: 1 }).withMessage("Please select an valid duration.").toInt(),
    checkFormErrors,
    async (req, res) => {
        const { userID } = req.user;
        const { name, description, subtask, duration, startTime, endTime, public } = req.body;

        try {
            const goal = await Goal.findOne().sort({ gid: -1 }).select("gid").exec();
            const endDate = new Date();
            endDate.setHours(0, 0, 0, 0);
            endDate.setDate(endDate.getDate() + duration - 1);

            const newGoal = await Goal.create({
                gid: goal ? goal.gid + 1 : 1,
                name,
                description: description?.trim(),
                subtask: subtask?.trim(),
                endDate,
                startTime,
                endTime,
                owner: userID,
                public
            });

            // add goal to user's goal list
            await User.updateOne({ _id: userID }, { $push: { goals: newGoal._id } }).exec();

            res.json({ msg: "Goal created", gid: newGoal.gid });
        }
        catch (err) {
            console.error(err);
            res.status(500).json({ err: "Internal Server Error" });
        }
    }
);

// update goal
router.put('/:gid',
    body('name').trim().notEmpty().withMessage("Please field in all required fields."),
    body('duration').trim().notEmpty().withMessage("Please field in all required fields.").
        isInt({ min: 1 }).withMessage("Please select an valid duration.").toInt(),
    checkFormErrors,
    async (req, res) => {
        const { gid } = req.params;
        const { duration, ...newGoal } = req.body;

        try {
            const endDate = new Date();
            endDate.setHours(0, 0, 0, 0);
            endDate.setDate(endDate.getDate() + duration - 1);
            newGoal.endDate = endDate;

            await Promise.all([
                Goal.updateOne({ gid }, newGoal).exec(),
                Report.updateMany({ itemID: gid, deleted: false }, { itemName: newGoal.name }).exec()
            ]);

            res.json({ msg: 'Goal updated', date: dayjs(endDate).format('YYYY-MM-DD'), days: duration });
        }
        catch (err) {
            console.error(err);
            res.status(500).json({ err: "Internal Server Error" });
        }
    }
);

// delete goal
router.delete('/:gid', async (req, res) => {
    const { username } = req.user;
    const { gid } = req.params;

    try {
        const deletedGoal = await Goal.findOneAndDelete({ gid }).select("_id").exec();
        await Promise.all([
            User.updateOne({ username }, { $pull: { goals: deletedGoal._id } }).exec(),
            Report.updateMany({ itemID: gid, type: 'goal' }, { deleted: true }).exec()
        ]);

        res.json();
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

// update goal completion
router.patch('/', async (req, res) => {
    const completedGoalIDs = req.body;

    try {
        await Promise.all([
            Goal.updateMany({ gid: { $in: completedGoalIDs } }, { completed: true }).exec(),
            Goal.updateMany({ gid: { $nin: completedGoalIDs } }, { completed: false }).exec()
        ])

        res.json({ msg: 'Your progress is saved' });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

// report inappropriate goal
router.post('/:gid/report',
    body('reason').trim().notEmpty().withMessage("Please provide your reason."),
    checkFormErrors,
    async (req, res) => {
        const { username } = req.user;
        const gid = parseInt(req.params.gid, 10);
        const { itemName, owner, reason } = req.body;

        try {
            const report = await Report.findOne().sort({ rid: -1 }).select("-_id rid").exec();
            const newReport = await Report.create({
                rid: report ? report.rid + 1 : 1,
                type: "goal",
                itemID: gid,
                itemName,
                reporter: username,
                owner,
                reason
            });

            res.json({ msg: 'The goal is reported to the administrator.', rid: newReport.rid });
        }
        catch (err) {
            console.error(err);
            res.status(500).json({ err: "Internal Server Error" });
        }
    }
);

module.exports = router;