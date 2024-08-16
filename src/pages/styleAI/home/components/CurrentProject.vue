<template>
    <div class="home-project-title">
        <img src="@/assets/img/vertical.png" alt="">
        <h4>最近项目</h4>
    </div>
    <ul class="home-project-list">
        <a-row :gutter="[16, 20]">
            <a-col :span="12" v-for="( item, index ) in  projectList " :key="index">
                <li class="project-list-li">
                    <div class="list-li-title">
                        <span class="li-tag" :class="tagOptions[item.tagType].tagClass">{{ tagOptions[item.tagType].name
                            }}</span>
                        <p> {{ item.projectName }}</p>
                    </div>
                    <div class="li-memo">
                        <span><iconpark-icon name="shijian" class="memo-icon"></iconpark-icon> {{ item.createTime
                            }}</span>
                        <span><iconpark-icon name="weizhi" class="memo-icon"></iconpark-icon> {{ item.areaName }}</span>
                    </div>
                    <ul class="state-btns"
                        v-if="item.projectStatus == 1 || item.projectStatus == 5 || item.projectStatus == 4">
                        <li v-for="( m, btnIndex ) in  getStatusBtns(item) " :key="btnIndex"
                            v-softDog="{ callback: m.clickEvents, params: item, packageType: m.packageType }">
                            <iconpark-icon :name="m.icon" class="btn-icon"
                                :class="m.specialClass ? m.specialClass : ''"></iconpark-icon>
                            <span :class="m.specialClass ? m.specialClass : ''">{{ m.btnNme }}</span>
                        </li>
                    </ul>

                    <div class="state-tag" :class="btnsList[item.projectStatus]['stateName']['class']">
                        {{ btnsList[item.projectStatus]['stateName']['name'] }}
                        <template v-if="btnsList[item.projectStatus]['stateName']['infoIcon']">
                            <a-popover placement="topRight" v-if="item.reason">
                                <template #content>
                                    <p class="error-reason">{{ item.reason }}</p>
                                </template>
                                <iconpark-icon class="info-icon"
                                    :name="btnsList[item.projectStatus]['stateName']['infoIcon']"></iconpark-icon>
                            </a-popover>
                        </template>
                    </div>
                </li>
            </a-col>
        </a-row>
    </ul>
    <!-- 删除项目 -->
    <delete-modal-project ref="openDeleteModalRef" msg="确定删除此项目及所有历史版本么？删除后不可恢复" @updateList="getUpdateList"
        v-if="openDeleteModal">
    </delete-modal-project>
    <!-- 一键优化 -->
    <optimization-modal ref="openTuningModalRef" v-if="openTuningModal"
        @updateList="getUpdateList"></optimization-modal>
    <!--  -->
    <projectPackage :TipsDialogVisible="TipsDialogVisible" :messageType="messageType"
        @changeShowKey="TipsDialogVisible = false"></projectPackage>
</template>

