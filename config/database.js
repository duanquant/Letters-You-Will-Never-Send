import mongoose from "mongoose";
import Letter from "../models/Letter.js";
import Note from "../models/Note.js";
import User from "../models/User.js";

const uri = process.env.MONGODB_URI;

console.log("connecting to mongodb");
await mongoose.connect(uri);
console.log("successfully connected to mongodb!");

const models = { Letter, Note, User}

export default models
