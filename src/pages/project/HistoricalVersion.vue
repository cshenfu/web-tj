<template>
    <div class="my-project-list">
        <div class="my-project-header">
            <span class="static-title" @click="goBackList">我的项目 / </span>
            <span class="auto-title">{{ projectTitle }}</span>
        </div>
        <SearchBar :searchKey="searchKey" @handleSearch="handleSearch" @resetSearch="resetSearch">
            <a-flex :vertical="false" wrap="wrap" class="my-project-list-search">
                <a-select
                    v-model:value="searchKey.value1"
                    style="width: 140px; margin-right: 10px"
                    placeholder="所属区域"
                >
                    <a-select-option value="jack">Jack</a-select-option>
                    <a-select-option value="lucy">Lucy</a-select-option>
                    <a-select-option value="disabled" disabled>Disabled</a-select-option>
                    <a-select-option value="Yiminghe">yiminghe</a-select-option>
                </a-select>
                <a-select
                    v-model:value="searchKey.value2"
                    style="width: 140px; margin-right: 10px"
                    placeholder="全部状态"
                >
                    <a-select-option value="jack">Jack</a-select-option>
                    <a-select-option value="lucy">Lucy</a-select-option>
                    <a-select-option value="disabled" disabled>Disabled</a-select-option>
                    <a-select-option value="Yiminghe">yiminghe</a-select-option>
                </a-select>
                <div class="search-item">
                    <span class="search-label-self">项目容量</span>
                    <a-input-group compact>
                        <a-input-number
                            :controls="false"
                            :precision="0"
                            v-model:value="searchKey.value3"
                            style="width: 100px; text-align: center"
                            placeholder="最小容量"
                        />
                        <a-input
                            class="site-input-split"
                            style="width: 30px; border-left: 0; pointer-events: none"
                            placeholder="~"
                            disabled
                        />
                        <a-input-number
                            :min="searchKey.value3 + 1"
                            :precision="0"
                            :controls="false"
                            v-model:value="searchKey.value4"
                            placeholder="最大容量"
                            class="site-input-right"
                            style="width: 100px; text-align: center"
                        />
                    </a-input-group>
                </div>
                <div class="search-item">
                    <span class="search-label-self">创建时间</span>
                    <a-range-picker
                        inputReadOnly
                        class="custom-time-picker"
                        v-model:value="searchKey.value24"
                        :format="dateFormat"
                        :valueFormat="dateFormat"
                        show-time
                    />
                </div>
                <div class="search-item">
                    <a-input
                        v-model:value="searchKey.value4"
                        placeholder="最大容量"
                        style="width: 220px; text-align: center"
                        ><template #suffix>
                            <iconpark-icon name="sousuo" size="12"></iconpark-icon>
                        </template>
                    </a-input>
                </div>
            </a-flex>
        </SearchBar>
        <table-list
            class="project-table"
            :loading="loading"
            :tableData="data"
            :tableColumn="HISTORY_TABLE_LIST_CLOUMN"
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
                <div>{{ record.value9 }}</div>
                <span v-if="!record.value9">--</span>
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
    import TableList from '../../components/tableList/TableList.vue';
    import DropDownList from '../../components/tableList/components/DropDownList.vue';
    import TipsModal from './components/TipsModal.vue';
    import { HISTORY_TABLE_LIST_CLOUMN } from './project';
    import { message } from 'ant-design-vue';
    import { useRouter, useRoute } from 'vue-router';
    import print from 'print-js';
    const router = useRouter();
    const route = useRoute();
    const projectTitle = route.query.projectTitle;

    const searchKey = reactive({
        value1: 'CHN',
        value2: 'US',
        value24: [],
    });
    const chooseListDetil = ref({});

    const data = [
        {
            value1: 'FDL0767899',
            value2: '毕节市织金县风电场工程',
            value3: '贵州省/毕节市/织金县',
            value4: '1',
            value5: '200MW / 100MW',
            value6: '10,000 万元',
            value7: '20%',
            value8: '10%',
            value9: '3',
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
            value9: '3',
            value10: '2023-11-18 09:00',
            value11: '2023-11-18 09:00',
        },
    ];
    const page = ref({
        current: 1,
        size: 10,
        totalNum: 10000,
    });
    const dateFormat = 'YYYY-MM-DD HH:mm:ss';
    const loading = ref(false);
    // 搜索
    const handleSearch = (searchKey) => {
        console.log(searchKey, page.value);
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
        handleSearch(searchKey);
    };
    // 预览文件
    const checkFile = (file) => {
        chooseListDetil.value = file;
        console.log('预览', file);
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
                id: file.id || 12212,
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
    const goToResult = () => {
        router.push({ path: '/reportResult' });
    };
    const goBackList = () => {
        router.go(-1);
    };

    onBeforeMount(() => {
        //console.log('2.组件挂载页面之前执行----onBeforeMount')
    });
    onMounted(() => {
        //console.log('3.-组件挂载到页面之后执行-------onMounted')
    });
</script>
<style scoped lang="scss">
.project-table{
    margin-top: 0;
}
    .my-project-list {
        padding: 0 25px;
        .my-project-header {
            font-size: 12px;
            line-height: 20px;
            margin: 16px 0;
            .static-title {
                cursor: pointer;
                color: #7c8294;
            }
            .auto-title {
                font-weight: 500;
                color: #036b64;
            }
        }
        .search-item {
            // height: 32px;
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
    }
</style>