<script setup>
import { ref, nextTick, toRefs, onBeforeMount, onMounted, watchEffect, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import DeleteModalProject from '../../project/components/DeleteModalProject.vue';
import OptimizationModal from '../../project/components/OptimizationModal.vue';
import projectPackage from '@/components/projectPackage/projectPackage.vue';
import { useProjectHandle } from '../../project/useProject';
import { PACKAGE_TYPE, } from '@/assets/js/static.js';
import { useObsUpload } from '@/components/obsClient/obsUpload.js';
import printJS from 'print-js';
import {message} from 'ant-design-vue';
const obsUpload = useObsUpload();
const route = useRoute();
const router = useRouter();
// 校验用户套餐提示内容
const TipsDialogVisible = ref(false);
const messageType = ref(4);
// 项目类型tag
const tagOptions = {
    1: {
        tagClass: 'wind-defaut',
        name: '一键可研'
    },
    2: {
        tagClass: 'wind-auto',
        name: '自动布机'
    }
}
// 编辑
const editFile = (file) => {
    let path = file.tagType == 1 ? '/styleAI/create' : '/styleAI/createAuto'
    sessionStorage.setItem('projectID', file.id);
    router.push({
        path: path,
        query: {
            type: 'draft',
        },
    });
    console.log('home编辑', file);
}
// 一键优化--打开弹窗
const openTuningModal = ref(false);
const openTuningModalRef = ref(null)
const handleChangeAllFile = (file) => {
    // 用户行为日志--项目一键优化
    gtag('event', 'optimize_project', {
        user_info_id: sessionStorage.getItem('userId'),
        project_info_id: file.id
    });
    openTuningModal.value = true;
    nextTick(() => {
        openTuningModalRef.value.openTuningModalFn(file)
    })
};
// 删除
const openDeleteModal = ref(false);
const openDeleteModalRef = ref(null)
const handleDeleteFile = (file) => {
    openDeleteModal.value = true;
    nextTick(() => {
        openDeleteModalRef.value.openDeleteModalFn(file)
    })
};
// 弹窗操作之后更新列表
const getUpdateList = (val) => {
    openDeleteModal.value = false;
    openTuningModal.value = false;
    if (val) {
        initData()
    }
}
// 调整
const handleChangeFile = (file) => {
    let path = file.tagType == 1 ? '/styleAI/create' : ''
    // 用户行为日志--调整
    gtag('event', 'adjust_project', {
        user_info_id: sessionStorage.getItem('userId'),
        project_info_id: file.id,
    });
    sessionStorage.setItem('projectID', file.id);
    router.push({
        path: path,
        query: {
            type: 'edit',
        },
    });
}
// 预览
const checkFile = (data) => {
    // 用户行为日志--预览报告
    gtag('event', 'report_preview', {
        user_info_id: sessionStorage.getItem('userId'),
        project_info_id: data.id
    });
    if (!data.pdfReportObjectKey) {
        message.error('暂无生成报告');
        return;
    }
    sessionStorage.setItem('pdfReportObjectKey', data.pdfReportObjectKey || '');
    window.open(location.origin + '/pdfPreview');
};
// 下载
const downFile = async (file) => {
    console.log('一键可研下载', file);
    let { checkPackage } = await useProjectHandle();
    // 用户行为日志--项目一键优化
    gtag('event', 'report_download', {
        user_info_id: sessionStorage.getItem('userId'),
        project_info_id: file.id,
    });
    if (!file.pdfReportObjectKey) {
        message.error('暂无生成报告');
        return;
    }
    checkPackage(file.tagType).then((res) => {
        if (res) {
            file.pdfReportObjectKey &&
            obsUpload.getFileUrl(file.pdfReportObjectKey).then((res) => {
                window.open(res);
            });
        }
    });

}
// 打印文件
const printFile = (file) => {
    gtag('event', 'report_print', {
        user_info_id: sessionStorage.getItem('userId'),
        project_info_id: file.id,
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

}
// 操作按钮数据 1草稿 2排队中 3计算中 4计算终止 5已完成
const btnsList = {
    1: {
        stateName: {
            class: 'draft-state',
            name: '草稿'
        },
        autoBtns: [
            {
                btnNme: '编辑',
                icon: 'bianji',
                packageType: PACKAGE_TYPE.auto,
                clickEvents: (e) => editFile(e),
            },
            {
                btnNme: '删除',
                icon: 'shanchu',
                specialClass: 'delete-icon',
                packageType: PACKAGE_TYPE.auto,
                clickEvents: (e) => handleDeleteFile(e)
            }
        ],
        btns: [
            {
                btnNme: '编辑',
                icon: 'bianji',
                packageType: PACKAGE_TYPE.default,
                clickEvents: (e) => editFile(e)
            },
            {
                btnNme: '删除',
                icon: 'shanchu',
                specialClass: 'delete-icon',
                packageType: PACKAGE_TYPE.default,
                clickEvents: (e) => handleDeleteFile(e)
            }
        ]
    },
    2: {
        stateName: {
            class: 'wait-state',
            name: '排队中'
        },
        btns: []
    },
    3: {
        stateName: {
            class: 'computed-state',
            name: '计算中'
        },
        btns: []
    },
    4: {
        stateName: {
            class: 'stop-state',
            name: '计算停止',
            infoIcon: 'tishi'
        },
        autoBtns: [
            {
                btnNme: '调整',
                icon: 'bianji',
                packageType: PACKAGE_TYPE.auto,
                clickEvents: (e) => handleChangeFile(e),
            },
            {
                btnNme: '删除',
                icon: 'shanchu',
                specialClass: 'delete-icon',
                packageType: PACKAGE_TYPE.auto,
                clickEvents: (e) => handleDeleteFile(e)
            }
        ],
        btns: [
            {
                btnNme: '调整',
                icon: 'bianji',
                packageType: PACKAGE_TYPE.default,
                clickEvents: (e) => handleChangeFile(e),
            },
            {
                btnNme: '删除',
                icon: 'shanchu',
                specialClass: 'delete-icon',
                packageType: PACKAGE_TYPE.default,
                clickEvents: (e) => handleDeleteFile(e)
            }
        ]

    },
    5: {
        stateName: {
            class: 'computed-state',
            name: '已完成'
        },
        autoBtns: [
            {
                btnNme: '预览',
                icon: 'xianshi',
                packageType: PACKAGE_TYPE.auto,
                clickEvents: (e) => checkFile(e),
            },
            {
                btnNme: '调整',
                icon: 'shanchu',
                specialClass: 'delete-icon',
                packageType: PACKAGE_TYPE.auto,
                clickEvents: (e) => handleChangeFile(e)
            }
        ],
        btns: [
            {
                btnNme: '预览',
                icon: 'xianshi',
                packageType: PACKAGE_TYPE.default,
                clickEvents: (e) => checkFile(e)
            },
            {
                btnNme: '下载',
                icon: 'xiazai',
                packageType: PACKAGE_TYPE.default,
                clickEvents: (e) => downFile(e)
            },
            {
                btnNme: '调整',
                icon: 'bianji',
                packageType: PACKAGE_TYPE.default,
                clickEvents: (e) => handleChangeFile(e)
            },
            {
                btnNme: '一键优化',
                icon: 'youhua',
                packageType: PACKAGE_TYPE.default,
                clickEvents: (e) => handleChangeAllFile(e)
            },
            {
                btnNme: '打印',
                icon: 'dayin',
                packageType: PACKAGE_TYPE.default,
                clickEvents: (e) => printFile(e)
            },

        ]

    }

}

// 项目数据
const projectList = ref([
    {
        tagType: 1,
        projectName: '风电场可行性研究报告',
        projectStatus: 1,
        createTime: '2024-09-09 09:00',
        areaName: '贵州省黔南布依族苗族自治州辖县'
    },
    {
        tagType: 1,
        projectName: '风电场可行性研究报告',
        projectStatus: 2,
        createTime: '2024-09-09 09:00',
        areaName: '贵州省黔南布依族苗族自治州辖县',
        reason: '错位试试少时诵诗书少时诵诗书是是是'
    },
    {
        tagType: 1,
        projectName: '风电场可行性研究报告',
        projectStatus: 3,
        createTime: '2024-09-09 09:00',
        areaName: '贵州省黔南布依族苗族自治州辖县'
    },
    {
        tagType: 1,
        projectName: '风电场可行性研究报告',
        projectStatus: 4,
        createTime: '2024-09-09 09:00',
        areaName: '贵州省黔南布依族苗族自治州辖县'
    },
    {
        tagType: 1,
        projectName: '风电场可行性研究报告',
        projectStatus: 5,
        createTime: '2024-09-09 09:00',
        areaName: '贵州省黔南布依族苗族自治州辖县',
        id: 225
    },
    {
        tagType: 2,
        projectName: '风电场可行性研究报告',
        projectStatus: 1,
        createTime: '2024-09-09 09:00',
        areaName: '贵州省黔南布依族苗族自治州辖县',
    },
    {
        tagType: 2,
        projectName: '风电场可行性研究报告',
        projectStatus: 2,
        createTime: '2024-09-09 09:00',
        areaName: '贵州省黔南布依族苗族自治州辖县',
    },
    {
        tagType: 2,
        projectName: '风电场可行性研究报告',
        projectStatus: 3,
        createTime: '2024-09-09 09:00',
        areaName: '贵州省黔南布依族苗族自治州辖县',
    },
    {
        tagType: 2,
        projectName: '风电场可行性研究报告',
        projectStatus: 4,
        createTime: '2024-09-09 09:00',
        areaName: '贵州省黔南布依族苗族自治州辖县',
    },
    {
        tagType: 2,
        projectName: '风电场可行性研究报告',
        projectStatus: 5,
        createTime: '2024-09-09 09:00',
        areaName: '贵州省黔南布依族苗族自治州辖县',
    },

])
//获取项目状态对应的按钮
const getStatusBtns = (val) => {
    if (val.tagType === 1) {
        return btnsList[val.projectStatus]['btns'];
    } else {
        return btnsList[val.projectStatus]['autoBtns'];
    }
}
// 初始化项目列表
const initData = () => {
    console.log('列表初始化');
}

</script>
<style scoped lang='scss'>
@import '../home.scss';
</style>