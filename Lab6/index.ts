import mongoose from "mongoose";
import TodosDao from "./dao";

export default function Lab6(app) {
  const dao = TodosDao();
  app.get("/lab6/status", (req, res) => {
    res.json({
      mongo: mongoose.connection.readyState === 1,
      note: process.env.DATABASE_CONNECTION_STRING
        ? "DATABASE_CONNECTION_STRING is configured."
        : "DATABASE_CONNECTION_STRING is not set.",
    });
  });
  app.get("/lab6/todos", async (req, res) => {
    const todos = req.query.completed === "true"
      ? await dao.findCompletedTodos()
      : await dao.findAllTodos();
    res.json(todos);
  });
  app.get("/lab6/todos/:todoId", async (req, res) => {
    const todo = await dao.findTodoById(req.params.todoId);
    if (!todo) {
      res.sendStatus(404);
      return;
    }
    res.json(todo);
  });
  app.post("/lab6/todos", async (req, res) => {
    const { title, completed } = req.body;
    if (typeof title !== "string" || !title.trim()) {
      res.status(400).json({ message: "A title is required." });
      return;
    }
    const todo = await dao.createTodo({ title, completed });
    res.json(todo);
  });
  app.put("/lab6/todos/:todoId", async (req, res) => {
    const { todoId } = req.params;
    const updates = { ...req.body };
    delete updates._id;
    const status = await dao.updateTodo(todoId, updates);
    if (!status.matchedCount) {
      res.sendStatus(404);
      return;
    }
    const todo = await dao.findTodoById(todoId);
    res.json(todo);
  });
  app.delete("/lab6/todos/:todoId", async (req, res) => {
    const status = await dao.deleteTodo(req.params.todoId);
    res.send(status);
  });
}
