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

    // 1. Find file in database
    const file = await prisma.file.findUnique({
      where: { id: fileId }
    });

    if (!file) {
      return res.status(404).json({
        message: 'File not found'
      });
    }

    // 2. Find parent folder
    const folder = await prisma.folder.findUnique({
      where: { id: file.folderId }
    });

    // 3. Check ownership
    if (!folder || folder.userId !== req.user.id) {
      return res.status(403).json({
        message: 'Unauthorized'
      });
    }

    // 4. Delete from Supabase Storage
    const { data, error } = await supabase.storage
      .from('uploads')
      .remove([file.storageUrl]);

    if (error) throw error;

    // 5. Delete database record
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
