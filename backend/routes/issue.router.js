const express = require("express");
const issueController = require("../controllers/issueController");

const issueRouter = express.Router();

issueRouter.get("/issues/all/:id", issueController.getAllIssues);
issueRouter.post("/issues", issueController.createIssue);
issueRouter.put("/issues/:id", issueController.updateIssueById);
issueRouter.delete("/issues/:id", issueController.deleteIssueById);
issueRouter.get("/issues/:id", issueController.getIssueById);

module.exports = issueRouter;