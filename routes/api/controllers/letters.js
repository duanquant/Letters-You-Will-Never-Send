// letter routes
// Routes: GET /, POST /, GET /:id, PATCH /:id, DELETE /:id
// use letterController fcts and auth middleware for protected routes
// may have to edit schema if we do not implement browse/search feature
import express from 'express';

var router = express.Router();

// Creating a letter
router.post('/', async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                status: "error",
                error: "Unauthorized"
            });
        }

        const authorId = req.session.userId;

        const { title, body, visibility, recipientType, recipientLabel, tags, status } = req.body

        if (!title || !body || !visibility) {
            return res.status(400).json({ 
                status: "error:",
                error: "Missing required fields"
            });
        }

        const letter = new req.models.Letter({
            authorId: authorId,
            recipientType: recipientType || "unsent",
            recipientLabel: recipientLabel || "",
            title: title,
            body: body,
            tags: tags || [],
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

// Getting public letters
router.get("/", async(req, res, next) => {
    try {
        const filter = { visibility: "public", status: "visible" }
        const letters = await req.models.Letter.find(filter)

        const letterData = letters.map((letter) => ({
            id: letter._id,
            authorId: letter.authorId,
            recipientType: letter.recipientType,
            recipientLabel: letter.recipientLabel,
            title: letter.title,
            body: letter.body,
            tags: letter.tags,
            visibility: letter.visibility,
            status: letter.status,
            createdAt: letter.createdAt,
            updatedAt: letter.updatedAt,
        }))

        return res.json(letterData)
    } catch (error) {
        res.status(500).json({"status": "error", "error": error})
    }
});

export default router;
