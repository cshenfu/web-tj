<template>
    <div class="my-project-list">
        <SearchBar :searchKey="searchKey" @handleSearch="handleSearch" @resetSearch="resetSearch">
            <a-flex :vertical="false" wrap="wrap" class="my-project-list-search">
                <a-cascader
                    @dropdownVisibleChange="(e) => openDropDown(e, 'first')"
                    v-model:value="searchKey.areaCode"
                    style="width: 140px; margin-right: 10px; margin-bottom: 12px"
                    placeholder="所属区域"
                    allowClear
                    :options="options"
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
                    <a-select-option value="jack">Jack</a-select-option>
                    <a-select-option value="lucy">Lucy</a-select-option>
                    <a-select-option value="disabled" disabled>Disabled</a-select-option>
                    <a-select-option value="Yiminghe">yiminghe</a-select-option>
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
            :tableData="data"
            :tableColumn="MY_TABLE_LIST_CLOUMN"
            :page="page"
            @changePage="changePage"
        >
            <template #value4="record">
                <div v-if="record.value4 == 1" class="status-content" @click="goToResult">
                    <div class="status-tag pending-icon">生成中</div>
                    <div class="long-time">(预计还剩{{ record.value4 }}小时)</div>
                </div>
                <div class="status-tag finish-icon" v-if="record.value4 == 2">已生成</div>
            </template>
            <template #value2="record">
                <a-popover overlay-class-name="name-popover-self">
                    <template #content>
                        {{ record.value2 }}
                    </template>
                    <div class="ellipsis-text-name">{{ record.value2 }}</div>
                </a-popover>
            </template>
            <template #value5="record">
                <div>{{ record.value5 }}</div>
                <!-- <span v-if="!record.value5">--</span> -->
            </template>
            <template #value6="record">
                <div>{{ record.value6 }}</div>
                <span v-if="!record.value6">--</span>
            </template>
            <template #value7="record">
                <div>{{ record.value7 }}</div>
                <span v-if="!record.value7">--</span>
            </template>
            <template #value8="record">
                <div>{{ record.value8 }}</div>
                <span v-if="!record.value8">--</span>
            </template>
            <template #value9="record">
                <div @click="goToHistory(record)" class="history-num">
                    {{ record.value9 }}
                    <iconpark-icon
                        name="chakan"
                        size="12"
                        v-if="record.value9 > 0"
                        class="num-icon"
                    ></iconpark-icon
                ></div>
            </template>
            <template #operation="record">
                <div class="operation-btn">
                    <span class="operation-btn-item" @click="checkFile(record)">预览</span>
                    <span class="operation-btn-item" @click="printFile(record)">打印</span>
                    <span class="operation-btn-item" @click="handleChangeFile(record)">调整</span>
                    <DropDownList class="operation-btn-item">
                        <template #dropDownContent>
                            <ul class="operation-btn-more">
                                <li
                                    class="operation-btn-more-li"
                                    @click="handleChangeAllFile(record)"
                                    >一键调整</li
                                >
                                <li class="operation-btn-more-li" @click="handleDeleteFile(record)"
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
            <template #customTitle>一键调优</template>
            <div class="tuning-tip">
                <iconpark-icon name="jinggao" size="22" class="success"></iconpark-icon>
                <span class="tuning-tip-title">当前报告计算项目收益为{{ 7 }}%</span>
            </div>
            <a-form class="tuning-form" ref="tuningFormRef" :model="formState">
                <a-form-item
                    label="调整收益"
                    name="adjustingEarning"
                    :rules="[
                        { required: true, message: '项目收益率值需在30%以内，请重新合理调整～' },
                    ]"
                >
                    <a-input
                        v-model:value="formState.adjustingEarning"
                        placeholder="请输入调整收益"
                    />
                </a-form-item>
            </a-form>
        </tips-modal>
    </div>
</template>

