// script for updating streaks and scores
// automated using Windows Task Scheduler

require('../config/db_connection');

const User = require('../models/User');
const Goal = require('../models/Goal');

const isSunday = new Date().getDay() === 0;

(async () => {
    try {
        const goals = await Goal.aggregate([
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
                    owner: "$owner.username",
                    gid: 1,
                    completed: 1,
                    streaks: 1
                }
            }
        ]).exec();

        // console.log(goals);
        for (let { owner, gid, completed, streaks } of goals) {
            // increment streaks if the goal is completed, otherwise, reset streaks to 0
            streaks = completed ? streaks + 1 : 0;

            if (true) {
            // if (isSunday) {
                // store streaks as of Saturday
                await Goal.updateOne({ gid }, { streaksLastWeek: streaks }).exec();
            }

            // update streaks and reset completion status
            await Goal.updateOne({ gid }, { streaks, completed: false }).exec();

            // score increased by (streak * 100) if 1 <= streak < 5
            //                    500            if streaks >= 5
            const scoreInc = Math.min(streaks, 5) * 100;
            await User.updateOne({ username: owner }, { $inc: { score: scoreInc } }).exec();
        }
    }
    catch (err) {
        console.error(err);
    }
})();
