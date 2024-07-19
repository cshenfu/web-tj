<template>
    <div>
      <a-upload
        :before-upload="beforeUpload"
        :file-list="fileList"
        :on-remove="handleRemove"
        :on-change="handleChange"
        :multiple="true"
        directory
      >
        <a-button>
          <a-icon type="upload" /> Click to Upload
        </a-button>
      </a-upload>
      <a-button @click="handleSubmit" :disabled="!canSubmit">Submit</a-button>
    </div>
  </template>
  
  <script setup>
  import { ref, computed } from 'vue';
  import { message} from 'ant-design-vue';
  
  const fileList = ref([]);
  const maxSize = 50 * 1024 * 1024; // 50MB
  const maxGroups = 5; // 最多五组
  const requiredExtensions = ['shp', 'shx', 'pri', 'dbf'];
  const optionalExtensions = ['xml', 'sbx', 'cpg', 'sbn'];
  
  const getFileExtension = (file) => {
    return file.name.split('.').pop().toLowerCase();
  };
  
  const validateFileType = (file) => {
    const extension = getFileExtension(file);
    return [...requiredExtensions, ...optionalExtensions].includes(extension);
  };
  
  const groupFilesByPrefix = (files = fileList.value) => {
    const groups = {};
    files.forEach((file) => {
      const prefix = file.name.split('.').slice(0, -1).join('.');
      if (!groups[prefix]) {
        groups[prefix] = [];
      }
      groups[prefix].push(file);
    });
    return Object.values(groups);
  };
  
  const canSubmit = computed(() => {
    const groups = groupFilesByPrefix();
    return (
      groups.every((group) =>
        requiredExtensions.every((ext) =>
          group.some((file) => getFileExtension(file) === ext)
        )
      ) && groups.length <= maxGroups
    );
  });
  
  const beforeUpload = (file) => {

    console.log('我就是看看', file);
    const isValidType = validateFileType(file);
  
    if (!isValidType) {
      message.error('Only .shp, .shx, .pri, .dbf, .xml, .sbx, .cpg, and .sbn files are allowed.');
      return false;
    }
  
    const groups = groupFilesByPrefix([...fileList.value, file]);
    const isValidGroupCount = groups.length <= maxGroups;
    console.log('groups', groups);
  
    if (!isValidGroupCount) {
      message.error(`You can only upload up to ${maxGroups} groups of files.`);
      return false;
    }
  
    fileList.value.push(file);
    return false; // Prevent default upload action
  };
  
  const handleRemove = (file) => {
    fileList.value = fileList.value.filter((f) => f.uid !== file.uid);
  };
  
  const handleChange = (info) => {
    const totalSize = fileList.value.reduce((sum, file) => sum + file.size, 0);
    if (totalSize > maxSize) {
      message.error('Total file size exceeds 50MB.');
      fileList.value = info.fileList.slice(0, -1);
    }
  };
  
  const handleSubmit = () => {
    if (canSubmit.value) {
      // Handle form submission
      message.success('All required files uploaded successfully!');
    } else {
      message.error('Please upload all required files.');
    }
  };
  </script>
  
  <style scoped>
  /* Add your custom styles here */
  </style>
  