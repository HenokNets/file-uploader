import prisma from "../db/prisma.js";

export async function getUploadForm(req, res, next) {
  const folderId = Number(req.params.id);

  try {
    const folder = await prisma.folder.findFirst({
      where: {
        id: folderId,
        userId: Number(req.user.id),
      },
    });

    if (!folder) {
      return res.redirect("/home");
    }

    return res.render("upload", { folder });
  } catch (error) {
    return next(error);
  }
}

export async function uploadFiles(req, res, next) {
  const folderId = Number(req.params.id);
  const files = req.files;

  if (!files?.length) {
    return res.status(400).send("No files uploaded");
  }

  try {
    const folder = await prisma.folder.findFirst({
      where: {
        id: folderId,
        userId: Number(req.user.id),
      },
    });

    if (!folder) {
      return res.status(404).send("Folder not found");
    }

    await Promise.all(
      files.map((file) =>
        prisma.file.create({
          data: {
            name: file.originalname,
            size: file.size,
            folderId,
            storageUrl: file.path,
          },
        })
      )
    );

    return res.redirect("/home");
  } catch (error) {
    return next(error);
  }
}