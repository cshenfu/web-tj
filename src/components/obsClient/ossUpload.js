import { ref } from 'vue';
import OSS from 'ali-oss';
import { ossClientInfo } from '@/assets/js/static';
import { getCertificate } from '@/api/modules/base.js'; // 需修改后端接口
import { message } from 'ant-design-vue';

export function useOssUpload() {
    const processSize = ref(0);
    const urlPath = ref('');
    let ossClient = null;
    const bucketname = ossClientInfo.bucketname; // 替换为你的OSS桶名
    const region = ossClientInfo.endPoint; // 替换为你的OSS区域

    // 获取OSS客户端凭证
    const getOssCredentials = async () => {
        try {
            const response = await getCertificate();
            if (response && response.data) {
                const credentials = {
                    accessKeyId: response.data.accessKeyId,
                    accessKeySecret: response.data.accessKeySecret,
                    stsToken: response.data.securityToken,
                    bucket: bucketname,
                    region: region,
                    expiration: response.data.expiration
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
            
            // credentials = await getOssCredentials();
            // return new OSS({
            //     accessKeyId: credentials.accessKeyId,
            //     accessKeySecret: credentials.accessKeySecret,
            //     stsToken: credentials.stsToken,
            //     region: credentials.region,
            //     bucket: credentials.bucket
            // });
            return new OSS({
                accessKeyId: 'STS.NZriYEjf3mqy6boRkqzzc3QN2',
                accessKeySecret: 'DWgLSSaa3wBW836WU8eYnjEz2nuSLMy3LyMy8mLTQaor',
                stsToken: 'CAIStwJ1q6Ft5B2yfSjIr5nHIuPxh7kS2rOSNETetmskdvVP3JTl0Dz2IHhMfnluB+0Ytfk0m2FQ5/0blqx6T55OSBQVkyDIes4Fnzm6aq/t5uaXj9Vd+rDHdEGXDxnkprywB8zyUNLafNq0dlnAjVUd6LDmdDKkLTfHWN/z/vwBVNkMWRSiZjdrHcpfIhAYyPUXLnzML/2gQHWI6yjydBM45FYn2TIit/TknZfMt0fk4QekmrNPlePYOYO5asRgBpB7Xuqu0fZ+H6i7i3YIsUgUqvoo1/Efpmaf74rEGTdW+A6cOu/EbXXP65flqcPQcowzT5iU/ZUQ0oS7HDQm0Iecas9/54XOlvFB0Ur5aXJkDKxNUZzRFRpD3D4hyFcb/a3qbww1Su1EGb4DbksUI3hK7llKWFMWpjiiChqAATLhh631WyignljOiESZ9RIXt7kYLNXUWSH2Omw9idqTLZjr3AErixfoaGtLxWSXaP4nTEaGtXufmpvMEEtfkvoQpKsbD/h6jYeq1azoAfxkOF/xlM4kfSAco0SnwZ7/8mLlfzuAREIHJgD11OlRahbm6PLKzsqoFzhIv7Sm9MTaIAA=',
                region: 'oss-cn-beijing',
                bucket: 'whln',
                secure: true,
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
    const uploadFile = async (file, storePath = 'whln/fd/pro-xxxx/od/') => {
        const objectName = `${storePath}${file.name}`;
        console.log('objectName:', objectName);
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
                urlPath.value = result.url.split('?')[0];
                return { 
                    obsPath: objectName,
                    url: urlPath.value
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

            urlPath.value = result.res.requestUrls[0].split('?')[0];
            return {
                obsPath: objectName,
                url: urlPath.value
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