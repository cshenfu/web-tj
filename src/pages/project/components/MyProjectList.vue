<template>
    <div class="my-project-list">
        <SearchBar
            :searchKey="searchKey"
            @handleSearch="(e) => handleSearch(e)"
            @resetSearch="resetSearch"
        >
            <a-flex :vertical="false" wrap="wrap" class="my-project-list-search">
                <a-cascader
                    @dropdownVisibleChange="(e) => openDropDown(e, 'first')"
                    v-model:value="searchKey.areaCode"
                    style="width: 140px; margin-right: 10px; margin-bottom: 12px"
                    placeholder="所属区域"
                    allowClear
                    :fieldNames="{
                        label: 'regionName',
                        value: 'regionCode',
                        children: 'subList',
                    }"
                    :options="areaCodeOptions"
                >
                    <template #suffixIcon>
                        <iconpark-icon name="xiala" v-if="!isSelectOpen.first"></iconpark-icon>
                        <iconpark-icon
                            name="shouqi"
                            v-if="isSelectOpen.first"
                            :class="isSelectOpen.first ? 'green' : ''"
                        ></iconpark-icon>
                    </template>
                </a-cascader>
                <a-select
                    @dropdownVisibleChange="(e) => openDropDown(e, 'second')"
                    v-model:value="searchKey.projectStatus"
                    style="width: 140px; margin-right: 10px"
                    placeholder="全部状态"
                    allowClear
                >
                    <template #suffixIcon>
                        <iconpark-icon name="xiala" v-if="!isSelectOpen.second"></iconpark-icon>
                        <iconpark-icon
                            name="shouqi"
                            v-if="isSelectOpen.second"
                            :class="isSelectOpen.second ? 'green' : ''"
                        ></iconpark-icon>
                    </template>
                    <a-select-option
                        v-for="(item, index) in PROJECT_STATUS"
                        :value="item.value"
                        :key="item.value"
                        >{{ item.label }}</a-select-option
                    >
                </a-select>
                <div class="search-item">
                    <span class="search-label-self">本期容量</span>
                    <div
                        class="range-number-cont"
                        :class="isError ? 'error' : isActive ? 'active' : 'unActive'"
                    >
                        <div class="range-number-input">
                            <a-input-number
                                style="width: 100%; height: 34px"
                                @mouseover="mouseover"
                                @mouseout="mouseout"
                                @focus="(isActive = true), (isFocus = true)"
                                @blur="blur"
                                :controls="false"
                                placeholder="最小值"
                                :min="0"
                                v-model:value="searchKey.minCurrentProjectCapacity"
                            ></a-input-number>
                        </div>
                        <span class="custom-icon">~</span>
                        <div class="range-number-input">
                            <a-input-number
                                style="width: 100%; height: 34px"
                                @mouseover="mouseover"
                                @mouseout="mouseout"
                                @focus="(isActive = true), (isFocus = true)"
                                @blur="blur"
                                :controls="false"
                                placeholder="最大值"
                                v-model:value="searchKey.maxCurrentProjectCapacity"
                            ></a-input-number>
                        </div>
                    </div>
                </div>
                <div class="search-item">
                    <span class="search-label-self">创建时间</span>
                    <a-range-picker
                        inputReadOnly
                        class="custom-time-picker"
                        v-model:value="searchKey.dataTime"
                        :format="dateFormat"
                        :valueFormat="dateFormat"
                        show-time
                        allowClear
                    >
                        <template #suffixIcon>
                            <iconpark-icon name="riqi"></iconpark-icon>
                        </template>
                    </a-range-picker>
                </div>
                <div class="search-item">
                    <a-input
                        v-model:value="searchKey.projectName"
                        placeholder="项目名称"
                        style="width: 220px; text-align: center"
                        allowClear
                    >
                        <template #suffix>
                            <iconpark-icon name="sousuo" size="12"></iconpark-icon>
                        </template>
                    </a-input>
                </div>
            </a-flex>
        </SearchBar>
        <table-list
            class="project-table"
            id="projectTable"
            :loading="loading"
            :tableData="dataList"
            :tableColumn="MY_TABLE_LIST_CLOUMN"
            :page="page"
            @changePage="changePage"
        >
        <!-- DRAFT(1, "草稿", List.of(1)),
        QUEUE(2, "排队中", List.of(2，3，8)),
        ING(3, "计算中", List.of(4, 7)),
        STOP(4, "计算停止", List.of(5, 6)),
        FINISH(5, "已完成", List.of(9)); -->
            <template #projectStatus="record">
                <!-- 状态为1的草稿数据 -->
                <div
                    class="status-tag default-icon"
                    v-if="record.projectStatus == 1"
                    >草稿</div
                >
                <!-- 计算中（包含： 初始化、计算中、文件待解析、计算完成） -->
                <div
                    v-if="
                        record.projectStatus == 3 
                    "
                    class="status-content"
                    @click.stop="goToResult(record)"
                >
                    <div class="status-tag compute-icon">计算中</div>
                    <div class="long-time">( 预计还剩 {{ record.unDoneHours }} 个小时 )</div>
                </div>
                <!-- 排队中 -->
                <div
                    v-if="record.projectStatus == 2"
                    class="status-tag pending-icon status-content"
                    @click.stop="goToResult(record)"
                >
                    排队中
                </div>
                <!-- 计算停止（包含：异常暂停、计算终止） -->
                <div style="display: flex;align-item:center" v-if="record.projectStatus == 4">
                    <div class="status-content status-tag error-icon" @click.stop="goToResult(record)" style="margin-right: 8px;">
                        计算停止
                    </div>
                    <a-popover placement="topRight" v-if="record.reason">
                        <template #content>
                            <p class="error-reason">{{ record.reason }}</p>
                        </template>
                        <iconpark-icon name="bangzhu" style="color: #036b64"></iconpark-icon>
                    </a-popover>
                </div>
                <!-- 审核计算已完成 -->
                <div
                    class="status-tag finish-icon status-content"
                    v-if="record.projectStatus == 5"
                    @click.stop="goToResult(record)"
                    >已完成</div
                >
            </template>
            <template #projectName="record">
                <a-popover overlay-class-name="name-popover-self">
                    <template #content>
                        {{ record.projectName }}
                    </template>
                    <div class="ellipsis-text-name">{{ record.projectName }}</div>
                </a-popover>
            </template>
            <template #areaCode="record">
                <div>{{ record.areaName }}</div>
            </template>
            <template #capacity="record">
                <div>{{ record.totalProjectCapacity }} / {{ record.currentProjectCapacity }}</div>
            </template>
            <template #totalInvestmentAmount="record">
                <div>{{ record.totalInvestmentAmount }}</div>
                <span v-if="!record.totalInvestmentAmount">--</span>
            </template>
            <template #fundingRatio="record">
                <div>{{ record.fundingRatio }}</div>
                <span v-if="!record.fundingRatio">--</span>
            </template>
            <template #internalRateReturnAfterTax="record">
                <!-- <div>{{ record.internalRateReturnAfterTax }}</div>
                <span v-if="!record.internalRateReturnAfterTax">--</span> -->
                <!-- 收益率后端数据取反了，暂时显示 -->
                <div>{{ record.internalRateReturnBeforeTax }}</div>
                <span v-if="!record.internalRateReturnBeforeTax">--</span>
            </template>
            <template #internalRateReturnBeforeTax="record">
                <!-- <div>{{ record.internalRateReturnBeforeTax }}</div>
                <span v-if="!record.internalRateReturnBeforeTax">--</span> -->
                <div>{{ record.internalRateReturnAfterTax }}</div>
                <span v-if="!record.internalRateReturnAfterTax">--</span>
            </template>
            <template #yieldRate="record">
                <div
                    >{{ record.yieldRate }}
                    <span v-if="!record.yieldRate">--</span>
                    <span v-else>%</span>
                </div>
            </template>
            <template #version="record">
                <div>
                    <span v-if="!record.version">--</span>
                    <div v-else>
                        <span v-if="record.version.length <= 10"> {{ record.version }}</span>
                        <a-popover title="" v-else>
                            <template #content>
                                <p>{{ record.version }}</p>
                            </template>
                            <span> {{ record.version.slice(0, 10) }}...</span>
                        </a-popover>
                    </div>
                </div>
            </template>
            <template #reportFinishTime="record">
                <div>{{
                    record.reportFinishTime
                        ? dayjs(record.reportFinishTime).format('YYYY-MM-DD HH:mm:ss')
                        : '--'
                }}</div>
            </template>
            <template #createTime="record">
                <div>{{
                    record.createTime
                        ? dayjs(record.createTime).format('YYYY-MM-DD HH:mm:ss')
                        : '--'
                }}</div>
            </template>
            <template #historyCount="record">
                <div @click="goToHistory(record)" class="history-num">
                    {{ record.historyCount }}
                    <iconpark-icon
                        name="chakan"
                        size="12"
                        v-if="record.historyCount > 0"
                        class="num-icon"
                    ></iconpark-icon
                ></div>
            </template>
            <template #operation="record">
                <!-- 只有审核计算完成、计算停止状态才显示按钮 -->
                <div class="operation-btn" v-if="record.projectStatus == 5 || record.projectStatus == 4">
                    <span
                        class="operation-btn-item"
                        v-softDog="{ callback: checkFile, params: record }"
                        v-if="record.projectStatus == 5"
                        >预览</span
                    >
                    <span
                        class="operation-btn-item"
                        v-softDog="{ callback: downLoadFile, params: record }"
                        v-if="record.projectStatus == 5"
                        >下载</span
                    >
                    <span
                        class="operation-btn-item"
                        v-softDog="{ callback: handleChangeFile, params: record }"
                        >调整</span
                    >
                    <span
                        class="operation-btn-item"
                        v-softDog="{ callback: handleDeleteFile, params: record }"
                        v-if="record.projectStatus !== 5"
                    >
                        删除
                    </span>
                    <DropDownList class="operation-btn-item" v-if="record.projectStatus == 5">
                        <template #dropDownContent>
                            <ul class="operation-btn-more">
                                <li
                                    class="operation-btn-more-li"
                                    v-softDog="{ callback: handleChangeAllFile, params: record }"
                                    >一键优化</li
                                >
                    <li
                                    class="operation-btn-more-li"
                                    v-softDog="{ callback: printFile, params: record }"
                                    >打印</li
                                >
                                <li
                                    class="operation-btn-more-li"
                                    v-softDog="{ callback: handleDeleteFile, params: record }"
                                    >删除</li
                                >
                            </ul>
                        </template>
                    </DropDownList>
                </div>
            </template>
        </table-list>
        <tips-modal
            title="删除提示"
            okText="确认删除"
            :openTipsModal.sync="openDeleteModal"
            @handleChangeFileModal="handleDeleteFileModal"
        >
            <span class="modalTip"> 确定删除此项目及所有历史版本么？删除后不可恢复</span>
        </tips-modal>
        <tips-modal
            tipType="success"
            class="tip-content-modal"
            okText="确认"
            :openTipsModal.sync="openTuningModal"
            @handleChangeFileModal="handleTuningFileModal"
            :width="'490px'"
        >
            <template #customTitle>一键优化</template>
            <div class="tuning-tip">
                <iconpark-icon name="jinggao" size="22" class="success"></iconpark-icon>
                <span class="tuning-tip-title"
                    >当前项目 <b>资本金财务内部收益率</b> 为
                    {{ tuningTips?.nowYield }}%，根据系统预计算，最大的可调整值为
                    <i>{{ tuningTips?.minYield }}%~{{ tuningTips?.maxYield }}%</i>。
                </span>
            </div>
            <p class="tuning-tip-tips">如需个性化调整，可咨询平台客服</p>
            <a-form class="tuning-form" ref="tuningFormRef" :model="formState" :rules="rules">
                <a-form-item label="调整为" name="optimizeIncome">
                    <a-input-number
                        style="width: 100%"
                        :controls="false"
                        autocomplete="off"
                        placeholder="请输入"
                        v-model:value="formState.optimizeIncome"
                    />
                    <i style="position: absolute; top: 5px; right: 10px">%</i>
                </a-form-item>
            </a-form>
        </tips-modal>
        <projectPackage
            :TipsDialogVisible="TipsDialogVisible"
            :messageType="messageType"
            @changeShowKey="TipsDialogVisible = false"
        ></projectPackage>
    </div>
