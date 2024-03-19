import {
    ref
} from 'vue';
import ObsClient from 'esdk-obs-browserjs';
// import ObsClient from 'esdk-obs-browserjs/src/obs';
export function useObsUpload() {
    // const bucketname = 'test-dt';
    const bucketname = 'henry-test1';
    const objectname = ref('');
    const urlPath = ref('');
    const processSize = ref(0);
    const UploadId = ref('');
    let obsClient = new ObsClient({
        // access_key_id: 'TIMPO1DXC0N8Z0OUSVKP', // ak
        access_key_id: 'YGSPIDOSBOOSQOT8HKBV', // ak
        // secret_access_key: 'YM69aFcpXYtp0XGXPmvRZqXxtqT9aVZ3Eq9NkSvK', // sk
        secret_access_key: 'SjF5OLvO3SyMuuenrTCGyK7jYLLNmdnPJPR2nuQx', // sk
        // security_token: 'gQpjbi1ub3J0aC00iHh4CCj8D4gctn2zV6AJ3VNJSQ4gsRKP63Oumdzcnkr-yfXOHoTXAzdrUwtp42E06C5IWbW6SHmhj4_0nzElHIurHq4SIgonVt4vASF8GwV28-c0OQ0KX3si8vR-JoGNl3g84qmIXX9mxOPgPepMBWtas0FMiB557y4c9WMSUyKKpcrUVRNYd3iYeMqDWGZPjumcf3c7u0LIe25eGexoIL1NImq3wWExIQL-xMnkhzmozfKBuddtT1MGZcFnZ2KIe5Eavn41jDCLJcbfNem1jsnYLoc4E7NHPZ0nma9Zl-3k6E3PaZlijSKHAfY8Ynvk1yNtoTxl0MQDJfzrDHTO9kfir1Y3RNrtIgedbjM-pOWiK3tYdDu6M559sZ5pcs_AWagwW-m8tzabVncUCTD27AzxyQ82ZsiLdUJIUL52xuI381vQbrQTOMzU2xFI3mz4lw09HXCzgRU69tzdgWivbM1NVc7VVnCWBNZLIGW50TxvL3dNGO5kE-iMC5tb9gjxU6fpyu8IqBjC2xb7oYlArnnXJG5R6qzs97f4ebNvXsGr7yYKDSdxPDBQu2XKeB8YV928cpR01qabNL042HujJMDbQwf7pZpfkNl6fx0gJve3RkQhwn_0pzEY7UJNoNrjd22aBB9ZFnCznXWY5v1jV49uLyITjblYjJVok1D2rbRWrkIChxxvxVTHrrJki_m811neJH4GaRs0h4CElH6HTRzkM7dFC2BPDtCW1o9JSQl55UJ6llts8_S7xPpD5fe4uRMbucXdupc4Kom61NyoDpNmWrqw2_qSC76bQzmy9Nk0HPw8EUUr-jbExZV19diqhBz3i-SQVCRIZFhJ9b3QPco=',
        server: 'https://obs.cn-east-3.myhuaweicloud.com', // endPoint
    });
    const uploadFile = async (files) => {
        const file = files;
        objectname.value = 'one-step2/point-file/custom/' + file.name;
        // 判断文件的大小选择合适的上传方式
        if (file.size < 1024 * 1024 * 5) {
            console.log('小于5MB，使用简单上传',obsClient);
            return new Promise((resolve, reject) => {
                // 小于5MB，使用简单上传
                 obsClient.putObject({
                        Bucket: bucketname,
                        Key: 'one-step2/point-file/custom/' + file.name, // 路径+文件名
                        SourceFile: file,
                        ProgressCallback: function (transferredAmount, totalAmount, totalSeconds) {
                            // processSize.value =Math.floor((transferredAmount * 100.0) / totalAmount);
                            processSize.value =(transferredAmount * 100.0) / totalAmount;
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
                    file.obsPath = urlPath.value;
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
        let cp;
        let hook;
        // 断点续传
        return new Promise((resolve, reject) => {
            obsClient.uploadFile({
                    Bucket: bucketname,
                    Key: 'one-step2/point-file/custom/' + file.name, // 路径+文件名
                    SourceFile: file,
                    PartSize: 9 * 1024 * 1024,
                    ProgressCallback: function (transferredAmount, totalAmount, totalSeconds) {
                        // processSize.value =Math.floor((transferredAmount * 100.0) / totalAmount);
                        processSize.value =(transferredAmount * 100.0) / totalAmount;
                        // console.log((transferredAmount * 1.0) / totalSeconds / 1024);
                        // console.log((transferredAmount * 100.0) / totalAmount);
                        if (hook && transferredAmount / totalAmount > 0.5) {
                            // 暂停断点续传任务
                            // hook.cancel();
                        }
                    },
                    EventCallback: function (eventType, eventParam, eventResult) {
                        // 处理事件响应
                        // console.log(eventType,'--', eventParam,'--', eventResult);
                        UploadId.value = eventParam.uploadId;
                        objectname.value = eventParam.key;
                        // bucket
                        // : 
                        // "henry-test1"
                        // key
                        // : 
                        // "one-step2/point-file/custom/地形图数据文件.tif"
                        // uploadId
                        // : 
                        // "0000018E56026B1690162871279AD9BE"
                    },
                    ResumeCallback: function (resumeHook, uploadCheckpoint) {
                        // 获取取消断点续传上传任务控制参数
                        hook = resumeHook;
                        // 记录断点
                        cp = uploadCheckpoint;
                    },
                },
                function (err, result) {
                    console.log('Error---->' + err);
                    if (err) {
                        obsClient.uploadFile({
                                UploadCheckpoint: cp,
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
                            resolve(result);
                        }
                    }
                },
            );
        }).then((res) => {
            return new Promise(async (resolve, reject) => {
                await getFileUrl();
                let file = res;
                file.obsPath = urlPath.value;
                resolve(file);
            });
        }).catch((err) => {
            console.log('err', err);
        })
    };
    // 获取文件的url
    const getFileUrl = async (filePath) => {
        return obsClient.getObject({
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
                    } else {
                        urlPath.value = '';
                    }
                }
            },
        );
    };
    // 手动取消上传任务
    const abortUpload = () => {
        console.log(bucketname);
        console.log(objectname.value);
        console.log(UploadId.value);
        obsClient.abortMultipartUpload({
            Bucket: bucketname,
            Key: objectname.value,
            UploadId: UploadId.value,
        }, function(err, result) {
            if (err) {
                console.error('Error-->' + err);
            } else {
                console.log('Status-->' + result.CommonMsg.Status);
            }
        })
    }
    return {
        uploadFile,
        processSize,
        getFileUrl,
        urlPath,
        abortUpload,
        UploadId,
        objectname
    };
}