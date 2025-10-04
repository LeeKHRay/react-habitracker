// script for sending daily notification to users
// automated using Windows Task Scheduler

require('../config/db_connection');
const sendEmail = require('../email');

const User = require('../models/User');

(async () => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const users = await User.aggregate([
            { $match: { receiveDailyReminder: true } },
            {
                $lookup: {
                    from: "goals",
                    localField: "goals",
                    foreignField: "_id",
                    as: "goals"
                }
            },
            {
                $set: {
                    goalNames: {
                        $filter: {
                            input: "$goals",
                            as: "goal",
                            cond: { $gte: ["$$goal.endDate", today] }
                        }
                    }
                }
            },
            {
                $project: {
                    _id: 0,
                    username: 1,
                    email: 1,
                    goalNames: { name: 1 }
                }
            },
        ]).exec();

        for (const { username, email, goalNames } of users) {
            const message = `
                <img src="cid:logo" width="200">
                <p>Hello ${username},</p>
                <p>Keep up with your good work with the help of Habitracker!
                <p>Habit is a cable; we weave a thread each day, and at last we cannot break it. -Horace Mann
                <p>Keep up with your goals and track your habits today!</br>
                <p>Your goal(s) today:</br>
        
                <ul>${goalNames.reduce((list, { name }) => list + `<li>${name}</li>`, "")}</ul>
        
                <p>It is never too late to start a habit! Want to equip yourself with a new skill or pick up a new interest?
                <p>Do not hesitate and create your new habit in <a href='http://localhost:3000/user/goal/create'>Habitracker</a>!</p>
                <p>Please send an email to habitracker.noreply@gmail.com if you have any queries.</p>
                <p>Cheers,</p>
                <p>Team Habitracker</p>
            `;

            sendEmail(email, "[Habitracker] Daily reminder", message, true);
        }
    }
    catch (err) {
        console.error(err);
    }
})();
