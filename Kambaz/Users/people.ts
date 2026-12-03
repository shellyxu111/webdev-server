import UsersDao from "./dao";
import EnrollmentsDao from "../Enrollments/dao";

export default function PeopleRoutes(app) {
  const users = UsersDao();
  const enrollments = EnrollmentsDao();
  const canManage = (req) => {
    const role = req.session["currentUser"]?.role;
    return role === "FACULTY" || role === "ADMIN";
  };
  const list = async (req, res) => {
    const { courseId } = req.params;
    res.json(await enrollments.findUsersForCourse(courseId));
  };
  const create = async (req, res) => {
    if (!canManage(req)) {
      res.sendStatus(403);
      return;
    }
    const created = await users.createUser({
      ...req.body,
      username: req.body.username || `newuser${Date.now()}`,
      password: req.body.password || "password123",
    });
    try {
      await enrollments.enrollUserInCourse(created._id, req.params.courseId);
    } catch (error) {
      await users.deleteUser(created._id);
      throw error;
    }
    const user = await users.findUserById(created._id);
    res.json(user);
  };
  const update = async (req, res) => {
    if (!canManage(req)) {
      res.sendStatus(403);
      return;
    }
    const { userId } = req.params;
    const updates = { ...req.body };
    delete updates._id;
    delete updates.password;
    const status = await users.updateUser(userId, updates);
    if (!status.matchedCount) {
      res.sendStatus(404);
      return;
    }
    const user = await users.findUserById(userId);
    res.json(user);
  };
  const remove = async (req, res) => {
    if (!canManage(req)) {
      res.sendStatus(403);
      return;
    }
    const { userId } = req.params;
    await enrollments.unenrollUserFromAllCourses(userId);
    await users.deleteUser(userId);
    res.sendStatus(200);
  };
  app.get("/api/courses/:courseId/people", list);
  app.post("/api/courses/:courseId/people", create);
  app.put("/api/courses/:courseId/people/:userId", update);
  app.delete("/api/courses/:courseId/people/:userId", remove);
}
