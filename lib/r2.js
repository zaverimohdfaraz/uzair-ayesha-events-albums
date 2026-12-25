import { S3Client, ListObjectsV2Command, PutObjectCommand, GetObjectCommand, DeleteObjectsCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

let client;
function s3() {
  const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET, R2_ENDPOINT } = process.env;
  if (!R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET || !(R2_ACCOUNT_ID || R2_ENDPOINT))
    throw new Error("Storage is not configured");
  client ??= new S3Client({
    region: "auto",
    endpoint: R2_ENDPOINT || `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    forcePathStyle: true,
    credentials: { accessKeyId: R2_ACCESS_KEY_ID, secretAccessKey: R2_SECRET_ACCESS_KEY },
    requestChecksumCalculation: "WHEN_REQUIRED",
  });
  return client;
}
const Bucket = () => process.env.R2_BUCKET;

export async function listAll(Prefix) {
  const out = [];
  let ContinuationToken;
  do {
    const r = await s3().send(new ListObjectsV2Command({ Bucket: Bucket(), Prefix, ContinuationToken }));
    out.push(...(r.Contents || []));
    ContinuationToken = r.IsTruncated ? r.NextContinuationToken : undefined;
  } while (ContinuationToken);
  return out;
}

// Size and type are part of the signature, so a link can't be used for a bigger file.
export const putUrl = (Key, ContentType, ContentLength) =>
  getSignedUrl(s3(), new PutObjectCommand({ Bucket: Bucket(), Key, ContentType, ContentLength }), {
    expiresIn: 900,
    signableHeaders: new Set(["content-type", "content-length"]),
  });

// Signed from the start of the hour, so a link stays the same for an hour and phones can cache it.
export const getUrl = (Key, downloadName) =>
  getSignedUrl(s3(), new GetObjectCommand({
    Bucket: Bucket(), Key,
    ResponseContentDisposition: downloadName ? `attachment; filename="${downloadName}"` : undefined,
  }), { expiresIn: 6 * 3600, signingDate: new Date(Math.floor(Date.now() / 3600000) * 3600000) });

export async function emptyMarker(Key) {
  await s3().send(new PutObjectCommand({ Bucket: Bucket(), Key, Body: "", ContentLength: 0 }));
}

export async function remove(keys) {
  for (let i = 0; i < keys.length; i += 1000) {
    const r = await s3().send(new DeleteObjectsCommand({ Bucket: Bucket(), Delete: { Objects: keys.slice(i, i + 1000).map((Key) => ({ Key })) } }));
    if (r.Errors?.length) throw new Error(`Could not delete ${r.Errors.length} files: ${r.Errors[0].Code}`);
  }
}
