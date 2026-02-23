// user db schema: username, passwordHash, displayName, and createdAt
// the displayName is created randomly

import mongoose from 'mongoose';

// dont need mongoose.connect here since we will connect in the database.js file
// wondering if we need pswdhash in db or not

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    passwordHash: {
        type: String,
        required: true
    },
    displayName: {
        type: String,
        required: true,
        unique: true, 
        trim: true
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
});

const User = mongoose.model('User', userSchema);

export default User;
