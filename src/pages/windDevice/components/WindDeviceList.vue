<template>
    <div class="wind-power-equipment">
        <div class="btn-list">
            <div class="btn-list-item" @click="importFile">
                <iconpark-icon name="daoru" size="12" class="add-icon"></iconpark-icon>
                导入数据</div
            >
            <div class="btn-list-item" @click="addDevice">
                <iconpark-icon name="xinzeng" size="12" class="add-icon"></iconpark-icon>
                新增设备</div
            >
        </div>
        <wind-device-search-bar
            ref="windDeviceSearchRef"
            @search="handleSearch"
        ></wind-device-search-bar>
        <table-list
            class="project-table"
            :loading="loading"
            :tableData="dataList"
            :tableColumn="WIND_DEVICE_TABLE_LIST_CLOUMN"
            :page="page"
            :customRow="getRowData"
            @changePage="changePage"
        >
            <template #deviceType="record">
                {{ record.deviceType ? GETDEVICETYPE[record.deviceType] : '--' }}
            </template>
            <template #devicePowerThrustCurveId="record">
                <span
                    class="check-name"
                    v-if="!record?.devicePowerThrustCurveId"
                    @click.stop="goDetail(record.id, 1)"
                    >查看</span
                >
            </template>
            <template #thrustCoeffcicent="record">
                <span
                    class="check-name"
                    v-if="!record?.thrustCoeffcicent"
                    @click.stop="goDetail(record.id, 1)"
                    >查看</span
                >
            </template>
            <template #towerLoadStatus="record">
                <span
                    class="check-name"
                    v-if="record?.towerLoadStatus"
                    @click.stop="goDetail(record.id, 2)"
                    >查看</span
                >
                <span class="check-name check-name-no" v-if="!record?.towerLoadStatus">未录入</span>
            </template>
            <template #towerWeightStatus="record">
                <span
                    class="check-name"
                    v-if="record?.towerWeightStatus"
                    @click.stop="goDetail(record.id, 3)"
                    >查看</span
                >
                <span class="check-name check-name-no" v-if="!record?.towerWeightStatus"
                    >未录入</span
                >
            </template>
            <template #operation="record">
                <div class="operation-btn">
                    <span class="operation-btn-item" @click.stop="editFile(record)">编辑</span>
                    <span class="operation-btn-item" @click.stop="deleteFile(record)">删除</span>
                </div>
            </template>
        </table-list>
        <!-- 删除 -->
        <tips-modal
            v-if="openTipsPowerModal"
            :width="'490px'"
            title="删除提示"
            :tipType="'danger'"
            class="tip-content-modal"
            :okText="'确定删除'"
            :openTipsModal.sync="openTipsPowerModal"
            @handleChangeFileModal="handleChangeClose"
        >
            <template #contentBody>
                <div v-if="!isDeleteSucessMemo">
                    <p class="modalTip">确定删除该设备信息么？</p>
                    <span class="modalTip-memo">设备编号：{{ currentData?.deviceCode }}</span>
                    <span class="modalTip-memo">设备型号：{{ currentData?.deviceModel }}</span>
                </div>
                <div v-else>
                    <p class="modalTip">存在项目草稿或计算中项目引用该机型，暂时无法删除</p>
                    <span class="modalTip-memo">{{ isDeleteSucessMemo }}</span>
                </div>
            </template>
            <template #footerSlot v-if="isDeleteSucessMemo">
                <a-button type="primary" @click="() => handleChangeClose(fasle)"> 知道了</a-button>
            </template>
        </tips-modal>
        <!-- 导入数据 -->
        <import-file-modal
            importFileMemo="目前支持excel、wtg格式导入"
            :fileTypes="['xlsx', 'xls', 'wtg']"
            v-model:importFileFlg="importFileFlg"
            v-model:problemList="problemList"
            v-if="importFileFlg"
            @updateFIleData="updateFIleData"
        >
            <template #contentBodyHead>
                <div class="tuning-tip">
                    <iconpark-icon name="jinggao" size="18" class="success"></iconpark-icon>
                    <span class="tuning-tip-title">说明：导入相同名称的数据，会进行数据覆盖</span>
                </div>
                <div class="tuning-example"
                    >导入前请先下载excel导入模板，
                    <span
                        @click="
                            downloadFile(
                                'https://whln-prod-public.obs.cn-north-4.myhuaweicloud.com/template/%E9%A3%8E%E6%9C%BA%E8%AE%BE%E5%A4%87%E5%BD%95%E5%85%A5%E6%A8%A1%E6%9D%BF.xlsx',
                            )
                        "
                        >下载模板
                    </span>
                </div>
            </template>
        </import-file-modal>
    </div>
</template>

