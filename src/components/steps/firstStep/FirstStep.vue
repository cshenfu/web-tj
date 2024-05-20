<template>
    <div class="first-step-component" v-loading="[checkFormLoading, true]">
        <a-form
            ref="formRef"
            name="custom-validation"
            class="frist-step-form"
            :model="formState"
            :rules="rules"
            v-bind="layout"
            :label-col="labelCol"
        >
            <a-form-item label="项目名称" name="projectName">
                <a-input
                    v-model:value="formState.projectName"
                    placeholder="请输入您的项目名称"
                    autocomplete="off"
                    :maxlength="100"
                />
            </a-form-item>
            <a-form-item label="项目总规装机容量" name="totalProjectCapacity">
                <a-input
                    autocomplete="off"
                    placeholder="请输入总装机容量"
                    suffix="MW"
                    v-model:value="formState.totalProjectCapacity"
                />
            </a-form-item>
            <a-form-item label="本期规划装机容量" name="currentProjectCapacity">
                <a-input
                    autocomplete="off"
                    placeholder="请输入本期装机容量"
                    suffix="MW"
                    v-model:value="formState.currentProjectCapacity"
                />
            </a-form-item>
            <a-form-item label="储能系统" name="energyStorage">
                <a-radio-group v-model:value="formState.energyStorage" :options="storageOptions" />
            </a-form-item>
            <div class="left-indent" style="margin-bottom: 0" v-if="formState.energyStorage === 2">
                <a-form-item class="auto-form-item" label="租借单价" name="rentalUnitPrice">
                    <a-row type="flex" align="middle">
                        <a-input-number
                            v-model:value="formState.rentalUnitPrice"
                            :controls="false"
                        ></a-input-number>
                        <span style="margin-left: 12px">万元 MWH/年</span>
                    </a-row>
                </a-form-item>
            </div>
            <div
                class="left-indent"
                style="margin-bottom: 0"
                v-if="formState.energyStorage == 1 || formState.energyStorage == 2"
            >
                <a-form-item class="auto-form-item" label="配置容量占本期比例" name="storageRatio">
                    <a-select
                        class="special-select"
                        v-model:value="formState.select"
                        @change="onChangeSelectStorageRatio"
                        placeholder=""
                    >
                        <a-select-option
                            v-for="item in selectStorageRatio"
                            :value="item['value']"
                            >{{ item['label'] }}</a-select-option
                        >
                    </a-select>
                </a-form-item>
            </div>
            <a-form-item label="场区坐标" name="pointType">
                <a-radio-group
                    @change="onChangePointType"
                    v-model:value="formState.pointType"
                    :options="pointOptions"
                />
            </a-form-item>
            <!-- 批量导入逻辑 -->
            <div
                class="left-indent"
                v-show="formState.pointType == 0"
                v-loading="[pointAreaLoading, false]"
            >
                <p class="line-download">
                    <span>点击这里先</span>
                    <a
                        href="javascript:;"
                        @click.stop="
                            downLoadFile(
                                'https://whln.obs.cn-north-4.myhuaweicloud.com/template/%E5%9C%BA%E5%8C%BA%E5%9D%90%E6%A0%87%E6%96%87%E4%BB%B6%E6%A8%A1%E6%9D%BF.xlsx',
                            )
                        "
                        >下载导入模板.xlsx</a
                    >
                </p>
                <Upload
                    ref="pointLocationRef"
                    :fileTypes="'xlsx'"
                    v-model:defaultFiles="formState.pointFile"
                    :fileSizeMessage="'每个文件最大限制为5M'"
                    :fileTypeMessage="'请上传.xlsx格式模板数据文件'"
                    :isImmediatelyUpload="false"
                    @upFileList="upPointFileList"
                >
                    <template v-slot:tip>
                        <span class="illustrate">上传已填写的模板数据</span>
                    </template>
                </Upload>
                <template v-if="pointErrorInfos.length">
                    <p class="error-info-title">
                        <InfoCircleOutlined style="color: #fe830f" />
                        导入数据存在以下异常，请修正后重新上传
                    </p>
                    <ul class="error-info-list">
                        <template v-for="(item, index) in pointErrorInfos" :key="index">
                            <li v-if="item">
                                {{ item }}
                            </li>
                        </template>
                    </ul>
                </template>
            </div>
            <!-- 手动录入逻辑 -->
            <div class="left-indent" v-show="formState.pointType == 1">
                <handlePoint
                    :pointData="formState.pointData || []"
                    ref="handlePointRef"
                    @updatePointData="updatePointData"
                ></handlePoint>
                <p class="form-item-illustrate">
                    <span>说明：</span>
                    <span
                        >手动输入暂不支持4个点以上点位数据，超过4个点请使用批量导入功能。请按照封闭区域点位顺序添加。经纬度需是基于CGCS
                        2000坐标系</span
                    >
                </p>
            </div>
            <div class="left-indent" v-if="formState.pointType == 0 && formState.pointFile.length">
                <!-- <txMap :sourceData="txMapPointData" :markerData="fanPointFileData"></txMap> -->
                <txMap :sourceData="txMapPointData" :markerData="fanPointFileData"></txMap>
            </div>
            <div class="line-break"></div>
            <!-- 高级参数设置 -->
            <div v-show="showMoreKey">
                <a-form-item label="倾向使用的风机类型" name="fanClassify">
                    <fanClassify @checkValue="validateFanClassify()" ref="fanClassifyRef" />
                    <!-- <fanClassify ref="fanClassifyRef"></fanClassify> -->
                </a-form-item>
                <a-form-item label="风机点位" name="fanLocation">
                    <a-radio-group
                        v-model:value="formState.fanLocation"
                        :options="fanLocationOptions"
                    />
                </a-form-item>
                <!-- 批量导入逻辑 -->
                <div
                    class="left-indent"
                    v-if="formState.fanLocation"
                    v-loading="[fanPointLoading, false]"
                >
                    <p class="line-download">
                        <span>点击这里先</span>
                        <a
                            href="javascript:;"
                            @click.stop="
                                downLoadFile(
                                    'https://whln.obs.cn-north-4.myhuaweicloud.com/template/%E9%A3%8E%E6%9C%BA%E7%82%B9%E4%BD%8D%E6%A8%A1%E6%9D%BF.xlsx',
                                )
                            "
                            >下载导入模板.xlsx</a
                        >
                    </p>
                    <Upload
                        ref="fanLocationRef"
                        :fileTypes="'xlsx'"
                        v-model:defaultFiles="formState.fanFile"
                        :fileTypeMessage="'请上传.xlsx格式模板数据文件'"
                        :isImmediatelyUpload="false"
                        @upFileList="upFileList"
                        :disabled="
                            (!formState.pointType && !formState.pointFile.length) ||
                            (formState.pointType && !handleDisabled)
                        "
                    >
                        <template v-slot:tip>
                            <span class="illustrate">上传已填写的模板数据</span>
                        </template>
                    </Upload>
                    <template v-if="fanLocationErrorInfos.length">
                        <p class="error-info-title">
                            <InfoCircleOutlined style="color: #fe830f" />
                            导入数据存在以下异常，请修正后重新上传
                        </p>
                        <ul class="error-info-list">
                            <template v-for="(item, index) in fanLocationErrorInfos" :key="index">
                                <li v-if="item">
                                    {{ item }}
                                </li>
                            </template>
                        </ul>
                    </template>
                </div>
                <a-form-item label="升压站点位" name="boosterLocation">
                    <a-radio-group
                        :class="formState.boosterLocation == 1 ? 'position-margin' : ''"
                        v-model:value="formState.boosterLocation"
                        :options="fanLocationOptions"
                    />
                    <div class="handle-point-component" v-if="formState.boosterLocation == 1">
                        <p class="handle-point-content">
                            <span class="handle-point-control-other">
                                <i
                                    :class="handlePointCount == 1 ? 'active' : ''"
                                    @click="changePointCount(1)"
                                    >1</i
                                >
                                <i
                                    :class="handlePointCount == 2 ? 'active' : ''"
                                    @click="changePointCount(2)"
                                    >2</i
                                >
                            </span>
                            <span>个升压站点位</span>
                        </p>
                        <a-flex
                            justify="flex-start"
                            class="booster-list"
                            v-for="(item, itemIndex) in formState.boosterStationLocations"
                        >
                            <a-form-item
                                :rules="[
                                    { required: true, trigger: 'blur', message: '请输入经度坐标' },
                                ]"
                                has-feedback
                                label=""
                                :name="['boosterStationLocations', itemIndex, 'lng']"
                                class="booster-list-item"
                            >
                                <a-input-number
                                    :step="0.000001"
                                    :min="73.33"
                                    :max="135.05"
                                    :controls="false"
                                    placeholder="请输入经度坐标"
                                    v-model:value="item.lng"
                                    autocomplete="off"
                                />
                            </a-form-item>
                            <a-form-item
                                :rules="[
                                    { required: true, trigger: 'blur', message: '请输入纬度坐标' },
                                ]"
                                has-feedback
                                label=""
                                :name="['boosterStationLocations', itemIndex, 'lat']"
                                class="booster-list-item"
                            >
                                <a-input-number
                                    :step="0.000001"
                                    :min="3.51"
                                    :max="53.33"
                                    :controls="false"
                                    placeholder="请输入纬度坐标"
                                    v-model:value="item.lat"
                                    autocomplete="off"
                                />
                            </a-form-item>
                            <a-form-item
                                :rules="[{ required: true, validator: validateCheckBestIsSelect }]"
                                has-feedback
                                label=""
                                :name="['boosterStationLocations', itemIndex, 'isBest']"
                                class="booster-list-item"
                            >
                                <a-select
                                    class="booster-select"
                                    v-model:value="item.isBest"
                                    placeholder="是否最优"
                                >
                                    <a-select-option
                                        v-for="item in selectbestRatio"
                                        :value="item['value']"
                                        >{{ item['label'] }}</a-select-option
                                    >
                                </a-select>
                            </a-form-item>
                        </a-flex>
                    </div>
                </a-form-item>
                <a-form-item label="地形现场照片">
                    <uploadImg ref="uploadImgLandformRef" :obsFilePath="obsFilePath"></uploadImg>
                    <p class="form-item-illustrate">
                        非必填，支持 JPG、PNG格式，上限2个，单文件最大5M。用于报告中展示
                    </p>
                </a-form-item>
            </div>
            <div class="show-more" v-show="!showMoreKey" @click="showMoreKey = true">
                <span>高级参数设置</span>
                <iconpark-icon :size="10" name="shuangjiantoushouqi"></iconpark-icon>
                <div class="show-more-illustrate">
                    <i>!</i>
                    <span>点击这里可进行更详细数据参数设置</span>
                </div>
            </div>
            <div class="retract-more" v-show="showMoreKey" @click="showMoreKey = false">
                <span>收起</span>
                <iconpark-icon
                    :size="10"
                    class="retract-icon"
                    name="shuangjiantoushouqi"
                ></iconpark-icon>
            </div>
            <div class="handle-submit-group">
                <!-- <a-button v-if="route.query.type !== 'edit'" @click.prevent="onSubmitForm(1)"
                    >保存草稿</a-button
                >
                <a-button class="step-next" @click.prevent="onSubmitForm(2)">下一步</a-button> -->
                <a-button v-softDog="{callback: onSubmitForm, params: 1}" v-if="route.query.type !== 'edit'">保存草稿</a-button
                >
                <a-button v-softDog="{callback: onSubmitForm, params: 2}" class="step-next">下一步</a-button>
            </div>
        </a-form>
    </div>
