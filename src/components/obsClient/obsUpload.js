import {
    ref
} from 'vue';
import {
    obsClientInfo
} from '@/assets/js/static';
import ObsClient from 'esdk-obs-browserjs';
import {
    getCertificate
} from '@/api/modules/base.js';

export function useObsUpload() {
    let obsClient = null;
    // const bucketname = 'test-dt';
    const bucketname = obsClientInfo.bucketname;
    const objectname = ref('');
    const urlPath = ref('');
    const processSize = ref(0);
    const UploadId = ref('');
    const isEnd = ref(false);
    let cp = ref();
    let hook = ref();

    const getObsClient = async () => {
        await getCertificate().then((res) => {
            if (res && res.data) {
                obsClient = new ObsClient({
                    access_key_id: res.data.access, // ak
                    secret_access_key: res.data.secret, // sk
                    security_token: res.data.securityToken,
                    server: obsClientInfo.endPoint, // endPoint
                });
            }

        })
    };
    getObsClient();
    // let obsClient = new ObsClient({
    //     access_key_id: 'TDTHGCEQSRC0RETYBRE5', // ak
    //     // access_key_id: obsClientInfo.ak, // ak
    //     secret_access_key: '6HZrCX3VHbQeKUUWD8CsvdVpVMb9aU6cHBcyKD92', // sk
    //     // secret_access_key: obsClientInfo.sk, // sk
    //     security_token: 'ggpjbi1ub3J0aC00TXh7ImFjY2VzcyI6IlREVEhHQ0VRU1JDMFJFVFlCUkU1IiwibWV0aG9kcyI6WyJ0b2tlbiJdLCJyb2xlIjpbXSwicm9sZXRhZ2VzIjpbXSwidGltZW91dF9hdCI6MTcxMzU5MTIxMjQ0MywidXNlciI6eyJkb21haW4iOnsiaWQiOiI4YWE3MDQzNGYyYzI0M2RhYTY1Y2M2OWU3YWU3ZWM3YSIsIm5hbWUiOiJ3dWh1YW5sdm5lbmcifSwiaWQiOiI0ZDNhYTQ5YmQwODk0MDhmOTcxOWZlMzkzNTg4OGVkOSIsIm5hbWUiOiJoaWRfcmlfMWYxbjNsMTQ5NF9jIiwicGFzc3dvcmRfZXhwaXJlc19hdCI6IiIsInVzZXJfdHlwZSI6MTZ9fQ8cOpxyh5aByVyo9MCwpmNi5tECILA5q7W0WZVKfaClzESEbm0-B4BnrKSZzDWtOial1d01cp4AcDYoEZojWa3lyIw2A27a0gYhHaZ6a5DuXyGFaVN__64j80c5jmvLtkmV6LJZgRWHyey6EhZqun2zD666wCxH1zg8AEicM6_wqWBRu09YsS34IEKoP8Lq-SW1RxoAzDWLigejD6qr0EgVBjL2VzDkum3m4EPhVQCoyt7HZdBX8NE3YwE9DhgHpPab8sLgu_ckkfCuDkl9mNwteKmMouVGpuTDie13XZWPcwY3AtNsAw0fp4lrHLL79t0SarKfbirHgHEI_CU0pEE=',
    //     server: obsClientInfo.endPoint, // endPoint
    // });
    const uploadFile = async (files, storePath) => {
        processSize.value = 0;
        const file = files;
        objectname.value = (storePath ? storePath : 'whln/fd/pro-xxxx/od/') + file.name;
        // 判断文件的大小选择合适的上传方式
        if (file.size < 1024 * 1024 * 5) {
            console.log('小于5MB，使用简单上传', obsClient);
            return new Promise((resolve, reject) => {
                // 小于5MB，使用简单上传
                obsClient.putObject({
                        Bucket: bucketname,
                        Key: objectname.value, // 路径+文件名
                        SourceFile: file,
                        ProgressCallback: function (transferredAmount, totalAmount, totalSeconds) {
                            // processSize.value =Math.floor((transferredAmount * 100.0) / totalAmount);
                            processSize.value = (transferredAmount * 100.0) / totalAmount;
                            console.log('transferredAmount', processSize.value);
                            // console.log((transferredAmount * 1.0) / totalSeconds / 1024);
                            // console.log((transferredAmount * 100.0) / totalAmount);
                        },
                    },
                    (err, result) => {
                        if (err) {
                            console.log(err);
                        }
                        resolve(result);
                        console.log(url, '结果', result);
                    },
                );
            }).then(async (res) => {
                console.log('res', res);
                return new Promise(async (resolve, reject) => {
                    await getFileUrl();
                    let file = res;
                    // file.obsPath = urlPath.value;
                    // 不返回完整路径方案
                    file.obsPath = urlPath.value.split(':443/')[1].split('?')[0];
                    resolve(file);
                });
            }).catch((err) => {
                console.log('err', err);

            });
        } else {
            return await uploadToObs(file);
        }
    };
    // 断点续传
    const uploadToObs = async (file) => {
        isEnd.value = false;
        // let cp;
        // let hook;
        // 断点续传
        return new Promise((resolve, reject) => {
            obsClient.uploadFile({
                    Bucket: bucketname,
                    Key: objectname.value, // 路径+文件名
                    SourceFile: file,
                    PartSize: 5 * 1024 * 1024,
                    ProgressCallback: function (transferredAmount, totalAmount, totalSeconds) {
                        // processSize.value =Math.floor((transferredAmount * 100.0) / totalAmount);
                        processSize.value = (transferredAmount * 100.0) / totalAmount;
                        // console.log((transferredAmount * 1.0) / totalSeconds / 1024);
                        // console.log((transferredAmount * 100.0) / totalAmount);
                    },
                    EventCallback: function (eventType, eventParam, eventResult) {
                        // 处理事件响应
                        UploadId.value = eventParam.uploadId;
                        objectname.value = eventParam.key;
                    },
                    ResumeCallback: function (resumeHook, uploadCheckpoint) {
                        // 获取取消断点续传上传任务控制参数
                        hook.value = resumeHook;
                        // 记录断点
                        cp.value = uploadCheckpoint;
                    },
                },
                function (err, result) {
                    const resultInfo = uploadEvent(err, result)
                    resultInfo ? resolve(resultInfo) : reject();
                },
            );

        }).then((res) => {
            return new Promise(async (resolve, reject) => {
                await getFileUrl();
                let file = res;
                // file.obsPath = urlPath.value;
                // 不返回完整路径方案
                file.obsPath = urlPath.value.split(':443/')[1].split('?')[0];
                resolve(file);
            });
        }).catch((err) => {
            console.log('err', err);
        })
    };
    const uploadEvent = function (err, result) {
        console.log('Error---->' + err);
        // new Promise((resolve, reject) => {
        if (err) {
            if (isEnd.value) {
                processSize.value = 0;
                UploadId.value && obsClient.abortMultipartUpload({
                    Bucket: bucketname,
                    Key: objectname.value,
                    UploadId: UploadId.value,
                }, function (err, result) {
                    if (err) {
                        console.error('Error-->' + err);
                    } else {
                        console.log('Status-->' + result.CommonMsg.Status);
                    }
                })
                return false
            }
            obsClient.uploadFile({
                    UploadCheckpoint: cp.value,
                    ProgressCallback: function (
                        transferredAmount,
                        totalAmount,
                        totalSeconds,
                    ) {
                        // console.log((transferredAmount * 100.0) / totalAmount);
                        processSize.value = (transferredAmount * 100.0) / totalAmount;
                        // processSize.value = Math.floor((transferredAmount * 100.0) / totalAmount);
                    },
                    EventCallback: function (eventType, eventParam, eventResult) {
                        // 处理事件响应
                    },
                },
                function (err, result) {
                    if (err) {
                        console.error('Error-->' + err);
                    } else {
                        if (result.CommonMsg.Status < 300) {
                            resolve(result);
                            console.log(
                                'RequestId-->' + result.InterfaceResult.RequestId,
                            );
                            console.log('Bucket-->' + result.InterfaceResult.Bucket);
                            console.log('Key-->' + result.InterfaceResult.Key);
                            console.log(
                                'Location-->' + result.InterfaceResult.Location,
                            );
                        } else {
                            console.log('Code-->' + result.CommonMsg.Code);
                            console.log('Message-->' + result.CommonMsg.Message);
                        }
                    }
                },
            );
        } else {
            if (result.CommonMsg.Status < 300 && result.InterfaceResult) {
                console.log(result);
                console.log('RequestId-->' + result.InterfaceResult.RequestId);
                // resolve(result);
                return result;
            }
        }
        // })
    }
    // 获取文件的url
    const getFileUrl = async(filePath) => {
        await getObsClient()
        return new Promise((resolve, reject) => {
            obsClient.getObject({
                    Bucket: bucketname,
                    Key: filePath ? filePath : objectname.value, // 路径+文件名
                    SaveByType: 'file',
                },
                function (err, result) {
                    if (err) {
                        console.error('Error-->' + err);
                    } else {
                        console.log('Status-->', result.InterfaceResult);
                        if (result.CommonMsg.Status < 300 && result.InterfaceResult) {
                            // 获取下载对象的路径
                            console.log(result.InterfaceResult.Content.SignedUrl);
                            urlPath.value = result.InterfaceResult.Content.SignedUrl;
                            resolve(result.InterfaceResult.Content.SignedUrl)
                        } else {
                            urlPath.value = '';
                        }
                    }
                },
            );
        }).then((res) => {
            console.log('注意出结果',res);
            
            return res
        })
        // if (!obsClient) {
        //     new Promise(async (resolve, reject) => {
        //         await getObsClient();
        //         resolve();
        //     }).then(() => {
        //         getFileUrl(filePath);
        //     })
        // } else {
        //     return obsClient.getObject({
        //             Bucket: bucketname,
        //             Key: filePath ? filePath : objectname.value, // 路径+文件名
        //             SaveByType: 'file',
        //         },
        //         function (err, result) {
        //             if (err) {
        //                 console.error('Error-->' + err);
        //             } else {
        //                 console.log('Status-->', result.InterfaceResult);
        //                 if (result.CommonMsg.Status < 300 && result.InterfaceResult) {
        //                     // 获取下载对象的路径
        //                     console.log(result.InterfaceResult.Content.SignedUrl);
        //                     urlPath.value = result.InterfaceResult.Content.SignedUrl;
        //                 } else {
        //                     urlPath.value = '';
        //                 }
        //             }
        //         },
        //     );
        // }

    };
    // 手动取消上传任务
    const abortUpload = () => {
        isEnd.value = true;
        hook.value?.cancel();
    }
    return {
        uploadFile,
        processSize,
        getFileUrl,
        urlPath,
        abortUpload,
        obsClient
    };
}