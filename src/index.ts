import express from "express";
import {connectMongoDB} from "./mongo";
import routerLibro from "./routes";
import dotenv from "dotenv";

dotenv.config();

connectMongoDB();

const app = express();
app.use(express.json());
app.use("/api/Books", routerLibro);
app.listen(3000, () => console.log("El API ha comenzado"));