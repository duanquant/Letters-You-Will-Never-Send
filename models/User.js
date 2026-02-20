// user db schema: username, password, displayName, and createdAt
// the displayName is created randomly

import mongoose from 'mongoose';

// dont need mongoose.connect here since we will connect in the database.js file

const userSchema = new mongoose.Schema({
    username: String,
    password: String,
    displayName: String,
    createdAt: Date
});

const User = mongoose.model('User', userSchema);

export default User;
