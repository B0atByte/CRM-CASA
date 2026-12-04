const { InternalErrorResponse, SuccessResponse, ErrorResponse } = require("../common/response");
const MAX_SIZE = 300 * 1024;
var path = require('path');

// only these subfolders of files/ may be served, and only plain filenames —
// prevents path traversal (e.g. /public/x/..%2F..%2Fpackage.json).
const ALLOWED_DIRS = ['banners', 'images', 'receipts', 'blogs', 'vip'];

module.exports.banner = async (req, res) => {
  try {
    const filename = req.params.name;
    const pathname = req.params.path;
    const baseDir = path.join(__dirname, '..', '..', 'files');

    // reject unknown folders and any filename with separators / ".." segments
    if (!ALLOWED_DIRS.includes(pathname) || !/^[A-Za-z0-9._-]+$/.test(filename) || filename.includes('..')) {
      return res.status(400).send('Bad Request');
    }

    const dir = path.join(baseDir, pathname);
    const target = path.normalize(path.join(dir, filename));

    // final guard: resolved path must stay inside the allowed folder
    if (target !== path.join(dir, filename) || !target.startsWith(dir + path.sep)) {
      return res.status(400).send('Bad Request');
    }

    return res.sendFile(target, {
      headers: { 'Access-Control-Allow-Origin': '*' }
    });
  } catch (error) {
    return res.send(new InternalErrorResponse(false, error));
  }
}