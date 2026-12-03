import EnrollmentsDao from "./dao";
import CoursesDao from "../Courses/dao";
import UsersDao from "../Users/dao";

export default function EnrollmentRoutes(app) {
  const dao = EnrollmentsDao();
  const coursesDao = CoursesDao();
  const usersDao = UsersDao();

  const enrollUserInCourse = async (req, res) => {
    let { uid } = req.params;
    const { cid } = req.params;
    if (uid === "current") {
      uid = req.session["currentUser"]?._id;
      if (!uid) {
        res.sendStatus(401);
        return;
      }
    }
    if (!await coursesDao.findCourseById(cid) || !await usersDao.findUserById(uid)) {
      res.sendStatus(404);
      return;
    }
    const status = await dao.enrollUserInCourse(uid, cid);
    res.send(status);
  };
  const unenrollUserFromCourse = async (req, res) => {
    let { uid } = req.params;
    const { cid } = req.params;
    if (uid === "current") {
      uid = req.session["currentUser"]?._id;
      if (!uid) {
        res.sendStatus(401);
        return;
      }
    }
    const status = await dao.unenrollUserFromCourse(uid, cid);
    res.send(status);
  };

  app.post("/api/users/:uid/courses/:cid", enrollUserInCourse);
  app.delete("/api/users/:uid/courses/:cid", unenrollUserFromCourse);
}
