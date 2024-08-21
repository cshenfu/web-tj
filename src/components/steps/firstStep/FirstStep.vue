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
                    :maxlength="30"
                    show-count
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
                    <a href="javascript:;" @click.stop="downLoadFile(templatePath['point'])"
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
                <tdMap
                    style="height: 400px"
                    :sourceData="tdMapPointData"
                    :markerData="fanPointFileData"
                ></tdMap>
            </div>
            <div class="line-break"></div>
            <!-- 高级参数设置 -->
            <div v-show="showMoreKey">
                <a-form-item label="倾向使用的风机类型" name="fanClassify" class="self-input-width">
                    <fanClassify @checkValue="validateFanClassify()" ref="fanClassifyRef" />
                    <!-- <fanClassify ref="fanClassifyRef"></fanClassify> -->
                </a-form-item>
                <a-form-item class="auto-form-item" label="倾向轮毂高度" name="preferHubHeight">
                    <a-select
                        class="special-select"
                        v-model:value="formState.preferHubHeight"
                        placeholder=""
                    >
                        <a-select-option
                            v-for="item in [
                                {
                                    label: '100m',
                                    value: 100,
                                },
                                {
                                    label: '105m',
                                    value: 105,
                                },
                                {
                                    label: '110m',
                                    value: 110,
                                },
                                {
                                    label: '120m',
                                    value: 120,
                                },
                                {
                                    label: '130m',
                                    value: 130,
                                },
                                {
                                    label: '140m',
                                    value: 140,
                                },
                            ]"
                            :value="item['value']"
                            >{{ item['label'] }}</a-select-option
                        >
                    </a-select>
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
                        <a href="javascript:;" @click.stop="downLoadFile(templatePath['fan'])">
                            下载导入模板.xlsx
                        </a>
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
                                    {
                                        required: true,
                                        trigger: 'blur',
                                        validator: validateCheckLng,
                                    },
                                ]"
                                has-feedback
                                label=""
                                :name="['boosterStationLocations', itemIndex, 'lng']"
                                class="booster-list-item"
                            >
                                <a-input-number
                                    :step="0.000001"
                                    :controls="false"
                                    placeholder="请输入经度坐标"
                                    v-model:value="item.lng"
                                    autocomplete="off"
                                />
                            </a-form-item>
                            <a-form-item
                                :rules="[
                                    {
                                        required: true,
                                        trigger: 'blur',
                                        validator: validateCheckLat,
                                    },
                                ]"
                                has-feedback
                                label=""
                                :name="['boosterStationLocations', itemIndex, 'lat']"
                                class="booster-list-item"
                            >
                                <a-input-number
                                    :step="0.000001"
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
                <a-button
                    v-softDog="{ callback: onSubmitForm, params: 1 }"
                    v-if="route.query.type !== 'edit'"
                    >保存草稿</a-button
                >
                <a-button v-softDog="{ callback: onSubmitForm, params: 2 }" class="step-next"
                    >下一步</a-button
                >
            </div>
        </a-form>
    </div>
