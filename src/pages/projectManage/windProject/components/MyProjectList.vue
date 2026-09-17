<template>
    <div class="my-project-list">
        <project-search-bar ref="projectSearchBarRef" @search="handleSearch"></project-search-bar>
        <table-list
            class="project-table"
            id="projectTable"
            :loading="loading"
            :tableData="dataList"
            :tableColumn="
                props.itemType == 1 || props.itemType == 5
                    ? MY_TABLE_LIST_CLOUMN
                    : MY_TABLE_LIST_DISTRIBUTED_CLOUMN
            "
            :page="page"
            @changePage="changePage"
        >
            <template #projectStatus="record">
                <div class="status-tag default-icon" v-if="record.projectStatus == 1">草稿</div>
                <div
                    v-if="record.projectStatus == 3"
                    class="status-content"
                    @click.stop="goToResult(record)"
                >
                    <div class="status-tag compute-icon">计算中</div>
                    <div class="long-time"> 预计剩 {{ record.unDoneHours }} 小时 </div>
                </div>
                <div
                    v-if="record.projectStatus == 2"
                    class="status-tag pending-icon status-content"
                    @click.stop="goToResult(record)"
                >
                    排队中
                </div>
                <div style="display: flex; align-items: center" v-if="record.projectStatus == 4">
                    <div
                        class="status-content status-tag error-icon"
                        @click.stop="goToResult(record)"
                        style="margin-right: 8px"
                    >
                        计算终止
                    </div>
                    <a-popover placement="topRight" v-if="record.reason">
                        <template #content>
                            <p class="error-reason">{{ record.reason }}</p>
                        </template>
                        <iconpark-icon
                            name="bangzhu"
                            class="reason-icon"
                            style="cursor: pointer"
                        ></iconpark-icon>
                    </a-popover>
                </div>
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
                <template v-if="record.provinceName">{{ record.provinceName }}/</template>
                <template v-if="record.cityName">{{ record.cityName }}/</template>
                <template v-else>--</template>
                <template v-if="record.districtName">{{ record.districtName }}</template>
            </template>
            <template #capacity="record">
                <div>{{ record.totalProjectCapacity }} / {{ record.currentProjectCapacity }}</div>
            </template>
            <template #onlyCapacity="record">
                <div>{{ record.currentProjectCapacity }}</div>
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
                <div>{{ record.internalRateReturnBeforeTax }}</div>
                <span v-if="!record.internalRateReturnBeforeTax">--</span>
            </template>
            <template #internalRateReturnBeforeTax="record">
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
            <template #installedCapacity="record">
                <div>{{ record.installedCapacity ? record.installedCapacity : '--' }}</div>
            </template>
            <template #deviceCapacity="record">
                <div
                    >{{ record.deviceCapacity ? record.deviceCapacity : '--' }} /
                    {{ record.deviceNum ? record.deviceNum : '--' }}</div
                >
            </template>
            <template #yearPower="record">
                <div>{{ record.yearPower ? record.yearPower : '--' }}</div>
            </template>
            <template #fullLoadHours="record">
                <div>{{ record.fullLoadHours ? record.fullLoadHours : '--' }}</div>
            </template>
            <template #correctionCoefficient="record">
                <div>{{ record.correctionCoefficient ? record.correctionCoefficient : '--' }}</div>
            </template>
            <template #historyCount="record">
                <div @click="goToHistory(record)" class="history-num">
                    {{ record.historyCount }}
                    <iconpark-icon
                        name="chakan"
                        size="12"
                        v-if="record.historyCount > 0"
                        class="num-icon"
                    ></iconpark-icon>
                </div>
            </template>
            <template #operation="record">
                <div
                    class="operation-btn"
                    v-if="record.projectStatus == 5 || record.projectStatus == 4"
                >
                    <span
                        class="operation-btn-item"
                        v-softDog="{
                            callback: checkFile,
                            params: record,
                            packageType: props.itemType,
                        }"
                        v-if="record.projectStatus == 5"
                        >预览</span
                    >
                    <span
                        class="operation-btn-item"
                        v-softDog="{
                            callback: downloadFile,
                            params: record,
                            packageType: props.itemType,
                        }"
                        v-if="record.projectStatus == 5"
                        >下载</span
                    >
                    <span
                        class="operation-btn-item"
                        v-softDog="{
                            callback: budgetAdjustment,
                            params: record,
                            packageType: props.itemType,
                        }"
                        v-if="record.projectStatus == 5"
                        :style="{ 
                            opacity: budgetLoading ? 0.6 : 1, 
                            cursor: budgetLoading ? 'not-allowed' : 'pointer' 
                        }"
                    >
                        {{ budgetLoading ? '调整中...' : '调整概算' }}
                    </span>
                    <span
                        class="operation-btn-item"
                        v-softDog="{
                            callback: financeAdjustment,
                            params: record,
                            packageType: props.itemType,
                        }"
                        v-if="record.projectStatus == 5"
                        >调整财务</span
                    >
                    <span
                        class="operation-btn-item"
                        v-softDog="{
                            callback: handleChangeFile,
                            params: record,
                            packageType: props.itemType,
                        }"
                        >调整</span
                    >
                    <span
                        class="operation-btn-item"
                        v-softDog="{
                            callback: handleDeleteFile,
                            params: record,
                            packageType: props.itemType,
                        }"
                        v-if="record.projectStatus !== 5"
                    >
                        删除
                    </span>
                    <DropDownList class="operation-btn-item" v-if="record.projectStatus == 5">
                        <template #dropDownContent>
                            <ul class="operation-btn-more">
                                <li class="operation-btn-more-li" @click="showModalEvent">
                                    资质盖章
                                </li>
                                <li
                                    class="operation-btn-more-li"
                                    v-softDog="{
                                        callback: handleChangeAllFile,
                                        params: record,
                                        packageType: props.itemType,
                                    }"
                                    >一键优化</li
                                >
                                <li
                                    class="operation-btn-more-li"
                                    v-softDog="{
                                        callback: printFile,
                                        params: record,
                                        packageType: props.itemType,
                                    }"
                                    >打印</li
                                >
                                <li
                                    class="operation-btn-more-li"
                                    v-softDog="{
                                        callback: handleDeleteFile,
                                        params: record,
                                        packageType: props.itemType,
                                    }"
                                    >删除</li
                                >
                            </ul>
                        </template>
                    </DropDownList>
                </div>
            </template>
        </table-list>
        <delete-modal-project
            ref="openDeleteModalRef"
            msg="确定删除此项目及所有历史版本么？删除后不可恢复"
            @updateList="getUpdateList"
            v-if="openDeleteModal"
        >
        </delete-modal-project>
        <optimization-modal
            ref="openTuningModalRef"
            v-if="openTuningModal"
            @updateList="getUpdateList"
        ></optimization-modal>
        <projectPackage
            :TipsDialogVisible="TipsDialogVisible"
            :messageType="messageType"
            @changeShowKey="TipsDialogVisible = false"
        ></projectPackage>
    </div>
