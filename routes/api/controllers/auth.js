import express from 'express';
import bcrypt from "bcrypt";

var router = express.Router();

// generate a server-side anonymous display name.
// adjective + noun + optional number
function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick(arr) {
  return arr[randomInt(0, arr.length - 1)];
}

async function generateUniqueDisplayName(UserModel) {
    const adjectives = [
        "Moonlit",
        "Gentle",
        "Brave",
        "Cozy",
        "Clever",
        "Quiet",
        "Sunny",
        "Misty",
        "Jade",
        "Crimson",
        "Silver",
        "Golden",
    ];
    const nouns = [
        "Pho",
        "Hotpot",
        "Kebab",
        "Noodle",
        "Dumpling",
        "Wonton",
        "Tofu",
        "Sushi",
        "Boba",
        "Udon",
        "Mochi",
        "Ramen",
        "Hotdog"
    ];

    for (let attempt = 0; attempt < 15; attempt++) {
        const base = `${pick(adjectives)}${pick(nouns)}`;
        const maybeNumber = Math.random() < 0.35 ? String(randomInt(10, 99)) : "";
        const displayName = `${base}${maybeNumber}`;

        const exists = await UserModel.exists({ displayName });
        if (!exists) return displayName;
    }

    // fallback if extremely unlucky
    return `User${Date.now()}`;
}

// POST /signup
router.post('/signup', async (req, res) => {
    try {
        const { username, password } = req.body;

        // basic validation
        if (!username || !password) {
            return res.status(400).json({ error: "username and password are required" });
        }
        if (typeof password !== "string" || password.length < 8) {
            return res.status(400).json({ error: "password must be at least 8 characters" });
        }

        const existing = await req.models.User.findOne({ username });
        if (existing) {
            return res.status(409).json({ error: "username is already taken" });
        }

        const passwordHash = await bcrypt.hash(password, 10);
        const displayName = await generateUniqueDisplayName(req.models.User);

        const user = await req.models.User.create({
            username,
            passwordHash,
            displayName,
            createdAt: new Date(),
        });
        
        // create session
        req.session.userId = user._id;

        return res.status(201).json({ _id: user._id, displayName: user.displayName });
    } catch (err) {
        // handle rare race conditions on unique fields
        if (err && err.code === 11000) {
            return res.status(409).json({ error: "username or displayName already exists" });
        }
        console.error("Signup error:", err);
        return res.status(500).json({ error: "signup failed" });
    }
});

// POST /login
router.post('/login', async (req, res) => {
    try {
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
    } catch (err) {
        console.error("Login error:", err);
        return res.status(500).json({ error: "login failed" });
    }
});

// POST /logout
router.post('/logout', async (req, res) => {
    try {
        req.session.destroy(err => {
        if (err) {
            return res.status(500).json({ error: "Failed to log out" });
        }
        res.clearCookie('connect.sid');
        res.json({ message: "Logged out successfully" });
        });
    } catch (err) {
        console.error("Logout error:", err);
        return res.status(500).json({ error: "logout failed" });
    }
});

// GET /me
router.get('/me', async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({ error: "not logged in" });
        }

        const user = await req.models.User.findById(req.session.userId).select("_id displayName");
        if (!user) {
            // session exists but user deleted... clean up
            req.session.destroy(() => {});
            return res.status(401).json({ error: "not logged in" });
        }

        return res.json({ _id: user._id, displayName: user.displayName });
    } catch (err) {
        console.error("Me error:", err);
        return res.status(500).json({ error: "failed to fetch current user" });
    }
});

export default router;
