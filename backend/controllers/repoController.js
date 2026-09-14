const mongoose = require("mongoose");
const Repository = require("../models/repoModel");
const User = require("../models/userModel");
const Issue = require("../models/issueModel");





async function createRepository(req, res) {
    const { owner, name, issues, content, description, visibility } = req.body;


    try {
        if (!name || !name.trim()) {
            return res.status(400).json({ error: "Repository name is required!"});
        }
        if (!mongoose.Types.ObjectId.isValid(owner)){
            return res.status(400).json({ error: "Invalid User ID!"});
        }

        const newRepository = new Repository({
            name: name.trim(),
            description: description?.trim() || "",
            visibility: visibility !== false,
            owner,
            content: Array.isArray(content) ? content : [],
            issues: Array.isArray(issues) ? issues : [],
        });

        const result = await newRepository.save();
        
        res.status(201).json({ 
            message: "Repository created successfully!",
            repositoryID: result._id,
        });

    } catch (err) {
        console.error("Error during repository creation : ", err.message);
        res.status(500).send("Server error");
    }
};

async function getAllRepositories(req, res) {
    try {
        const repositories = await Repository.find({})
         .populate("owner")
         .populate("issues")
        ;

        res.json(repositories);

    } catch (err) {
        console.error("Error during fetching repositories : ", err.message);
        res.status(500).send("Server error");
    }
};

async function fetchRepositoryById(req, res) {
    const { id } = req.params;

    try {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({ error: "Invalid repository ID!" });
        }

        const repository = await Repository.findById(id)
            .populate("owner")
            .populate("issues")
        ;

        if (!repository) {
            return res.status(404).json({ error: "Repository not found!" });
        }

        res.json(repository);

    } catch (err) {
        console.error("Error during fetching repositories : ", err.message);
        res.status(500).send("Server error");
    }
};

async function fetchRepositoryByName(req, res) {
    const { name } = req.params;

    try {
        const repository = await Repository.findOne({ name })
            .populate("owner")
            .populate("issues")
        ;

        res.json(repository);

    } catch (err) {
        console.error("Error during fetching repositories : ", err.message);
        res.status(500).send("Server error");
    }
};

async function fetchRepositoriesForCurrentUser(req, res) {
    const userId = req.params.userID;

    try {
        const repositories = await Repository.find({ owner: userId });

        if (!repositories || repositories.length === 0) {
            return res.status(200).json({ message: "No repositories found for this user", repositories: [] });
        }

        res.json({ message: "User Repositories found!", repositories });

    } catch (err) {
        console.error("Error during fetching user repositories : ", err.message);
        res.status(500).send("Server error");
    }
};

async function updateRepositoryById(req, res) {
    const { id } = req.params;
    const { name, content, description, visibility } = req.body;

    try {
        const repository = await Repository.findById(id);

        if (!repository) {
            return res.status(404).json({ error: "Repository not found!" });
        }

        if (name !== undefined) {
            if (!name.trim()) {
                return res.status(400).json({ error: "Repository name cannot be empty!" });
            }
            repository.name = name.trim();
        }
        if (description !== undefined) repository.description = description.trim();
        if (visibility !== undefined) repository.visibility = Boolean(visibility);
        if (Array.isArray(content)) repository.content = content;

        const updatedRepository = await repository.save();

        res.json({ message: "Repository updated successfully!", repository: updatedRepository });

    }catch (err) {
        console.error("Error during updating repository : ", err.message);
        res.status(500).send("Server error");
    }
};

async function deleteRepositoryById(req, res) {
    const { id } = req.params;

    try {
        const repository = await Repository.findByIdAndDelete(id);

        if (!repository) {
            return res.status(404).json({ error: "Repository not found!" });
        }

        await Issue.deleteMany({ repository: id });

        res.json({ message: "Repository deleted successfully!" });

    } catch (err) {
        console.error("Error during deleting repository : ", err.message);
        res.status(500).send("Server error");
    }
};

async function toggleVisibilityById(req, res) {
     const { id } = req.params;

    try {
        const repository = await Repository.findById(id);

        if (!repository) {
            return res.status(404).json({ error: "Repository not found!" });
        }

        repository.visibility = !repository.visibility;

        const updatedRepository = await repository.save();

        res.json({ message: "Repository visibility toggled successfully!", repository: updatedRepository });

    }catch (err) {
        console.error("Error during toggling visibility : ", err.message);
        res.status(500).send("Server error");
    }
};

async function listRepositoryFiles(req, res) {
    try {
        const repository = await Repository.findById(req.params.id).select("files");
        if (!repository) return res.status(404).json({ error: "Repository not found!" });
        res.json(repository.files || []);
    } catch (err) {
        console.error("Error during fetching repository files: ", err.message);
        res.status(500).json({ error: "Server error" });
    }
}

async function addRepositoryFile(req, res) {
    const { name, content = "", type = "text" } = req.body;
    const normalizedName = typeof name === "string" ? name.trim() : "";

    if (!normalizedName) return res.status(400).json({ error: "File name is required!" });
    if (normalizedName.includes("..") || normalizedName.startsWith("/")) {
        return res.status(400).json({ error: "File path is invalid!" });
    }
    if (typeof content !== "string") return res.status(400).json({ error: "File content must be text!" });

    try {
        const repository = await Repository.findById(req.params.id);
        if (!repository) return res.status(404).json({ error: "Repository not found!" });
        const existingFile = (repository.files || []).find((file) => file.path === normalizedName);
        if (existingFile) return res.status(409).json({ error: "A file with this name already exists!" });

        repository.files.push({ name: normalizedName.split("/").pop(), path: normalizedName, content, type });
        await repository.save();
        res.status(201).json({ message: "File added successfully!", file: repository.files[repository.files.length - 1] });
    } catch (err) {
        console.error("Error during adding repository file: ", err.message);
        res.status(500).json({ error: "Server error" });
    }
}




module.exports = {
    createRepository,
    getAllRepositories,
    fetchRepositoryById,
    fetchRepositoryByName,
    fetchRepositoriesForCurrentUser,
    updateRepositoryById,
    deleteRepositoryById,
    toggleVisibilityById,
    listRepositoryFiles,
    addRepositoryFile
};
