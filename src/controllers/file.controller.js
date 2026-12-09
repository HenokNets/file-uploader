import prisma from "../db/prisma.js";
import supabase from "../config/supabase.js";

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
      files.map( async (file) => {
        const filePath = `${req.user.id}/${folderId}/${Date.now()}-${file.originalname}`;
        const { data, error } = await supabase.storage
        .from("uploads")
        .upload(filePath, file.buffer, {
            contentType: file.mimetype,
            upsert: false,
        });

        if (error) {
            throw error;
        }

        await prisma.file.create({
            data: {
                name: file.originalname,
                folderId,
                size: file.size,
                storageUrl: data.path
            }
        })
    }
      )
  );

    return res.redirect("/home");
  } catch (error) {
    return next(error);
  }
}