<script setup>
    import { ref, nextTick, onBeforeMount, onMounted, watch, computed } from 'vue';
    import WindDeviceSearchBar from './WindDeviceSearchBar.vue';
    import TableList from '@/components/tableList/TableList.vue';
    import ImportFileModal from './ImportFileModal.vue';
    import { WIND_DEVICE_TABLE_LIST_CLOUMN, GETDEVICETYPE, POWER_REGULATION } from '../windDevice';
    import TipsModal from './TipsModal.vue';
    import {
        getWIndDeviceData,
        deleteWindDevice,
        importWindDeviceFile,
    } from '@/api/modules/wind/windDevice';
    import dayjs from 'dayjs';
    import { parseWTGXML, readFileAsText } from '@/utils/readWtgFile';
    import { message } from 'ant-design-vue';
    import { useRouter } from 'vue-router';
    const props = defineProps({
        draftListTotal: {
            type: Number,
            default: 0,
        },
        itemType: {
            type: Number,
            default: 1,
        },
    });

    const emits = defineEmits([]);
    const router = useRouter();

    const windDeviceSearchRef = ref(null);
    const dataList = ref([]);
    const page = ref({
        pageNo: 1,
        pageSize: 10,
        totalNum: 0,
    });
    const loading = ref(false);
    // 搜索
    const handleSearch = (val) => {
        page.value.current = 1;
        getTableData(val);
    };
    // 初始化数据
    const getTableData = async (val) => {
        loading.value = true;
        const data = {
            source: 1,
            ...val,
            pageNo: page.value.pageNo,
            pageSize: page.value.pageSize,
        };
        try {
            let res = await getWIndDeviceData(data);
            console.log(res);
            if (res.code == 200 && res.data?.list?.length) {
                dataList.value = res.data?.list.map((m) => {
                    let str = POWER_REGULATION.filter((n) => n.value == m.powerType);
                    return {
                        ...m,
                        powerType: str.length ? str[0]['label'] : m.powerType,
                    };
                });
                page.value.totalNum = res.data.total;
            } else {
                dataList.value = [];
                page.value.totalNum = 0;
            }
            loading.value = false;
        } catch (error) {
            loading.value = false
            console.log(error);
        }
    };

    // 获取页面分页
    const changePage = (val) => {
        let { pageNo, pageSize } = val;
        page.value.pageNo = pageNo;
        page.value.pageSize = pageSize;
        getTableData(windDeviceSearchRef.value.searchKey);
    };
    // 新增设备
    const addDevice = () => {
        router.push({
            path: '/windDevice/add',
        });
    };
    // 导入文件
    const importFileFlg = ref(false);
    // 上传文件报错
    const problemList = ref([]);
    const importFile = () => {
        importFileFlg.value = true;
    };
    // 读取文件数据，
    const handleFileUpload = async (file) => {
        if (!file) return;
        try {
            const text = await readFileAsText(file);
            const result = parseWTGXML(text);
            sessionStorage.setItem('wtgFileResult', JSON.stringify(result));
        } catch (error) {
            message.error('文件解析失败');
        }
    };
    // 获取上传文件
    const updateFIleData = async (file) => {
        console.log('上传文件', file);
        if (file.fileType === 'wtg') {
            await handleFileUpload(file.fileList[0].originFileObj);
            router.push({
                path: '/windDevice/add',
                query: {
                    type: 'wtg',
                },
            });
        } else {
            // 上传文件
            updateFile(file.fileList[0].originFileObj);
        }
    };
    // 上传文件
    const updateFile = async (val) => {
        try {
            let formData = new FormData();
            formData.append('file', val);
            let res = await importWindDeviceFile(formData);
            if (res.code == 200) {
                const failureNames = Object.keys(res.data.failureNames);
                let flag =
                    failureNames.length === 0 && res.data.failureNames.constructor === Object;
                if (flag) {
                    getTableData(windDeviceSearchRef.value.searchKey);
                    problemList.value = [];
                    message.success('操作成功！');
                    importFileFlg.value = false;
                } else {
                    problemList.value = res.data.failureNames;
                    console.log('提交失败', problemList.value);
                }
            }
        } catch (error) {}
    };
    // 表格进详情
    const getRowData = (row) => {
        return {
            onclick: () => {
                console.log('row', row);
                router.push({
                    path: '/windDevice/detail',
                    query: {
                        id: row.id,
                    },
                });
            },
        };
    };
    // 编辑数据
    const editFile = (val) => {
        router.push({
            path: '/windDevice/add',
            query: {
                id: val.id,
                type: 'edit',
            },
        });
    };
    // 删除相关操作
    const openTipsPowerModal = ref(false);
    const currentData = ref(null);
    const isDeleteSucessMemo = ref('');
    const handleChangeClose = (val) => {
        if (val) {
            confirmDelete();
        }
        openTipsPowerModal.value = !openTipsPowerModal.value;
        isDeleteSucessMemo.value = '';
    };
    // 删除
    const deleteFile = (val) => {
        console.log('删除', val);
        currentData.value = val;
        openTipsPowerModal.value = !openTipsPowerModal.value;
    };
    // 确认删除
    const confirmDelete = () => {
        console.log('确认删除');
        deleteWindDevice(currentData.value.id).then((res) => {
            if (res.code == 200 && res.data) {
                message.success('操作成功！');
                handleSearch(windDeviceSearchRef.value.searchKey);
                isDeleteSucessMemo.value = '';
            } else {
                isDeleteSucessMemo.value = res.data;
            }
        });
    };
    // watch(
    //     () => props.itemType,
    //     () => {
    //         windDeviceSearchRef.value.resetSearch();
    //     },
    // );
    // 查看详情到指定位置
    const goDetail = (id, type) => {
        console.log(id, type);
        router.push({
            path: '/windDevice/detail',
            query: {
                id: id,
                detailType: type,
            },
        });
    };
    const downloadFile = (path) => {
        path && window.open(path);
    };
    onBeforeMount(async () => {});
    onMounted(() => {
        handleSearch(windDeviceSearchRef.value.searchKey);
    });
