import { createReadStream } from "node:fs";
import { getHeader, getRouterParam, setHeader, setResponseStatus } from "h3";
import { getReadingFileStat } from "../../../services/reading.service";

export default defineEventHandler(async (event) => {
  const bookId = getRouterParam(event, "uuid");
  const { filePath, size: fileSize, mtimeMs } = await getReadingFileStat(bookId);
  const range = getHeader(event, "range");

  setHeader(event, "Content-Type", "application/pdf");
  setHeader(event, "Accept-Ranges", "bytes");
  setHeader(event, "Cache-Control", "private, max-age=3600");
  setHeader(event, "ETag", `"${mtimeMs}-${fileSize}"`);

  if (!range) {
    setHeader(event, "Content-Length", fileSize);
    return createReadStream(filePath);
  }

  const match = /^bytes=(\d*)-(\d*)$/.exec(range);

  if (!match) {
    setResponseStatus(event, 416);
    setHeader(event, "Content-Range", `bytes */${fileSize}`);
    return null;
  }

  let start: number;
  let end: number;

  if (match[1] === "") {
    const suffixLength = Number(match[2]);

    if (!Number.isFinite(suffixLength) || suffixLength <= 0) {
      setResponseStatus(event, 416);
      setHeader(event, "Content-Range", `bytes */${fileSize}`);
      return null;
    }

    start = Math.max(fileSize - suffixLength, 0);
    end = fileSize - 1;
  } else {
    start = Number(match[1]);
    end = match[2] ? Number(match[2]) : fileSize - 1;
  }

  if (
    !Number.isFinite(start) ||
    !Number.isFinite(end) ||
    start < 0 ||
    start >= fileSize ||
    start > end
  ) {
    setResponseStatus(event, 416);
    setHeader(event, "Content-Range", `bytes */${fileSize}`);
    return null;
  }

  end = Math.min(end, fileSize - 1);

  setResponseStatus(event, 206);
  setHeader(event, "Content-Range", `bytes ${start}-${end}/${fileSize}`);
  setHeader(event, "Content-Length", end - start + 1);

  return createReadStream(filePath, { start, end });
});