</template>

<script setup>
    import { ref, reactive, nextTick, onBeforeMount, onMounted, watch, computed, h } from 'vue';
    import ProjectSearchBar from './ProjectSearchBar.vue';
    import TableList from '@/components/tableList/TableList.vue';
    import DropDownList from '@/components/tableList/components/DropDownList.vue';
    import DeleteModalProject from '../../components/DeleteModalProject.vue';
    import OptimizationModal from '../../components/OptimizationModal.vue';
    import {
        MY_TABLE_LIST_CLOUMN,
        MY_TABLE_LIST_DISTRIBUTED_CLOUMN,
        PROJECT_STATUS,
        applyConditionalStatus,
    } from '../project';
    import { message, Modal } from 'ant-design-vue';
    import { useRouter } from 'vue-router';
    import printJS from 'print-js';
    import { PACKAGE_TYPE, TTPlatform } from '@/assets/js/static.js';
    import { checkPackageEffective, reportEstAdjust,reportFinAdjust } from '@/api/modules/reportIndex.js';
    import dayjs from 'dayjs';
    import { useProjectHandle } from '../useProject.js';
    import projectPackage from '@/components/projectPackage/projectPackage.vue';
    import { useOssUpload } from '@/components/ossClient/modifytUpload.js';
    import { postLog } from '@/api/modules/userLog.js';

    import { getProjectListIsCheck } from '@/api/modules/home.js';
    import usePublicDataStore from '@/pinia/modules/public';
    import { isWithinDateRange } from '@/utils/isWithinDateRange.js';

    const publicDataStore = usePublicDataStore();
    const ossUpload = useOssUpload();
    const props = defineProps({
        activeKey: {
            type: Number,
        },
        itemType: {
            type: Number,
            default: 1,
        },
    });
    const projectSearchBarRef = ref(null);
    const emits = defineEmits([]);
    const router = useRouter();
    const TipsDialogVisible = ref(false);
    const messageType = ref(4);
    const tuningTips = ref(null);

    // 调整概算 loading 状态
    const budgetLoading = ref(false);

    let validateCheckAdjusting = async (_rule, value) => {
        if (!value && value !== 0) {
            return Promise.reject('请输入项目收益');
        } else {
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
    const dataList = ref([]);
    const page = ref({
        pageNo: 1,
        pageSize: 10,
        totalNum: 0,
    });
    const loading = ref(true);
    
    const handleSearch = (e) => {
        searchCont.value = { ...e.searchKey };
        page.value.pageNo = e.page || 1;
        initData();
    };
    
    const initData = async () => {
        dataList.value = [];
        searchCont.value.itemType = props.itemType;
        let { initDataList } = await useProjectHandle();
        const fieldsToCheck = [
            'installedCapacity',
            'deviceCapacity',
            'deviceNum',
            'yearPower',
            'fullLoadHours',
            'correctionCoefficient',
            'totalInvestmentAmount',
            'fundingRatio',
            'internalRateReturnAfterTax',
            'internalRateReturnBeforeTax',
        ];
        await initDataList(searchCont.value, page, props.itemType).then((res) => {
            dataList.value = res.dataLists.value.map((item) => {
                return applyConditionalStatus(item, fieldsToCheck, item.projectStatus == 5);
            });
            page.value.totalNum = res.total.value;
            loading.value = res.loading.value;
        });
    };
    
    const checkFile = (data) => {
        gtag('event', 'report_preview', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: data.id,
        });
        postLog({ type: 1 });
        chooseListDetil.value = data;
        if (!data.pdfReportObjectKey) {
            message.error('暂无生成报告');
            return;
        }
        sessionStorage.setItem('pdfReportObjectKey', data.pdfReportObjectKey || '');
        window.open(location.origin + '/pdfPreview');
    };
    
    const downloadFile = async (file) => {
        let { checkPackage } = await useProjectHandle();
        gtag('event', 'report_download', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: file.id,
        });
        postLog({ type: 3 });

        if (!file.pdfReportObjectKey) {
            message.error('暂无生成报告');
            return;
        }
        checkPackage(props.itemType, true).then((res) => {
            if (res.isEffective || res.isTry == 0) {
                file.pdfReportObjectKey &&
                    ossUpload.getFileUrl(file.pdfReportObjectKey).then((res) => {
                        window.open(res);
                    });
            }
        });
    };


    const buildTtDirectUrl = (path, query = {}) => {
    const env = process.env.NODE_ENV || 'production';
    const entryUrl = TTPlatform[env] || TTPlatform.production;

    const targetOrigin = new URL(entryUrl).origin;
    const targetUrl = new URL(path, targetOrigin);

    Object.keys(query).forEach((key) => {
        targetUrl.searchParams.set(key, query[key]);
    });

    targetUrl.searchParams.set('origin', 'wh');

    return targetUrl.toString();
};
    
    /**
 * 调整概算
 */
