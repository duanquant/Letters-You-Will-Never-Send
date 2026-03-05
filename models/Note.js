// note db schema: letterId, authorId, body, status, createdAt
import mongoose from 'mongoose';

const STATUS = ["visible", "flagged", "hidden"];

const noteSchema = new mongoose.Schema({
    letterId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Letter",
        required: true
    },
    authorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    body: {
        type: String,
        required: true,
    },
    status: {
        type: String,
        enum: STATUS
    },
    createdAt: Date,
})

const Note = mongoose.model('Note', noteSchema);

export default Note;