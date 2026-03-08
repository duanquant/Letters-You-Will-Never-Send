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

        const { title, body, recipientType, recipientLabel, tags, action } = req.body

        if (!title || !body) {
            return res.status(400).json({ 
                status: "error:",
                error: "Missing required fields"
            });
        }

        let postState = "posted";
        let finalVisibility = "public";

        if (action === "save") {
            postState = "draft";
            finalVisibility = "private";
        } else if (action === "post") {
            postState = "posted";
            finalVisibility = "public";
        } else {
            postState = "posted";
            finalVisibility = "public";
        }

        const letter = new req.models.Letter({
            authorId: authorId,
            recipientType: recipientType || "unsent",
            recipientLabel: recipientLabel || "",
            title: title,
            body: body,
            tags: tags || [],
            visibility: finalVisibility,
            status: "visible",
            postState,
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
        const filter = { visibility: "public", status: "visible", postState: "posted" }

        // sort for UI later?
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
            postState: letter.postState,
            createdAt: letter.createdAt,
            updatedAt: letter.updatedAt,
        }))

        return res.json(letterData)
    } catch (error) {
        res.status(500).json({"status": "error", "error": error})
    }
});

// Getting my posted letters
router.get("/myPosts", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                status: "error",
                error: "Unauthorized"
            })
        }

        const filter = {
            authorId: req.session.userId,
            postState: "posted",
            status: "visible",
            visibility: "public",
        }

        const letters = await req.models.Letter.find(filter);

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
            postState: letter.postState,
            createdAt: letter.createdAt,
            updatedAt: letter.updatedAt
        }))

        return res.json(letterData);
    } catch (error) {
        return res.status(500).json({ status: "error", error });
    }
});

// Getting my drafts
router.get("/myDrafts", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                status: "error",
                error: "Unauthorized"
            })
        }

        const filter = {
            authorId: req.session.userId,
            postState: "draft",
            status: "visible",
            visibility: "private",
        }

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
            postState: letter.postState,
            createdAt: letter.createdAt,
            updatedAt: letter.updatedAt,
        }))

        return res.json(letterData)
    } catch (error) {
        return res.status(500).json({ status: "error", error })
    }
});

// Editing a letter
router.patch("/edit", async (req, res) => {
    try {
        if(!req.session.userId) {
            return res.status(401).json({
                status: "error",
                error: "Unauthorized"
            })
        }

        const { letterId, title, body, recipientType, recipientLabel, tags } = req.body;
        if (!letterId) {
            return res.status(400).json({
                status: "error",
                error: "Missing letterId"
            })
        }

        const letter = await req.models.Letter.findById(letterId)
        if (!letter) {
            return res.status(404).json({
                status: "error",
                error: "Letter not found"
            })
        }
        if (String(letter.authorId) !== String(req.session.userId)) {
            return res.status(403).json({
                status: "error",
                error: "Forbidden"
            })
        }

        if (title !== undefined) {
            letter.title = title
        } 
        if (body !== undefined) {
            letter.body = body
        }
        if (recipientType !== undefined) {
            letter.recipientType = recipientType
        }
        if (recipientLabel !== undefined) {
            letter.recipientLabel = recipientLabel
        }
        if (tags !== undefined) {
            letter.tags = tags
        }
        letter.updatedAt = new Date();
        await letter.save();

        return res.json({
            status: "success"
        })

    } catch (error) {
        return res.status(500).json({ status: "error", error })
    }
});

// Deleting a letter
router.delete("/delete", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                status: "error",
                error: "Unauthorized"
            })
        }

        const { letterId } = req.body;
        const letter = await req.models.Letter.findById(letterId);
        if (!letter) {
            return res.status(404).json({
                status: "error",
                error: "Letter not found"
            })
        }
        if (String(letter.authorId) !== String(req.session.userId)) {
            return res.status(403).json({
                status: "error",
                error: "Forbidden"
            })
        }

        await req.models.Letter.findByIdAndDelete(letterId);

        return res.json({
            status: "success"
        })
        
    } catch (error) {
        return res.status(500).json({status: "error",error})
    }
});

// Publishing a draft letter
router.patch("/publish", async (req, res) => {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                status: "error",
                error: "Unauthorized"
            });
        }

        const { letterId } = req.body;
        if (!letterId) {
            return res.status(400).json({
                status: "error",
                error: "Missing letterId"
            });
        }

        const letter = await req.models.Letter.findById(letterId);
        if (!letter) {
            return res.status(404).json({
                status: "error",
                error: "Letter not found"
            });
        }
        if (String(letter.authorId) !== String(req.session.userId)) {
            return res.status(403).json({
                status: "error",
                error: "Forbidden"
            });
        }

        letter.postState = "posted";
        letter.visibility = "public";
        letter.updatedAt = new Date();

        await letter.save();

        return res.json({
            status: "success"
        });

    } catch (error) {
        return res.status(500).json({status: "error", error});
    }
});

export default router;
