import { ref } from 'vue';
import OSS from 'ali-oss';
import { ossClientInfo } from '@/assets/js/static';
import { getCertificate } from '@/api/modules/base.js'; // 需修改后端接口
import { message } from 'ant-design-vue';

/**
 * 从OSS URL中提取路径部分
 * @param {string} url - 完整的OSS URL
 * @param {string} region - OSS区域名称（可选，默认为'oss-cn-beijing'）
 * @returns {string|null} - 提取的路径部分，如果无法匹配则返回null
 */
function extractOssPath(url, region = 'oss-cn-beijing') {
    // 转义区域名称中的特殊字符
    const escapedRegion = region.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`${escapedRegion}\\.aliyuncs\\.com\\/(.*)`);
    const match = url.match(regex);
    
    return match ? match[1] : null;
}
export function useOssUpload() {
    const processSize = ref(0);
    const urlPath = ref('');
    let ossClient = null;
    const bucketname = ossClientInfo.bucketname; // 替换为你的OSS桶名
    const region = ossClientInfo.region; // 替换为你的OSS区域

    // 获取OSS客户端凭证
    const getOssCredentials = async () => {
        try {
            const response = await getCertificate();
            if (response && response.data) {
                const credentials = {
                    accessKeyId: response.data.accessKeyId, // 
                    accessKeySecret: response.data.accessKeySecret,
                    stsToken: response.data.securityToken,
                    expiration: response.data.expiration,
                    bucket: bucketname,
                    region: region,
                    refreshSTSToken: async () => {
                        const res = await getCertificate();
                        return {
                            accessKeyId: res.data.accessKeyId,
                            accessKeySecret: res.data.accessKeySecret,
                            stsToken: res.data.securityToken
                        };
                    }
                };
                sessionStorage.setItem('ossCredentials', JSON.stringify(credentials));
                return credentials;
            }
            throw new Error('Failed to get OSS credentials');
        } catch (error) {
            console.error('Error getting OSS credentials:', error);
            throw error;
        }
    };

    // 检查并初始化OSS客户端
    const initOssClient = async () => {
        try {
            let credentials;
            const storedCredentials = sessionStorage.getItem('ossCredentials');
            
            if (storedCredentials) {
                credentials = JSON.parse(storedCredentials);
                // 检查凭证是否过期
                if (new Date() < new Date(credentials.expiration)) {
                    return new OSS(credentials);
                }
            }
            
            credentials = await getOssCredentials();
            return new OSS({
                accessKeyId: credentials.accessKeyId,
                accessKeySecret: credentials.accessKeySecret,
                stsToken: credentials.stsToken,
                region: credentials.region,
                bucket: credentials.bucket,
                refreshSTSToken: credentials.refreshSTSToken
            });
        } catch (error) {
            console.error('Error initializing OSS client:', error);
            throw error;
        }
    };

    // 错误处理
    const handleUploadError = (error) => {
        console.error('Upload error:', error);
        if (error.code === 'ConnectionTimeoutError') {
            message.error('上传超时，请稍后重试！');
        } else if (error.code === 'ECONNABORTED') {
            message.error('网络错误，请检查您的网络连接！');
        } else {
            message.error(`上传失败: ${error.message}`);
        }
    };

    // 文件上传主函数
    const uploadFile = async (file, storePath = 'whln-test-private/fd/pro-xxxx/od/') => {
        const objectName = `${storePath}${file.name}`;
        processSize.value = 0;

        try {
            ossClient = await initOssClient();

            // 小文件直接上传 (小于5MB)
            if (file.size < 5 * 1024 * 1024) {
                const result = await ossClient.put(objectName, file, {
                    progress: (p) => {
                        processSize.value = Math.floor(p * 100);
                    }
                });
                urlPath.value = extractOssPath(result.url)
                return { 
                    obsPath: urlPath.value
                };
            } 
            // 大文件分片上传
            else {
                return await multipartUpload(file, objectName);
            }
        } catch (error) {
            handleUploadError(error);
            return { msg: '上传失败', obsPath: '' };
        }
    };

    // 大文件分片上传
    const multipartUpload = async (file, objectName) => {
        if (!ossClient) throw new Error('OSS client not initialized');

        try {
            const result = await ossClient.multipartUpload(objectName, file, {
                partSize: 5 * 1024 * 1024, // 5MB分片
                progress: (p) => {
                    processSize.value = Math.floor(p * 100);
                },
                meta: {
                    'filename': file.name
                }
            });
            urlPath.value = extractOssPath(result.res.requestUrls[0])
            return {
                obsPath: urlPath.value,
            };
        } catch (error) {
            handleUploadError(error);
            return { msg: '分片上传失败', obsPath: '' };
        }
    };

    // 获取文件URL
    const getFileUrl = async (objectName) => {
        try {
            if (!ossClient) ossClient = await initOssClient();
            const result = await ossClient.signatureUrl(objectName);
            urlPath.value = result.split('?')[0];
            return urlPath.value;
        } catch (error) {
            console.error('Failed to get file URL:', error);
            return '';
        }
    };

    // 删除文件
    const delFile = async (objectName) => {
        try {
            if (!ossClient) ossClient = await initOssClient();
            await ossClient.delete(objectName);
            return true;
        } catch (error) {
            console.error('Failed to delete file:', error);
            return false;
        }
    };

    // 复制文件（阿里云OSS没有直接复制接口，需先下载再上传）
    const copyFile = async (sourceObject, targetObject) => {
        try {
            if (!ossClient) ossClient = await initOssClient();
            
            // 获取源文件
            const result = await ossClient.get(sourceObject);
            
            // 上传到新位置
            await ossClient.put(targetObject, result.content);
            return true;
        } catch (error) {
            console.error('Failed to copy file:', error);
            return false;
        }
    };

    return {
        uploadFile,
        processSize,
        getFileUrl,
        urlPath,
        delFile,
        copyFile
    };
}