</template>
<script setup>
    import dayjs from 'dayjs';
    import { useDebounceFn } from '@vueuse/core';
    import { reactive, ref, toRaw, onMounted, watch, h } from 'vue';
    import { routerKey, useRoute, useRouter } from 'vue-router';
    import txMap from '../../polyMap/txMap.vue';
    import handlePoint from './components/handlePoint/handlePoint.vue';
    import fanClassify from './components/fanClassify/fanClassify.vue';
    import uploadImg from './components/uploadImg/uploadImg.vue';
    import Upload from '../../upload/Upload.vue';
    import { Form, message, Modal } from 'ant-design-vue';
    import eventBus from '../../../utils/eventBus';
    import { InfoCircleOutlined } from '@ant-design/icons-vue';
    import {
        uniqueIdentification, // 生成唯一标识
        checkPointInArea, // 检测风机点位文件
        checkAreaPointData, // 检测场区坐标文件上传
        saveFormData, // 保存更新提交表单（新增）
        updateFormData, // 调整保存或者更新表单（调整）
        selectProjectInfoById, //根据项目ID进行信息回显
    } from '@/api/modules/firstStep';
    import { useObsUpload } from '../../obsClient/obsUpload';
    import { createObjectKey, getTempUrl } from '@/api/modules/base.js';

    import ObsClient from 'esdk-obs-browserjs/src/obs';
    import axios from 'axios';

    const obsUpload = useObsUpload('fd/');
    const route = useRoute();
    const router = useRouter();
    // 唯一标识，用于绑定风机点位和风场数据之间关系
    const uniqueIdentificationUUID = ref('');
    // 表单REF
    const formRef = ref(); // 整体表单
    const handlePointRef = ref(null); // 手动填写场区坐标点组件
    const fanClassifyRef = ref(null); // 风机类型填写组件
    const uploadImgLandformRef = ref(null); // 上传地形图组件
    const fanLocationRef = ref(null); // 风机文件上传组件
    const pointLocationRef = ref(null); // 场区文件上传组件
    const labelCol = { style: { width: '270px', marginRight: '16px' } };
    // 表单数据变量
    let formState = ref({
        step: 1, // step第一步
        projectName: '',
        totalProjectCapacity: '', // 总装机容量
        currentProjectCapacity: '', // 本期装机容量
        energyStorage: 3, // 储能系统
        storageRatio: null, // 配置容量占本期比例
        rentalUnitPrice: '', // 配置容量租借单价
        pointType: 0, // 场区坐标类型 0批量导入 1手动录入
        pointData: null, // 手动录入场区坐标数据集
        fanLocation: 0, // 风机点位
        boosterLocation: 0, // 升压站点位
        boosterStationLocations: [{}],
        pointFile: [], // 场区文件
        fanFile: [], // 风机文件
    });
    // 项目ID
    const projectId = ref('');
    // 验证表单的loading
    const checkFormLoading = ref(false);
    // 场区文件的loading
    const pointAreaLoading = ref(false);
    // 风机文件的loading
    const fanPointLoading = ref(false);
    // obs文件存储路径变量
    const obsFilePath = ref('');
    // 生成项目专属随机码
    const getProjectRandom = () => {
        return dayjs(new Date()).format('YYYYMMDDHHmmss').toString() + createRandom(6);
    };
    const createRandom = (n) => {
        return parseInt(Math.random() * Math.pow(10, n));
    };
    // 客服信息
    const customInfos = ref();
    onMounted(() => {
        if (sessionStorage.getItem('customerInfo')) {
            customInfos.value = JSON.parse(sessionStorage.getItem('customerInfo'));
        }
        if (!!route.query.type) {
            // 编辑情况下，视情况生成
            // 项目回显
            getProjectInfoByID(sessionStorage.getItem('projectID'));
        } else {
            // 新增项目创建一个路径地址
            obsFilePath.value =
                sessionStorage.getItem('userName') +
                '/fd/pro-' +
                createRandom(6) +
                '/' +
                getProjectRandom() +
                '/od/';
            sessionStorage.setItem('obsFilePath', obsFilePath.value);
            // 新增情况下，直接生成一个新的唯一标识
            uniqueIdentificationUUID.value = uniqueIdentification();
            console.log('----唯一标识----', uniqueIdentificationUUID.value);
        }
        // Modal.warning({
        //     title: '温馨提示',
        //     content: h('div', {class: 'modal-content-div'}, [h('p', '您所输入的场区坐标形成的面积过大，目前暂不支持计算（半径不能超过20km），请调整场区坐标或联系平台客服'),h('p',{class: 'modal-content-desc'}, `您的客户经理：${customInfos.value?.name} ${customInfos.value?.phone}`), h('p',{class: 'modal-content-desc'}, `平台客服：400-8067888`)]),
        //     okText: '知道了',
        // });
        // 目前暂不支持港澳台、海南地区的项目，请调整场区坐标或联系平台客服
    });
    watch(
        () => formState.value.pointFile,
        (newValue, oldValue) => {
            if (oldValue.length && !newValue.length) {
                // 用户删除场区文件，对应的风机文件也要删除
                formState.value.fanFile = [];
                fanPointFileList.value = [];
                fanPointFileInfo.value = [];
            }
        },
        {
            deep: true,
        },
    );
    // 验证反馈
    let validateName = async (_rult, value) => {
        if (!value) {
            return Promise.reject('请输入您的项目名称');
        } else {
            if (value.length < 2) {
                return Promise.reject('项目名称最少两个字符');
            } else {
                return Promise.resolve();
            }
        }
    };
    let validateTotalCapacity = async (_rult, value) => {
        const formateValue = Number(value);
        if (!value || isNaN(formateValue)) {
            formState.value.totalProjectCapacity = '';
            return Promise.reject('请输入总装机容量');
        } else {
            if (formateValue < 50 || formateValue > 1000) {
                return Promise.reject('总装机容量范围为50~1000,可输入2位小数点');
            } else {
                if (
                    formState.value.currentProjectCapacity &&
                    (formState.value.currentProjectCapacity < formateValue ||
                        formState.value.currentProjectCapacity > formateValue)
                ) {
                    formRef.value.validateFields(['currentProjectCapacity']);
                }
                formState.value.totalProjectCapacity = formateValue.toFixed(2);
                return Promise.resolve();
            }
        }
    };
    let validateCurrentCapacity = async (_rult, value) => {
        const formateValue = Number(value);
        if (!value || isNaN(formateValue)) {
            formState.value.currentProjectCapacity = '';
            return Promise.reject('请输入本期装机容量');
        } else {
            if (formateValue < 50 || formateValue > 200) {
                return Promise.reject('本期装机容量范围为50~200,若您有需要可联系平台客服处理');
            } else {
                if (formState.value.totalProjectCapacity < formateValue) {
                    return Promise.reject('本期装机容量不能大于总装机容量');
                }
                formState.value.currentProjectCapacity = formateValue.toFixed(2);
                return Promise.resolve();
            }
        }
    };
    let validateStorageRatio = async (_rule, value) => {
        if (formState.value.energyStorage !== 3 && formState.value.select == null) {
            return Promise.reject('请选择配置容量占本期比例');
        } else {
            return Promise.resolve();
        }
    };
    let validateStoragePrice = async (_rule, value) => {
        if (formState.value.energyStorage == 2 && !formState.value.rentalUnitPrice) {
            return Promise.reject('请输入租借单价');
        } else {
            return Promise.resolve();
        }
    };
    let validateCheckBestIsSelect = async (_rule, value) => {
        // 检查formState.boosterStationLocations中best为1的，返回数组
        const bestValue = formState.value.boosterStationLocations.filter(
            (item) => item.isBest === 1,
        );
        if (!value && value !== 0) {
            return Promise.reject('请选择是否最优');
        } else {
            // 检查
            if (bestValue.length > 1) {
                return Promise.reject('最优只能选择一个');
            } else {
                return Promise.resolve();
            }
        }
    };
    let validateFanClassify = async (_rule, value) => {
        formRef.value.clearValidate(['fanClassify']);
        // 检查风机类型
        if (fanClassifyRef.value.existType * 1 && !fanClassifyRef.value.getData().length) {
            return Promise.reject('请至少输入一组有效的风机类型信息');
        } else {
            let errorKey = false;
            const data = fanClassifyRef.value.getData();
            data.map((ele) => {
                const filterResult = data.filter(
                    (item) => item.classify === ele.classify && item.power === ele.power,
                );
                if (filterResult.length > 1) {
                    errorKey = true;
                }
            });
            if (errorKey) {
                return Promise.reject('风机类型信息中存在重复项');
            } else {
                let resultStr = '';
                data.map((ele, eleIndex) => {
                    resultStr += ele.classify + ',' + ele.power;
                    if (eleIndex !== data.length - 1) {
                        resultStr += ';';
                    }
                });
                formState.value.preferDeviceCodes = resultStr;
                return Promise.resolve();
            }
        }
    };
    // 风机点位文件验证
    let validateFanLocation = async (_rule, value) => {
        if (formState.value.fanLocation) {
            if (formState.value.fanFile.length > 0) {
                return Promise.resolve();
            } else {
                return Promise.reject('请上传风机点位文件！');
            }
        } else {
            return Promise.resolve();
        }
    };
    // 场区坐标文件验证
    let validatePointType = async (_rule, value) => {
        if (formState.value.pointType == 0) {
            if (formState.value.pointFile.length > 0) {
                return Promise.resolve();
            } else {
                return Promise.reject('请上传场区坐标文件！');
            }
        } else {
            if (handlePointRef.value.getData() && handlePointRef.value.getData().length > 0) {
                return Promise.resolve();
            } else {
                return Promise.reject('请录入场区拐点坐标！');
            }
        }
    };
    const rules = reactive({
        projectName: [
            {
                required: true,
                validator: validateName,
                trigger: 'blur',
            },
        ],
        totalProjectCapacity: [
            {
                required: true,
                validator: validateTotalCapacity,
                trigger: 'blur',
            },
        ],
        // 本期规划装机容量
        currentProjectCapacity: [
            {
                required: true,
                validator: validateCurrentCapacity,
                trigger: 'blur',
            },
        ],
        // 储能
        energyStorage: [
            {
                required: true,
            },
        ],
        // 场区坐标导入类型
        pointType: [
            {
                required: true,
                validator: validatePointType,
                trigger: 'change',
            },
        ],
        // 风机类型
        fanClassify: [
            {
                required: false,
                validator: validateFanClassify,
                trigger: 'change',
            },
        ],
        // 风机点位
        fanLocation: [
            {
                required: true,
                validator: validateFanLocation,
                trigger: 'change',
            },
        ],
        // 配置容量占本期比例
        storageRatio: [
            {
                required: true,
                validator: validateStorageRatio,
                trigger: 'change',
            },
        ],
        // 储能系统租借单价
        rentalUnitPrice: [
            {
                required: true,
                validator: validateStoragePrice,
                trigger: 'blur',
            },
        ],
        // 升压站点位
        boosterLocation: [
            {
                required: true,
            },
        ],
    });
    // 是否显示高级参数
    let showMoreKey = ref(false);
    // 储能系统常量
    const storageOptions = [
        {
            label: '自建',
            value: 1,
        },
        {
            label: '租借',
            value: 2,
        },
        {
            label: '不配置',
            value: 3,
        },
    ];
    // 储能下拉框常量
    const selectStorageRatio = [
        {
            value: 0,
            label: '占10%，1个小时储电',
        },
        {
            value: 1,
            label: '占10%，2个小时储电',
        },
        {
            value: 2,
            label: '占20%，1个小时储电',
        },
        {
            value: 3,
            label: '占20%，2个小时储电',
        },
    ];
    // 场区坐标常量
    const pointOptions = [
        {
            label: '批量导入',
            value: 0,
        },
        {
            label: '手动录入',
            value: 1,
        },
    ];
    // 场区坐标文件数据验证结果
    const pointErrorInfos = ref([]);
    // 场区坐标手动录入结果验证，用于控制风机点位上传disabled
    const handleDisabled = ref(false);
    const updatePointData = (data) => {
        formRef.value.validateFields(['pointType']);
        // 数据长度为真，证明场区坐标手动录入完整，用户可以上传风机点位文件
        handleDisabled.value = data && data.length > 0;
    };
    // 场区对应的腾讯地图数据变量
    const txMapPointData = ref([]);
    // 风机点位常量
    const fanLocationOptions = [
        {
            label: '有',
            value: 1,
        },
        {
            label: '暂无',
            value: 0,
        },
    ];
    // 风机点位文件数据验证结果
    const fanLocationErrorInfos = ref([]);
    // 表单样式变量
    const layout = {
        labelCol: {
            span: 4,
        },
        wrapperCol: {
            span: 14,
        },
    };
    // 场区坐标文件变量
    const pointFileList = ref([]);
    // 场区校验过后解析出来的原始数据
    const pointFileData = ref([]);
    // 场区坐标文件信息
    const pointFileInfo = ref([]);
    // 风机点位文件变量
    const fanPointFileList = ref([]);
    // 风机校验过后解析出来的原始数据
    const fanPointFileData = ref('[]');
    // 风机点位文件信息
    const fanPointFileInfo = ref([]);
    // 更改场区坐标导入方式
    const onChangePointType = () => {
        if (formState.value.fanFile.length > 0) {
            Modal.confirm({
                title: '操作提示',
                content:
                    '已存在风机点位文件，切换后场区导入方式后风机点位数据将被清空，是否继续操作？',
                onOk() {
                    fanPointFileList.value = [];
                    fanPointFileData.value = '[]';
                    fanPointFileInfo.value = [];
                    formState.value.fanFile = [];
                    fanLocationRef.value.deleteItem();
                },
                onCancel() {
                    formState.value.pointType = formState.value.pointType == 0 ? 1 : 0;
                },
            });
        }
    };
    // 场区坐标文件上传
    const upPointFileList = async (file) => {
        pointAreaLoading.value = true;
        // 腾讯地图数据重置
        txMapPointData.value = [];
        // 场区坐标文件重置
        pointFileList.value = [];
        // 场区坐标文件解析数据重置
        pointFileData.value = [];
        // 场区坐标文件信息重置
        pointFileInfo.value = [];
        formState.value.pointFile = [];
        fanPointFileData.value = []; // 风机点位数据置空
        const formData = new FormData();
        formData.append('file', file);
        formData.append('uniqueIdentification', uniqueIdentificationUUID.value);
        try {
            const data = await checkAreaPointData(formData);
            if (data && data.code === 200) {
                pointAreaLoading.value = false;
                pointFileList.value = [file];
                pointErrorInfos.value = [];
                // 腾讯地图经纬度数据格式处理
                if (data.data && data.data.length) {
                    pointFileData.value = data.data;
                    const pointDataObj = {};
                    // [
                    //     {
                    //         regionCode: 1,
                    //         longitude: '107.2602214',
                    //         latitude: '27.17475346',
                    //     },
                    //     {
                    //         regionCode: 1,
                    //         longitude: '107.3024244',
                    //         latitude: '27.12187012',
                    //     },
                    //     {
                    //         regionCode: 1,
                    //         longitude: '107.2620059',
                    //         latitude: '27.02733102',
                    //     },
                    //     {
                    //         regionCode: 1,
                    //         longitude: '107.2714675',
                    //         latitude: '27.00400676',
                    //     },
                    //     {
                    //         regionCode: 1,
                    //         longitude: '107.4059458',
                    //         latitude: '27.06014872',
                    //     },
                    //     {
                    //         regionCode: 1,
                    //         longitude: '107.3712405',
                    //         latitude: '26.98948843',
                    //     },
                    //     {
                    //         regionCode: 1,
                    //         longitude: '107.4046027',
                    //         latitude: '26.96884038',
                    //     },
                    //     {
                    //         regionCode: 1,
                    //         longitude: '107.4372612',
                    //         latitude: '27.02652521',
                    //     },
                    //     {
                    //         regionCode: 1,
                    //         longitude: '107.4367776',
                    //         latitude: '27.12330341',
                    //     },
                    //     {
                    //         regionCode: 1,
                    //         longitude: '107.3080207',
                    //         latitude: '27.18917469',
                    //     },
                    //     {
                    //         regionCode: 1,
                    //         longitude: '107.2602214',
                    //         latitude: '27.17475346',
                    //     },
                    // ].map((ele) => {
                        data.data.map((ele) => {
                        if (!pointDataObj[ele.regionCode]) {
                            pointDataObj[ele.regionCode] = [];
                        }
                        pointDataObj[ele.regionCode].push([ele.latitude, ele.longitude]);
                    });
                    txMapPointData.value = Object.values(pointDataObj);
                    formState.value.pointFile.push(file);
                    // 上传至华为云获取文件线上路径
                    let uploadResult = await obsUpload.uploadFile(file, obsFilePath.value);
                    pointFileInfo.value.push({
                        fileName: file.name,
                        filePath: uploadResult.obsPath,
                        suffix: '.' + file.name.split('.')[file.name.split('.').length - 1],
                    });
                }
            } else {
                pointAreaLoading.value = false;
                // 接口失败情况下
                pointLocationRef.value.deleteItem();
                // 存在校验信息情况下
                if (data.data) {
                    pointErrorInfos.value = data.data.split('/n');
                }
            }
        } catch (error) {
            pointAreaLoading.value = false;
        }
        formRef.value.validateFields(['pointType']);
    };
    // 风机点位文件上传
    const upFileList = async (file) => {
        fanPointFileList.value = [file];
        fanPointFileInfo.value = [];
        let pointAreaData = [];
        if (
            (formState.value.pointType == 0 && pointFileList.value.length) ||
            (formState.value.pointType == 1 && handlePointRef.value.getData().length)
        ) {
            if (formState.value.pointType == 1) {
                // 手动录入
                const pointData = handlePointRef.value.getData();
                pointData.map((ele) => {
                    pointAreaData.push({
                        regionCode: 1,
                        longitude: ele.lng,
                        latitude: ele.lat,
                    });
                });
            } else {
                // 批量导入
                pointAreaData = pointFileData.value;
            }
        } else {
            message.error('请先上传场区坐标文件');
            return false;
        }
        fanPointLoading.value = true;
        const formData = new FormData();
        formData.append('file', file);
        formData.append('coordinates', JSON.stringify(pointAreaData));
        formData.append('uniqueIdentification', uniqueIdentificationUUID.value);

        try {
            const data = await checkPointInArea(formData);
            fanPointFileData.value = '[]';
            fanLocationErrorInfos.value = [];
            formState.value.fanFile = [];
            if (data && data.code === 200) {
                fanPointLoading.value = false;
                // 校验成功！
                if (data.data) {
                    fanPointFileData.value = typeof(data.data) === "string" ? JSON.parse( data.data ) : data.data;
                    // fanPointFileData.value = [
                    //     {
                    //         longitude: '107.309732',
                    //         latitude: '27.104525',
                    //     },
                    //     {
                    //         longitude: '107.303562',
                    //         latitude: '27.102672',
                    //     },
                    //     {
                    //         longitude: '107.299033',
                    //         latitude: '27.099599',
                    //     },
                    //     {
                    //         longitude: '107.344393',
                    //         latitude: '27.100666',
                    //     },
                    //     {
                    //         longitude: '107.337662',
                    //         latitude: '27.098045',
                    //     },
                    //     {
                    //         longitude: '107.334875',
                    //         latitude: '27.090270',
                    //     },
                    //     {
                    //         longitude: '107.303944',
                    //         latitude: '27.075059',
                    //     },
                    //     {
                    //         longitude: '107.298011',
                    //         latitude: '27.066285',
                    //     },
                    //     {
                    //         longitude: '107.279585',
                    //         latitude: '27.056634',
                    //     },
                    //     {
                    //         longitude: '107.273523',
                    //         latitude: '27.041568',
                    //     },
                    //     {
                    //         longitude: '107.282178',
                    //         latitude: '27.035630',
                    //     },
                    //     {
                    //         longitude: '107.265767',
                    //         latitude: '27.019229',
                    //     },
                    //     {
                    //         longitude: '107.270198',
                    //         latitude: '27.007096',
                    //     },
                    //     {
                    //         longitude: '107.409936',
                    //         latitude: '27.039319',
                    //     },
                    //     {
                    //         longitude: '107.415461',
                    //         latitude: '27.050550',
                    //     },
                    //     {
                    //         longitude: '107.420642',
                    //         latitude: '27.060309',
                    //     },
                    //     {
                    //         longitude: '107.425501',
                    //         latitude: '27.066186',
                    //     },
                    //     {
                    //         longitude: '107.428294',
                    //         latitude: '27.072009',
                    //     },
                    //     {
                    //         longitude: '107.430201',
                    //         latitude: '27.075690',
                    //     },
                    //     {
                    //         longitude: '107.428319',
                    //         latitude: '27.023367',
                    //     },
                    //     {
                    //         longitude: '107.420772',
                    //         latitude: '27.023246',
                    //     },
                    //     {
                    //         longitude: '107.413935',
                    //         latitude: '27.010565',
                    //     },
                    //     {
                    //         longitude: '107.411878',
                    //         latitude: '27.004961',
                    //     },
                    //     {
                    //         longitude: '107.409015',
                    //         latitude: '26.999579',
                    //     },
                    //     {
                    //         longitude: '107.405720',
                    //         latitude: '26.989999',
                    //     },
                    //     {
                    //         longitude: '107.430052',
                    //         latitude: '27.105065',
                    //     },
                    //     {
                    //         longitude: '107.265961',
                    //         latitude: '26.989340',
                    //     },
                    //     {
                    //         longitude: '107.356889',
                    //         latitude: '27.052533',
                    //     },
                    // ];
                    console.log(fanPointFileData.value);
                    formState.value.fanFile.push(file);
                    // 上传至华为云获取文件线上路径
                    let uploadResult = await obsUpload.uploadFile(file, obsFilePath.value);
                    fanPointFileInfo.value.push({
                        fileName: file.name,
                        filePath: uploadResult.obsPath,
                        suffix: '.' + file.name.split('.')[file.name.split('.').length - 1],
                    });
                }
            } else {
                fanPointLoading.value = false;
                // 接口失败情况，存在校验信息情况下
                fanPointFileList.value = [];
                fanPointFileData.value = [];
                fanLocationRef.value.deleteItem();
                if (data.data) {
                    fanLocationErrorInfos.value = data.data.split('/n');
                }
            }
        } catch (error) {
            fanPointLoading.value = false;
            fanPointFileList.value = [];
            fanPointFileData.value = [];
            fanLocationRef.value.deleteItem();
        }
        formRef.value.validateFields(['fanLocation']);
    };
    // 自定义验证逻辑
    const customValidate = () => {
        // 手动触发自己封装组件的验证情况，不通过会显示报错信息
        fanClassifyRef.value.getData();
        uploadImgLandformRef.value.getData();
        if (formState.value.pointType == 1) {
            if (handlePointRef.value.getData().length == 0) {
                message.error('请先上传场区坐标文件');
                return false;
            }
        } else {
            if (formState.value.pointFile.length == 0 || pointFileList.value.length == 0) {
                message.error('请先上传场区坐标文件');
                return false;
            }
        }
        return true;
        // handlePointRef.value.getData();
    };
    // 手动提交表单
    const onSubmitForm = useDebounceFn((type) => {
        formRef.value
            .validate()
            .then(() => {
                // 如果没有通过组件自定义验证，直接拦截掉
                if (!customValidate()) {
                    return false;
                }
                // 表单验证通过,对入参数据进行处理
                formateSubmitFormData(type);
            })
            .catch((err) => {
                // 表单验证没通过
                formRef.value.scrollToField(err.errorFields[0].name);
                console.log('错误', err);
            });
    }, 500);
    // 提交时，表单数据格式整理
    const formateSubmitFormData = async (type) => {
        // 项目名称格式处理，结尾没有工程、项目两个字要拼接“工程”
        const checkProjectName = (name) => {
            if (name.slice(-2) == '项目' || name.slice(-2) == '工程') {
                return name;
            } else {
                return name + '工程';
            }
        };
        // 基础没有高级参数设置情况下
        const params = {
            step: 1, // 当前步骤
            projectAdjustOneStepFlag: true, // 是否是第一步
            projectAdjustFlag: !!route.query.type, // 项目调整标识
            uniqueIdentification: uniqueIdentificationUUID.value, // 用于绑定场区和风机文件关联性的唯一标识
            projectName: checkProjectName(formState.value.projectName), // 项目名称
            totalProjectCapacity: formState.value.totalProjectCapacity, // 总规划装机容量
            currentProjectCapacity: formState.value.currentProjectCapacity, // 本期装机容量
            energyStorage: formState.value.energyStorage, // 储能系统
            rentalUnitPrice:
                formState.value.energyStorage == 2 ? formState.value.rentalUnitPrice : 0, // 储能租借单价
            capacityProportion:
                formState.value.energyStorage !== 3 ? formState.value.capacityProportion : 0, // 储能配置比例
            storageHours: formState.value.energyStorage !== 3 ? formState.value.storageHours : 0, // 储能配置电量时长
            isTerrainImage: uploadImgLandformRef.value.getData().length ? 1 : 0, // 是否存在地形现场图片 0不存在 1存在
            terrainImageFile: JSON.stringify(uploadImgLandformRef.value.getData()), // 地形现场图片文件
            isHaveDevicePoints: 0, // 是否存在风机点位文件 0不存在 1存在
            devicePoints: typeof(fanPointFileData.value) === 'string' ? fanPointFileData.value : JSON.stringify(fanPointFileData.value), // 风机点位数据
            deviceWindFilePath: formState.value.fanFile.length
                ? JSON.stringify(fanPointFileInfo.value)
                : '[]', // 风机点位文件
            boosterStationLocations: formState.value.boosterLocation
                ? JSON.stringify(formState.value.boosterStationLocations)
                : JSON.stringify([]), // 升压站点位数据
            preferDeviceCodes: '',
            obsPath: obsFilePath.value,
        };
        // 场区坐标数据格式处理
        if (formState.value.pointType == 0) {
            // 批量导入情况
            params.coordinate = JSON.stringify(pointFileData.value);
            params.regionFilePath = JSON.stringify(pointFileInfo.value);
        } else {
            // 手动录入情况
            const pointData = handlePointRef.value.getData();
            const resultPointData = [];
            pointData &&
                pointData.map((ele) => {
                    resultPointData.push({
                        regionCode: 1,
                        longitude: ele.lng,
                        latitude: ele.lat,
                    });
                });
            params.coordinate = JSON.stringify(resultPointData);
            params.regionFilePath = JSON.stringify([]);
        }
        // 倾向使用的风机类型数据格式处理
        if (fanClassifyRef.value.existType * 1 && fanClassifyRef.value.getData().length) {
            let str = '';
            const data = fanClassifyRef.value.getData();
            data.map((ele, eleIndex) => {
                str += ele.classify + ',' + ele.power;
                if (eleIndex != data.length - 1) {
                    str += ';';
                }
            });
            params.preferDeviceCodes = str;
        }
        // 如果是项目调整(或者草稿编辑)的话，需要传项目ID
        // if (route.query.type == 'edit') {
        if (route.query.type) {
            // 草稿、编辑 + 用于解决用户在第一步点击保存草稿又点击下一步
            params['projectAdjustId'] = sessionStorage.getItem('projectID');
            params['projectId'] = sessionStorage.getItem('projectID');
            params['id'] = sessionStorage.getItem('projectID');
            // 把旧的项目ID存到临时缓存里面
            sessionStorage.setItem('originProjectID', sessionStorage.getItem('projectID'));
        }
        // 将整理好的入参，通过接口传给后台
        console.log(params);
        // debugger;
        checkFormLoading.value = true;
        try {
            const data =
                route.query.type == 'edit'
                    ? await updateFormData(params)
                    : await saveFormData(params);
            if (data && data.code == 200) {
                checkFormLoading.value = false;
                message.success('保存成功');
                // 临时存储唯一标识和项目id
                sessionStorage.setItem('uniqueIdentification', uniqueIdentificationUUID.value);
                sessionStorage.setItem('projectID', data.data);
                sessionStorage.setItem('currentProjectCapacity', formState.value.currentProjectCapacity)
                // 接口保存成功
                if (type == 1) {
                    // 保存成草稿，停留在当前页面(添加草稿标识参数)
                } else {
                    // 点击下一步才会往下走
                    eventBus.emit('validateStep', 2);
                }
            } else {
                checkFormLoading.value = false;
            }
        } catch (error) {
            checkFormLoading.value = false;
        }
    };
    // 升压站站点
    const selectbestRatio = [
        {
            value: 1,
            label: '最优',
        },
        {
            value: 0,
            label: '非最优',
        },
    ];
    // 升压站坐标点数据变量
    const handlePointCount = ref(1);
    // const boosterStationLocations = ref([{}]);
    // 切换拐点类型事const
    const changePointCount = (count) => {
        handlePointCount.value = count;
        formState.value.boosterStationLocations = [{}];
        for (let i = 1; i < count; i++) {
            formState.value.boosterStationLocations.push({});
        }
    };
    // 切换配置容量占本期比例事件
    const onChangeSelectStorageRatio = () => {
        // 10% 1
        // 10% 2
        // 20% 1
        // 20% 2
        switch (formState.value.select) {
            case 0:
                formState.value.capacityProportion = 10;
                formState.value.storageHours = 1;
                break;
            case 1:
                formState.value.capacityProportion = 10;
                formState.value.storageHours = 2;
                break;
            case 2:
                formState.value.capacityProportion = 20;
                formState.value.storageHours = 1;
                break;
            case 3:
                formState.value.capacityProportion = 20;
                formState.value.storageHours = 2;
                break;
            default:
                break;
        }
    };
    // 根据项目ID进行回显
    const getProjectInfoByID = async (projectID) => {
        const data = await selectProjectInfoById({ id: projectID });
        if (data && data.code == 200) {
            const infos = data.data;
            formState.value = Object.assign(
                formState.value,
                {
                    projectName: infos.projectName,
                    totalProjectCapacity: infos.totalProjectCapacity, // 总装机容量
                    currentProjectCapacity: infos.currentProjectCapacity, // 本期装机容量
                    energyStorage: infos.energyStorage,
                    rentalUnitPrice: infos.rentalUnitPrice ? infos.rentalUnitPrice : '', // 配置容量����单价
                    capacityProportion: infos.capacityProportion,
                    storageHours: infos.storageHours,
                    isTerrainImage: infos.isTerrainImage, // 是否存在地形现场图片 0不存在 1存在
                    fanLocation: JSON.parse(infos.devicePoints).length ? 1 : 0, // 风机点位单选
                    boosterLocation: JSON.parse(infos.boosterStationLocations).length ? 1 : 0, // 升压站点位单选
                    boosterStationLocations: JSON.parse(infos.boosterStationLocations), // 升压站点位数据
                },
                {},
            );
            // obs文件上传路径处理（调整步骤调整第四级路径）
            if (infos.obsPath) {
                const pathArr = infos.obsPath.split('/');
                pathArr[3] = getProjectRandom();
                let str = '';
                pathArr.map((ele, eleIndex) => {
                    str += ele;
                    if (eleIndex != pathArr.length - 1) {
                        str += '/';
                    }
                });
                obsFilePath.value = str;
                sessionStorage.setItem('obsFilePath', obsFilePath.value);
            }
            // 配置容量占本期比例下拉框回显
            if (infos.storageHours && infos.capacityProportion) {
                const energyStorageValue = infos.storageHours + ',' + infos.capacityProportion;
                switch (energyStorageValue) {
                    case '1,1':
                        formState.value.select = 0;
                        break;
                    case '2,1':
                        formState.value.select = 1;
                        break;
                    case '1,2':
                        formState.value.select = 2;
                        break;
                    case '2,2':
                        formState.value.select = 3;
                        break;
                    default:
                        break;
                }
            } else {
                formState.value.select = null;
            }
            pointFileData.value = infos.coordinate ? JSON.parse(infos.coordinate) : [];
            pointFileList.value = infos.coordinate
                ? [
                      {
                          filePath: '',
                          suffix: '',
                          fileName: '',
                      },
                  ]
                : [];

            // 推荐使用的风机类型数据回显
            formState.value.preferDeviceCodes = infos.preferDeviceCodes;
            if (infos.preferDeviceCodes) {
                const data = infos.preferDeviceCodes.split(';');
                const result = [];
                data.map((ele, eleIndex) => {
                    result.push({
                        classify: ele.split(',')[0],
                        power: ele.split(',')[1],
                    });
                });
                fanClassifyRef.value.updatePointData(result);
            }

            // 升压站数据回显
            if (JSON.parse(infos.boosterStationLocations).length > 0) {
                handlePointCount.value = JSON.parse(infos.boosterStationLocations).length;
            } else {
                // formState.value.boosterLocation = 1;
                formState.value.boosterStationLocations = [{}];
            }

            if (infos.projectFileList && infos.projectFileList.length) {
                // 地形现场照片回显
                const imageData = infos.projectFileList.filter((ele) => {
                    return ele.fileType == 1;
                });
                if (imageData.length > 0) {
                    uploadImgLandformRef.value.updateFileData(imageData);
                }
                // 场区文件回显
                const pointFile = infos.projectFileList.filter((ele) => {
                    return ele.fileType == 10;
                });
                if (pointFile.length > 0) {
                    pointFile.forEach((element) => {
                        element.filePath = decodeURIComponent(element.filePath);
                    });
                    formState.value.pointFile.push(pointFile);
                    pointFileInfo.value = pointFile;
                }
                // 腾讯地图场区数据回显
                if (infos.coordinate && pointFile.length > 0) {
                    formState.value.pointType = 0;
                    const pointDataObj = {};
                    const pointFileOriginData = JSON.parse(infos.coordinate);
                    pointFileOriginData.map((ele) => {
                        if (!pointDataObj[ele.regionCode]) {
                            pointDataObj[ele.regionCode] = [];
                        }
                        pointDataObj[ele.regionCode].push([ele.latitude, ele.longitude]);
                    });
                    txMapPointData.value = Object.values(pointDataObj);
                    setTimeout(() => {
                        fanPointFileData.value = JSON.parse(infos.devicePoints).length ? JSON.parse(infos.devicePoints) : []
                    }, 200)
                } else if (infos.coordinate && pointFile.length == 0) {
                    formState.value.pointType = 1;
                    const formateResult = [];
                    JSON.parse(infos.coordinate).map((ele) => {
                        formateResult.push({
                            lng: ele.longitude,
                            lat: ele.latitude,
                        });
                    });
                    handlePointRef.value.updatePointData(formateResult);
                }
                setTimeout(() => {
                    if (pointFile.length > 0) {
                        pointLocationRef.value.updateFileData(pointFile);
                    }
                }, 500);
                // 风机文件回显
                const fanFile = infos.projectFileList.filter((ele) => {
                    return ele.fileType == 11;
                });
                formState.value.fanLocation = fanFile.length > 0 ? 1 : 0;
                fanFile.length > 0 && formState.value.fanFile.push(fanFile);
                setTimeout(() => {
                    if (fanFile.length > 0) {
                        fanLocationRef.value.updateFileData(fanFile);
                    }
                }, 2000);
            }
        } else {
        }
    };
    // 下载模板文件
    const downLoadFile = (path) => {
        window.open(path);
    };
</script>
<style scoped lang="scss">
    @import './FirstStep.scss';
    @import './components/handlePoint/handlePoint.scss';
</style>
<style>
.modal-content-div p:first-child{
    margin: 8px 0 12px 0;
}
.modal-content-desc{
    margin-bottom: 5px;
    font-size: 12px;
    color: #7C8294;
}
</style>
