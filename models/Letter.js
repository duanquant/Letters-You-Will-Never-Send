import mongoose from 'mongoose';

const VISIBILITY = ["public", "private"];
const STATUS = ["visible", "flagged", "hidden"];
const RECIPIENT_TYPES = ["person", "past_self", "future_self", "unsent"];

const letterSchema = new mongoose.Schema({
    authorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref:"User"
    },
    recipientType: {
        type: String,
        enum: RECIPIENT_TYPES
    },
    recipientLabel: String,
    title: String,
    body: String,
    tags: [String],
    visibility: {
        type: String,
        enum: VISIBILITY
    },
    status: {
        type: String,
        enum: STATUS
    },
    createdAt: Date,
    updatedAt: Date
})

const Letter = mongoose.model('Letter', letterSchema);

export default Letter;