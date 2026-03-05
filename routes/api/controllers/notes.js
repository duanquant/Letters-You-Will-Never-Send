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
            authorId: n.authorId?._id || n.authorId,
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

// Delete a note
router.delete("/delete", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({ status: "error", error: "Unauthorized" });
        }

        const letterId = req.params.id;
        const { noteId } = req.body;

        if (!noteId) {
            return res.status(400).json({ status: "error", error: "Missing noteId" });
        }

        const note = await req.models.Note.findById(noteId);

        if (!note) {
            return res.status(404).json({ status: "error", error: "Note not found" });
        }

        if (String(note.letterId) !== String(letterId)) {
            return res.status(403).json({ status: "error", error: "Forbidden" });
        }

        if (String(note.authorId) !== String(req.session.userId)) {
            return res.status(403).json({ status: "error", error: "Forbidden" });
        }

        await req.models.Note.findByIdAndDelete(noteId);

        return res.json({ status: "success" });
    } catch (error) {
        return res.status(500).json({ status: "error", error });
    }
});

export default router;
