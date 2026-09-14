const mongoose = require("mongoose");
const { Schema } = mongoose;

const RepositorySchema = new Schema({
    name: {
        type: String,
        required: true,
        unique: true,
    },
    description: {
        type: String,
    },
    content: [
        {
            type: String,
        }
    ],
    files: [
        {
            name: { type: String, required: true },
            path: { type: String, required: true },
            content: { type: String, default: "" },
            type: { type: String, default: "text" },
            updatedAt: { type: Date, default: Date.now },
        }
    ],
    visibility: {
        type: Boolean,
    },
    owner: {
        type: Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    issues: [
        {
            type: Schema.Types.ObjectId,
            ref: "Issue",
        }
    ],
},
{
    timestamps: true,
}
);

const Repository = mongoose.model("Repository", RepositorySchema);
module.exports = Repository;