</template>

<script setup>
    import { ref, reactive, toRefs, onBeforeMount, onMounted, watch, computed } from 'vue';
    import SearchBar from '@/components/searchBar/SearchBar.vue';
    import TableList from '../../../components/tableList/TableList.vue';
    import DropDownList from '../../../components/tableList/components/DropDownList.vue';
    import TipsModal from './TipsModal.vue';
    import {
        MY_TABLE_LIST_CLOUMN,
        getAreaData,
        removeEmpty,
        getAreaName,
        getProjectState,
        PROJECT_STATUS,
    } from '../project';
    import { message, Modal } from 'ant-design-vue';
    import { useRouter } from 'vue-router';
    import printJS from 'print-js';
    import {
        optimize,
        detaleProject,
        getYieldByProjectId,
        saveYieldByProjectId,
    } from '@/api/modules/project';
    import { checkPackageEffective } from '@/api/modules/reportIndex.js';
    import dayjs from 'dayjs';
    import { useProjectHandle } from '../useProject.js';
    import useAreaDataStore from '@/pinia/modules/areaData';
    import eventBus from '../../../utils/eventBus';
    import projectPackage from '../../../components/projectPackage/projectPackage.vue';
    import { useObsUpload } from '@/components/obsClient/obsUpload.js';

    const obsUpload = useObsUpload();
    const props = defineProps({
        projectListTotal: {
            type: Number,
            default: 0,
        },
    });
    const emits = defineEmits(['update:projectListTotal']);
    const router = useRouter();
    const TipsDialogVisible = ref(false);
    const messageType = ref(4);
    // 一键优化参数变量
    const tuningTips = ref(null);
    let validateCheckAdjusting = async (_rule, value) => {
        if (!value && value !== 0) {
            return Promise.reject('请输入项目收益');
        } else {
            // 检查
            if (tuningTips.value) {
                if (
                    Number(value) > tuningTips.value.maxYield ||
                    Number(value) < tuningTips.value.minYield
                ) {
                    return Promise.reject(
                        `收益率值需在${tuningTips.value.minYield}%~${tuningTips.value.maxYield}%范围内，请重新合理调整～`,
                    );
                } else if (Number(value) == tuningTips.value.nowYield) {
                    return Promise.reject('输入收益率值与原收益率值相同，请重新合理调整～');
                } else {
                    return Promise.resolve();
                }
            } else {
                return Promise.resolve();
            }
        }
    };
    const rules = {
        optimizeIncome: [
            { required: true, max: 100, trigger: ['blur'], validator: validateCheckAdjusting },
        ],
    };
    let areaDataStore = useAreaDataStore();
    const areaCodeOptions = ref([]);
    const searchKey = ref({
        areaCode: [],
        projectStatus: null,
        minCurrentProjectCapacity: '',
        maxCurrentProjectCapacity: '',
        dataTime: [],
        projectName: '',
    });
    const searchCont = ref({});
    const chooseListDetil = ref({});
    const isSelectOpen = ref({
        first: false,
        second: false,
    });
    const openDropDown = (open, type) => {
        isSelectOpen.value[type] = open;
    };
    const isActive = ref(false);
    const isError = ref(false);
    const isFocus = ref(false);
    const mouseover = () => {
        isActive.value = true;
    };
    const mouseout = () => {
        isActive.value = isFocus.value;
    };
    const blur = () => {
        isActive.value = false;
        isFocus.value = false;
    };
    const dataList = ref([]);
    const page = ref({
        pageNo: 1,
        pageSize: 10,
        totalNum: 0,
    });
    const dateFormat = 'YYYY-MM-DD HH:mm:ss';
    const loading = ref(true);
    // 搜索
    const handleSearch = (e, val) => {
        searchCont.value = { ...e };
        page.value.pageNo = val || 1;
        initData();
    };
    // 初始化数据
    const initData = async () => {
        let { initDataList } = await useProjectHandle();
        await initDataList(searchCont.value, page).then((res) => {
            dataList.value = res.dataLists.value;
            page.value.totalNum = res.total.value;
            loading.value = res.loading.value;
            emits('update:projectListTotal', res.total.value);
        });
    };
    // 重置
    const resetSearch = () => {
        page.value.pageNo = 1;
        page.value.pageSize = 10;
        for (const key in searchKey.value) {
            if (Object.hasOwnProperty.call(searchKey.value, key)) {
                searchKey.value[key] = null;
            }
        }
        searchKey.value.areaCode = [];
        searchKey.value.dataTime = [];
        handleSearch(searchKey.value, 1);
    };
    // 预览文件
    const checkFile = (data) => {
        // 用户行为日志--预览报告
        gtag('event', 'report_preview', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: data.id
        });
        chooseListDetil.value = data;
        console.log('预览', data);
        if (!data.pdfReportObjectKey) {
            message.error('暂无生成报告');
            return;
        }
        sessionStorage.setItem('pdfReportObjectKey', data.pdfReportObjectKey || '');
        window.open(location.origin + '/pdfPreview');
    };
    // 下载
    const downLoadFile = (file) => {
        gtag('event', 'report_download', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: file.id,
        });
        if (!file.pdfReportObjectKey) {
            message.error('暂无生成报告');
            return;
        }
        file.pdfReportObjectKey &&
            obsUpload.getFileUrl(file.pdfReportObjectKey).then((res) => {
                window.open(res);
            });
    }
    // 打印
    const printFile = (file) => {
        chooseListDetil.value = file;
        console.log(file);
        // 用户行为日志--打印报告
        gtag('event', 'report_print', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: file.id
        });
        if (!file.pdfReportObjectKey) {
            message.error('暂无生成报告');
            return;
        }
        file.pdfReportObjectKey &&
            obsUpload.getFileUrl(file.pdfReportObjectKey).then((res) => {
                printJS({
                    // printable:
                    //     'https://test-dt.obs.cn-east-3.myhuaweicloud.com/c1/Final-%E5%8D%97%E5%B1%B1%E5%BE%AE%E8%AF%BE%E9%A1%B9%E7%9B%AE%E6%96%B0%E9%97%BB%E7%A8%BF-1211.pdf',
                    printable: res,
                    type: 'pdf',
                    header: null,
                    showModal: true,
                    modalMessage: '打印加载中，请稍后...',
                    targetStyles: ['*'],
                    style: '@page {margin:0 10mm}',
                    onLoadingEnd: function () {
                        console.log('打印加载完成');
                    },
                });
            });
    };
    // 调整
    const handleChangeFile = (file) => {
        // 用户行为日志--调整
        gtag('event', 'adjust_project', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: file.id,
        });
        checkPackage().then((res) => {
            if (res) {
                sessionStorage.setItem('projectID', file.id);
                console.log(eventBus);
                eventBus.emit('activeRoute', 1);
                router.push({
                    path: '/home',
                    query: {
                        type: 'edit',
                    },
                });
            }
        });
    };
    // 一键优化--打开弹窗
    const openTuningModal = ref(false);
    const handleChangeAllFile = (file) => {
        // 用户行为日志--项目一键优化
        gtag('event', 'optimize_project', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: file.id
        });
        checkPackage().then((res) => {
            if (res) {
                // 获取项目一键优化收益范围值
                getYieldByProjectId({ projectId: file.id }).then((res) => {
                    console.log(res);
                    if (res.code == 200) {
                        tuningTips.value = res.data;
                        chooseListDetil.value = file;
                        openTuningModal.value = !openTuningModal.value;
                    }
                });
            }
        });
    };
    const tuningFormRef = ref(null);
    const formState = reactive({
        optimizeIncome: '',
    });
    // 校验数据并关闭
    const handleTuningFileModal = (val) => {
        if (val) {
            tuningFormRef.value
                .validate()
                .then(async () => {
                    let data = {
                        baseProjectId: chooseListDetil.value.id,
                        optimizeIncome: formState.optimizeIncome,
                    };
                    await saveYieldByProjectId(data).then((res) => {
                        if (res.code === 200) {
                            message.success('操作成功');
                            tuningFormRef.value.resetFields();
                            openTuningModal.value = !openTuningModal.value;
                            handleSearch(searchKey.value, 1);
                        }
                    });
                })
                .catch((error) => {});
            return false;
        }
        if (!val) {
            tuningFormRef.value.resetFields();
            openTuningModal.value = !openTuningModal.value;
        }
    };
    // 删除
    const handleDeleteFile = (file) => {
        // 用户行为日志--项目删除
        gtag('event', 'delete_project', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: file.id,
        });
        chooseListDetil.value = file;
        openDeleteModal.value = !openDeleteModal.value;
    };
    // 获取页面分页
    const changePage = (val) => {
        let { pageNo, pageSize } = val;
        page.value.pageNo = pageNo;
        page.value.pageSize = pageSize;
        handleSearch(searchKey.value, pageNo);
    };
    const openDeleteModal = ref(false);
    const handleDeleteFileModal = (val) => {
        if (val) {
            detaleProject(chooseListDetil.value.id).then((res) => {
                if (res.code === 200) {
                    initData();
                    message.success('删除成功');
                    openDeleteModal.value = !openDeleteModal.value;
                }
            });
        } else {
            openDeleteModal.value = !openDeleteModal.value;
        }
    };
    // 查看报告结果生成页
    const goToResult = (record) => {
        sessionStorage.setItem('projectID', record.id);
        router.push({
            path: '/reportResult',
        });
    };
    // 查看历史版本
    const goToHistory = (record) => {
        router.push({
            path: '/historical',
            query: {
                id: record.id,
                projectTitle: record.projectName,
            },
        });
    };
    // 验证服务的有效性
    const checkPackage = async () => {
        let isEffective = true;
        await checkPackageEffective({
            companyId: sessionStorage.getItem('userId'),
            functionType: 1, // 字符串类型 1风电可研 2光伏可研
        }).then((res) => {
            if (res.code == 200) {
                sessionStorage.setItem('isInitiate', res.data.isInitiate);
                if (res.data.isInitiate) {
                    // 可以去创建模板
                    isEffective = true;
                    // 试用服务不允许使用调整和一键优化功能，计鹏除外
                    if (res.data.isTry && sessionStorage.getItem('userId') !== 19) {
                        Modal.warning({
                            title: '操作提示',
                            content: '该功能暂未对试用服务开放，如需使用可联系客服开通正式服务',
                        });
                        isEffective = false;
                    }
                } else {
                    if (res.data.notInitiateType) {
                        messageType.value = res.data.notInitiateType;
                        TipsDialogVisible.value = true;
                    }
                    isEffective = false;
                }
            } else {
                // isShowLoading.value = false;
            }
        });
        return isEffective;
    };
    watch(
        () => areaDataStore.areaArr,
        (val) => {
            areaCodeOptions.value = val;
            if (val.length > 0) {
                initData();
            }
        },
        { deep: true },
    );
    onBeforeMount(() => {});
    onMounted(async () => {
        await obsUpload.getFileUrl(
            'test/fd/pro-485688/20240612183702886673/od/绥宁实测2000图-0715.dwg',
        );
        console.log(obsUpload.urlPath);
    });
</script>
<style scoped lang="scss">
    @import '../project.scss';
    .my-project-list {
        .my-project-list-search {
            display: flex;
            align-items: flex-start;
        }
        .history-num {
            display: flex;
            align-items: center;
            cursor: pointer;
            color: #036b64;

            .num-icon {
                margin-left: 5px;
            }
        }
        .green {
            color: #036b64;
        }
    }
    .error-reason{
        display: inline-block;
        max-width: 200px;
        word-break: break-all;
    }
</style>
