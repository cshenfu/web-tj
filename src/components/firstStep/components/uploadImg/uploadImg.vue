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
                <iconpark-icon :size="16" name="shangchuanwenjian"></iconpark-icon>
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
    import { reactive, defineProps } from 'vue';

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
    // 上传前验证
    const beforeUpload = (file) => {
        fileList.push({
            url: 'https://t7.baidu.com/it/u=1828534007,3961176568&fm=218&app=126&size=f242,150&n=0&f=JPEG&fmt=auto?s=DF0284444A4307661AAE4C920300E09B&sec=1701536400&t=96b8111fee8b53428bdb42af89db8e1b',
            file: file
        })
    };
    // 删除图片
    const delFileItem = (index) => {
        fileList.splice(index, 1);
    };
    // 自定义上传文件
    const customRequest = () => {
        console.log(111);

    }
</script>
