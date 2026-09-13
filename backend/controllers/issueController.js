const mongoose = require("mongoose");
const Repository = require("../models/repoModel");
const User = require("../models/userModel");
const Issue = require("../models/issueModel");




async function createIssue(req, res) {
    const { title, description } = req.body;
    const { id } = req.params;

    try {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid repository ID!" });
        }
        if (!title?.trim()) {
            return res.status(400).json({ message: "Issue title is required!" });
        }

        const repository = await Repository.findById(id);
        if (!repository) {
            return res.status(404).json({ message: "Repository not found!" });
        }

        const issue = new Issue({
            title: title.trim(),
            description: description?.trim() || "",
            repository: id,
        });

        await issue.save();
        await Repository.findByIdAndUpdate(id, { $push: { issues: issue._id } });
        res.status(201).json(issue);
    } catch (error) {
        console.error("Error during issue creation: ", error.message);
        res.status(500).send("Server error");
    }
}

async function updateIssueById(req, res) {
     const { id } = req.params;
    const { title, description, status } = req.body;



    try {
       
        const issue = await Issue.findById(id);

        if (!issue) {
            return res.status(404).json({ message: "Issue not found!" });
        }

        if (title !== undefined) issue.title = title.trim();
        if (description !== undefined) issue.description = description.trim();
        if (status !== undefined) issue.status = status;

        await issue.save();

        res.json({ message: "Issue updated successfully", issue });
    } catch (error) {
        console.error("Error during issue updation: ", error.message); 
        res.status(500).send("Server error");
    }
};

async function deleteIssueById(req, res) {
    const { id } = req.params;
    try {

        const issue = await Issue.findByIdAndDelete(id);

        if (!issue) {
            return res.status(404).json({ message: "Issue not found!" });
        }

        await Repository.findByIdAndUpdate(issue.repository, { $pull: { issues: issue._id } });

        res.json({ message: "Issue deleted successfully" });
    } catch (error) {
        console.error("Error during issue deletion: ", error.message);
        res.status(500).send("Server error");
    }
};

async function getAllIssues(req, res) {
    const { id } = req.params;
    try {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ message: "Invalid repository ID!" });
        }
        const issues = await Issue.find({ repository: id});
        if (!issues) {
            return res.status(404).json({ message: "Issue not found!" });
        }
        res.status(200).json(issues || []);
    } catch (error) {
        console.error("Error during issue fetching : ", error.message);
        res.status(500).send("Server error");
    }
};

async function getIssueById(req, res) {
    const { id } = req.params;
    try {
        const issue = await Issue.findById(id);

        if (!issue) {
            return res.status(404).json({ message: "Issue not found!" });
        }

        res.json(issue);
    } catch (error) {
        console.error("Error during issue fetching : ", error.message);
        res.status(500).send("Server error");
    }
};



module.exports = {
    createIssue,
    updateIssueById,
    deleteIssueById,
    getAllIssues,
    getIssueById
};