import express from 'express';
var router = express.Router({ mergeParams: true });

// Get notes for given letter
router.get("/", async (req, res, next) => {
    try {
        const letterId = req.params.id
        const notes = await req.models.Note.find({
            letterId: letterId,
            status: "visible"
        }).populate('authorId','displayName');

        const data = notes.map(n => ({
            id: n._id,
            body: n.body,
            author: n.authorId ? { displayName: n.authorId.displayName } : null,
            createdAt: n.createdAt,
        }));

        return res.json(data);
    } catch (error) {
        res.status(500).json({"status": "error", "error": error})
    }
});

// Add a note to a given letter
router.post("/", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                status: "error",
                error: "not logged in"
            });
        }

        const authorId = req.session.userId;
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
