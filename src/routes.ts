import { Router, Request, Response } from "express";
import { getDb } from "./mongo";
import { ObjectId } from "mongodb";

const router = Router();
const coleccion = () => getDb().collection("Libros");

router.get("/", async (req: Request, res: Response) => {
  try {
    const libros = await coleccion().find().toArray();
    res.json(libros);
  } catch {
    res.status(500).json({ message: "Internal server error" });
  }
});

router.get("/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Not found" });
    }

    const libro = await coleccion().findOne({ _id: new ObjectId(id) });
    if (!libro) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json(libro);
  } catch {
    res.status(500).json({ message: "Internal server error" });
  }
});

router.post("/", async (req: Request, res: Response) => {
  try {
    const { title, author, pages } = req.body;

    
    if (
      typeof title !== "string" ||
      typeof author !== "string" ||
      typeof pages !== "number"
    ) {
      return res
        .status(400)
        .json({ message: "Invalid input body: title, author, pages are required" });
    }

    const now = new Date().toISOString();
    const newBook = { title, author, pages, createdAt: now, updatedAt: now };

    const result = await coleccion().insertOne(newBook);
    const libroCreado = await coleccion().findOne({ _id: result.insertedId });

    res.status(201).json(libroCreado);
  } catch {
    res.status(500).json({ message: "Internal server error" });
  }
});

router.put("/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Not found" });
    }

    const { title, author, pages } = req.body;

    // Validación básica
    if (
      typeof title !== "string" ||
      typeof author !== "string" ||
      typeof pages !== "number"
    ) {
      return res
        .status(400)
        .json({ message: "Invalid input body: title, author, pages are required" });
    }

    const updateData = { title, author, pages, updatedAt: new Date().toISOString() };

    const result = await coleccion().updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );

    if (result.matchedCount === 0) {
      return res.status(404).json({ message: "Not found" });
    }

    res.json({ _id: id, ...updateData });
  } catch {
    res.status(500).json({ message: "Internal server error" });
  }
});


router.delete("/:id", async (req: Request, res: Response) => {
  try {
    const id = req.params.id;

    if (!ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Not found" });
    }

    const result = await coleccion().deleteOne({ _id: new ObjectId(id) });

    if (result.deletedCount === 0) {
      return res.status(404).json({ message: "Not found" });
    }

    res.status(204).send(); // No content
  } catch {
    res.status(500).json({ message: "Internal server error" });
  }
});

export default router;
