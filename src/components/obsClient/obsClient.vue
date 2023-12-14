<template>
    <div>
        <input type="file" id="input-file" @change="onFile">
        <img :src="imgUrl" alt="">
    </div>
</template>
<script setup>
import ObsClient from 'esdk-obs-browserjs/src/obs.js';
import { getToken } from '@/api/modules/huaweicloud';
import {ref, onMounted, reactive} from 'vue';
import axios from 'axios';
import {useObsUpLoadFile} from './obsUpload'

const tokenData = reactive({
    "auth": {
        "identity": {
            "methods": [
                "password"
            ],
            "password": {
                "user": {
                    "domain": {
                        "name": "hid_ri_1f1n3l1494_c"        //IAM用户所属帐号名
                    },
                    "name": "henry",             //IAM用户名
                    "password": "lijian521125"      //IAM用户密码
                }
            }
        },
        "scope": {
            "project": {
                "name": "cn-east-3"               //项目名称
            }
        }
    }
}
);
const url = ref('https://iam.cn-east-3.myhuaweicloud.com/v3/auth/tokens');

let config = {
    methods: 'post',
    url: url.value,
    headers: {
        'Access-Control-Allow-Origin': '*',
        '0': '{',
        '1': '}'
    },
    data: tokenData
}
onMounted(() => {
    axios(config).then(res => {
        console.log(res);
    }).catch(error => {
        console.log(error);
    })
    // getToken(tokenData, {'Access-Control-Allow-Origin':'https://iam.myhuaweicloud.com'}).then(res => {
    //     console.log(res);
    // })
})

let imgUrl = ref('');
let fileName = ''
const onFile = (event) => {
    console.log(event);
    const file = event.target.files[0] ||  event.dataTransfer.files[0];
    console.dir(file);
    console.log(file.name);

    let obsClient = new ObsClient({
        access_key_id: 'YGSPIDOSBOOSQOT8HKBV', // ak
        secret_access_key:'SjF5OLvO3SyMuuenrTCGyK7jYLLNmdnPJPR2nuQx', // sk
        server: 'https://obs.cn-east-3.myhuaweicloud.com' // endPoint
    })
    // 上传进度
    let callback = function(transferredAmount, totalAmount, totalSeconds){
        // 获取上传平均速率（KB/S）
        console.log(transferredAmount * 1.0 / totalSeconds / 1024);
        // 获取上传进度百分比
        console.log(transferredAmount * 100.0 / totalAmount);
        // 百分比取整数
        console.log(Math.floor(transferredAmount * 100.0 / totalAmount))
        if (transferredAmount * 100.0 / totalAmount == 100) {
            imgUrl.value = 'https://' + 'henry-test1' + '.obs.cn-east-3.myhuaweicloud.com/' + 'one-step/point-file/' + fileName;
        }
    };
    fileName = file.name;
    // 上传
    obsClient.putObject({
        Bucket: 'henry-test1',
        Key: 'one-step/point-file/' + file.name, // 路径+文件名
        SourceFile: file,
        ProgressCallback: callback
    }, function (err, result) {
        if (err) {
            console.error('Error-->' + err)
        } else {
            console.log(result)
        }
    })
    

}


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