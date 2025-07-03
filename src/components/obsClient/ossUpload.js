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
    const region = ossClientInfo.region; // 替换为你的OSS区域

    // 获取OSS客户端凭证
    const getOssCredentials = async () => {
        try {
            const response = await getCertificate();
            if (response && response.data) {
                const credentials = {
                    accessKeyId: response.data.access,
                    accessKeySecret: response.data.secret,
                    stsToken: response.data.securityToken,
                    bucket: bucketname,
                    region: region,
                    expiration: response.data.expiresAt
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
            console.log('credentials:', credentials)
            return new OSS({
                accessKeyId: credentials.accessKeyId,
                accessKeySecret: credentials.accessKeySecret,
                stsToken: credentials.stsToken,
                region: credentials.region,
                bucket: credentials.bucket
            });
            // return new OSS({
            //     accessKeyId: 'STS.NY2uf9zhRRAzi6r5TsFWxPSua',
            //     accessKeySecret: '5wckP3EofGeJENMEtR5FAmRqgGVwnjpK35ULRL2jw6Yo',
            //     stsToken: 'CAIS5gJ1q6Ft5B2yfSjIr5qHPtyNl7dz5YORaxDD0VQmSthUv5begzz2IHhMe3NgAuEdsPQ1lW5V5/0clrR0UIQAREncatFsq80IrFr9OdKf45Xts+FBl52hHzBp1P5HSJWADd/iRfbxJ92PCTmd5AIRrJL+cTK9JS/HVbSClZ9gaPkOQwC8dkAoLdxKJwxk2qR4XDmrQpTLCBPxhXfKB0dFoxd1jXgFiZ6y2cqB8BHT/jaYo603392sc8L8M5cybcwiDI/shbRMG/CfgHIK2X9j77xriaFIwzDDs+yGDkNZixf8aLKMrYc/d14iOPhgSvAZ/aOij4h/ofeWloHvzAxReLgKDn2DHtj+mJKcRr7sKdY9c6Yt/5cobkYOXHOckXTHARpzXGsiE7Kq+mN6t5F7ZBtui751VSErc4bSqlm/qtUS+7BboauW89Tk6bbBbVtXL9i2xPFeC2FsA3o8uQpFGojcpeQSGzsPGoABFxYrdl/y926w1OIEgKdmlu/4cLyyZ17FDYSeukvPibrp78jHSshUrAMHeCqaVyLNwxqtKPW5r8P5UoFgLnqFocIubUHtQdMkTMdmA7eIh7xzv3Y4unuDH8CrnER46LzrrTCqIR0LYoUWlDa+ngF0J2OXEYFLviaSC0GKLyIm6qAgAA==',
            //     region: 'oss-cn-beijing',
            //     bucket: 'whln-test-public',
            //     secure: true,
            // });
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