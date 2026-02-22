// letter routes
// Routes: GET /, POST /, GET /:id, PATCH /:id, DELETE /:id
// use letterController fcts and auth middleware for protected routes
import express from 'express';
import Letter from '../models/Letter.js';

var router = express.Router();

router.post('/', async (req, res) => {
    try {
        // auth things

        const { title, body, visibility, recipientType, recipientLabel, tags, status } = req.body

        if (!title || !body || !visibility) {
            return res.status(400).json({ 
                status: "error:",
                error: "Missing required fields"
            });
        }

        const letter = new req.models.Letter({
            authorId: null,
            recipientType: "",
            recipientLabel: "",
            title: title,
            body: body,
            tags: [],
            visibility: visibility,
            status: status,
            createdAt: new Date(),
            updatedAt: new Date()
        })

        await letter.save()
        
        return res.json({
            status: "success"
        })

    } catch (err) {
        console.log(`Error: ${err.message}`)
        return res.status(500).json({
            status: "error",
            error: err
        })
    }
})

export default router;