const { validationResult } = require('express-validator');

const checkFormErrors = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array().map(error => ({
                name: error.param,
                msg: error.msg
            }))
        });
    }

    next();
}

module.exports = {
    checkFormErrors
};