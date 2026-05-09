import type { Request, Response } from "express";
import { academicService } from "../services/academicService.ts";

export const academicController = {
  async listDepartments(_req: Request, res: Response) {
    res.json(await academicService.listDepartments());
  },

  async createDepartment(req: Request, res: Response) {
    res.status(201).json(await academicService.createDepartment(req.authUser!, req.body));
  },

  async deleteDepartment(req: Request, res: Response) {
    await academicService.deleteDepartment(req.authUser!, req.params.id);
    res.status(204).send();
  },

  async listBatches(_req: Request, res: Response) {
    res.json(await academicService.listBatches());
  },

  async createBatch(req: Request, res: Response) {
    res.status(201).json(await academicService.createBatch(req.authUser!, req.body));
  },

  async deleteBatch(req: Request, res: Response) {
    await academicService.deleteBatch(req.authUser!, req.params.id);
    res.status(204).send();
  },

  async bulkUploadStudents(req: Request, res: Response) {
    const uploadedFile = (req as Request & { file?: { buffer: Buffer } }).file;
    if (!uploadedFile) { res.status(400).json({ error: "Excel file is required" }); return; }
    const { departmentId, batchId } = req.body;
    if (!departmentId || !batchId) { res.status(400).json({ error: "departmentId and batchId are required" }); return; }
    try {
      res.json(await academicService.bulkUploadStudents(req.authUser!, departmentId, batchId, uploadedFile.buffer));
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  },

  async deleteStudent(req: Request, res: Response) {
    await academicService.deleteStudent(req.authUser!, req.params.id);
    res.status(204).send();
  },

  async toggleStudentStatus(req: Request, res: Response) {
    res.json(await academicService.toggleStudentStatus(req.authUser!, req.params.id, req.body.status));
  },
};
