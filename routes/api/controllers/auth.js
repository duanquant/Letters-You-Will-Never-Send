// auth routes
// POST /signup, POST /login, POST /logout, GET /me
// use authController fcts and auth middleware

import express from 'express';
import bcrypt from "bcrypt";

var router = express.Router();

router.post('/signup', async (req, res) => {

});

router.post('/login', async (req, res) => {
    const { username, password } = req.body;

    const user = await req.models.User.findOne({ username });
    if (!user) {
        return res.status(400).json({ error: "Invalid credentials" });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
        return res.status(400).json({ error: "Invalid credentials" });
    }
    
    req.session.userId = user._id;
    
    res.json({ _id: user._id, displayName: user.displayName });
});

router.post('/logout', async (req, res) => {
    req.session.destroy(err => {
        if (err) {
            return res.status(500).json({ error: "Failed to log out" });
        }
        res.clearCookie('connect.sid');
        res.json({ message: "Logged out successfully" });
    });
});

router.get('/me', async (req, res) => {

});

export default router;
