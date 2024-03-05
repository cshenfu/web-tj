<template>
    <div class="my-project-list">
        <SearchBar :searchKey="searchKey" @handleSearch="handleSearch" @resetSearch="resetSearch">
            <a-flex :vertical="false" wrap="wrap" class="my-project-list-search">
                <a-select
                    @dropdownVisibleChange="openDropDown"
                    v-model:value="searchKey.value1"
                    style="width: 140px; margin-right: 10px; margin-bottom: 12px"
                    placeholder="所属区域"
                    allowClear
                >
                    <template #suffixIcon>
                        <iconpark-icon name="xiala" v-if="!isSelectOpen"></iconpark-icon>
                        <iconpark-icon
                            name="shouqi"
                            v-if="isSelectOpen"
                            :class="isSelectOpen ? 'green' : ''"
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
                                v-model:value="searchKey.min"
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
                                v-model:value="searchKey.max"
                            ></a-input-number>
                        </div>
                    </div>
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
                        allowClear
                    >
                        <template #suffixIcon>
                            <iconpark-icon name="riqi"></iconpark-icon>
                        </template>
                    </a-range-picker>
                </div>
                <div class="search-item">
                    <a-input
                        v-model:value="searchKey.value4"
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
            :loading="loading"
            :tableData="data"
            :tableColumn="DRAFT_TABLE_LIST_CLOUMN"
            :page="page"
            @changePage="changePage"
        >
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
                <div>{{ record.value9 }}</div>
                <span v-if="!record.value9">--</span>
            </template>
            <template #operation="record">
                <div class="operation-btn">
                    <span class="operation-btn-item" @click="editFile(record)">编辑</span>
                    <span class="operation-btn-item" @click="handleDeleteFile(record)">删除</span>
                </div>
            </template>
        </table-list>
        <tips-modal
            title="删除提示"
            okText="确认删除"
            :openTipsModal.sync="openDeleteModal"
            @handleChangeFileModal="handleDeleteFileModal"
        >
            <span class="modalTip"> 确定删除此草稿内容吗?</span>
        </tips-modal>
    </div>
</template>

<script setup>
    import { ref, reactive, toRefs, onBeforeMount, onMounted, watchEffect, computed } from 'vue';
    import SearchBar from '@/components/searchBar/SearchBar.vue';
    import TableList from '../../../components/tableList/TableList.vue';
    import TipsModal from './TipsModal.vue';
    import { DRAFT_TABLE_LIST_CLOUMN } from '../project';
    import { message } from 'ant-design-vue';
    import { useRouter } from 'vue-router';

    const router = useRouter();

    const searchKey = reactive({
        value1: 'CHN',
        value2: 'US',
        value24: [],
    });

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
        totalNum: 100,
    });
    const isSelectOpen = ref(false);
    const openDropDown = (open) => {
        console.log('open', open);
        isSelectOpen.value = open;
    };
    const dateFormat = 'YYYY-MM-DD HH:mm:ss';
    const loading = ref(false);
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

    // 编辑
    const editFile = (file) => {
        console.log('编辑', file);
        router.push({
            path: '/home',
            query: {
                id: file.id,
                type: 'edit',
            },
        });
    };
    // 删除
    const handleDeleteFile = (file) => {
        openDeleteModal.value = !openDeleteModal.value;
        console.log('删除', file);
    };
    // 获取页面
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
        .my-project-list-search {
            display: flex;
            align-items: flex-start;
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
            color: #036b64;
        }
    }
</style>
