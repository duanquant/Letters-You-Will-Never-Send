import mongoose from "mongoose";
import Letter from "../models/Letter.js";
import Note from "../models/Note.js";
import User from "../models/User.js";

const uri = "mongodb+srv://group1_db_user:BJriuYBlVHB2K9pD@letters-youll-never-sen.kxh22za.mongodb.net/?appName=Letters-Youll-Never-Send"

console.log("connecting to mongodb");
await mongoose.connect(uri);
console.log("successfully connected to mongodb!");

const models = { Letter, Note, User}

export default models