<template>
    <div class="flex-horizontal">
        <a-upload
            class="uploadImg"
            list-type="picture-card"
            :accept="props.fileType"
            :disabled="maxFileLength <= fileList.length"
            :showUploadList="false"
            :customRequest="customRequest"
            :before-upload="beforeUpload"
        >
            <div style="margin-top: 8px">
                <iconpark-icon :size="20" name="shangchuantupian"></iconpark-icon>
            </div>
        </a-upload>
        <ul class="file-components">
            <li class="file-item" v-for="(file, fileIndex) in fileList">
                <iconpark-icon
                    class="close-file-item"
                    name="guanbi"
                    @click="delFileItem(fileIndex)"
                ></iconpark-icon>
                <a-image style="font-size: 12px" :src="file.url" />
                <!-- <img :src="file.url" alt="" /> -->
            </li>
        </ul>
    </div>
</template>
<style scoped lang="scss">
    @import './uploadImg.scss';
</style>
<script setup>
    import { ref } from 'vue';
    import { useObsUpload } from '../../../../obsClient/obsUpload';
    import { obsClientInfo } from '@/assets/js/static.js';
    let obsUpload = useObsUpload();
    const props = defineProps({
        fileType: {
            deep: true,
            type: String,
            default: '.png,.jpg,.jpge',
        },
        maxFileLength: {
            deep: true,
            type: Number,
            default: 2,
        },
    });
    const fileList = ref([]);
    const fileListInfo = ref([]);
    // 上传前验证
    const beforeUpload = async (file) => {
        console.log(file);
        let uploadResult = await obsUpload.uploadFile(file);
        console.log(uploadResult);
        fileList.value.push({
            url: uploadResult.obsPath,
            file: file,
        });
        fileListInfo.value.push({
            fileName: file.name,
            filePath: uploadResult.obsPath,
            suffix: '.' + file.name.split('.')[file.name.split('.').length - 1],
        });
        console.log(fileListInfo.value);
    };
    // 删除图片
    const delFileItem = (index) => {
        fileList.value.splice(index, 1);
        fileListInfo.value.splice(index, 1);
    };
    // 自定义上传文件
    const customRequest = (file) => {
        console.log(file);
    };
    // 获取上传图片的文件信息
    const getData = () => {
        // [{"fileName":"123","filePath":"456","suffix":".jpg"}
        return fileListInfo.value;
    };
    // 根据项目ID回显图片信息
    const updateFileData = (data) => {
        fileList.value = [];
        fileListInfo.value = [];
        if (data && data.length) {
            // resetFileUrl(data);
            const files = ref([]);
            const infos = ref([]);
            data.map(async (ele, eleIndex) => {
                const path = ele.filePath;
                const formatPath = decodeURIComponent(path.split('?')[0]);
                const filePath = formatPath.split(obsClientInfo.domain + ':443/')[1];
                console.log(filePath);
                const result = await obsUpload.getFileUrl(decodeURIComponent(filePath));
                setTimeout(() => {
                    infos.value.push({
                        suffix: ele.suff,
                        fileName: ele.fileName,
                        filePath: obsUpload.urlPath.value,
                    });
                    files.value.push({
                        file: null,
                        url: obsUpload.urlPath.value,
                    });
                    if (eleIndex === data.length - 1) {
                        fileList.value = files.value;
                        fileListInfo.value = infos.value;
                        console.log(fileList.value);
                    }
                }, 2000);
            });
        }
    };
    // 回显图片路径逻辑处理
    const resetFileUrl = (fileInfos) => {
        fileListInfo.value = [];
        fileList.value = [];
        fileInfos.map(async (ele, eleIndex) => {
            const path = ele.filePath;
            const formatPath = decodeURIComponent(path.split('?')[0]);
            const filePath = formatPath.split('obs.cn-east-3.myhuaweicloud.com:443/')[1];
            console.log(filePath);
            await obsUpload.getFileUrl(decodeURIComponent(filePath));
            const resultPath = obsUpload.urlPath;
            console.log(resultPath);
            fileInfos.value[eleIndex]['filePath'] = resultPath.value;
            fileList.value[eleIndex]['url'] = resultPath.value;
        });
        console.log(fileList);
    };
    defineExpose({
        getData,
        updateFileData,
    });
</script>
