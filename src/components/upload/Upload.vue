<template>
    <div class="upload-content">
      <div class="upload-item">
          <a-upload
              :showUploadList="false"
              v-model:file-list="fileList"
              :name="name"
              :listType ="listType"
              :multiple="multiple"
              :maxCount="maxCount"
              class="avatar-uploader"
              :customRequest="customRequest"
              :before-upload="beforeUpload"
              @change="handleChange"
          >
          <slot name="customBtn"></slot>
          <div class="up-load-file" v-if="!$slots.customBtn">
              <iconpark-icon name="shangchuanwenjian" v-if="name==='file'" size="20" class="up-load-file-icon"></iconpark-icon>
              <iconpark-icon name="shangchuantupian" v-else size="20" class="up-load-file-icon"></iconpark-icon>
          </div>
      </a-upload>
      <div class="tip-content">
          <slot  name="tip"/>
      </div>
      </div>
      <div class="up-list" v-if="showUploadList">
          <ul>
              <li v-for="(item,index) in fileList" :key="item.name">
                  <span  @mouseover="showDelteBtn(index)" @mouseleave="hideDelteBtn()">{{ item.name }}</span>
                  <iconpark-icon v-show="showDelteBtnIndex == index" name="shanchu" size="12" class="upload-shanchu" @click="deleteItem(index)"></iconpark-icon>
              </li>
          </ul>
      </div>
    </div>
  </template>
  
  <script setup>
  import { ref, reactive, toRefs, onBeforeMount, onMounted, watch,watchEffect, computed } from 'vue';
  import { message,Upload  } from 'ant-design-vue';
  const props = defineProps({
      multiple: {
          type: Boolean,
          default: false
      },
      // 上传参数
      dataObj: {
          type: Object,
          default:()=>{}
      },
      // 类型
      name: {
          type: String,
          default: 'file'
      },
      // 
      listType: {
          type: String,
          default: 'text'
      },
      fileTypes: String,
      defaultFiles: {
          type: Array,
          default: ()=>[]
      },
      maxCount: {
          type: Number,
          default: 1
      },
      fileSize: Number,
      fileTypeMessage: String,
      fileSizeMessage: String,
      showUploadList: {
          type: Boolean,
          default: true
      }
  });
  const emit = defineEmits(['upFileList']);
  onMounted(()=> {
      if(props.defaultFiles.length > 0) {
          fileList.value = props.defaultFiles
      }
  
  })
  const fileList = ref([]);
  const loading = ref(false);
  const fileName = ref('')
  const showDelteBtnIndex = ref(null)
  
  watch(
      () => props.defaultFiles,
      () => {
         fileList.value = props.defaultFiles
      },
  );
  // 文件校验
  const beforeUpload = (file,fileList) => {
      let flag = true;
      console.log('--111--',file);
      fileName.value = file.name
      const type = file.name.substring(file.name.lastIndexOf('.') + 1).toLowerCase();
      const fileTypeResult = props.fileTypes.split(',');
      const isFileType = fileTypeResult.includes(type);
    if (!isFileType) {
      flag = false;
        message.error(props.fileTypeMessage);
        return flag || Upload.LIST_IGNORE;
    }
    if(props.fileSize) {
      const isFileSize = file.size / 1024 / 1024 < props.fileSize;
      if (!isFileSize) {
          flag = false;
          message.error(props.fileSizeMessage);
      }
    }
    return flag || Upload.LIST_IGNORE;
  };
  // 上传文件
  const customRequest = (file) => {
      const formData = new FormData()
      formData.append('file', file.file)
      for (const key in props.dataObj) {  
          if (props.dataObj.hasOwnProperty(key)) {  
            formData.append(key, props.dataObj[key]);  
          }  
        } 
      for(var pair of formData.entries()) {
          console.log(pair[0]+ ', '+ pair[1]); 
      }
      emit("upFileList",fileList.value)
      console.log('file',formData.get('file'));
      console.log('fileList',fileList.value);
  };
  const handleChange = info => {
    if (info.file.status !== 'uploading') {
      console.log(info.file, info.fileList);
    }
    if (info.file.status === 'done') {
      message.success(`${info.file.name} file uploaded successfully`);
    } else if (info.file.status === 'error') {
      message.error(`${info.file.name} file upload failed.`);
    }
  };
  // 显示隐藏文件删除按钮
  const showDelteBtn = (val) => {
      showDelteBtnIndex.value = val
  }
  const hideDelteBtn = () => {
      showDelteBtnIndex.value = null
  }
  // 删除文件
  const deleteItem = (index) =>{
      fileList.value.splice(index,1);
  }
  
  </script>
  <style scoped lang='scss'>
  .upload-content {
      margin-top: 20px;
  }
  .upload-item {
      display: flex;
      align-items: center;
      .avatar-uploader {
          .up-load-file {
              width: 52px;
              height: 52px;
              background: #F5F6F9;
              border-radius: 4px;
              border: 1px dashed #D2D5E1;
              margin-right: 16px;
              display: flex;
              justify-content: center;
              align-items: center;
          }
      }
  }
  .up-list {
      ul {
          li {
              height:16px;
              font-size: 12px;
              font-family: PingFangSC, PingFang SC;
              color: #363B4D;
              line-height: 12px;
              margin: 4px 0;
              cursor: pointer;
              display: flex;
              align-items: center;
               .upload-shanchu {
                  margin-left: 14px;
                  cursor: pointer;
              }
          }
      }
  }
  </style>