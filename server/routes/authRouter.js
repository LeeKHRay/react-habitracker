const express = require("express");
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require("jsonwebtoken");
const { body } = require('express-validator');
const { checkFormErrors } = require("../middlewares");

const User = require('../models/User.js');

router.get('/', async (req, res) => {
    const token = req.cookies.token;
    if (!token) {
        return res.json({ auth: false });
    }

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        return res.json({ auth: true, user: payload });
    }
    catch (err) {
        console.error(err);
        return res.json({ auth: false });
    }
});

router.post('/login',
    body('usernameOrEmail').trim().notEmpty().withMessage("Please enter username/email"),
    body('password').trim().notEmpty().withMessage("Please enter password"),
    checkFormErrors,
    async (req, res) => {
        const { usernameOrEmail, password } = req.body;

        try {
            const user = await User.findOne({
                $or: [
                    { username: usernameOrEmail },
                    { email: usernameOrEmail },
                ]
            }).select('_id uid username password').exec();

            if (!user) {
                return res.status(401).send({ errors: [{ name: "all", msg: "Wrong username/email or password!" }] });
            }

            const isPwdCorrect = await bcrypt.compare(password, user.password);
            if (!isPwdCorrect) {
                return res.status(401).send({ errors: [{ name: "all", msg: "Wrong username/email or password!" }] });
            }

            const payload = {
                uid: user.uid,
                userID: user._id,
                username: user.username,
                role: "user"
            };

            // sign the token
            const token = jwt.sign(payload, process.env.JWT_SECRET);

            // httpOnly: the cookie is not available to client JavaScript
            res.cookie("token", token, {
                httpOnly: true
            })
                .json();
        }
        catch (err) {
            console.error(err);
            res.status(500).json({ err: "Internal Server Error" });
        }
    }
);

router.post("/admin-login",
    body('username').trim().notEmpty().withMessage("Please enter username"),
    body('password').trim().notEmpty().withMessage("Please enter password"),
    checkFormErrors,
    (req, res) => {
        const { username, password } = req.body;

        if (username !== "Admin" || password !== "csci3100") {
            return res.status(401).send({ errors: [{ name: "all", msg: "Wrong username or password!" }] });
        }

        const payload = {
            username,
            role: "admin"
        };

        // sign the token
        const token = jwt.sign(payload, process.env.JWT_SECRET);

        // httpOnly: the cookie cannot be accessed through the client-side script
        res.cookie("token", token, {
            httpOnly: true
        })
            .json();
    }
);

router.post("/logout", (req, res) => {
    // clear cookie
    res.cookie("token", "", {
        httpOnly: true,
        expires: new Date(0)
    }).send();
});

module.exports = router;
