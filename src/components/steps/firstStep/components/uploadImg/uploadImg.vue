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
                <img :src="file.url" alt="" />
            </li>
        </ul>
    </div>
</template>
<style scoped lang="scss">
    @import './uploadImg.scss';
</style>
<script setup>
    import { reactive } from 'vue';
    import { useObsUpload } from '../../../../obsClient/obsUpload';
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
    const fileList = reactive([]);
    const fileListInfo = reactive([]);
    // 上传前验证
    const beforeUpload = async(file) => {
        console.log(file);
        let uploadResult = await obsUpload.uploadFile(file);
        console.log(uploadResult);
        fileList.push({
            url: uploadResult.obsPath,
            file: file,
        });
        fileListInfo.push({
            fileName: file.name,
            filePath: uploadResult.obsPath,
            suffix: '.' + file.name.split('.')[file.name.split('.').length - 1],
        })
        console.log(fileListInfo);
    };
    // 删除图片
    const delFileItem = (index) => {
        fileList.splice(index, 1);
        fileListInfo.splice(index, 1);
    };
    // 自定义上传文件
    const customRequest = (file) => {
        console.log(file);
    };
    // 获取上传图片的文件信息
    const getData = () => {
        // [{"fileName":"123","filePath":"456","suffix":".jpg"}
        return fileListInfo;
    };
    defineExpose({
        getData,
    });
</script>
