<template>
    <div class="my-draft-list">
        <SearchBar :searchKey="searchKey" @handleSearch="(e)=> handleSearch(e)" @resetSearch="resetSearch">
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
            :loading="loading"
            :tableData="dataList"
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
            <template #projectName="record">
                <a-popover overlay-class-name="name-popover-self">
                    <template #content>
                        {{ record.projectName }}
                    </template>
                    <div class="ellipsis-text-name">{{ record.projectName }}</div>
                </a-popover>
            </template>
            <template #areaCode="record">
                <div>{{record.areaName}}</div>
            </template>
            <template #capacity="record">
                <div>{{ record.totalProjectCapacity }} /{{ record.currentProjectCapacity }}</div>
            </template>
            <template #createTime="record">
                <div>{{ record.createTime?dayjs(record.createTime).format('YYYY-MM-DD HH:mm:ss'):'' }}</div>
            </template>
            <template #operation="record">
                <div class="operation-btn">
                    <!-- <span class="operation-btn-item" @click="editFile(record)">编辑</span>
                    <span class="operation-btn-item" @click="handleDeleteFile(record)">删除</span> -->
                    <span class="operation-btn-item" v-softDog="{callback: editFile, params: record}">编辑</span>
                    <span class="operation-btn-item" v-softDog="{callback: handleDeleteFile, params: record}">删除</span>
                </div>
            </template>
        </table-list>
        <tips-modal
            title="删除提示"
            okText="确认删除"
            :openTipsModal.sync="openDraftDeleteModal"
            @handleChangeFileModal="handleDeleteFileModal"
        >
            <span class="modalTip"> 确定删除此草稿内容吗?</span>
        </tips-modal>
        <projectPackage :TipsDialogVisible="TipsDialogVisible" :messageType="messageType" @changeShowKey="TipsDialogVisible = false"></projectPackage>
    </div>
</template>

<script setup>
    import { ref, reactive, toRefs, onBeforeMount, onMounted, watch, computed } from 'vue';
    import SearchBar from '@/components/searchBar/SearchBar.vue';
    import TableList from '../../../components/tableList/TableList.vue';
    import TipsModal from './TipsModal.vue';
    import { DRAFT_TABLE_LIST_CLOUMN,getAreaData,removeEmpty,getAreaName,getProjectState } from '../project';
    import {optimize,detaleProject} from '@/api/modules/project';
    import { checkPackageEffective } from '@/api/modules/reportIndex.js';
    import dayjs from 'dayjs';
    import { message } from 'ant-design-vue';
    import { useRouter } from 'vue-router';
    import {useProjectHandle} from '../useProject.js';
    import useAreaDataStore from '@/pinia/modules/areaData';
    import eventBus from '../../../utils/eventBus';
    import projectPackage from '../../../components/projectPackage/projectPackage.vue';
    const props = defineProps({
        draftListTotal: {
            type: Number,
            default: 0,
        },
    });
    const emits= defineEmits(['update:draftListTotal']);
    const router = useRouter();
    const messageType = ref(4);
    const TipsDialogVisible = ref(false);
    let areaDataStore = useAreaDataStore();
    const  areaCodeOptions = ref([]);
    const searchKey = reactive({
        areaCode: [],
        minCurrentProjectCapacity:'',
        maxCurrentProjectCapacity:'',
        dataTime: [],
        projectName:''
    });
    const searchCont = ref({});
    const dataList = ref([]);
    const page = ref({
        pageNo: 1,
        pageSize: 10,
        totalNum: 0,
    });
    const isSelectOpen = ref(false);
    const openDropDown = (open) => {
        isSelectOpen.value = open;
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
    const dateFormat = 'YYYY-MM-DD HH:mm:ss';
    const loading = ref(true);
  // 搜索
  const handleSearch = (e,val) => {
    searchCont.value = {...e};
    page.value.pageNo = val || 1;
        initData('search');
    };
    // 初始化数据
    const initData = async(type) => {
        // searchKey.projectStatus = 1;
        searchCont.value.projectStatus = 1;
        let {initDataList} = await useProjectHandle();
        await initDataList(searchCont.value,page).then((res)=> {
            dataList.value = res.dataLists.value;
            page.value.totalNum = res.total.value;
            loading.value = res.loading.value;
            emits('update:draftListTotal',res.total.value);
         })
    };
    // 重置
    const resetSearch = () => {
        page.value.pageNo = 1;
        page.value.pageSize = 10;
        for (const key in searchKey) {
            if (Object.hasOwnProperty.call(searchKey, key)) {
                searchKey[key] = null;
            }
        }
        searchKey.areaCode = [];
        searchKey.dataTime = [];
        handleSearch(searchKey.value,1);
    };

    // 编辑
    const editFile = (file) => {
        checkPackage().then(res => {
            if (res) {
                eventBus.emit('activeRoute', 1);
                sessionStorage.setItem('projectID',file.id);
                router.push({
                    path: '/home',
                    query: {
                        type: 'draft',
                    },
                });
            }
        })
    };
    const chooseListDetil = ref({});
    const openDraftDeleteModal = ref(false);
    // 删除
    const handleDeleteFile = (file) => {
        chooseListDetil.value = file;
        openDraftDeleteModal.value = !openDraftDeleteModal.value;
    };
    // 获取页面分页
    const changePage = (val) => {
        let { pageNo, pageSize } = val;
        page.value.pageNo = pageNo;
        page.value.pageSize = pageSize;
        handleSearch(searchKey.value,pageNo);
    };
    const handleDeleteFileModal = (val) => {
        if (val) {
            detaleProject(chooseListDetil.value.id).then((res) => {
                if(res.code === 200) {
                    initData('search');
                    message.success('删除成功');
                    openDraftDeleteModal.value = !openDraftDeleteModal.value;
                }
            })
        } else {
            openDraftDeleteModal.value = !openDraftDeleteModal.value;
        }
    };
    // 验证套餐的有效性
    const checkPackage = async() => {
        let isEffective = true;
       await checkPackageEffective({
            companyId: sessionStorage.getItem('userId'),
            functionType: 1, // 字符串类型 1风电可研 2光伏可研
            packageStatus: 0, // 套餐状态 1已经生效 2待生效 3已失效
            packageType: 0, // 套餐类型 1按年付费 2半年付费 3季度付费 4按次付费 5试用一个月
        }).then(res => {
            if (res.code == 200) {
                sessionStorage.setItem('isInitiate', res.data.isInitiate);
                if (res.data.isInitiate) {
                    // 可以去创建模板
                    isEffective = true;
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
        })
        return isEffective;
    }
    watch(()=>areaDataStore.areaArr,(val)=>{
        areaCodeOptions.value =val
        if(val.length > 0) {
            initData();
        }
    },{deep:true, immediate:true})
    onBeforeMount(async() => {
    });
    onMounted(() => {
    });
</script>
<style scoped lang="scss">
    @import '../project.scss';
    .my-draft-list {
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
