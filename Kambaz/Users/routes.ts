import UsersDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";

export default function UserRoutes(app) {
  const dao = UsersDao();
  const enrollmentsDao = EnrollmentsDao();

  const signup = async (req, res) => {
    const { username, password } = req.body;
    if (typeof username !== "string" || !username.trim() ||
        typeof password !== "string" || !password) {
      res.status(400).json({ message: "Username and password are required" });
      return;
    }
    const existing = await dao.findUserByUsername(username);
    if (existing) {
      res.status(400).json({ message: "Username already taken" });
      return;
    }
    try {
      const created = await dao.createUser({ ...req.body, role: "STUDENT" });
      const currentUser = await dao.findUserById(created._id);
      req.session["currentUser"] = currentUser;
      res.json(currentUser);
    } catch (error) {
      if (error.code !== 11000) throw error;
      res.status(400).json({ message: "Username already taken" });
    }
  };

  const signin = async (req, res) => {
    const { username, password } = req.body;
    const currentUser = typeof username === "string" && typeof password === "string"
      ? await dao.findUserByCredentials(username, password)
      : null;
    if (!currentUser) {
      res.status(401).json({ message: "Unable to login. Try again later." });
      return;
    }
    req.session["currentUser"] = currentUser;
    res.json(currentUser);
  };

  const profile = async (req, res) => {
    const currentUser = req.session["currentUser"];
    const user = currentUser && await dao.findUserById(currentUser._id);
    if (!user) {
      res.sendStatus(401);
      return;
    }
    res.json(user);
  };

  const signout = (req, res) => {
    req.session.destroy(() => {
      res.sendStatus(200);
    });
  };

  const findAllUsers = async (req, res) => {
    const { role, name } = req.query;
    if (typeof role === "string" && role) {
      const users = await dao.findUsersByRole(role);
      res.json(users);
      return;
    }
    if (typeof name === "string" && name) {
      const users = await dao.findUsersByPartialName(name);
      res.json(users);
      return;
    }
    const users = await dao.findAllUsers();
    res.json(users);
  };

  const findUserById = async (req, res) => {
    const user = await dao.findUserById(req.params.userId);
    res.json(user);
  };

  const createUser = async (req, res) => {
    const created = await dao.createUser(req.body);
    const user = await dao.findUserById(created._id);
    res.json(user);
  };

  const updateUser = async (req, res) => {
    const { userId } = req.params;
    const userUpdates = { ...req.body };
    delete userUpdates._id;
    if (!userUpdates.password) delete userUpdates.password;
    await dao.updateUser(userId, userUpdates);
    const user = await dao.findUserById(userId);
    if (!user) {
      res.sendStatus(404);
      return;
    }
    if (req.session["currentUser"]?._id === userId) {
      req.session["currentUser"] = user;
    }
    res.json(user);
  };

  const deleteUser = async (req, res) => {
    const { userId } = req.params;
    await enrollmentsDao.unenrollUserFromAllCourses(userId);
    const status = await dao.deleteUser(userId);
    res.json(status);
  };

  app.get("/api/users", findAllUsers);
  app.post("/api/users", createUser);
  app.post("/api/users/signup", signup);
  app.post("/api/users/signin", signin);
  app.post("/api/users/signout", signout);
  app.get("/api/users/profile", profile);
  app.get("/api/users/:userId", findUserById);
  app.put("/api/users/:userId", updateUser);
  app.delete("/api/users/:userId", deleteUser);
}
