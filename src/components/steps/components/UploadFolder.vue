<template>
    <div class="upload-folder">
        <div class="folder-upload">
            <a-upload
                :disabled="disabled"
                :file-list="fileList"
                :before-upload="beforeUpload"
                :custom-request="customRequest"
                :on-remove="handleRemove"
                multiple
                :show-upload-list="false"
            >
                <div class="up-load-file">
                    <iconpark-icon
                        name="shangchuanwenjian"
                        size="20"
                        class="up-load-file-icon"
                    ></iconpark-icon>
                </div>
            </a-upload>
            <div class="tip"
                >目前支持 doc、docx、pdf 格式<br />
                pdf需非拍摄、扫描的纯照片/图片格式，最多上传1个文件，文件最大200M
            </div>
        </div>
        <div v-if="fileGroups.length > 0" class="up-list">
            <ul>
                <li v-for="(group, groupIndex) in fileGroups" :key="groupIndex" class="up-load-list">
                    <div v-for="(file, index) in group.files" :key="index">
                        <iconpark-icon
                            name="guanbi"
                            size="14"
                            class="upload-shanchu"
                            @click="removeGroup(groupIndex)"
                        ></iconpark-icon>
                        <div class="upload-name">
                            <iconpark-icon
                                name="tongyongwenjian"
                                size="18"
                                class="file-icon"
                            ></iconpark-icon>
                            <div class="file-progress">
                                <span
                                    class="file-name"
                                    :class="group.errorMessage ? 'err-msg' : ''"
                                >
                                    {{ file.file.name }}
                                </span>
                                <div class="loader-check">
                                    <a-progress
                                        v-if="file.uploadProgress.percent&& file.uploadProgress.percent !== 100"
                                        :showInfo="false"
                                        size="small"
                                        class="loading-progress"
                                        :stroke-color="{
                                            '0%': '#108ee9',
                                            '100%': '#87d068',
                                        }"
                                        :strokeWidth="2"
                                        :percent="file.uploadProgress.percent"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                    <div class="upload-error" v-if="group.errorMessage">
                      <iconpark-icon
                          name="jinggao"
                          size="14px"
                          class="upload-error-icon"
                      ></iconpark-icon
                      >{{ group.errorMessage }}
                  </div>
                </li>
            </ul>
        </div>
    </div>
</template>

