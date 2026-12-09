import { Router } from "express";
import { createFolder, deleteFolder, listFolders, openFolder, updateFolder } from "../controllers/folder.controller.js";

const router = Router();

function requireAuth(req, res, next) {
  if (!req.isAuthenticated()) {
    return res.redirect("/login");
  }
  return next();
}

router.get("/home", requireAuth, listFolders);
router.get("/folders/:id", requireAuth, openFolder);
router.post("/folders", requireAuth, createFolder);
router.post("/folders/:id/update", requireAuth, updateFolder);
router.post("/folders/:id/delete", requireAuth, deleteFolder);
router.put("/folders/:id", requireAuth, updateFolder);

export default router;