/**
 * useOssUpload — 多云存储上传 Composable（兼容旧版调用签名）
 *
 * 用法完全兼容旧版：
 *   const ossUpload = useOssUpload('fd/');          // 默认路径前缀
 *   const result = await ossUpload.uploadFile(file, 'custom/path/'); // 覆盖路径
 *
 * 内部自动根据 getCertificate 返回的 fileManager 字段选择：
 *   - rust_fs   : RustFS (S3 兼容)
 *   - ali_oss   : 阿里云 OSS
 *   - huawei_obs: 华为云 OBS
 *
 * 每次上传都实时请求最新凭证，不缓存客户端。
 */

 import { ref } from 'vue';
 import OSS from 'ali-oss';
 import { S3Client } from '@aws-sdk/client-s3';
 import {
   GetObjectCommand,
   HeadObjectCommand,
   DeleteObjectCommand,
   CopyObjectCommand,
 } from '@aws-sdk/client-s3';
 import { Upload as S3Upload } from '@aws-sdk/lib-storage';
 import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
 import ObsClient from 'esdk-obs-browserjs';
 
 import { getCertificate } from '@/api/modules/base.js';
 import { message } from 'ant-design-vue';
 import { extractOssPath } from '@/utils/utils';
 
 const RUSTFS_ENDPOINT = 'https://rustfs.wh-ge.com'; // 根据实际调整
 
 export function useOssUpload(defaultStorePath = '') {
   // ─── 状态 ─────────────────────────────────────────────
   const processSize = ref(0);
   const urlPath = ref('');
   const defaultPath = defaultStorePath; // 保存默认路径
 
   let clientInfo = null;
 
   // ─── 凭证获取 ─────────────────────────────────────────
   const fetchCredentials = async () => {
     const response = await getCertificate();
     if (!response?.data) throw new Error('getCertificate 接口返回异常');
     return response.data;
   };
 
   // ─── 客户端构建 ──────────────────────────────────────
   const initAliOssClient = (creds) => {
     const { access, secret, securityToken, region, privateBucket } = creds;
     return {
       type: 'ali_oss',
       client: new OSS({
         accessKeyId: access,
         accessKeySecret: secret,
         stsToken: securityToken || undefined,
         region,
         bucket: privateBucket,
         refreshSTSToken: async () => {
           const fresh = await fetchCredentials();
           return {
             accessKeyId: fresh.access,
             accessKeySecret: fresh.secret,
             stsToken: fresh.securityToken,
           };
         },
       }),
       bucket: privateBucket,
     };
   };
 
   const initRustfsClient = (creds) => {
     const { access, secret, region, privateBucket } = creds;
     return {
       type: 'rust_fs',
       client: new S3Client({
         region: region || 'us-east-1',
         endpoint: RUSTFS_ENDPOINT,
         credentials: { accessKeyId: access, secretAccessKey: secret },
         forcePathStyle: true,
       }),
       bucket: privateBucket,
       endpoint: RUSTFS_ENDPOINT,
     };
   };
 
   const initObsClient = (creds) => {
     const { access, secret, securityToken, region, privateBucket } = creds;
     const endpoint = `https://obs.${region}.myhuaweicloud.com`;
     return {
       type: 'huawei_obs',
       client: new ObsClient({
         access_key_id: access,
         secret_access_key: secret,
         security_token: securityToken || undefined,
         server: endpoint,
       }),
       bucket: privateBucket,
       endpoint,
     };
   };
 
   const buildClient = (creds) => {
     switch (creds.fileManager) {
       case 'ali_oss':   return initAliOssClient(creds);
       case 'rust_fs':   return initRustfsClient(creds);
       case 'huawei_obs':return initObsClient(creds);
       default: throw new Error(`不支持的 fileManager: ${creds.fileManager}`);
     }
   };
 
   const ensureClient = async () => {
     const creds = await fetchCredentials();
     clientInfo = buildClient(creds);
     return clientInfo;
   };
 
   // ─── 统一路径保存 ─────────────────────────────────────
   const saveObsPath = (path) => {
     urlPath.value = path;
     return { obsPath: path };
   };
 
   // ─── 错误处理 ─────────────────────────────────────────
   const handleUploadError = (error) => {
     console.error('Upload error:', error);
     if (error.code === 'ConnectionTimeoutError' || error.name === 'TimeoutError') {
       message.error('上传超时，请稍后重试！');
     } else if (error.code === 'ECONNABORTED') {
       message.error('网络错误，请检查您的网络连接！');
     } else {
       message.error(`上传失败: ${error.message}`);
     }
   };
 
   // ─── 各云上传实现 ────────────────────────────────────
   const uploadWithAliOss = async (client, bucket, file, objectName) => {
     if (file.size < 5 * 1024 * 1024) {
       const result = await client.put(objectName, file, {
         progress: (p) => { processSize.value = Math.floor(p * 100); },
       });
       return saveObsPath(extractOssPath(result.url));
     }
     const result = await client.multipartUpload(objectName, file, {
       partSize: 5 * 1024 * 1024,
       parallel: 1,
       timeout: 120000,
       progress: (p) => { processSize.value = Math.floor(p * 100); },
     });
     return saveObsPath(extractOssPath(result.res.requestUrls[0], null, true));
   };
 
   const uploadWithRustfs = async ({ client, bucket }, file, objectName) => {
     const upload = new S3Upload({
       client,
       params: {
         Bucket: bucket,
         Key: objectName,
         Body: file,
         ContentType: file.type || 'application/octet-stream',
       },
       queueSize: 1,
       partSize: 5 * 1024 * 1024,
       leavePartsOnError: false,
     });
     upload.on('httpUploadProgress', ({ loaded, total }) => {
       if (total) processSize.value = Math.floor((loaded / total) * 100);
     });
     await upload.done();
     return saveObsPath(`/${bucket}/${objectName}`);
   };
 
   const uploadWithObs = ({ client, bucket }, file, objectName) => {
     return new Promise((resolve, reject) => {
       if (file.size < 5 * 1024 * 1024) {
         client.putObject(
           {
             Bucket: bucket,
             Key: objectName,
             Body: file,
             ContentType: file.type || 'application/octet-stream',
             ProgressCallback: (transferred, total) => {
               if (total) processSize.value = Math.floor((transferred / total) * 100);
             },
           },
           (err) => {
             if (err) return reject(err);
             resolve(saveObsPath(`/${bucket}/${objectName}`));
           }
         );
       } else {
         client.initiateMultipartUpload(
           { Bucket: bucket, Key: objectName },
           (err, initResult) => {
             if (err) return reject(err);
             const uploadId = initResult.UploadId;
             if (!uploadId) return reject(new Error('获取 UploadId 失败'));
 
             const partSize = 5 * 1024 * 1024;
             const totalParts = Math.ceil(file.size / partSize);
             const uploadedParts = [];
             let partNumber = 1;
             let uploadedBytes = 0;
 
             const uploadNextPart = () => {
               if (partNumber > totalParts) {
                 client.completeMultipartUpload(
                   {
                     Bucket: bucket,
                     Key: objectName,
                     UploadId: uploadId,
                     Parts: uploadedParts.sort((a, b) => a.PartNumber - b.PartNumber),
                   },
                   (completeErr) => {
                     if (completeErr) return reject(completeErr);
                     resolve(saveObsPath(`/${bucket}/${objectName}`));
                   }
                 );
                 return;
               }
               const start = (partNumber - 1) * partSize;
               const end = Math.min(start + partSize, file.size);
               const chunk = file.slice(start, end);
 
               client.uploadPart(
                 {
                   Bucket: bucket,
                   Key: objectName,
                   PartNumber: partNumber,
                   UploadId: uploadId,
                   Body: chunk,
                   ProgressCallback: (transferred, total) => {
                     const totalUploadedSoFar = uploadedBytes + transferred;
                     if (file.size) {
                       processSize.value = Math.floor((totalUploadedSoFar / file.size) * 100);
                     }
                   },
                 },
                 (partErr, partResult) => {
                   if (partErr) {
                     client.abortMultipartUpload(
                       { Bucket: bucket, Key: objectName, UploadId: uploadId },
                       () => reject(partErr)
                     );
                     return;
                   }
                   uploadedBytes += chunk.size;
                   uploadedParts.push({
                     PartNumber: partNumber,
                     ETag: partResult.ETag,
                   });
                   partNumber++;
                   uploadNextPart();
                 }
               );
             };
             uploadNextPart();
           }
         );
       }
     });
   };
 
   // ─── 对外接口（兼容旧版签名）─────────────────────────
 
   /**
    * 上传文件（兼容旧版：可传入覆盖路径，否则使用默认路径）
    * @param {File}   file          - 文件对象
    * @param {string} storePath     - (可选) 覆盖默认存储路径
    * @returns {{ obsPath: string } | { msg: string, obsPath: string }}
    */
   const uploadFile = async (file, storePath) => {
     // 使用传入路径或默认路径
     const pathPrefix = (storePath !== undefined && storePath !== null) ? storePath : defaultPath;
     const objectName = pathPrefix ? `${pathPrefix}${file.name}` : file.name;
     processSize.value = 0;
 
     try {
       const info = await ensureClient();
       switch (info.type) {
         case 'ali_oss':   return await uploadWithAliOss(info.client, info.bucket, file, objectName);
         case 'rust_fs':   return await uploadWithRustfs(info, file, objectName);
         case 'huawei_obs':return await uploadWithObs(info, file, objectName);
         default: throw new Error(`未知存储类型: ${info.type}`);
       }
     } catch (error) {
       handleUploadError(error);
       return { msg: '上传失败', obsPath: '' };
     }
   };
 
   /**
    * 获取文件URL（兼容旧版）
    */
   const getFileUrl = async (filePath) => {
     try {
       if (!filePath) return '';
       if (filePath.startsWith('http')) {
         try { return decodeURIComponent(filePath); } catch { return filePath; }
       }
       const realKey = filePath.includes('%') ? decodeURIComponent(filePath) : filePath;
       const info = await ensureClient();
 
       if (info.type === 'ali_oss') {
         return await info.client.signatureUrl(realKey);
       }
       if (info.type === 'rust_fs') {
         return await getSignedUrl(
           info.client,
           new GetObjectCommand({ Bucket: info.bucket, Key: realKey }),
           { expiresIn: 3600 }
         );
       }
       if (info.type === 'huawei_obs') {
         const result = info.client.createSignedUrlSync({
           Method: 'GET',
           Bucket: info.bucket,
           Key: realKey,
           Expires: 3600,
         });
         return result.SignedUrl;
       }
     } catch (error) {
       console.error('获取文件URL失败:', error);
       return '';
     }
   };
 
   /**
    * 判断文件是否存在
    */
   const isExistObject = async (objectName) => {
     try {
       const info = await ensureClient();
       if (info.type === 'ali_oss') {
         await info.client.head(objectName);
         return true;
       }
       if (info.type === 'rust_fs') {
         await info.client.send(new HeadObjectCommand({ Bucket: info.bucket, Key: objectName }));
         return true;
       }
       if (info.type === 'huawei_obs') {
         return await new Promise((resolve) => {
           info.client.getObjectMetadata(
             { Bucket: info.bucket, Key: objectName },
             (err) => resolve(!err)
           );
         });
       }
     } catch (error) {
       return false;
     }
   };
 
   /**
    * 删除文件
    */
   const delFile = async (objectName) => {
     try {
       const info = await ensureClient();
       const exists = await isExistObject(objectName);
       if (!exists) { message.error('文件不存在！'); return false; }
 
       if (info.type === 'ali_oss') {
         await info.client.delete(objectName);
         return true;
       }
       if (info.type === 'rust_fs') {
         await info.client.send(new DeleteObjectCommand({ Bucket: info.bucket, Key: objectName }));
         return true;
       }
       if (info.type === 'huawei_obs') {
         return await new Promise((resolve) => {
           info.client.deleteObject(
             { Bucket: info.bucket, Key: objectName },
             (err) => {
               if (err) { console.error(err); resolve(false); } else resolve(true);
             }
           );
         });
       }
     } catch (error) {
       console.error('Failed to delete file:', error);
       return false;
     }
   };
 
   /**
    * 复制文件（同桶内）
    */
   const copyFile = async (sourceObject, targetObject) => {
     try {
       const info = await ensureClient();
       if (info.type === 'ali_oss') {
         await info.client.copy(targetObject, sourceObject);
         return true;
       }
       if (info.type === 'rust_fs') {
         await info.client.send(
           new CopyObjectCommand({
             Bucket: info.bucket,
             CopySource: `${info.bucket}/${sourceObject}`,
             Key: targetObject,
           })
         );
         return true;
       }
       if (info.type === 'huawei_obs') {
         return await new Promise((resolve) => {
           info.client.copyObject(
             {
               Bucket: info.bucket,
               Key: targetObject,
               CopySource: `${info.bucket}/${sourceObject}`,
             },
             (err) => {
               if (err) { console.error(err); resolve(false); } else resolve(true);
             }
           );
         });
       }
     } catch (error) {
       console.error('Failed to copy file:', error);
       return false;
     }
   };
 
   // ─── 导出 ──────────────────────────────────────────────
   return {
     uploadFile,
     processSize,
     getFileUrl,
     urlPath,
     delFile,
     copyFile,
     isExistObject,
   };
 }