</script>
<style scoped lang="scss">
    $primary-color: var(--theme);
    .wind-power-equipment {
        position: relative;
        .btn-list {
            display: flex;
            position: absolute;
            top: -60px;
            right: 0px;

            .btn-list-item {
                height: 32px;
                border-radius: 4px;
                border: 1px solid #036b64;
                padding: 0 12px;
                font-size: 14px;
                // background: #036b64;
                font-weight: bold;
                color: #036b64;
                line-height: 32px;
                text-align: center;
                display: flex;
                align-items: center;
                justify-content: center;
                margin-right: 12px;
                cursor: pointer;
                &:last-child {
                    margin-right: 0;
                }
                .add-icon {
                    margin-right: 5px;
                }
            }
        }
        .search-item {
            // height: 40px;
            display: flex;
            justify-content: space-around;
            align-items: center;
            margin-right: 12px;
            margin-bottom: 12px;

            &:last-child {
                margin-right: 0;
            }

            .search-label-self {
                flex: 0 0 auto;
                // padding: 0 12px;
                // min-width: 60px;
                margin-right: 12px;
                font-size: 12px;
                color: #363b4d;
            }

            .site-input-split {
                background-color: #fff;
            }

            .site-input-right {
                border-left-width: 0;

                &:hover {
                    border-left-width: 1px;
                    border-right-width: 1px;
                }
            }

            // 联合输入框
            .range-number-cont {
                height: 30px;
                border: 1px solid red;
                display: flex;
                justify-content: space-between;
                z-index: 1;
                white-space: nowrap;
                border: 1px solid #ccc;
                box-sizing: border-box;
                border-radius: 6px;
                align-items: center;
                background-color: #fff;
                transition: all linear 0.1s;

                .custom-icon {
                    flex: none;
                    width: 12px;
                    text-align: center;
                }

                &.unActive {
                    border-color: #ccc;
                }

                &.active {
                    border-color: $primary-color;
                }

                &.error {
                    border-color: red;
                }

                :deep(.ant-input-number) {
                    flex: 1;
                    position: relative;
                    z-index: 11;
                    border-color: transparent;
                    background-color: transparent;
                    box-shadow: none;

                    &:first-child {
                        border-radius: 6px 0 0 6px;
                        border-right: none;
                    }

                    &:last-child {
                        border-radius: 0 6px 6px 0;
                        border-left: none;
                    }
                }

                :deep(
                        .ant-input-number-status-error:not(.ant-input-number-disabled):not(
                                .ant-input-number-borderless
                            ).ant-input-number:hover
                    ) {
                    border-color: transparent;
                    box-shadow: none;
                }

                :deep(
                        .ant-input-number-status-error:not(.ant-input-number-disabled):not(
                                .ant-input-number-borderless
                            ).ant-input-number:focus
                    ) {
                    border-color: transparent;
                    box-shadow: none;
                }
            }
        }

        .status-tag {
            width: 52px;
            height: 22px;
            background: #fef1df;
            border-radius: 2px;
            text-align: center;
            font-size: 12px;
        }

        .pending-icon {
            line-height: 22px;
            color: #ff8411;
        }

        .long-time {
            font-size: 12px;
            line-height: 12px;
            color: #7c8294;
            margin-top: 5px;
        }

        .finish-icon {
            background: #e8f7e3;
            color: #50b72a;
        }

        .green {
            color: $primary-color;
        }
    }
    .check-name {
        font-size: 12px;
        color: #036b64;
        cursor: pointer;
    }
    .check-name-no {
        color: #ccc;
        cursor: default;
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
</style>