<script setup>
    import { ref, reactive, onMounted } from 'vue';
    import { message} from 'ant-design-vue';
    import { useObsUpload } from '../../obsClient/obsUpload';
    const emits = defineEmits(['getCheckData']);
    // 文件list与展示的数据
    const fileList = ref([]);
    const fileGroups = ref([]);
    const disabled = ref(false);

    // 必须得文件类型以及部分文件类型
    const requiredTypes = ['shp', 'shx', 'dbf', 'prj'];
    const optionalTypes = ['xml', 'sbx', 'cpg', 'sbn'];

    // 临时文件存储，用于分组数据
    const tempFileGroups = reactive({});

    // 初始化obs,封装方法
    // const obsClient = new OBS({
    //   endpoint: 'https://your-obs-endpoint', // 替换为你的 OBS 终端节点
    //   accessKeyId: 'your-access-key-id', // 替换为你的 Access Key ID
    //   secretAccessKey: 'your-secret-access-key', // 替换为你的 Secret Access Key
    //   apiVersion: '2018-04-08' // API 版本号
    // });

    // 上传前文件校验
    const beforeUpload = (file) => {
        const fileNameParts = file.name.split('.');
        const baseName = fileNameParts[0]; // Take the first part before the first '.'
        const ext = fileNameParts[fileNameParts.length - 1];

        // 初始化分组
        if (!tempFileGroups[baseName]) {
            tempFileGroups[baseName] = [];
        }

        // 文件类型校验
        const isValidFileType = [...requiredTypes, ...optionalTypes].includes(ext);
        if (!isValidFileType) {
          message.error(`文件类型 ${ext} 不被支持`);
            return false;
        }

        const isLt50M = file.size / 1024 / 1024 < 50;
        if (!isLt50M) {
          message.warning('文件大小不能超过 50MB');
            return false;
        }

        // 将文件添加到对应的组中
        tempFileGroups[baseName].push({
            file,
            ext, // 文件类型
            uploadProgress: { percent: 0, status: 'active' }, //上传进度条
            filePath: null, // obs 文件存储路径
        });

        organizeFiles();

        return validateGroups();
    };

    // 分组数据校验必须文件以及名称是否重复，分组数量
    const validateGroups = () => {
        const tempFileGroupsKeys = Object.keys(tempFileGroups);

        if (tempFileGroupsKeys.length > 5) {
            alert('最多上传五组数据');
            return false;
        }

        let allValid = true;

        fileGroups.value.forEach((group) => {
            const extList = group.files.map((file) => file.file.name.split('.').pop());
            const hasAllRequiredTypes = requiredTypes.every((type) => extList.includes(type));
            const fileNames = group.files.map((file) => file.file.name);
            const nameCounts = fileNames.reduce((acc, name) => {
                acc[name] = (acc[name] || 0) + 1;
                return acc;
            }, {});

            const duplicates = Object.entries(nameCounts)
                .filter(([name, count]) => count > 1)
                .map(([name]) => {
                  const exts = [...new Set(
                    group.files
                        .filter((file) => file.file.name === name)
                        .map((file) => file.ext)
                )];
                return { name, exts: exts.length ? exts[0] : '' };
                });
                if (!hasAllRequiredTypes) {
                  const missingFiles = requiredTypes.filter(type => !extList.includes(type));
                  if (missingFiles.includes('prj') && missingFiles.includes('shp')) {
                    group.errorMessage = '缺少.prj 和 .shp 文件，请上传对应的文件，或删除该 .shp 文件';
                  } else if (missingFiles.includes('prj')) {
                    group.errorMessage = '缺少.prj 文件，请上传对应的文件，或删除该 .shp 文件';
                  } else if (missingFiles.includes('shp')) {
                    group.errorMessage = '缺少.shp 文件，请上传对应的文件';
                  } else {
                    group.errorMessage = '该组文件不完整，必须包含 .shp, .shx, .dbf, .prj 文件';
                  }
                  allValid = false;
                } else if (duplicates.length > 0) {
                  group.errorMessage = duplicates.map(d => `.${d.exts}`).join('、')+ '文件重复，请删除重复文件';
                  allValid = false;
                } else {
                  group.errorMessage = null;
                }
        });

        return allValid;
    };

    // 删除每组的数据
    const handleRemove = (file) => {
        const baseName = file.name.split('.')[0];
        delete tempFileGroups[baseName];
        organizeFiles();
    };

    // 将分组数据组装成数组
    const organizeFiles = () => {
        fileGroups.value = [];
        Object.keys(tempFileGroups).forEach((baseName) => {
            const groupFiles = tempFileGroups[baseName];
            fileGroups.value.push({
                baseName,
                files: groupFiles,
                errorMessage: null, // Initialize errorMessage
            });
        });
    };

    // Custom request for uploading files
    const customRequest = ({ file, onSuccess, onError }) => {
        uploadAllFiles();
    };

    //  将所有文件上传到obs
    const uploadAllFiles = async() => {
      disabled.value = true;
      let uploadPromises = await collectAllUploads()
        Promise.all(uploadPromises)
            .then(() => {
                console.log('所有文件上传成功',fileGroups.value);
                emits('getCheckData',fileGroups.value)
                disabled.value = false;
            })
            .catch((err) => {
                console.error('文件上传失败', err);
                disabled.value = true;
            });
      // try {
      //     const uploadPromises = await collectAllUploads();
      //     await Promise.all(uploadPromises);
      //     emits('getCheckData', fileGroups.value);
      // } catch (err) {
      //     console.error('文件上传失败', err);
      // }
    };
    // 收集所有的上传
    const collectAllUploads = async()=> {
      const uploadPromises = [];
      return new Promise((resolve,reject) => {
        fileGroups.value.forEach((group) => {
            group.files.forEach(async (fileObj) => {
                const uploadPromise = await uploadAllFile(fileObj.file, group.baseName);
                uploadPromises.push(uploadPromise);
            });
        });
        resolve(uploadPromises)
      })

    }
    // 初始化上传obs方法
    const uploadAllFile = async(file, baseName) => {
        disabled.value = true
        let obsUpload = useObsUpload();
        return new Promise(async (resolve, reject) => {
            updateUploadProgress(file.name, {percent:obsUpload.processSize});
            try {
              let uploadResult = await obsUpload.uploadFile(file, sessionStorage.getItem('obsFilePath') || '');
              if (uploadResult.obsPath) {
                  updateFilePath(file.name, uploadResult.obsPath);
                  updateUploadProgress(file.name, { percent: 100, status: 'success' });
                  resolve(uploadResult);
              } else {
                  throw new Error('上传失败');
              }
            }catch(error) {
              updateFilePath(file.name, '');
              updateUploadProgress(file.name, { percent:0 , status: 'exception' });
              reject(error)
            }
            // let upObsPath = sessionStorage.getItem('obsFilePath') + baseName

            // obsClient
            //     .putObject(uploadParams)
            //     .on('httpUploadProgress', (event) => {
            //         const progress = {
            //             percent: Math.round((event.loaded / event.total) * 100),
            //             status: 'active',
            //         };
            //         updateUploadProgress(file.name, progress);
            //     })
            //     .send((err, data) => {
            //         if (err) {
            //             updateUploadProgress(file.name, { percent: 100, status: 'exception' });
            //             reject(err);
            //         } else {
            //             const filePath = `https://your-obs-endpoint/your-bucket-name/uploads/${baseName}/${file.name}`;
            //             updateFilePath(file.name, filePath);
            //             updateUploadProgress(file.name, { percent: 100, status: 'success' });
            //             resolve(data);
            //         }
            //     });
        });
    };

    // 更新进度条到相对应的文件中
    const updateUploadProgress = (fileName, progress) => {
        fileGroups.value.forEach((group) => {
            const file = group.files.find((file) => file.file.name === fileName);
            if (file) {
                file.uploadProgress = progress;
            }
        });
    };

    // 更新路径条到相对应的文件中
    const updateFilePath = (fileName, filePath) => {
        fileGroups.value.forEach((group) => {
            const file = group.files.find((file) => file.file.name === fileName);
            if (file) {
                file.filePath = filePath;
            }
        });
    };

    // 删除组中的数据
    const removeGroup = (index) => {
      console.log(fileGroups.value,'删除',index,);
        const baseName = fileGroups.value[index].baseName;
        delete tempFileGroups[baseName];
        organizeFiles();
        emits('getCheckData',fileGroups.value)
    };

    // 回显数据
    const loadExistingData = (val) => {
        val.forEach((group) => {
            const { baseName, files } = group;
            tempFileGroups[baseName] = files.map((file) => ({
                file,
                ext: file.name.split('.').pop(),
                uploadProgress: { percent: 0, status: 'active' }, // Initialize upload progress
                filePath: null, // Initialize file path
            }));
        });
        organizeFiles();
        fileList.value = val.flatMap((group) => group.files.map((file) => file.file));
    };
    defineExpose({
        loadExistingData,
    });
