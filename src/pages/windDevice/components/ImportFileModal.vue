<template>
    <div class="import-file-modal">
        <a-modal
            :width="width"
            title="导入文件"
            :tipType="'success'"
            class="tip-content-modal"
            :okText="'确定上传'"
            v-model:open="open"
            @ok="handleChangeClose(true)"
            @cancel="handleChangeClose(false)"
        >
            <slot name="contentBodyHead" v-if="$slots.contentBodyHead"></slot>
            <slot name="contentBody">
                <template v-if="!problemList.length">
                    <a-upload
                        class="content-add-upload"
                        name="file"
                        :maxCount="1"
                        :showUploadList="false"
                        v-model:file-list="fileList"
                        :customRequest="customRequest"
                        :before-upload="beforeUpload"
                        @change="handleChange"
                        list-type="picture-card"
                    >
                        <div>
                            <iconpark-icon :size="30" name="shangchuanshuju"></iconpark-icon>
                            <div style="margin-top: 8px">{{ importFileMemo }}</div>
                        </div>
                    </a-upload>
                    <span v-show="isShowRequire" class="content-add-tip">请上传导入文件</span>
                    <ul v-if="fileList.length">
                        <li
                            v-for="(file, fileIndex) in fileList"
                            :key="fileIndex"
                            class="file-list"
                        >
                            <iconpark-icon name="xlsl"></iconpark-icon>
                            <span>{{ file['name'] }}</span>
                            <iconpark-icon
                                @click="delFile(fileIndex)"
                                class="file-del-icon"
                                name="shanchu"
                            ></iconpark-icon>
                        </li>
                    </ul>
                </template>
                <ul class="problem-list" v-if="computedProblemList.length">
                    <li v-for="(item, index) in computedProblemList" :key="index">
                        <a-popover overlay-class-name="name-popover-self name-popover-self-large">
                            <template #content>
                                {{ item.lines }}
                            </template>
                            <div class="ellipsis-text-name">{{ item.problem }}</div>
                        </a-popover>
                    </li>
                </ul>
            </slot>
        </a-modal>
    </div>
</template>

<script setup>
    import { ref, reactive, toRefs, onBeforeMount, onMounted, watch, computed } from 'vue';
    import { message, Upload } from 'ant-design-vue';
    // import { importwindPower } from '@/api/modules/windPower.js';
    const props = defineProps({
        importFileFlg: {
            type: Boolean,
            default: false,
        },
        width: {
            type: String,
            default: '500px',
        },
        importFileMemo: {
            type: String,
        },
        fileTypes: {
            type: Array,
        },
        problemList: {
            type: [Array, Object],
            default: () => [] || {},
        },
    });
    const emit = defineEmits(['update:importFileFlg', 'updateFIleData', 'update:problemList']);
    const open = computed({
        get() {
            return props.importFileFlg;
        },
        set(value) {
            emit('update:importFileFlg', value);
        },
    });
    const computedProblemList = computed(() => {
        if (Array.isArray(props.problemList) && props.problemList.length > 0) {
            return props.problemList;
        } else {
            return showFileErrorInfo(props.problemList);
        }
    });
    const fileType = ref('');
    const fileList = ref([]);
    const isShowRequire = ref(false);
    // 上传前拦截
    const beforeUpload = (file) => {
        fileType.value = file.name.substring(file.name.lastIndexOf('.') + 1).toLowerCase();
        //  判断文件类型是否存在
        const isHasFileFlag = props.fileTypes.includes(fileType.value);
        if (isHasFileFlag) {
            if (file.size / 1024 / 1024 > 100000) {
                message.error('文件最大限制为100M');
                return false || Upload.LIST_IGNORE;
            } else {
                console.log(fileList);
            }
        } else {
            let str = props.fileTypes.join('、');
            message.error(`请上传${str}格式文件`);
            return false || Upload.LIST_IGNORE;
        }
        isShowRequire.value = false;
    };
    // 删除文件
    const delFile = (index) => {
        fileList.value.splice(index, 1);
    };
    const handleChange = (info) => {};
    // 自定义上传逻辑
    const customRequest = () => {
        console.log('自定义上传');
    };
    const handleChangeClose = (val) => {
        if (val) {
            if (fileList.value.length > 0) {
                console.log(fileList.value[0]);
                emit('updateFIleData', { fileList: fileList.value, fileType: fileType.value });
                isShowRequire.value = false;
            } else {
                isShowRequire.value = true;
                return;
            }
            emit('update:problemList', []);
        } else {
            fileList.value = [];
            isShowRequire.value = false;
            emit('update:problemList', []);
            emit('update:importFileFlg', false);
        }
    };
    const showFileErrorInfo = (obj) => {
        let countMap = {};
        for (let key in obj) {
            if (obj.hasOwnProperty(key)) {
                let value = obj[key];
                if (countMap[value]) {
                    countMap[value].count++;
                    countMap[value].lines.push(key);
                } else {
                    countMap[value] = { problem: value, count: 1, lines: [key] };
                }
            }
        }
        let result = Object.values(countMap);
        return result;
    };
    onBeforeMount(() => {
        //console.log('2.组件挂载页面之前执行----onBeforeMount')
    });
    onMounted(() => {
        //console.log('3.-组件挂载到页面之后执行-------onMounted')
    });

    defineExpose({});
</script>
<style scoped lang="scss">
    .content-add-upload {
        :deep(.ant-upload.ant-upload-select) {
            width: 100% !important;
            margin-top: 20px;
        }
    }

    .tuning-tip {
        display: flex;
        padding: 8px 0 5px 0;
        background: #fef1df;
        border-radius: 4px;
        margin-bottom: 20px;

        .success {
            color: #fe830f;
            margin: 0 9px 0 12px;
        }

        .tuning-tip-title {
            font-size: 14px;
            color: #21263f;
            line-height: 22px;
        }
    }

    .tuning-example {
        font-size: 14px;
        color: #363b4d;
        line-height: 12px;
        margin-top: 20px;

        span {
            color: #036b64;
            cursor: pointer;
        }
    }

    .file-list {
        display: flex;
        align-items: center;

        span {
            margin: 0 5px;
        }

        .file-del-icon {
            cursor: pointer;
            visibility: hidden;
        }

        &:hover {
            .file-del-icon {
                visibility: visible;
            }
        }
    }

    .content-add-tip {
        color: #ff3e3e;
        font-size: 12px;
    }

    .problem-list {
        max-height: 50vh;
        overflow-y: auto;
        margin-top: 20px;

        li {
            width: 409px;
            // height: 40px;
            background: #ffffff;
            border-radius: 4px;
            border: 1px solid #e5e5e5;
            padding: 10px 16px;
            font-size: 12px;
            color: #363b4d;
            line-height: 14px;
        }
    }
</style>
