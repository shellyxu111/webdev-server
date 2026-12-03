import ModulesDao from "./dao";
export default function ModuleRoutes(app) {
  const dao = ModulesDao();
  const findModulesForCourse = async (req, res) => {
    const { courseId } = req.params;
    const modules = await dao.findModulesForCourse(courseId);
    res.json(modules);
  };
  app.get("/api/courses/:courseId/modules", findModulesForCourse);

  const createModuleForCourse = async (req, res) => {
    const { courseId } = req.params;
    const created = await dao.createModule({
      ...req.body,
      course: courseId,
    });
    res.json(created);
  };
  app.post("/api/courses/:courseId/modules", createModuleForCourse);

  const deleteModule = async (req, res) => {
    const status = await dao.deleteModule(req.params.moduleId);
    res.send(status);
  };
  app.delete("/api/modules/:moduleId", deleteModule);

  const updateModule = async (req, res) => {
    const { moduleId } = req.params;
    const moduleUpdates = { ...req.body };
    delete moduleUpdates._id;
    delete moduleUpdates.course;
    const status = await dao.updateModule(moduleId, moduleUpdates);
    res.send(status);
  };
  app.put("/api/modules/:moduleId", updateModule);

  const findModuleById = async (req, res) => {
    const courseModule = await dao.findModuleById(req.params.moduleId);
    res.json(courseModule);
  };
  app.get("/api/modules/:moduleId", findModuleById);
}
