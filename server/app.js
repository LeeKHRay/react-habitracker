const express = require("express");
const app = express();
const jwt = require("jsonwebtoken");
const dayjs = require("dayjs");

require("dotenv").config();

const cookieParser = require("cookie-parser");
app.use(cookieParser());

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const cors = require("cors");
app.use(cors({
    origin: ["http://localhost:3000"],
    credentials: true
}));

require('./config/db_connection');

const User = require('./models/User');
const Activity = require('./models/Activity');

app.use('/avatar', express.static("public/avatar"));

app.use('/auth', require('./routes/authRouter'));
app.use('/users', require('./routes/userRouter'));
app.use('/admin', require('./routes/adminRouter'));

const PORT = process.env.PORT || 3001;
const server = app.listen(PORT, () => console.log(`Server listening on ${PORT}`));

const WebSocketServer = require("ws").Server;
const wss = new WebSocketServer({ noServer: true });

const clients = new Map();

wss.on("connection", (ws, req) => { // ws: socket object
    console.log("Websocket Connected");
    const { uid, username } = req.user;

    for (const [_, client] of clients) {
        client.send(JSON.stringify(["updateStatus", { username, online: true }]));
    }
    clients.set(username, ws);

    ws.on('message', async message => {
        const [event, data] = JSON.parse(message.toString());
        console.log(username, event, data);

        try {
            if (event === 'getUsers') {
                const users = await User.find({ username: { $ne: username } }).select("-_id uid username").exec();
                const res = users.reduce((obj, { uid, username }) => {
                    obj[username] = { uid, online: clients.has(username), hasDialogBox: false };
                    return obj;
                }, {});

                ws.send(JSON.stringify(["receiveUsers", res]));
            }
            else if (event === 'getMessages') {
                const { id, to } = data;
                const messages = await User.aggregate([
                    { $match: { $or: [{ username }, { username: to }] } },
                    { $unwind: "$messages" },
                    { $match: { "messages.to": { $in: [username, to] } } },
                    { $replaceRoot: { newRoot: "$messages" } },
                    { $sort: { time: -1 } }
                ]).exec();

                ws.send(JSON.stringify(["receiveMessages", { messages, id }]));
            }
            else if (event === 'sendMessage') {
                const { id, to, message: msg, time } = data;
                const message = { from: username, to, message: msg, time: dayjs(time).format('YYYY-MM-DD HH:mm:ss') };

                await User.updateOne({ username }, { $push: { messages: message } }).exec();

                ws.send(JSON.stringify(["receiveMessage", { message, id }]));
                clients.get(to)?.send(JSON.stringify(["receiveMessage", { message, id: uid }]));
            }
            else if (event === 'getActivities') {
                const { activities } = await User.findOne({ username }).populate({ path: "activities", select: "-_id aid name" }).select("-_id activities").exec();
                const res = activities.reduce((obj, { aid, name }) => {
                    obj[name] = { aid, hasDialogBox: false };
                    return obj;
                }, {});

                ws.send(JSON.stringify(["receiveActivities", res]));
            }
            else if (event === 'getGroupMessages') {
                const { id } = data;
                const messages = await Activity.aggregate([
                    { $match: { aid: id } },
                    { $unwind: "$messages" },
                    { $replaceRoot: { newRoot: "$messages" } },
                    { $sort: { time: -1 } }
                ]).exec();

                ws.send(JSON.stringify(["receiveGroupMessages", { messages, id }]));
            }
            else if (event === 'sendGroupMessage') {
                const { id, message: msg, time } = data;
                const message = { from: username, message: msg, time: dayjs(time).format('YYYY-MM-DD HH:mm:ss') };

                const { host, members } = await Activity.findOneAndUpdate({ aid: id }, { $push: { messages: message } })
                    .populate({ path: "members", select: "-_id username" })
                    .select("-_id host members")
                    .exec();

                const res = JSON.stringify(["receiveGroupMessage", { message, id }]);
                clients.get(host)?.send(res);
                for (const { username } of members) {
                    clients.get(username)?.send(res);
                }
            }
        }
        catch (err) {
            console.error(err);
        }
    });

    ws.on('close', e => {
        console.log('Connection closed');
        clients.delete(username);
        for (const [_, client] of clients) {
            console.log(_);
            client.send(JSON.stringify(["updateStatus", { username, online: false }]));
        }
    })

    ws.on('error', e => {
        console.error(e);
    })
});

server.on('upgrade', function (req, socket, head) {
    // parser cookie
    const cookieData = req.headers.cookie.split(';');
    const data = cookieData.reduce((data, token) => {
        const keyValue = token.split('=');
        data[keyValue[0].trim()] = keyValue[1].trim();
        return data;
    }, {});

    const token = data['token'];
    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET);

        if (payload.role !== "user") {
            socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
            socket.destroy();
        }

        req.user = payload;
        wss.handleUpgrade(req, socket, head, function (ws) {
            wss.emit('connection', ws, req);
        });
    }
    catch (err) {
        console.error(err);
        socket.write('HTTP/1.1 401 Unauthorized\r\n\r\n');
        socket.destroy();
    }
});