</script>

<style scoped lang="scss">
    .upload-folder {
        margin-top: 20px;
        :deep(.ant-upload-disabled) {
            .up-load-file {
                cursor: not-allowed !important;
            }
        }
        .folder-upload {
            display: flex;
            align-items: center;

            .tip {
                font-size: 12px;
                font-family:
                    PingFangSC,
                    PingFang SC;
                color: #7c8294;
                line-height: 20px;
                margin-left: 16px;
            }
        }

        .up-load-file {
            width: 52px;
            height: 52px;
            background: #f5f6f9;
            border-radius: 4px;
            border: 1px dashed #d2d5e1;
            display: flex;
            justify-content: center;
            align-items: center;
            cursor: pointer;
            transition: border-color linear 0.2s;

            &:hover {
                border-color: #036b64;
            }
        }

        .up-list {
            ul {
                .up-load-list {
                    max-width: 532px;
                    padding: 14px 16px 11px 16px;
                    background: #fafafa;
                    border-radius: 4px;
                    font-size: 12px;
                    font-family:
                        PingFangSC,
                        PingFang SC;
                    color: #363b4d;
                    line-height: 12px;
                    margin: 0 0 12px 0;

                    &:hover {
                        .upload-shanchu {
                            display: block;
                        }
                    }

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
                        position: relative;

                        .file-icon {
                            margin-right: 8px;
                        }

                        .file-name {
                            font-size: 12px;
                            color: #363b4d;
                            line-height: 12px;
                        }

                        .err-msg {
                            color: #ff3e3e;
                        }

                        .file-progress {
                            display: flex;
                            flex-direction: column;
                            flex: 1;
                        }

                        .loader-check {
                            width: 60%;
                            display: flex;
                            align-items: center;

                            .loading-progress {
                                margin-bottom: 0;
                            }
                        }

                        .loading-mark {
                            width: 100%;
                            // width: 18px;
                            // height:18px;
                            // background-color: rgba(#000,0.2);
                            // position: absolute;
                            // text-align: center;
                            line-height: 18px;
                            color: #fff;
                        }
                    }

                    .upload-shanchu {
                        display: none;
                        position: absolute;
                        top: -10px;
                        right: -3px;
                        cursor: pointer;
                    }

                    .upload-error {
                        display: flex;

                        .upload-error-icon {
                            margin-right: 6px;
                            color: #fe830f;
                        }
                    }

                    .upload-success {
                        .upload-success-tip {
                            font-size: 12px;
                            font-family:
                                PingFangSC,
                                PingFang SC;
                            color: #7c8294;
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
                            color: #036b64;
                        }
                    }
                }
            }
        }
    }

    /* Add any component-specific styles here */
</style>
