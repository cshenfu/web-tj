<template>
  <div class="up-list">
        <ul>
            <li v-for="(item,index) in filesLists" :key="item.name" >
                <div class="upload-name" @mouseover="showDelteBtn(index)" @mouseleave="hideDelteBtn()">{{ item.name }}  
                    <iconpark-icon v-show="showDelteBtnIndex == index" name="shanchu" size="12" class="upload-shanchu" @click="deleteItem(index)"></iconpark-icon>
                </div>
                <div class="upload-error" v-if="!item.path">系统检测该塔数据与xxxx.xlsx文件一致，请删除</div>
                <div class="upload-success" v-if="item.path">
                    <a-form-item-rest >  
                        <div class="upload-img-content">
                            <Upload
                                class="input-margin-top"
                                :showUploadList ="false"
                                :fileTypes="fileType" 
                                :fileSize="fileSize"
                                :dataObj="dataObj"
                                :maxCount="maxCount"
                                :fileTypeMessage="'请选择正确的文件类型'"
                                fileSizeMessage="请选择大小限制的"
                                @upFileList ="upFileList"
                                >
                                <template #customBtn>
                                    <div class="upload-img"> 如有该测风塔照片，可<span>上传</span></div>
                                </template>
                            </Upload>
                            <ul class="img-list">
                                <li v-for="(item,index) in defaultImgFiles" :key="index">
                                    <img :src="item.name" alt="">
                                </li>
                            </ul>
                        </div>
                    </a-form-item-rest>
                </div>
            </li>
        </ul>
    </div>
</template>

<script setup>
import { ref,watch, reactive, toRefs, onBeforeMount, onMounted, watchEffect, computed } from 'vue';

import Upload from '@/components/upload/Upload.vue';
const props = defineProps({
    filesList: {
        type: Array,
        default: ()=>[]
    },
})
const emit = defineEmits(['upFileList'])
const filesLists = ref(props.filesList)
const action = "https://www.mocky.io/v2/5cc8019d300000980a055e76"
const fileSize = 5
const fileType = "jpeg,png,jpg"
const maxCount = 2
const defaultImgFiles = ref([])
const dataObj = ref({
  id:1,
  val:2
})

watch(() => props.filesList, (val) => { filesLists.value= val})

const showDelteBtnIndex = ref(null)
// 显示隐藏文件删除按钮
const showDelteBtn = (val) => {
    showDelteBtnIndex.value = val
}
const hideDelteBtn = () => {
    showDelteBtnIndex.value = null
}
const upFileList = (val) => {
    defaultImgFiles.value = val
    emit('upFileList',val)
    console.log('获取上传图片',val);
    
}
</script>
<style scoped lang='scss'>
.up-list {
    ul {
        li {
            font-size: 12px;
            font-family: PingFangSC, PingFang SC;
            color: #363B4D;
            line-height: 12px;
            margin: 4px 0;
            cursor: pointer;
            // display: flex;
            // align-items: center;
            .upload-name {
                height: 20px;
                // border: 1px solid red;
                display: flex;
                align-items: center;
            }
            .upload-shanchu {
                margin-left: 14px;
                cursor: pointer;
            }
            .upload-error {
                // margin-left: 10px;
            }
            .upload-success {
                // margin-left: 10px;
                span {

                }

            }
            .error-font-color {
                color: red;
            }
            .upload-img {
                font-size: 12px;
                span {
                    color: #036B64;
                }
            }
        }
    }
}
.upload-img-content {
    // display: flex;
    // align-items: center;
    .img-list {
        display: flex;
        img {
            width: 20px;
            height: 20px;
            border: 1px solid #036B64;
        }
    }
}
.input-margin-top {
    margin-top: 0;
}
</style>