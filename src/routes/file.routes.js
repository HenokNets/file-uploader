import { Router } from "express";
import { getUploadForm, uploadFiles } from "../controllers/file.controller.js";
import multer from "multer";

const upload = multer({ dest: "uploads/" });
const router = Router();

function requireAuth(req, res, next) {
  if (!req.isAuthenticated()) {
    return res.redirect("/login");
  }
  return next();
}

router.get('/folders/:id/upload', requireAuth, getUploadForm);
router.post('/folders/:id/files', requireAuth, upload.array('files', 10), uploadFiles);

export default router;