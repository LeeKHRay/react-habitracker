const express = require("express");
const router = express.Router();
const bcrypt = require('bcrypt');
const crypto = require('crypto');
const jwt = require("jsonwebtoken");
const path = require("path");
const multer = require('multer')
const { body } = require('express-validator');

const { checkFormErrors } = require("../middlewares");
const sendEmail = require("../email");

const User = require('../models/User');
const PasswordResetToken = require('../models/PasswordResetToken');

const upload = multer({
    storage: multer.diskStorage({
        destination: (req, file, cb) => {
            cb(null, __dirname + "/../public/avatar");
        },
        filename: (req, file, cb) => {
            cb(null, `avatar_${req.params.uid}${path.extname(file.originalname)}`)
        }
    }),
    fileFilter: (req, file, cb) => {
        if (!file.originalname.match(/\.(jpg|jpeg|png)$/)) {
            cb(new Error('Please choose a jpg/jpeg/png image'));
        }
        cb(null, true);
    },
    limit: {
        fileSize: 0.5 * 1024 * 1024 // file size limit: 0.5MB
    },
});

router.post('/signup',
    body('username').trim().notEmpty().withMessage("Please enter your username.")
        .matches(/^[a-zA-Z0-9]+$/).withMessage("Your username should only contains numbers and letters."),
    body('email').trim().isEmail().withMessage("Invalid email address.").normalizeEmail({ gmail_remove_dots: false }),
    body('password').trim().isLength({ min: 4 }).withMessage("Your password should have at least 4 characters."),
    body("confirmPassword").trim().custom((value, { req }) => {
        if (value !== req.body.password) {
            throw new Error("Please enter the same password twice.");
        }
        return true;
    }),
    checkFormErrors,
    async (req, res) => {
        const { username, email, password } = req.body;

        try {
            const user = await User.findOne({}).sort({ uid: -1 }).select("uid").exec();
            const hashedPassword = await bcrypt.hash(password, 10);

            await User.create({
                uid: user ? user.uid + 1 : 1,
                username,
                password: hashedPassword,
                email,
                goals: [],
                activities: []
            });

            res.send({ msg: "Sign up successfully!" });
        }
        catch (err) {
            console.error(err);
            if (err.code === 11000) {
                res.status(409).send({ errors: [{ name: "username", msg: "An account with this username already exists!" }] });
            }
            else {
                res.status(500).send({ error: "Internal Server Error" });
            }
        }
    }
);

router.post('/forgot-password',
    body('email').trim().notEmpty().withMessage("Please enter your email")
        .isEmail().withMessage("Invalid email address").normalizeEmail({ gmail_remove_dots: false }),
    checkFormErrors,
    async (req, res) => {
        const { email } = req.body;

        try {
            const user = await User.findOne({ email }).select("-_id uid").exec();
            if (!user) {
                return res.status(409).send({ errors: [{ name: "email", msg: "The email is not registered!" }] });
            }

            // make sure no existing token of the same user in database
            await PasswordResetToken.deleteOne({ uid: user.uid }).exec();

            const token = crypto.randomBytes(32).toString("hex");
            await PasswordResetToken.create({
                uid: user.uid,
                token,
            });
            const url = `http://localhost:3000/reset-password/${user.uid}/${token}`;
            const message = `
                <p>We received a password reset request. The link to reset your password is below. If you did not make this request, you can ignore this email or let us know.</p>
                <p>The password reset is only valid for 30 minutes.</p>
                <p>Here is your password reset link: </p>
                <p><a href='${url}'>${url}</a></p>
                <p>Please send an email to habitracker.noreply@gmail.com if you have any queries.</p>
            `;
            sendEmail(email, '[Habitracker] Reset Your Password', message);

            res.send({ msg: "The email has been sent" });
        }
        catch (err) {
            console.error(err);
            res.status(500).send({ error: "Internal Server Error" });
        }
    }
);

router.get('/reset-password/:uid/:token', async (req, res) => {
    const { uid, token } = req.params;

    try {
        const user = await User.findOne({ uid }).exec();
        if (!user) {
            return res.status(400).send({ isValid: false });
        }

        // check if token exists or expired
        const pwdResetToken = await PasswordResetToken.findOne({ uid, token }).exec();
        if (!pwdResetToken) {
            return res.status(400).send({ isValid: false });
        }

        res.send({ isValid: true });
    } catch (err) {
        console.error(err);
        res.status(500).send({ error: "Internal Server Error" });
    }
});