<script setup>
    import { ref, reactive, toRefs, onBeforeMount, onMounted, watchEffect, computed } from 'vue';
    import SearchBar from '@/components/searchBar/SearchBar.vue';
    import TableList from '../../../components/tableList/TableList.vue';
    import DropDownList from '../../../components/tableList/components/DropDownList.vue';
    import TipsModal from './TipsModal.vue';
    import { MY_TABLE_LIST_CLOUMN } from '../project';
    import { message } from 'ant-design-vue';
    import { useRouter } from 'vue-router';
    import print from 'print-js';
    const router = useRouter();
    const options = [
        {
            value: 'zhejiang',
            label: 'Zhejiang',
            children: [
                {
                    value: 'hangzhou',
                    label: 'Hangzhou',
                    children: [
                        {
                            value: 'xihu',
                            label: 'West Lake',
                        },
                    ],
                },
            ],
        },
        {
            value: 'jiangsu',
            label: 'Jiangsu',
            children: [
                {
                    value: 'nanjing',
                    label: 'Nanjing',
                    children: [
                        {
                            value: 'zhonghuamen',
                            label: 'Zhong Hua Men',
                        },
                    ],
                },
            ],
        },
    ];
    const searchKey = reactive({
        areaCode: [],
        projectStatus: null,
        minCurrentProjectCapacity:'',
        maxCurrentProjectCapacity:'',
        dataTime: [],
        projectName:''
    });
    const chooseListDetil = ref({});

    const data = [
        {
            value1: 'FDL0767899',
            value2: '毕节市织金县风电场工程毕节市织金县风电场工程毕节市织金县风电场工程毕节市织金县风电场工程毕节市织金县风电场工程毕节市织金县风电场工程',
            value3: '贵州省/毕节市/织金县',
            value4: '1',
            value5: '200MW / 100MW',
            value6: '10,000 万元',
            value7: '20%',
            value8: '10%',
            value9: 3,
            value10: '2023-11-18 09:00',
            value11: '2023-11-18 09:00',
        },
        {
            value1: 'FDL0767899',
            value2: '毕节市织金县风电场工程',
            value3: '贵州省/毕节市/织金县',
            value4: '2',
            value5: '',
            value6: '10,000 万元',
            value7: '20%',
            value8: '10%',
            value9: 0,
            value10: '2023-11-18 09:00',
            value11: '2023-11-18 09:00',
        },
        {
            value1: 'FDL0767899',
            value2: '毕节市织金县风电场工程',
            value3: '贵州省/毕节市/织金县',
            value4: '2',
            value5: '',
            value6: '10,000 万元',
            value7: '20%',
            value8: '10%',
            value9: 0,
            value10: '2023-11-18 09:00',
            value11: '2023-11-18 09:00',
        },
        {
            value1: 'FDL0767899',
            value2: '毕节市织金县风电场工程',
            value3: '贵州省/毕节市/织金县',
            value4: '2',
            value5: '',
            value6: '10,000 万元',
            value7: '20%',
            value8: '10%',
            value9: 0,
            value10: '2023-11-18 09:00',
            value11: '2023-11-18 09:00',
        },
        {
            value1: 'FDL0767899',
            value2: '毕节市织金县风电场工程',
            value3: '贵州省/毕节市/织金县',
            value4: '2',
            value5: '',
            value6: '10,000 万元',
            value7: '20%',
            value8: '10%',
            value9: 0,
            value10: '2023-11-18 09:00',
            value11: '2023-11-18 09:00',
        },
        {
            value1: 'FDL0767899',
            value2: '毕节市织金县风电场工程',
            value3: '贵州省/毕节市/织金县',
            value4: '2',
            value5: '',
            value6: '10,000 万元',
            value7: '20%',
            value8: '10%',
            value9: 0,
            value10: '2023-11-18 09:00',
            value11: '2023-11-18 09:00',
        },
        {
            value1: 'FDL0767899',
            value2: '毕节市织金县风电场工程',
            value3: '贵州省/毕节市/织金县',
            value4: '2',
            value5: '',
            value6: '10,000 万元',
            value7: '20%',
            value8: '10%',
            value9: 0,
            value10: '2023-11-18 09:00',
            value11: '2023-11-18 09:00',
        },
        {
            value1: 'FDL0767899',
            value2: '毕节市织金县风电场工程',
            value3: '贵州省/毕节市/织金县',
            value4: '2',
            value5: '',
            value6: '10,000 万元',
            value7: '20%',
            value8: '10%',
            value9: 0,
            value10: '2023-11-18 09:00',
            value11: '2023-11-18 09:00',
        },
        {
            value1: 'FDL0767899',
            value2: '毕节市织金县风电场工程',
            value3: '贵州省/毕节市/织金县',
            value4: '2',
            value5: '',
            value6: '10,000 万元',
            value7: '20%',
            value8: '10%',
            value9: 0,
            value10: '2023-11-18 09:00',
            value11: '2023-11-18 09:00',
        },
        {
            value1: 'FDL0767899',
            value2: '毕节市织金县风电场工程',
            value3: '贵州省/毕节市/织金县',
            value4: '2',
            value5: '',
            value6: '10,000 万元',
            value7: '20%',
            value8: '10%',
            value9: 0,
            value10: '2023-11-18 09:00',
            value11: '2023-11-18 09:00',
        },
    ];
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
    const page = ref({
        current: 1,
        size: 10,
        totalNum: 100,
    });
    const dateFormat = 'YYYY-MM-DD HH:mm:ss';
    const loading = ref(false);
    // 搜索
    const handleSearch = (searchKey) => {
        console.log(searchKey, page.value);
        let data = {
            provinceCode:searchKey.areaCode.length > 0? searchKey.areaCode[0]:'',
            cityCode:searchKey.areaCode.length > 0? searchKey.areaCode[1]:'',
            countyCode:searchKey.areaCode[2],
            projectStatus:searchKey.projectStatus,
            minCurrentProjectCapacity:searchKey.minCurrentProjectCapacity,
            maxCurrentProjectCapacity:searchKey.maxCurrentProjectCapacity,
            startTime:  searchKey.dataTime.length > 0 ? searchKey.dataTime[0]: '',
            endTime:  searchKey.dataTime.length > 0 ? searchKey.dataTime[1]: '',
        };
        console.log('搜索', data);
    };
    // 重置
    const resetSearch = () => {
        page.value.current = 1;
        page.value.size = 10;
        for (const key in searchKey) {
            if (Object.hasOwnProperty.call(searchKey, key)) {
                searchKey[key] = null;
            }
        }
        searchKey.areaCode = [];
        searchKey.dataTime = [];
        handleSearch(searchKey);
    };
    // 预览文件
    const checkFile = (file) => {
        chooseListDetil.value = file;
        console.log('预览', file);
        window.open(location.origin + '/pdfPreview');
    };
    // 打印
    const printFile = (file) => {
        chooseListDetil.value = file;
        console.log('预览', file);
        printJS({
            printable:
                'https://test-dt.obs.cn-east-3.myhuaweicloud.com/c1/Final-%E5%8D%97%E5%B1%B1%E5%BE%AE%E8%AF%BE%E9%A1%B9%E7%9B%AE%E6%96%B0%E9%97%BB%E7%A8%BF-1211.pdf',
            type: 'pdf',
            header: null,
            targetStyles: ['*'],
            style: '@page {margin:0 10mm}',
        });
    };
    // 调整
    const handleChangeFile = (file) => {
        router.push({
            path: '/home',
            query: {
                id: file.id,
                type: 'edit',
            },
        });
        console.log('调整', file);
    };
    // 一键调整--打开弹窗
    const openTuningModal = ref(false);
    const handleChangeAllFile = (file) => {
        chooseListDetil.value = file;
        openTuningModal.value = !openTuningModal.value;
        console.log('调整', file);
    };
    const tuningFormRef = ref(null);
    const formState = reactive({
        adjustingEarning: '',
    });
    // 一键调优校验数据
    const onTuningSubmit = () => {
        let falg = false;
        tuningFormRef.value
            .validate()
            .then(() => {
                falg = true;
            })
            .catch((error) => {
                falg = false;
            });
        return falg;
    };
    // 校验数据并关闭
    const handleTuningFileModal = (val) => {
        if (onTuningSubmit() && val) {
            openTuningModal.value = !openTuningModal.value;
            return;
        }
        if (!val) {
            tuningFormRef.value.resetFields();
            openTuningModal.value = !openTuningModal.value;
        }
        console.log('一键调优', val);
    };
    // 删除
    const handleDeleteFile = (file) => {
        openDeleteModal.value = !openDeleteModal.value;
        console.log('删除', file);
    };
    // 获取页面分页
    const changePage = (val) => {
        page.value.current = val.page;
        page.value.size = val.pageSize;
    };
    const openDeleteModal = ref(false);
    const handleDeleteFileModal = (val) => {
        openDeleteModal.value = !openDeleteModal.value;
        if (val) {
            message.success('操作成功');
        } else {
            message.error('删除失败，请重新操作');
        }
        console.log('关闭', val);
    };
    // 查看报告结果生成页
    const goToResult = () => {
        router.push({ path: '/reportResult' });
    };
    // 查看历史版本
    const goToHistory = (record) => {
        router.push({
            path: '/historical',
            query: {
                id: record.id,
                projectTitle: record.value1,
            },
        });
    };

    onBeforeMount(() => {
        //console.log('2.组件挂载页面之前执行----onBeforeMount')
    });
    onMounted(() => {
        //console.log('3.-组件挂载到页面之后执行-------onMounted')
    });
