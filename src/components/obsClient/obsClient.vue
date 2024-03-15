<template>
    <div>
        <input type="file" id="input-file" @change="onFile" />
        <!-- <img :src="'imgUrl'" alt="" /> -->
    </div>
</template>

<script setup>
    // import ObsClient from '@/assets/js/esdk-obs-browserjs-3.19.5.min.js';
    // import ObsClient from 'esdk-obs-browserjs/src/obs';
    import { getToken } from '@/api/modules/huaweicloud';
    import { ref, onMounted, reactive } from 'vue';
    import axios from 'axios';
    // import {useObsUpLoadFile} from './obsUpload'

    const tokenData = reactive({
        auth: {
            identity: {
                methods: ['password'],
                password: {
                    user: {
                        domain: {
                            name: 'hid_ri_1f1n3l1494_c', //IAM用户所属帐号名
                        },
                    },
                },
                scope: {
                    project: {
                        name: 'cn-east-3', //项目名称
                    },
                },
            },
        },
    });
    const url = ref('https://iam.cn-east-3.myhuaweicloud.com/v3/auth/tokens');

    let config = {
        methods: 'post',
        url: url.value,
        headers: {
            'Access-Control-Allow-Origin': '*',
            0: '{',
            1: '}',
        },
        data: tokenData,
    };
    onMounted(() => {
        // axios(config)
        //     .then((res) => {
        //         console.log(res);
        //     })
        //     .catch((error) => {
        //         console.log(error);
        //     });
        // getToken(tokenData, {
        //     'Access-Control-Allow-Origin': 'https://iam.myhuaweicloud.com',
        // }).then((res) => {
        //     console.log(res);
        // });
    });

    let imgUrl = ref('');
    let fileName = '';

    const pushFile = (Uploadid) => {};

    const onFile = (event) => {
        const file = event.target.files[0] || event.dataTransfer.files[0];
        console.log(file.name);

        let obsClient = new ObsClient({
            access_key_id: 'YGSPIDOSBOOSQOT8HKBV', // ak
            secret_access_key: 'SjF5OLvO3SyMuuenrTCGyK7jYLLNmdnPJPR2nuQx', // sk
            server: 'https://obs.cn-east-3.myhuaweicloud.com', // endPoint
        });
        // let obsClient = new ObsClient({
        //     access_key_id: 'EYA9D2TW9EDTJSB76IKV', // ak
        //     secret_access_key: 'V4kgD3Y25MFFp0Br4YWT664MblyQOb9lb5Pd0X0D', // sk
        //     security_token: 'gQpjbi1ub3J0aC00iMbfz08gygDsY4_PZ7e8HicPbXziOXPVNjiPKYdDSDJ0BT3llJVcBeXC1frlaJqvEuFhTTBfc5cTMQeaRtznYBwZxQF7aNWScgp12uegaQ5BF9Zex4sJlXUFlwY2boqT0G23hBCepVBSsEoQfMMlZNMYXLsNz3vx74mSJ7TQiOh0fLxCP0YfJbn4QL5MiGArTRUXHlAD69unyNeEmULytdWEbm4FuG8vyWBcQhK_PyBsn1m0oeixL-yTMTKgumM7u5EzJrLh3tODjNOLeiqp6n9RkLOlje7qyHHRYQgRm-0Wc6WDuqs_D1jELZZOBe_y_I2H3fNmzS08gVbcCwXajrG1qP-8ddVegc3JE2aSEbj6Ez0-T8x2v7YhX1Si6PEhDuHFe8sscbuUMHC4DL7AF0mZjg6Omg1Gak5In4i-1_0m7ebtLwUpFLq0RQ4Twwuj4RXHiZcuetVXzAEUTSQh_g1IUSPNvHrUBWy1EmSA8LuCClqZ10ldLwYFcPdsybuNlKmjIs1hO0h4LT7z5lQX0Eh5Op-tr1VfOuxm_YLX08AN8M3FVfgsbZKM2cfAWNbdE-Wq0paPyja3qveyGLcBlHae_epd_DDdpA_5QmRVa71l49xHJ0oAQSlMSqp-1AY597vpFWLn1ZzyViiNanXKENW0OieCzKqu_JdaEpIaXt0Q7jl8k7owwj-cEEmk6Ef9-lLoUEld5QH5Q-PO8HDVefQrIjfwwjBoBhi72KlSVrnCz1GwAZXnO4FMW7-Th_j_KpXWSkkgQu34KJquY1N2ojYPjZac52ldkl0QavZwcNgZHb7C1EUYhg6TAgdk46yvHjkWVDiDBk97qvohR_1tmog=',
        //     server: 'https://obs.cn-east-3.myhuaweicloud.com', // endPoint
        // });

        // 上传进度
        let callback = function (transferredAmount, totalAmount, totalSeconds) {
            // 获取上传平均速率（KB/S）
            console.log((transferredAmount * 1.0) / totalSeconds / 1024);
            // 获取上传进度百分比
            console.log((transferredAmount * 100.0) / totalAmount);
            // 百分比取整数
            console.log(Math.floor((transferredAmount * 100.0) / totalAmount));
            if ((transferredAmount * 100.0) / totalAmount == 100) {
                imgUrl.value =
                    'https://' +
                    'henry-test1' +
                    '.obs.cn-east-3.myhuaweicloud.com/' +
                    'one-step/point-file/' +
                    fileName;
            }
        };
        fileName = file.name;
        // 获取对象属性
        // obsClient.getObject(
        //     {
        //         Bucket: 'henry-test1',
        //         SaveByType: 'file',
        //         Key: 'one-step/point-file/9.jpeg',
        //     },
        //     function (err, result) {
        //         if (err) {
        //             console.error('Error-->' + err);
        //         } else {
        //             console.log('Status-->' + result.CommonMsg.Status);
        //             console.log(result);
        //             if (result.CommonMsg.Status < 300 && result.InterfaceResult) {
        //                 console.log(result.InterfaceResult.Content.SignedUrl);
        //             }
        //         }
        //     },
        // );
        // 复制对象
        // obsClient.copyObject(
        //     {
        //         Bucket: 'henry-test1',
        //         Key: 'one-step/point-file/custom2/9.jpeg',
        //         CopySource: 'henry-test1/one-step/point-file/9.jpeg',
        //     },
        //     function (err, result) {
        //         if (err) {
        //             console.log(err);
        //         } else {
        //             console.log('Status-->' + result.CommonMsg.Status);
        //         }
        //     },
        // );
        // 上传
        obsClient.putObject({
            Bucket: 'henry-test1',
            Key: 'one-step/point-file/' + file.name, // 路径+文件名
            SourceFile: file,
            // ProgressCallback: callback
        }, function (err, result) {
            if (err) {
                console.error('Error-->' + err)
            } else {
                console.log('结果');
                console.log(result)
            }
        })
        // var cp;
        // var hook;
        // 断点续传
        // obsClient.uploadFile(
        //     {
        //         Bucket: 'henry-test1',
        //         Key: 'one-step/point-file/custom/' + file.name, // 路径+文件名
        //         SourceFile: file,
        //         PartSize: 9 * 1024 * 1024,
        //         ProgressCallback: function (transferredAmount, totalAmount, totalSeconds) {
        //             console.log((transferredAmount * 1.0) / totalSeconds / 1024);
        //             console.log((transferredAmount * 100.0) / totalAmount);
        //             if (hook && transferredAmount / totalAmount > 0.5) {
        //                 // 暂停断点续传任务
        //                 hook.cancel();
        //             }
        //         },
        //         EventCallback: function (eventType, eventParam, eventResult) {
        //             // 处理事件响应
        //         },
        //         ResumeCallback: function (resumeHook, uploadCheckpoint) {
        //             // 获取取消断点续传上传任务控制参数
        //             hook = resumeHook;
        //             // 记录断点
        //             cp = uploadCheckpoint;
        //         },
        //     },
        //     function (err, result) {
        //         console.log('Error---->' + err);
        //         if (err) {
        //             obsClient.uploadFile(
        //                 {
        //                     UploadCheckpoint: cp,
        //                     ProgressCallback: function (
        //                         transferredAmount,
        //                         totalAmount,
        //                         totalSeconds,
        //                     ) {
        //                         console.log((transferredAmount * 1.0) / totalSeconds / 1024);
        //                         console.log((transferredAmount * 100.0) / totalAmount);
        //                     },
        //                     EventCallback: function (eventType, eventParam, eventResult) {
        //                         // 处理事件响应
        //                     },
        //                 },
        //                 function (err, result) {
        //                     if (err) {
        //                         console.error('Error-->' + err);
        //                     } else {
        //                         if (result.CommonMsg.Status < 300) {
        //                             console.log('RequestId-->' + result.InterfaceResult.RequestId);
        //                             console.log('Bucket-->' + result.InterfaceResult.Bucket);
        //                             console.log('Key-->' + result.InterfaceResult.Key);
        //                             console.log('Location-->' + result.InterfaceResult.Location);
        //                         } else {
        //                             console.log('Code-->' + result.CommonMsg.Code);
        //                             console.log('Message-->' + result.CommonMsg.Message);
        //                         }
        //                     }
        //                 },
        //             );
        //         } else {
        //             console.log('Status-->' + result.CommonMsg.Status);
        //             if (result.CommonMsg.Status < 300 && result.InterfaceResult) {
        //                 console.log('RequestId-->' + result.InterfaceResult.RequestId);
        //             }
        //         }
        //     },
        // );
        // 分段上传
        // 初始化分段
        // const bucketname = 'henry-test1';
        // const objectname = 'one-step/point-file/custom2/' +file.name;
        // obsClient.initiateMultipartUpload(
        //     {
        //         Bucket: bucketname,
        //         Key: objectname,
        //         ContentType: 'text/plain',
        //         Metadata: { property: 'property-value' },
        //     },
        //     function (err, result) {
        //         if (err) {
        //             console.error('Error-->' + err);
        //         } else {
        //             console.log('Status-->' + result.CommonMsg.Status);
        //             if (result.CommonMsg.Status < 300 && result.InterfaceResult) {
        //                 console.log('UploadId-->' + result.InterfaceResult.UploadId);
        //                 const PartSize = 10 * 1024 * 1024;
        //                 const lastPartSize = file.size % PartSize;
        //                 const UploadId = result.InterfaceResult.UploadId;
        //                 // 段数量
        //                 const count = Math.ceil(file.size / PartSize);
        //                 // 上传第N段
        //                 // 段文件合集
        //                 const Parts = [];
        //                 const uploadPart = (n) => {
        //                     obsClient.uploadPart(
        //                         {
        //                             Bucket: bucketname,
        //                             Key: objectname,
        //                             // 设置分段号，范围是1~10000
        //                             PartNumber: n,
        //                             // 设置Upload ID
        //                             UploadId,
        //                             // 设置将要上传的大文件
        //                             SourceFile: file,
        //                             // 设置分段大小
        //                             PartSize: count === n ? lastPartSize : PartSize,
        //                             // 设置分段的起始偏移大小
        //                             Offset: (n - 1) * PartSize,
        //                         },
        //                         function (err, result) {
        //                             if (err) {
        //                                 console.log('Error-->' + err);
        //                             } else {
        //                                 console.log('Status-->' + result.CommonMsg.Status);
        //                                 if (
        //                                     result.CommonMsg.Status < 300 &&
        //                                     result.InterfaceResult
        //                                 ) {
        //                                     console.log('ETag-->' + result.InterfaceResult.ETag);
        //                                     if (n <= count) {
        //                                         Parts.push({
        //                                             PartNumber: n,
        //                                             ETag: result.InterfaceResult.ETag,
        //                                         });
        //                                         console.log(n);
        //                                         n++;
        //                                         uploadPart(n);
        //                                     } else {
        //                                         console.log(Parts)
        //                                         // 合并段
        //                                         obsClient.completeMultipartUpload(
        //                                             {
        //                                                 Bucket: bucketname,
        //                                                 Key: objectname,
        //                                                 UploadId: UploadId,
        //                                                 Parts: Parts,
        //                                             },
        //                                             function (err, result) {
        //                                                 if (err) {
        //                                                     console.log('Error-->' + err);
        //                                                 } else {
        //                                                     console.log(
        //                                                         'Status-->' +
        //                                                             result.CommonMsg.Status,
        //                                                     );
        //                                                 }
        //                                             },
        //                                         );
        //                                     }
        //                                 }
        //                             }
        //                         },
        //                     );
        //                 };
        //                 // 上传第一段
        //                 uploadPart(1);
        //             }
        //         }
        //     },
        // );
        // 使用临时URL进行授权访问
        // const bucketName = 'henry-test1';
        // const objectKey = 'one-step/point-file/custom2/';
        // const method = 'PUT';
        // const headers = {
        //     'Content-Type': 'text/plain',
        // };
        // var res = obsClient.createSignedUrlSync({
        //     Method: method,
        //     Bucket: bucketName,
        //     Key: objectKey,
        //     Expires: 3600,
        //     Headers: headers,
        // });
        // var content = 'Hello OBS';

        // var reopt = {
        //     method: method,
        //     url: res.SignedUrl,
        //     withCredentials: false,
        //     headers: res.ActualSignedRequestHeaders || {},
        //     validateStatus: function (status) {
        //         return status >= 200;
        //     },
        //     maxRedirects: 0,
        //     responseType: 'text',
        //     data: content,
        // };

        // axios
        //     .request(reopt)
        //     .then((response) => {
        //         console.log(response);
        //         if (response.status < 300) {
        //             console.log('Creating object using temporary signature succeed.');
        //         } else {
        //             console.log('Creating object using temporary signature failed!');
        //             console.log('status:' + response.status);
        //             console.log('\n');
        //         }
        //         console.log(response.data);
        //         console.log('\n');
        //     })
        //     .catch((err) => {
        //         console.log('Creating object using temporary signature failed!');
        //         console.log(err);
        //         console.log('\n');
        //     });

        // 临时token
        // var myHeaders = new Headers();
        // myHeaders.append("Authorization", "<Your signed string>");
        // myHeaders.append("0", "{");
        // myHeaders.append("1", "}");
        // const url = 'https://iam.cn-east-3.myhuaweicloud.com/v3/auth/tokens?0={&1=}';
        // const options = {
        //     methods: 'POST',
        //     headers: myHeaders,
        //     body: tokenData,
        //     redirect: 'follow'
        // }
        // axios.request(url, tokenData).then((res) => {
        //     console.log(res);
        // }).catch((err) => {
        //     console.log(err);
        // });
    };

    // 下载
    // obsClient.getObject({
    //     Bucket : 'bucketname',
    //     Key : 'objectname'
    // }, function (err, result) {
    //     if(err){
    //            console.error('Error-->' + err);
    //     }else{
    //            console.log('Status-->' + result.CommonMsg.Status);
    //            if(result.CommonMsg.Status < 300 && result.InterfaceResult){
    //                   console.log(result.InterfaceResult.Content);
    //            }
    //     }
    // });
</script>
