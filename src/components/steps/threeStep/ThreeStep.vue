<template>
    <div class="three-component" v-loading="[formLoading, true]">
        <div class="illustrate">
            <iconpark-icon class="illustrate-icon" :size="16" name="jinggao"></iconpark-icon>
            <span
                >说明：系统提供以下费用项的默认值，您可根据公司项目进行相关费用的单价调整，也可不进行调整</span
            >
        </div>
        <EditTable :columns="columns" :dataSource="filterDataSource(dataSource)"></EditTable>
        <div class="handle-submit-group">
            <!-- <a-button v-if="route.query.type !== 'edit'" @click.prevent="onSubmitForm(1)">保存草稿</a-button>
            <a-button class="step-next" @click.prevent="onSubmitForm(2)">一键生成报告</a-button> -->
            <a-button
                v-if="route.query.type !== 'edit'"
                v-softDog="{ callback: onSubmitForm, params: 1 }"
                >保存草稿</a-button
            >
            <a-button class="step-next" v-softDog="{ callback: onSubmitForm, params: 2 }"
                >一键生成报告</a-button
            >
        </div>
        <projectPackage
            :TipsDialogVisible="TipsDialogVisible"
            :messageType="messageType"
            @changeShowKey="TipsDialogVisible = false"
        ></projectPackage>
    </div>