</script>
<style scoped lang="scss">
    @import '../project.scss';
    .my-project-list {
        .search-item {
            display: flex;
            justify-content: flex-start;
            align-items: center;
            margin-right: 12px;
            margin-bottom: 12px;
            //  border: 1px solid red;

            &:last-child {
                margin-right: 0;
            }
            .custom-time-picker {
                height: 30px;
            }

            .search-label-self {
                flex: 0 0 auto;
                margin-right: 12px;
                font-size: 12px;
                color: #363b4d;
            }

            .site-input-split {
                margin-left: 1px;
                background-color: #fff;
            }

            .site-input-left {
                border-right-width: 1px;
                border-right-color: transparent;

                &:hover,
                &:focus {
                    border-right-color: #036b64;
                    border-left-width: 1px;
                    border-right-width: 1px;
                }
            }

            .site-input-right {
                border-left-width: 1px;
                border-left-color: transparent;

                &:hover,
                &:focus {
                    border-left-color: #036b64;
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
                    border-color: #036b64;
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
        .my-project-list-search {
            display: flex;
            align-items: flex-start;
        }
        .status-content {
            cursor: pointer;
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

        .tuning-tip {
            display: flex;
            align-items: center;
            width: 442px;
            height: 42px;
            background: #e5f0ef;
            border-radius: 4px;

            .success {
                color: #036b64;
                margin: 0 9px 0 12px;
            }

            .tuning-tip-title {
                font-size: 14px;
                font-weight: 400;
                color: #21263f;
                line-height: 26px;
            }
        }

        .tuning-form {
            margin-top: 20px;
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
</style>
