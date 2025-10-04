const nodemailer = require('nodemailer');
const fs = require('fs');

const email = process.env.NODEMAILER_EMAIL;
const password = process.env.NODEMAILER_PASSWORD;

const transport = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
        user: email,
        pass: password,
    },
});

const sendEmail = (to, subject, html, embeddedImage, pdfPath, callback) => {
    const message = {
        from: email,
        to,
        subject,
        html
    }

    if (embeddedImage) {
        message.attachments = [{
            filename: 'logo.png',
            path: __dirname + '/public/img/logo.png',
            cid: 'logo' // same cid value as in the html img src
        }]
    }

    if (pdfPath) {
        message.attachments.push({
            filename: 'Weekly_Report.pdf',
            content: fs.createReadStream(pdfPath)
        })
    }

    transport.sendMail(message, callback);
}

module.exports = sendEmail;
