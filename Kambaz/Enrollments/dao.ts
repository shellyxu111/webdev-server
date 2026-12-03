import model from "./model";

export default function EnrollmentsDao() {
  async function findCoursesForUser(userId) {
    const enrollments = await model.find({ user: userId }).populate("course");
    return enrollments.map((enrollment) => enrollment.course).filter(Boolean);
  }
  async function findUsersForCourse(courseId) {
    const enrollments = await model.find({ course: courseId }).populate("user");
    return enrollments.map((enrollment) => enrollment.user).filter(Boolean);
  }
  async function enrollUserInCourse(userId, courseId) {
    const existing = await model.findOne({ user: userId, course: courseId });
    if (existing) return existing;
    try {
      return await model.create({
        user: userId,
        course: courseId,
        _id: `${userId}-${courseId}`,
      });
    } catch (error) {
      if (error.code !== 11000) throw error;
      return model.findOne({ user: userId, course: courseId });
    }
  }
  function unenrollUserFromCourse(user, course) {
    return model.deleteOne({ user, course });
  }
  function unenrollAllUsersFromCourse(courseId) {
    return model.deleteMany({ course: courseId });
  }
  function unenrollUserFromAllCourses(userId) {
    return model.deleteMany({ user: userId });
  }
  return {
    findCoursesForUser, findUsersForCourse, enrollUserInCourse, unenrollUserFromCourse,
    unenrollAllUsersFromCourse, unenrollUserFromAllCourses,
  };
}
