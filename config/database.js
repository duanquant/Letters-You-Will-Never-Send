import mongoose, { model } from "mongoose";

const uri = "mongodb+srv://group1_db_user:BJriuYBlVHB2K9pD@letters-youll-never-sen.kxh22za.mongodb.net/?appName=Letters-Youll-Never-Send"
const models = {}

console.log("connecting to mongodb")
await mongoose.connect(uri)
console.log("successfully connected to mongodb!")
console.log("mongoose models created!")

export default models