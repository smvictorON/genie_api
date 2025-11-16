import './load-envs.js'

import express from "express";
import cors from "cors";
import chatRouter from "./src/routes/chatRouter.js";

const port = process.env.API_PORT;
const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/chat", chatRouter);

app.listen(port, () => {
  console.log(`API running on ${port}!`);
});