</template>
<script setup>
    import { ref, reactive, onMounted, onUnmounted } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import EditTable from '../../editTable/EditTable.vue';
    import {
        getThreeStepParam, // 获取第三步骤默认值
    } from '@/api/modules/threeStep';
    import { saveFormData, updateFormData, selectProjectInfoById } from '@/api/modules/firstStep';
    import { message } from 'ant-design-vue';
    import eventBus from '../../../utils/eventBus';
    import projectPackage from '../../projectPackage/projectPackage.vue';
    import { checkPackageEffective } from '@/api/modules/reportIndex.js';
    // 提交loading
    const formLoading = ref(false);
    const route = useRoute();
    const router = useRouter();
    const TipsDialogVisible = ref(false);
    const messageType = ref(1);
    // 数据源常量
    const dataSource = reactive([
        {
            name: '项目资金比例',
            dataIndex: 'fundingRatio',
            unit: '%',
            default: 20,
            price: null,
            min: 20,
            max: 100,
        },
        // {
        //     name: '风电机组5MW',
        //     dataIndex: 'fundingRatio',
        //     unit: '元/台',
        //     default: 20,
        //     price: null,
        //     min: 1300,
        //     max: 1800,
        //     isEdit: true,
        // },
        // {
        //     name: '塔筒387.21t',
        //     dataIndex: 'fundingRatio',
        //     unit: '元/台',
        //     default: 20,
        //     price: null,
        //     min: 9800,
        //     max: 10800,
        //     isEdit: true,
        // },
        // {
        //     name: '主变压器SZ18-100000/110',
        //     dataIndex: 'fundingRatio',
        //     unit: '元/台',
        //     default: 20,
        //     price: null,
        //     min: 20,
        //     max: 100,
        //     isEdit: true,
        // },
        // {
        //     name: '110kV GIS组合电器',
        //     dataIndex: 'fundingRatio',
        //     unit: '元/套',
        //     default: 20,
        //     price: null,
        //     min: 20,
        //     max: 100,
        //     isEdit: true,
        // },
        // {
        //     name: `无功补偿装置SVG（±20Mvar，35kV）`,
        //     dataIndex: 'fundingRatio',
        //     unit: '元/套',
        //     default: 20,
        //     price: null,
        //     min: 20,
        //     max: 100,
        //     isEdit: true,
        // },
        {
            name: '定员人数',
            dataIndex: 'fixNumPerson',
            unit: '人',
            default: 12,
            price: null,
            min: 1,
            max: 100,
        },
        {
            name: '人工工资（不含福利）',
            dataIndex: 'wages',
            unit: '人/年',
            default: 80000,
            price: null,
            min: 0,
            max: 1000000,
        },
        {
            name: '长期贷款利率',
            dataIndex: 'longLoanRate',
            unit: '%',
            default: 4.9,
            price: null,
            min: 0,
            max: 20,
        },
        {
            name: '短期贷款利率',
            dataIndex: 'shortLoanRate',
            unit: '%',
            default: 3.2,
            price: null,
            min: 0,
            max: 20,
        },
        {
            name: '风机质保期',
            dataIndex: 'deviceWarranty',
            unit: '年',
            default: 5,
            price: null,
            min: 1,
            max: 50,
        },
        {
            name: '材料费（质保期内）',
            dataIndex: 'warrantyInMaterial',
            unit: '元/kM',
            default: 5,
            price: null,
            min: 0,
            max: 1000,
        },
        {
            name: '材料费（质保期外）',
            dataIndex: 'warrantyOutMaterial',
            unit: '元/kM',
            default: 11,
            price: null,
            min: 0,
            max: 1000,
        },
        {
            name: '其他费',
            dataIndex: 'otherFee',
            unit: '元/kM',
            default: 30,
            price: null,
            min: 0,
            max: 1000,
        },
        {
            name: '保险费率',
            dataIndex: 'safeRate',
            unit: '%',
            default: 0.25,
            price: null,
            min: 0,
            max: 1,
        },
        {
            name: '修理费（质保期内）',
            dataIndex: 'warrantyInFix',
            unit: '元/kM',
            default: 16,
            price: null,
            min: 0,
            max: 1000,
        },
        {
            name: '修理费（质保期外）',
            dataIndex: 'warrantyOutFix',
            unit: '元/kM',
            default: 40,
            price: null,
            min: 0,
            max: 1000,
        },
        {
            name: '折旧年限',
            dataIndex: 'depreciationPeriod',
            unit: '年',
            default: 20,
            price: null,
            min: 5,
            max: 20,
        },
        {
            name: '折旧残值',
            dataIndex: 'depreciationResidual',
            unit: '%',
            default: 5,
            price: null,
            min: 4,
            max: 5,
        },
        {
            name: '永久征地费',
            dataIndex: 'landAcquisitionFee',
            unit: '元/亩',
            default: 2000,
            price: null,
            min: 100,
            max: 10000,
        },
        {
            // name: '土地经济补偿费',
            name: '永久征地补偿费',
            dataIndex: 'landCompensation',
            unit: '元/亩/年',
            default: 1000,
            price: null,
            min: 0,
            max: 10000,
        },
    ]);
    // 详情唯一标识id
    const projectDetailID = ref('');
    // 表头常量
    const columns = reactive([
        {
            title: '费用项',
            dataIndex: 'name',
            width: '25%',
            align: 'center',
        },
        {
            title: '单位',
            dataIndex: 'unit',
            width: '25%',
            align: 'center',
        },
        {
            title: '默认值/单价(元)',
            dataIndex: 'default',
            width: '25%',
            align: 'center',
        },
        {
            title: '调整值/单价(元)',
            dataIndex: 'price',
            width: '25%',
            align: 'center',
            isEdit: true,
            type: 1,
        },
    ]);
    onMounted(() => {
        eventBus.on('validateStep', onValidateStep);
    });
    onUnmounted(() => {
        eventBus.off('validateStep');
    });
    // 监听当前是第几步骤
    const onValidateStep = async (step) => {
        if (step == 3) {
            onInitParam();
            // 调整回显
            if (route.query.type) {
                echoData();
            }
        }
    };
    // 第三步参数默认值显示
    const onInitParam = async () => {
        const data = await getThreeStepParam({
            id: sessionStorage.getItem('projectID'),
        });
        console.log(data);
        if (data && data.code == 200) {
            const requiredData = data.data;
            dataSource.map((ele) => {
                ele.default = requiredData[ele.dataIndex];
            });
        }
    };
    const filterDataSource = (data) => {
        return route.query.type == 'edit' ? data : data.filter((ele) => !ele.isEdit);
    };
    // 调整报错数据回显
    const echoData = async () => {
        const data = await selectProjectInfoById({ id: sessionStorage.getItem('projectID') });
        if (data && data.code == 200) {
            const projectDetail = data.data.projectDetailDTO || {};
            dataSource.map((ele) => {
                if (projectDetail[ele.dataIndex] !== ele.default) {
                    ele.price = projectDetail[ele.dataIndex];
                }
            });
            projectDetailID.value = projectDetail.id || '';
        }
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
    // 提交数据操作
    const onSubmitForm = async (type) => {
        checkPackage().then(async (res) => {
            // 套餐有效才能提交创建任务
            if (res) {
                formLoading.value = true;
                const formateResult = {
                    projectId: sessionStorage.getItem('projectID'),
                };
                dataSource.map((ele) => {
                    formateResult[ele.dataIndex] =
                        ele.price || ele.price == 0 ? ele.price : ele.default;
                });
                const params = {
                    id: sessionStorage.getItem('projectID'),
                    step: 3,
                    uniqueIdentification: sessionStorage.getItem('uniqueIdentification'),
                    projectAdjustOneStepFlag: false,
                    projectAdjustFlag: !!route.query.type == 'edit',
                    projectDetail: formateResult,
                };
                if (route.query.type == 'edit') {
                    params.projectId = sessionStorage.getItem('projectID');
                    params.projectDetail.id = projectDetailID.value;
                    params.projectAdjustId = sessionStorage.getItem('originProjectID');
                }
                params.obsPath = sessionStorage.getItem('obsFilePath');
                console.log(params);
                // debugger;
                try {
                    const data =
                        route.query.type == 'edit'
                            ? await updateFormData(params)
                            : await saveFormData(params);
                    if (data && data.code == 200) {
                        formLoading.value = false;
                        message.success('操作成功！');
                        if (type == 1) {
                            // 保存成草稿停留在当前页面
                        } else {
                            router.push({ path: '/reportResult' });
                        }
                    } else {
                        formLoading.value = false;
                        message.error('操作失败！');
                    }
                } catch (error) {
                    formLoading.value = false;
                }
            }
        });
    };
</script>
<style lang="scss" scoped>
    @import './ThreeStep.scss';
</style>