const budgetAdjustment = async (record) => {
    if (budgetLoading.value) {
        console.warn('调整概算正在进行中，请勿重复点击');
        return;
    }

    budgetLoading.value = true;

    try {
        console.log('开始调整概算，项目ID：', record.id);

        // 1. 检查概算服务是否有效
        const packageRes = await checkPackageEffective({
            companyId: sessionStorage.getItem('userId'),
            itemType: 102,
        });

        if (packageRes.code !== 200) {
            message.error(packageRes.msg || '服务检查失败');
            return;
        }

        if (!packageRes.data?.isInitiate) {
            if (
                packageRes.data?.notInitiateType &&
                packageRes.data.notInitiateType !== 6
            ) {
                messageType.value = packageRes.data.notInitiateType;
                TipsDialogVisible.value = true;
            }

            return;
        }

        // 2. 调整概算，获取新的概算项目 ID
        const adjustRes = await reportEstAdjust({
            portalType: 'customer',
            projectId: record.id,
        });

        if (adjustRes.code !== 200) {
            message.error(adjustRes.msg || '调整概算失败');
            return;
        }

        const newProjectId = adjustRes.data;

        if (!newProjectId) {
            message.error('调整概算成功，但未获取到新的项目ID');
            return;
        }

        // 3. 进入概算编辑页面
        const targetUrl = buildTtDirectUrl('/costEstimate/set', {
            id: newProjectId,
            quotaCatalogId: record.quotaCatalogId || 1,
            fromType: 'costEstimate',
        });

        window.open(targetUrl, '_blank');

        message.success('正在进入概算编辑页面');
    } catch (error) {
        console.error('调整概算失败：', error);
        message.error('调整概算请求异常，请稍后重试');
    } finally {
        budgetLoading.value = false;
    }
};

