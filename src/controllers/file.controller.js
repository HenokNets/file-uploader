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

    return res.redirect(`/folders/${folderId}`);
  } catch (error) {
    return next(error);
  }
}


export async function downloadFile(req, res, next) {
  try {
    const fileId = Number(req.params.id);

    if (!Number.isInteger(fileId) || fileId <= 0) {
      return res.status(400).json({
        message: 'Invalid file ID'
      });
    }

    const file = await prisma.file.findUnique({
      where: { id: fileId }
    });

    if (!file) {
      return res.status(404).json({
        message: 'File not found'
      });
    }

    const folder = await prisma.folder.findUnique({
      where: { id: file.folderId }
    });

    if (!folder) {
      return res.status(404).json({
        message: 'Folder not found'
      });
    }

    if (folder.userId !== req.user.id) {
      return res.status(403).json({
        message: 'You are not authorized to download this file'
      });
    }

    const { data, error } = await supabase.storage
      .from('uploads')
      .createSignedUrl(file.storageUrl, 60, {
        download: file.name
      });

    if (error) {
      console.error('Supabase download error:', error);

      return res.status(500).json({
        message: 'Failed to generate download link'
      });
    }

    return res.redirect(data.signedUrl);

  } catch (error) {
    next(error);
  }
}


export async function deleteFile(req, res, next) {
  try {
    const fileId = Number(req.params.id);

    const file = await prisma.file.findUnique({
      where: { id: fileId }
    });

    if (!file) {
      return res.status(404).json({
        message: 'File not found'
      });
    }

    const folder = await prisma.folder.findUnique({
      where: { id: file.folderId }
    });

    if (!folder || folder.userId !== req.user.id) {
      return res.status(403).json({
        message: 'Unauthorized'
      });
    }

    const { data, error } = await supabase.storage
      .from('uploads')
      .remove([file.storageUrl]);

    if (error) throw error;

    await prisma.file.delete({
      where: { id: fileId }
    });

    return res.status(200).json({
      message: 'File deleted successfully'
    });

  } catch (error) {
    next(error);
  }
}

export async function handleUploadError(error, req, res, next) {
  if (error?.code === "LIMIT_FILE_SIZE") {
    const folderId = Number(req.params.id);
    const folder = await prisma.folder.findFirst({
      where: { id: folderId, userId: Number(req.user.id) },
    });

    if (!folder) return res.redirect("/home");

    return res.status(400).render("upload", {
      folder,
      error: "Each file must be 50 MB or smaller.",
    });
  }

  if (error?.code === "LIMIT_FILE_COUNT") {
    const folderId = Number(req.params.id);
    const folder = await prisma.folder.findFirst({
      where: { id: folderId, userId: Number(req.user.id) },
    });

    if (!folder) return res.redirect("/home");

    return res.status(400).render("upload", {
      folder,
      error: "You can upload up to 10 files at once.",
    });
  }

  return next(error);
}
