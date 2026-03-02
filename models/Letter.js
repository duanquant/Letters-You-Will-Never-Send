import mongoose from 'mongoose';

const POST_STATES = ["draft", "posted"];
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
        enum: VISIBILITY,
        default: "public"
    },
    status: {
        type: String,
        enum: STATUS,
        default: "visible"
    },
    postState: {
        type: String,
        enum: POST_STATES,
        default: "posted"
    },
    createdAt: Date,
    updatedAt: Date
})

const Letter = mongoose.model('Letter', letterSchema);

export default Letter;