/**
 * 调整财务
 */
 const financeLoading = ref(false);

const financeAdjustment = async (record) => {
    if (financeLoading.value) {
        console.warn('调整财务正在进行中，请勿重复点击');
        return;
    }

    financeLoading.value = true;

    try {
        // 1. 检查财务服务是否有效
        const packageRes = await checkPackageEffective({
            companyId: sessionStorage.getItem('userId'),
            itemType: 105, // 财务服务对应的 itemType，请根据实际情况修改（概算是 102）
        });

        if (packageRes.code !== 200) {
            message.error(packageRes.msg || '服务检查失败');
            return;
        }

        if (!packageRes.data?.isInitiate) {
            if (packageRes.data?.notInitiateType && packageRes.data.notInitiateType !== 6) {
                messageType.value = packageRes.data.notInitiateType;
                TipsDialogVisible.value = true;
            }
            return;
        }

        // 2. 调用调整财务接口
        const adjustRes = await reportFinAdjust({
            portalType: 'customer',
            projectId: record.id,
            projectName: record.projectName, // 从行数据获取
        });

        if (adjustRes.code !== 200) {
            message.error(adjustRes.msg || '调整财务失败');
            return;
        }

        // 3. 从返回数据中提取新项目 ID
        const newProjectId = adjustRes.data?.id;
        if (!newProjectId) {
            message.error('调整财务成功，但未获取到新的项目ID');
            return;
        }

        // 4. 跳转到财务编辑页面（使用新 ID）
        const targetUrl = buildTtDirectUrl('/financeEval/create', {
            projectId: newProjectId,
            fromType: 'financeEval',
        });

        window.open(targetUrl, '_blank');
        message.success('正在进入财务编辑页面');
    } catch (error) {
        console.error('调整财务失败：', error);
        message.error('调整财务请求异常，请稍后重试');
    } finally {
        financeLoading.value = false;
    }
};

    const platFormPath = {
        wind: window.location.origin + '/styleAI/home',
        light: window.location.origin + '/light/home',
        weather: TTPlatform[process.env.NODE_ENV] + '?origin=wh',
    };
    let targetWindow = null;
    
    const printFile = async (file) => {
        let { checkPackage } = await useProjectHandle();
        chooseListDetil.value = file;
        gtag('event', 'report_print', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: file.id,
        });
        postLog({ type: 2 });
        if (!file.pdfReportObjectKey) {
            message.error('暂无生成报告');
            return;
        }
        checkPackage(props.itemType, true).then((res) => {
            if (res.isEffective) {
                ossUpload.getFileUrl(file.pdfReportObjectKey).then((res) => {
                    printJS({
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
            }
        });
    };

    const handleChangeFile = async (file) => {
        if (await isWithinDateRange()) {
            return;
        }
        let { checkPackage } = await useProjectHandle();
        gtag('event', 'adjust_project', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: file.id,
        });
        const res = await getProjectListIsCheck(file.id);
        if (res.code !== 200 || !res.data) {
            message.warning('目前存在该项目其他版本计算，暂不能调整');
            return false;
        }
        console.log(file);
        checkPackage(props.itemType, true).then((res) => {
            if (res.isEffective) {
                sessionStorage.setItem('projectID', file.id);
                publicDataStore.createProjectMode = props.itemType;
                router.push({
                    path:
                        publicDataStore.headActiveKey == 'light'
                            ? '/light/create'
                            : '/styleAI/create',
                    query: {
                        type: 'edit',
                    },
                });
            }
        });
    };
    
    const openTuningModal = ref(false);
    const openTuningModalRef = ref(null);
    const handleChangeAllFile = async (file) => {
        let { checkPackage } = await useProjectHandle();
        gtag('event', 'optimize_project', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: file.id,
        });
        checkPackage(props.itemType).then((res) => {
            if (res.isEffective) {
                openTuningModal.value = true;
                nextTick(() => {
                    openTuningModalRef.value.openTuningModalFn(file);
                });
            } else {
                messageType.value = res.messageType;
                TipsDialogVisible.value = res.TipsDialogVisible;
            }
        });
    };

    const openDeleteModal = ref(false);
    const openDeleteModalRef = ref(null);
    const handleDeleteFile = (file) => {
        gtag('event', 'delete_project', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: file.id,
        });
        openDeleteModal.value = true;
        nextTick(() => {
            openDeleteModalRef.value.openDeleteModalFn(file);
        });
    };
    
    const showModalEvent = () => {
        Modal.info({
            width: 400,
            title: '资质盖章',
            icon: null,
            autoFocusButton: null,
            content: h(
                'div',
                {
                    class: 'softdog-modal-content',
                },
                [
                    h('p', '如需资质盖章服务可联系平台客服'),
                    h(
                        'p',
                        {
                            class: 'softdog-modal-description',
                        },
                        [
                            '',
                            h('div', [
                                '平台客服：',
                                h(
                                    'span',
                                    {
                                        class: 'self-bar',
                                    },
                                    '155-6259-8617',
                                ),
                            ]),
                        ],
                    ),
                ],
            ),
        });
    };
    
    const getUpdateList = (val) => {
        openDeleteModal.value = false;
        openTuningModal.value = false;
        if (val) {
            initData();
        }
    };
    
    const changePage = (val) => {
        let { pageNo, pageSize } = val;
        page.value.pageNo = pageNo;
        page.value.pageSize = pageSize;
        handleSearch({ searchKey: searchCont.value, page: pageNo });
    };

    const goToResult = (record) => {
        sessionStorage.setItem('projectID', record.id);
        router.push({
            path:
                publicDataStore.headActiveKey == 'light'
                    ? '/light/reportResult'
                    : '/styleAI/reportResult',
            query: {
                projectType: 1,
            },
        });
    };
    
    const goToHistory = (record) => {
        console.log(props.itemType);
        publicDataStore.createProjectMode = props.itemType;
        router.push({
            path:
                publicDataStore.headActiveKey == 'light'
                    ? '/light/historical'
                    : '/styleAI/historical',
            query: {
                id: record.id,
                projectTitle: record.projectName,
            },
        });
    };

    onBeforeMount(() => {});
    onMounted(async () => {});
    watch(
        () => props.itemType,
        () => {
            projectSearchBarRef.value.resetSearch();
        },
    );
</script>
<style scoped lang="scss">
    @import '../../project.scss';
    $primary-color: var(--theme);

    .my-project-list {
        .history-num {
            display: flex;
            align-items: center;
            cursor: pointer;
            color: $primary-color;

            .num-icon {
                margin-left: 5px;
                color: $primary-color;
            }
        }

        .green {
            color: $primary-color;
        }
    }
    .reason-icon {
        color: $primary-color;
    }

    .error-reason {
        display: inline-block;
        max-width: 200px;
        word-break: break-all;
    }
</style>