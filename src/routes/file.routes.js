import { Router } from "express";
import { deleteFile, downloadFile, getUploadForm, handleUploadError, uploadFiles } from "../controllers/file.controller.js";
import multer from "multer";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 50 * 1024 * 1024,
  },
});
const router = Router();

function requireAuth(req, res, next) {
  if (!req.isAuthenticated()) {
    return res.redirect("/login");
  }
  return next();
}

router.get("/folders/:id/upload", requireAuth, getUploadForm);
router.post(
  "/folders/:id/files",
  requireAuth,
  upload.array("files", 10),
  uploadFiles,
  handleUploadError,
);

router.get("/file/:id/download", requireAuth, downloadFile);
router.delete("/file/:id", requireAuth, deleteFile);

export default router;