</template>
<script setup>
    import dayjs from 'dayjs';
    import { useDebounceFn } from '@vueuse/core';
    import { reactive, ref, toRaw, onMounted, watch, h, nextTick } from 'vue';
    import { routerKey, useRoute, useRouter } from 'vue-router';
    import tdMap from '../../polyMap/tdMap.vue';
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
    import { createObjectKey, getTempUrl, coverPoints } from '@/api/modules/base.js';

    import ObsClient from 'esdk-obs-browserjs/src/obs';
    import axios from 'axios';
    import { templatePath } from '../../../assets/js/static.js';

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
        preferHubHeight: 120, // 倾向轮毂高度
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

        // setTimeout(() => {
        //     eventBus.emit('validateStep', 3);
        // }, 2000)
        // Modal.warning({
        //     title: '温馨提示',
        //     content: h('div', {class: 'modal-content-div'}, [h('p', '您所输入的场区坐标形成的面积过大，目前暂不支持计算（半径不能超过20km），请调整场区坐标或联系平台客服'),h('p',{class: 'modal-content-desc'}, `您的客户经理：${customInfos.value?.name} ${customInfos.value?.phone}`), h('p',{class: 'modal-content-desc'}, `平台客服：155-6259-8617 / 133-3115-8355`)]),
        //     okText: '知道了',
        // });
        // 目前暂不支持港澳台、海南地区的项目，请调整场区坐标或联系平台客服
    });
    // watch(
    //    () => [ formState.value.pointFile, formState.value.fanFile ],
    //     ([newValue, oldValue], [newValue2, oldValue2]) => {
    //         // console.log(formState.value.pointFile, formState.value.fanFile);
    //         if (!formState.value.pointFile.length) {
    //             console.log('监听1');
    //             // 用户删除场区文件，对应的风机文件也要删除
    //             // pointErrorInfos.value = []; // 场区点位错误信息重置
    //             formState.value.fanFile = [];
    //             fanPointFileList.value = [];
    //             fanPointFileInfo.value = [];
    //             fanPointFileData.value = [];
    //             formState.value.pointFile = [];
    //             fanLocationErrorInfos.value = [];
    //             formRef.value.clearValidate('fanLocation');
    //         }
    //         if (!formState.value.fanFile.length) {
    //             console.log('监听2');
    //             // 用户删除风机文件，对应的风机坐标数据也要删除
    //             fanPointFileData.value = [];
    //         }
    //         // console.log(pointErrorInfos.value);
    //     },
    //     {
    //         deep: true,
    //     },
    // );
    watch(
        () => formState.value.pointFile.length,
        () => {
            if (!formState.value.pointFile.length) {
                // 用户删除场区文件，对应的风机文件也要删除
                // pointErrorInfos.value = []; // 场区点位错误信息重置
                formState.value.fanFile = [];
                fanPointFileList.value = [];
                fanPointFileInfo.value = [];
                fanPointFileData.value = [];
                formState.value.pointFile = [];
                fanLocationErrorInfos.value = [];
                formRef.value.clearValidate('fanLocation');
            }
        },
    );
    watch(
        () => formState.value.fanFile.length,
        () => {
            if (!formState.value.fanFile.length) {
                // 用户删除风机文件，对应的风机坐标数据也要删除
                fanPointFileData.value = [];
            }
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
            let messgFlag = data.some((m) => m.errorMsg);
            if (messgFlag) {
                return Promise.reject('');
            }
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
    // 验证经度坐标
    let validateCheckLng = async (_rule, value) => {
        console.log(value);
        if (value) {
            // :min="73.33"
            // :max="135.05"
            // if ((value <= 135.05 && value >= 73.33) || /^\d{8}$/.test(parseInt(value)) ) {
            if (
                (value <= 135.05 && value >= 73.33) ||
                (value <= 45503314.048 && value >= 20727653.648)
            ) {
                return Promise.resolve();
            } else {
                return Promise.reject('经度坐标格式错误，请重新填写！');
            }
        } else {
            return Promise.reject('请录入升压站经度坐标！');
        }
    };
    // 验证纬度坐标
    let validateCheckLat = async (_rule, value) => {
        console.log(value);
        if (value) {
            // if ((value <= 53.33 && value >= 3.51) || /^\d{6}$/.test(parseInt(value))) {
            if ((value <= 53.33 && value >= 3.51) || (value <= 5935831.83 && value >= 453351.689)) {
                return Promise.resolve();
            } else {
                return Promise.reject('纬度坐标格式错误，请重新填写！');
            }
        } else {
            return Promise.reject('请录入升压站纬度坐标！');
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
        // 倾向轮毂高度
        preferHubHeight: [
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
    const tdMapPointData = ref([]);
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
    const fanPointFileData = ref([]);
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
        tdMapPointData.value = [];
        // 场区坐标文件重置
        pointFileList.value = [];
        // 场区坐标文件解析数据重置
        pointFileData.value = [];
        // 场区坐标文件信息重置
        pointFileInfo.value = [];
        formState.value.pointFile = [];
        fanPointFileData.value = []; // 风机点位数据置空
        pointErrorInfos.value = []; // 风机点位错误信息重置
        const formData = new FormData();
        formData.append('file', file);
        formData.append('uniqueIdentification', uniqueIdentificationUUID.value);
        try {
            const data = await checkAreaPointData(formData);
            if (data && (data.code === 200 || data.code === 10030006)) {
                pointAreaLoading.value = false;
                pointFileList.value = [file];
                pointErrorInfos.value = [];
                // 腾讯地图经纬度数据格式处理
                if (data.data && data.data.length) {
                    pointFileData.value = data.data;
                    const pointDataObj = {};
                    data.data.map((ele) => {
                        if (!pointDataObj[ele.regionCode]) {
                            pointDataObj[ele.regionCode] = [];
                        }
                        pointDataObj[ele.regionCode].push([ele.latitude, ele.longitude]);
                    });
                    tdMapPointData.value = Object.values(pointDataObj);
                    formState.value.pointFile.push(file);
                    // 上传至华为云获取文件线上路径
                    let uploadResult = await obsUpload.uploadFile(file, obsFilePath.value);
                    pointFileInfo.value.push({
                        fileName: file.name,
                        filePath: uploadResult.obsPath,
                        suffix: '.' + file.name.split('.')[file.name.split('.').length - 1],
                    });
                }
                // 存在校验信息情况下
                if (data.msg) {
                    pointErrorInfos.value = data.msg.split('/n');
                }
            } else {
                pointAreaLoading.value = false;
                // 接口失败情况下
                pointLocationRef.value.deleteItem();
                // 存在校验信息情况下
                if (data.msg) {
                    pointErrorInfos.value = data.msg.split('/n');
                    console.log(pointErrorInfos.value);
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
                    fanPointFileData.value =
                        typeof data.data === 'string' ? JSON.parse(data.data) : data.data;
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
        // 场区坐标存在交叉点还要渲染出来的情况下，需要拦截不让用户进行下一步
        if (pointErrorInfos.value.length) {
            return false;
        }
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
                console.log(err);
                // formRef.value.scrollToField(err.errorFields[0].name);
                console.log('错误', err);
                setTimeout(() => {
                    const errorDiv = document.getElementsByClassName('ant-form-item-explain-error');
                    errorDiv.length &&
                        errorDiv[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 50);
            });
    }, 500);
    // 经纬度格式化处理，大地坐标转十进制经纬度
    const formatLatLng = async (data, lngStr, latStr) => {
        const formatData = [];
        const result = [];
        data.length &&
            data.map((ele) => {
                formatData.push({
                    longitude: ele[lngStr] + '',
                    latitude: ele[latStr] + '',
                });
            });
        console.log({ points: formatData });

        try {
            const res = await coverPoints({ points: formatData });
            console.log(res);
            if (res.code == 200) {
                if (res.data && JSON.parse(res.data).length) {
                    JSON.parse(res.data).map((item) => {
                        const objItem = {};
                        objItem[lngStr] = item.longitude;
                        objItem[latStr] = item.latitude;
                        result.push(objItem);
                    });
                    console.log(result, '转完的结果');
                    return result;
                }
            } else {
                return [];
            }
        } catch (error) {
            console.log(error);
            return [];
        }
    };
    // 提交时，表单数据格式整理
    const formateSubmitFormData = async (type) => {
        // 项目名称格式处理，结尾没有工程、项目两个字要拼接“工程”
        const checkProjectName = (name) => {
            // if (name.slice(-2) == '项目' || name.slice(-2) == '工程') {
            if (name.indexOf('项目') > -1 || name.indexOf('工程') > -1) {
                return name;
            } else {
                return name + '工程';
            }
        };
        // 如果有升压站数据,需要转坐标
        let formatBoosterLocationData = [];
        if (formState.value.boosterLocation) {
            const res = await formatLatLng(formState.value.boosterStationLocations, 'lng', 'lat');
            formatBoosterLocationData = res;
            formatBoosterLocationData.length && formatBoosterLocationData.map((ele, eleIndex) =>  {
                ele['lng'] = ele['lng'] * 1;
                ele['lat'] = ele['lat'] * 1;
                ele['isBest'] = formState.value.boosterStationLocations[eleIndex]['isBest']
            })
        }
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
            devicePoints:
                typeof fanPointFileData.value === 'string'
                    ? fanPointFileData.value
                    : JSON.stringify(fanPointFileData.value), // 风机点位数据
            deviceWindFilePath: formState.value.fanFile.length
                ? JSON.stringify(fanPointFileInfo.value)
                : '[]', // 风机点位文件
            boosterStationLocations: formState.value.boosterLocation
                ? JSON.stringify(formatBoosterLocationData)
                : JSON.stringify([]), // 升压站点位数据
            preferDeviceCodes: '',
            obsPath: obsFilePath.value,
            preferHubHeight: formState.value.preferHubHeight, // 倾向轮毂高度
        };
        // 场区坐标数据格式处理
        if (formState.value.pointType == 0) {
            // 批量导入情况
            params.coordinate = JSON.stringify(pointFileData.value);
            params.regionFilePath = JSON.stringify(pointFileInfo.value);
        } else {
            // 手动录入情况
            // const pointData = handlePointRef.value.getData();
            let pointData = [];
            const res = await formatLatLng(handlePointRef.value.getData(), 'lng', 'lat');
            pointData = res;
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
        // 坐标经纬度格式处理
        // formatLatLng(formState.value.boosterStationLocations, 'lng', 'lat');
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
                sessionStorage.setItem(
                    'currentProjectCapacity',
                    formState.value.currentProjectCapacity,
                );
                // 接口保存成功
                if (type == 1) {
                    // 保存成草稿，停留在当前页面(添加草稿标识参数)
                    gtag('event', 'save_draft', {
                        user_info_id: sessionStorage.getItem('userId'),
                        project_info_id: sessionStorage.getItem('projectID'),
                    });
                } else {
                    // 点击下一步才会往下走
                    eventBus.emit('validateStep', 2);
                }
            } else {
                if (data && data.code == 400) {
                    Modal.warning({
                        title: '温馨提示',
                        content: h('div', { class: 'modal-content-div' }, [
                            h('p', `${data.msg}`),
                            h(
                                'p',
                                { class: 'modal-content-desc' },
                                `您的客户经理：${customInfos.value?.name} ${customInfos.value?.phone}`,
                            ),
                            h(
                                'p',
                                { class: 'modal-content-desc' },
                                `平台客服：155-6259-8617 / 133-3115-8355`,
                            ),
                        ]),
                        okText: '知道了',
                        onOk: () => {},
                    });
                }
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
                    preferHubHeight: infos.preferHubHeight || 120, // 轮毂高度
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
                    case '1,10':
                        formState.value.select = 0;
                        break;
                    case '2,10':
                        formState.value.select = 1;
                        break;
                    case '1,20':
                        formState.value.select = 2;
                        break;
                    case '2,20':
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

            if (infos.projectFileList) {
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
                        element.suffix = element.fileSuffix
                            ? element.fileSuffix
                            : element.fileName.split('.')[1];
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
                    tdMapPointData.value = Object.values(pointDataObj);
                    setTimeout(() => {
                        fanPointFileData.value = JSON.parse(infos.devicePoints).length
                            ? JSON.parse(infos.devicePoints)
                            : [];
                    }, 200);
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
    .modal-content-div p:first-child {
        margin: 8px 0 12px 0;
    }
    .modal-content-desc {
        margin-bottom: 5px;
        font-size: 12px;
        color: #7c8294;
    }
</style>
