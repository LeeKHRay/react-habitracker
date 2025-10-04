// script for sending weekly report
// automated using Windows Task Scheduler

require('../config/db_connection');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const dayjs = require('dayjs');
const sendEmail = require('../email');

const User = require('../models/User');

let lastSat = new Date();
lastSat.setDate(lastSat.getDate() - 1);
lastSat = dayjs(lastSat).format('YYYY-MM-DD');

let lastSun = new Date();
lastSun.setDate(lastSun.getDate() - 7);
lastSun = dayjs(lastSun).format('YYYY-MM-DD');

const textOptions = {
    paragraphGap: 5,
    indent: 5,
    align: 'justify',
    columns: 1,
};

const textInRow = (doc, text1, text2, y) => {
    doc.lineJoin('miter')
        .rect(30, y, 500, 20)
        .stroke();

    doc.fillColor('black');

    doc.x = 30;
    doc.y = y + 5;
    doc.text(text1, textOptions);

    doc.x = 360;
    doc.y = y + 5;
    doc.text(text2, textOptions);

    return doc;
};

(async () => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const users = await User.aggregate([
            { $match: { receiveWeeklyReport: true } },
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
                    goals: {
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
                    uid: 1,
                    username: 1,
                    email: 1,
                    goals: { name: 1, streaksLastWeek: 1 }
                }
            },
        ]).exec();


        for (const { uid, username, email, goals } of users) {
            // console.log(goals)
            const pdfPath = __dirname + `/../public/pdf/weekly_report${uid}.pdf`;
            const doc = new PDFDocument();
            const writeStream = fs.createWriteStream(pdfPath);
            doc.pipe(writeStream);

            // set background image
            doc.image(__dirname + "/../public/img/report_background.png", 0, 0, { width: doc.page.width, height: doc.page.height });

            // set logo
            doc.image(__dirname + "/../public/img/logo.png", 20, 10, { width: 200 });

            doc.fontSize(13);

            doc.font('Helvetica-Bold').text(`User: ${username}`, 30, 130).moveDown();
            doc.text(`Week: ${lastSun} to ${lastSat}`, 30);

            let y = 190;
            textInRow(doc, 'Goal Name', `Streaks as of ${lastSat}`, y);
            y += 20;

            doc.font('Helvetica');

            for (const { name, streaksLastWeek } of goals) {
                textInRow(doc, name, streaksLastWeek, y);
                y += 20;
            }

            // vertical line in the middle
            doc.lineCap('butt')
                .moveTo(360, 190)
                .lineTo(360, y)
                .stroke();

            doc.end();

            writeStream.on('finish', () => {
                const message = `
                    <img src="cid:logo" width="200">
                    <p>Hello ${username},</p>
                    <p>Your weekly report is out! Check out your progress so far this week in <a href="http://localhost:3000/user">Habitracker</a>!</p>
                    <p>The chains of habit are too weak to be felt until they are too strong to be broken. ―Samuel Johnson</p>
                    <p>Keep up with your goals and track your habits today!</p>
                    <p>Want to set yourself a new challenge this week?</p>
                    <p>Do not hesitate and create your new habit in <a href='http://localhost:3000/user/goal/create'>Habitracker</a>!</p>
                    <p>Please send an email to habitracker.noreply@gmail.com if you have any queries.</p>
                `;

                sendEmail(email, "[Habitracker] Weekly Report", message, true, pdfPath, (err, info) => {
                    fs.unlink(pdfPath, (err) => {
                        if (err) {
                            console.error(err)
                        }
                    });
                });
            });
        }
    }
    catch (err) {
        console.error(err);
    }
})();
