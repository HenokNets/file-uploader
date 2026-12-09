import prisma from "../db/prisma.js";

async function renderHome(req, res, { status = 200, error = null, openModal = null } = {}) {
  const folders = await prisma.folder.findMany({
    where: { userId: Number(req.user.id) },
    orderBy: { name: "asc" },
    include: {
      files: { select: { size: true } },
    },
  });
  return res.status(status).render("home", { folders, error, openModal });
}

export async function createFolder(req, res, next) {
  const name = req.body.name?.trim();
  const userId = Number(req.user.id);

  try {
    if (!name) {
      return await renderHome(req, res, {
        status: 400,
        error: "Folder name can't be empty",
      });
    }

    await prisma.folder.create({ data: { name, userId } });
    return res.redirect("/home");
  } catch (err) {
    if (err.code === "P2002") {
      return await renderHome(req, res, {
        status: 409,
        error: "Folder name already exists, try another name",
      });
    }
    return next(err);
  }
}

export async function updateFolder(req, res, next) {
  const id = Number(req.params.id);
  const name = req.body.name?.trim();

  try {
    if (!Number.isInteger(id) || id <= 0) {
      return await renderHome(req, res, {
        status: 400,
        error: "Invalid folder ID",
      });
    }

    if (!name) {
      return await renderHome(req, res, {
        status: 400,
        error: "Folder name can't be empty",
        openModal: { id, name: req.body.name ?? "" },
      });
    }

    await prisma.folder.update({
      where: { id, userId: Number(req.user.id) },
      data: { name },
    });

    return res.redirect("/home");
  } catch (err) {
    if (err.code === "P2002") {
      return await renderHome(req, res, {
        status: 409,
        error: "Folder name already exists, try another name",
        openModal: { id, name }, // keep modal open with the attempted name
      });
    }
    if (err.code === "P2025") {
      return await renderHome(req, res, {
        status: 404,
        error: "Folder not found",
      });
    }
    return next(err);
  }
}

export async function deleteFolder(req, res, next) {
  const id = Number(req.params.id);

  try {
    if (!Number.isInteger(id) || id <= 0) {
      return await renderHome(req, res, {
        status: 400,
        error: "Invalid folder ID",
      });
    }

    await prisma.folder.delete({
      where: { id, userId: Number(req.user.id) },
    });

    return res.redirect("/home");
  } catch (err) {
    if (err.code === "P2025") {
      return await renderHome(req, res, {
        status: 404,
        error: "Folder not found",
      });
    }
    if (err.code === "P2003") {
      return await renderHome(req, res, {
        status: 409,
        error: "Folder isn't empty — delete its contents first",
      });
    }
    return next(err);
  }
}

export async function listFolders(req, res, next) {
  try {
    return await renderHome(req, res);
  } catch (err) {
    return next(err);
  }
}

export async function openFolder(req, res, next) {
  const id = Number(req.params.id);

  try {
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).render("folder", {
        folder: null,
        error: "Invalid folder ID",
      });
    }

    const folder = await prisma.folder.findFirst({
      where: { id, userId: Number(req.user.id) },
      include: {
        files: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!folder) {
      return res.status(404).render("folder", {
        folder: null,
        error: "Folder not found",
      });
    }

    return res.render("folder", { folder, error: null });
  } catch (err) {
    return next(err);
  }
}