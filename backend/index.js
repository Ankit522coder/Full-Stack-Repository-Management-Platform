const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");
const bodyParser = require("body-parser");
const http = require("http");
const { Server } = require("socket.io");
const mainRouter = require("./routes/main.router");


require("dotenv").config();

const yargs = require("yargs");
const { hideBin } = require("yargs/helpers");

const { initRepo } = require("./controllers/init");
const { addRepo } = require("./controllers/add");
const { commitRepo } = require("./controllers/commit");
const { pushRepo } = require("./controllers/push");
const { pullRepo } = require("./controllers/pull");
const { revertRepo } = require("./controllers/revert");

dotenv.config();

yargs(hideBin(process.argv))
  .command("start", "Starts a new Server ", {}, startServer)
  .command("init", "Initialise a new repository", {}, initRepo)
  .command(
    "add <file>",
    "Add a file to the repository",
    (yargs) => {
        yargs.positional("file", {
            describe: "File to add to the staging area",
            type: "string",
        });
    },
    (argv) => {
      addRepo(argv.file);
    }
  )
  .command(
    "commit <message>",
    "Commit the staged files",
    (yargs) => {
        yargs.positional("message", {
            describe: "Commit message",
            type: "string",
        });
    },
    (argv) => {
      commitRepo(argv.message);
    }
  )
  .command(
    "push",
    "Push changes to the remote repository",
    {},
    pushRepo
  )
  .command(
    "pull",
    "Pull changes from the remote repository",
    {},
    pullRepo
  )
  .command(
    "revert <commitID>",
    "Revert to a specific commit",
    (yargs) => {
        yargs.positional("commitID", {
            describe: "Commit ID to revert to",
            type: "string",
        });
    },
    (argv) => {
      revertRepo(argv.commitID);
    }
  )
  .demandCommand(1, "You need at least one command")
  .help().argv;


function startServer() {
  const app = express();
  const port = process.env.PORT || 3000;
  const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .concat("https://apna-github-frontend-0h8y.onrender.com")
    .filter((origin, index, origins) => origins.indexOf(origin) === index);

  app.use(bodyParser.json());
  app.use(express.json());

  const mongoURL = process.env.MONGO_URL;

  mongoose
    .connect(mongoURL)
    .then(() => console.log("MongoDB Connected!"))
    .catch((err) => console.error("Unable to connect : ", err)
  );

  app.use(cors({ origin: allowedOrigins }));

  app.use("/", mainRouter);

  let user = "test";
  const httpServer = http.createServer(app);
  const io= new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", (socket) => {
    socket.on("joinRoom", (userID) => {
      user = userID;
      console.log("=====");
      console.log( user );
      console.log("=====");
      socket.join(userID);
    });
  });

  const db = mongoose.connection;

  db.once("open", async () => {
    console.log("CRUD operations called");
    // CRUD operations
  });

  httpServer.listen(port, () => {
    console.log(`Server is running on PORT ${port}`);
  });
}