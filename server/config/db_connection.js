const path = require('path');

const dotenvPath = path.resolve(__dirname + '/../.env');
require('dotenv').config({ path: dotenvPath });

const mongoose = require('mongoose');

const uri = process.env.MONGODB_URI;
mongoose.connect(uri, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}, err => {
    if (err) {
        return console.error(err);
    }
    console.log("Connected to MongoDB");
});