router.post('/reset-password/:uid/:token',
    body('password').trim().isLength({ min: 4 }).withMessage("Your password should have at least 4 characters."),
    body("confirmPassword").trim().custom((value, { req }) => {
        if (value !== req.body.password) {
            throw new Error("Please enter the same password twice.");
        }
        return true;
    }),
    checkFormErrors,
    async (req, res) => {
        const { uid, token } = req.params;
        const { password } = req.body;

        try {
            // check if token exists or expired
            const pwdResetToken = await PasswordResetToken.findOne({ uid, token }).exec();
            if (!pwdResetToken) {
                return res.status(400).send({ errors: [{ name: "expired", msg: "You need to re-submit your reset request" }] });
            }

            const hashedPassword = await bcrypt.hash(password, 10);
            await User.updateOne({ uid }, { password: hashedPassword }).exec();
            await PasswordResetToken.deleteOne({ uid, token }).exec();

            res.send({ msg: "Your password has been reset" });
        }
        catch (err) {
            console.error(err);
            res.status(500).send({ error: "Internal Server Error" });
        }
    }
);

router.use((req, res, next) => {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ msg: "Unauthorized" });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);

        if (payload.role !== "user") {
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

router.use('/goals', require('./goalRouter'));
router.use('/activities', require('./activityRouter'));

// update user password
router.patch('/password',
    body('password').trim().notEmpty().withMessage("Please enter the current password."),
    body('newPassword').trim().isLength({ min: 4 }).withMessage("Your new password should have at least 4 characters."),
    body("confirmPassword").trim().custom((value, { req }) => {
        if (value !== req.body.newPassword) {
            throw new Error("Please enter the same password twice.");
        }
        return true;
    }),
    checkFormErrors,
    async (req, res) => {
        const { username } = req.user;
        const { password, newPassword } = req.body;

        try {
            const user = await User.findOne({ username }).select("-_id password");
            const isPwdCorrect = await bcrypt.compare(password, user.password);

            if (!isPwdCorrect) {
                return res.status(401).send({ errors: [{ name: "password", msg: "Wrong current password!" }] });
            }

            const hashedPassword = await bcrypt.hash(newPassword, 10);
            await User.updateOne({ username }, { password: hashedPassword }).exec();

            res.json({ msg: "Your password is changed" });
        }
        catch (err) {
            console.error(err);
            res.status(500).json({ err: "Internal Server Error" });
        }
    }
);

// get user settings
router.get('/settings', async (req, res) => {
    const { uid, username } = req.user;
    try {
        const user = await User.findOne({ username }).select("-_id receiveDailyReminder receiveWeeklyReport").exec();

        res.json(user);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

// update user settings
router.patch('/settings', async (req, res) => {
    const { uid, username } = req.user;
    try {
        await User.updateOne({ username }, req.body).exec();

        res.json({ msg: "Settings saved" });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

// get users' score
router.get('/score', async (req, res) => {
    try {
        const users = await User.find().sort({ score: -1 }).select("-_id uid username score").exec();

        res.json(users);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

// get user profile
router.get('/:uid', async (req, res) => {
    const { uid: selfUid } = req.user;
    const { uid } = req.params;

    try {
        const user = await User.findOne({ uid }).select("-_id username email firstName lastName welcomeMessage avatar").exec();
        res.json({ user, isSelfProfile: selfUid == uid });
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ err: "Internal Server Error" });
    }
});

// update user profile
router.patch('/:uid',
    (req, res, next) => {
        upload.single('avatar')(req, res, err => {
            if (err) {
                console.error(err);
                return res.status(400).json({ errors: [{ name: 'avatar', msg: err.message }] });
            }

            next();
        });
    },
    async (req, res) => {
        const { uid: selfUid } = req.user;
        const { uid } = req.params;
        const { avatar, ...userDetails } = req.body;

        try {
            if (req.file) {
                userDetails.avatar = req.file.filename;
            }
            await User.updateOne({ uid }, { ...userDetails }).exec();

            res.json({ isSelfProfile: selfUid == uid });
        }
        catch (err) {
            console.error(err);
            res.status(500).json({ err: "Internal Server Error" });
        }
    }
);

module.exports = router;