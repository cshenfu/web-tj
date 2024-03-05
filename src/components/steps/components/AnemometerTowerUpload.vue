<template>
  <div class="up-list">
        <ul>
            <li class="up-load-list" v-for="(item,index) in filesLists" :key="item.name" @mouseover.stop="showDelteBtn(index)" @mouseleave.stop="hideDelteBtn()">
                <iconpark-icon v-show="showDelteBtnIndex === index"  name="guanbi" size="14" class="upload-shanchu" @click="deleteFileItem(index)"></iconpark-icon>
                <div class="upload-name" >
                    <iconpark-icon :name="getFileIcon(item.name)" size="18" class="file-icon"></iconpark-icon>{{ item.name }}  
                </div>
                <div class="upload-error" v-if="!item.filePath"><iconpark-icon name="jinggao" size="14px" class="upload-error-icon"></iconpark-icon>{{ item.msg }}</div>
                <div class="upload-success" v-if="item.filePath">
                    <div class="upload-success-tip"> 如有该测风塔照片可上传上限2个(照片格式为jpg、png)，单文件最大5M</div>
                    <a-form-item-rest >  
                        <div class="upload-img-content">
                            <Upload
                                name="pic"
                                class="input-margin-top"
                                :showUploadList ="false"
                                :fileTypes="fileType" 
                                :fileSize="fileSize"
                                :dataObj="dataObj"
                                :maxCount="2"
                                :fileTypeMessage="'照片格式为jpg、png（仅能选择该格式）'"
                                fileSizeMessage="照片大小不能超过5M"
                                @upFileList ="(e)=>upImgList(e,index)"
                                >
                            </Upload>
                            <ul class="img-list">
                                <li v-for="(item,childrenIndex) in item.children" :key="index" @mouseover="showImgDelteBtn(item)" @mouseleave="hideImgDelteBtn()">
                                    <img :src="item.filePath" alt="" >
                                    <iconpark-icon v-show="imgShowBtnIndex === item"  name="guanbi" size="14" class="upload-img-shanchu" @click="deleteTowerImgItem(index,childrenIndex)"></iconpark-icon>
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

import {fileIconList} from "@/assets/js/static.js";
import { useShowBtn } from '../step';
import Upload from '@/components/upload/Upload.vue';
const props = defineProps({
    filesList: {
        type: Array,
        default: ()=>[]
    },
})
const emit = defineEmits(['upImgList','deleteTowerUploadFileItem','deleteTowerImgItem'])

const {imgShowBtnIndex,showImgDelteBtn,hideImgDelteBtn}  = useShowBtn()
const filesLists = ref(props.filesList)
const fileSize = 5
const fileType = "jpeg,png,jpg"
const maxCount = 2
const dataObj = ref({
  id:1,
  val:2
})
// 根据文件类型显示图标
const getFileIcon  = (fileName) => {
    let fileIcon = fileName.substring(fileName.lastIndexOf('.') + 1).toLowerCase();
    return fileIconList[fileIcon] || 'txt'
}
watch(() => props.filesList, (val) => { 
    filesLists.value= val
    console.log('filesLists',filesLists.value);
    
},{deep:true,immediate:true})

const showDelteBtnIndex = ref(null)
// 显示隐藏文件删除按钮
const showDelteBtn = (val) => {
    showDelteBtnIndex.value = val
}
const hideDelteBtn = () => {
    showDelteBtnIndex.value = null
}
// 删除文件
const deleteFileItem = (index) =>{
    emit('deleteTowerUploadFileItem',index)
}
// 删除图片
const deleteTowerImgItem = (index,childrenIndex) => {
    emit('deleteTowerImgItem',index,childrenIndex)
}
// 更新图片列表
const upImgList = (val,index) => {
    // todo 需要调上传接口，把文件路径返回来的结果进行赋值
    emit('upImgList',{index:index,result:val})
}
</script>
<style scoped lang='scss'>
.up-list {
    ul {
        .up-load-list {
            max-width: 532px;
            padding: 14px 16px 11px 16px;
            background: #FAFAFA;
            border-radius: 4px;
            font-size: 12px;
            font-family: PingFangSC, PingFang SC;
            color: #363B4D;
            line-height: 12px;
            margin:0 0 12px 0;
            &:first-child {
                margin-top: 12px;
            }
            cursor: pointer;
            position: relative;
            // display: flex;
            // align-items: center;
            .upload-name {
                height: 20px;
                display: flex;
                align-items: center;
                margin-bottom: 13px;
                .file-icon {
                    margin-right: 8px;
                    
                }
            }
            .upload-shanchu {
                position: absolute;
                top:-10px;
                right: -3px;
                cursor: pointer;
            }
            .upload-error {
                display: flex;
                .upload-error-icon {
                    margin-right: 6px;
                    color: #FE830F;
                }
            }
            .upload-success {
                .upload-success-tip {
                    font-size: 12px;
                    font-family: PingFangSC, PingFang SC;
                    color: #7C8294;
                    line-height: 12px;
                    margin-bottom: 15px;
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
    display: flex;
    .img-list {
        display: flex;
        li {
             position: relative;
             margin-right: 12px;
             .upload-img-shanchu {
                position: absolute;
                top: -10px;
                right: -10px;
             }
        }
        img {
            width: 52px;
            height: 52px;
            border-radius: 4px;
            border: 1px solid #036B64;
        }
    }
}
.input-margin-top {
    margin-top: 0;
}
</style>