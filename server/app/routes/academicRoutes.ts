import { Router } from "express";
import multer from "multer";
import { academicController } from "../controllers/academicController.ts";
import { authGuard, requireRole } from "../middleware/auth.ts";
import { asyncHandler } from "../middleware/asyncHandler.ts";

const upload = multer({ storage: multer.memoryStorage() });

export function createAcademicRouter() {
  const router = Router();
  router.use(authGuard);
  router.use(requireRole("admin"));

  router.get("/admin/departments", asyncHandler(academicController.listDepartments));
  router.post("/admin/departments", asyncHandler(academicController.createDepartment));
  router.delete("/admin/departments/:id", asyncHandler(academicController.deleteDepartment));

  router.get("/admin/batches", asyncHandler(academicController.listBatches));
  router.post("/admin/batches", asyncHandler(academicController.createBatch));
  router.delete("/admin/batches/:id", asyncHandler(academicController.deleteBatch));

  router.post("/admin/students/upload", upload.single("file"), academicController.bulkUploadStudents);
  router.delete("/admin/students/:id", asyncHandler(academicController.deleteStudent));
  router.put("/admin/students/:id/status", asyncHandler(academicController.toggleStudentStatus));

  return router;
}
