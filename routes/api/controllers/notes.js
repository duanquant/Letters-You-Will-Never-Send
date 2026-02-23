// note routes
// GET /letters/:id/notes, POST /letters/:id/notes
// use noteController functions and auth middleware for creating notes
import express from 'express';
var router = express.Router();

// getting notes for given letter
router.get("/", async (req, res, next) => {
    try {
        const letterId = req.params.id
        const notes = await req.models.Note.find({
            letterId: letterId,
            status: "visible"
        })

        return res.json(notes)
    } catch (error) {
        res.status(500).json({"status": "error", "error": error})
    }
});

// Add a note to a given letter
router.post("/", async (req, res) => {
    try {
        if (!req.session.isAuthenticated || !req.session.account.userId) {
            return res.status(401).json({
                status: "error",
                error: "not logged in"
            })
        }

        const authorId = req.session.account.userId;
        const letterID = req.params.id;

        if (!req.body.body) {
            return res.status(400).json({ status: "error", error: "note body is required" })
        }

        const newNote = new req.models.Note({
            letterId: letterID,
            authorId: authorId,
            body: req.body.body,
            status: "visible",
            createdAt: new Date()
        })

        await newNote.save()

        return res.json({ status: "success" });
    } catch (error) {
        res.status(500).json({"status": "error", "error": error})
    }
});

export default router;