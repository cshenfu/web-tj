<template>
    <div class="first-step-components">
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
                    maxlength="100"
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
            <div class="left-indent" v-show="formState.pointType == 0">
                <p class="line-download">
                    <span>点击这里先</span>
                    <a href="javascript:;">下载导入模板.xlsx</a>
                </p>
                <Upload
                    ref="pointLocationRef"
                    :fileTypes="'xlsx'"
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
            <div class="left-indent" v-if="formState.pointType == 0 && pointFileList.length">
                <txMap :sourceData="txMapPointData"></txMap>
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
                <div class="left-indent" v-if="formState.fanLocation">
                    <p class="line-download">
                        <span>点击这里先</span>
                        <a href="javascript:;">下载导入模板.xlsx</a>
                    </p>
                    <Upload
                        ref="fanLocationRef"
                        :fileTypes="'xlsx'"
                        :fileTypeMessage="'请上传.xlsx格式模板数据文件'"
                        :isImmediatelyUpload="false"
                        @upFileList="upFileList"
                        :disabled="
                            (!formState.pointType && !pointFileList.length) ||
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
                            <!-- <li>第08行，坐标不在拐点坐标区域内</li>
                            <li>第08行，坐标不在拐点坐标区域内</li>
                            <li>第10行，坐标数据格式不对</li> -->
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
                                    @blur="checkLngLat(item.lng, itemIndex)"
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
                                    @blur="checkLngLat(item.lat, itemIndex)"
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
                    <uploadImg ref="uploadImgLandformRef"></uploadImg>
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
                <a-button @click.prevent="onSubmitForm(1)">保存草稿</a-button>
                <a-button class="step-next" @click.prevent="onSubmitForm(2)">下一步</a-button>
            </div>
        </a-form>
    </div>
</template>
<script setup>
    import { reactive, ref, toRaw, onMounted } from 'vue';
    import { useRoute } from 'vue-router';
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
        saveFormData, // 保存更新提交表单
        selectProjectInfoById, //根据项目ID进行信息回显
    } from '@/api/modules/firstStep';
    import { useObsUpload } from '../../obsClient/obsUpload';
    const obsUpload = useObsUpload();
    const route = useRoute();
    // 唯一标识，用于绑定风机点位和风场数据之间关系
    const uniqueIdentificationUUID = ref('');
    // 表单REF
    const formRef = ref();
    const handlePointRef = ref(null);
    const fanClassifyRef = ref(null);
    const uploadImgLandformRef = ref(null);
    const fanLocationRef = ref(null);
    const pointLocationRef = ref(null);
    const useForm = Form.useForm;
    const labelCol = { style: { width: '270px', marginRight: '16px' } };
    // 表单数据变量
    let formState = reactive({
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
    });
    // const isEdit = ref(false)
    onMounted(() => {
        // isEdit.value = !!route.query.type;
        if (!!route.query.type) {
            // 编辑情况下，视情况生成
            // 项目回显
            getProjectInfoByID(sessionStorage.getItem('projectID'));
        } else {
            sessionStorage.removeItem('uniqueIdentification');
            sessionStorage.removeItem('projectID');
            // 新增情况下，直接生成一个新的唯一标识
            uniqueIdentificationUUID.value = uniqueIdentification();
            console.log('----唯一标识----', uniqueIdentificationUUID.value);
        }
    });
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
            formState.totalProjectCapacity = '';
            return Promise.reject('请输入总装机容量');
        } else {
            if (formateValue < 50 || formateValue > 1000) {
                return Promise.reject('总装机容量范围为50~1000,可输入2位小数点');
            } else {
                if (
                    formState.currentProjectCapacity &&
                    (formState.currentProjectCapacity < formateValue ||
                        formState.currentProjectCapacity > formateValue)
                ) {
                    formRef.value.validateFields(['currentProjectCapacity']);
                }
                formState.totalProjectCapacity = formateValue.toFixed(2);
                return Promise.resolve();
            }
        }
    };
    let validateCurrentCapacity = async (_rult, value) => {
        const formateValue = Number(value);
        if (!value || isNaN(formateValue)) {
            formState.currentProjectCapacity = '';
            return Promise.reject('请输入本期装机容量');
        } else {
            if (formateValue < 50 || formateValue > 200) {
                return Promise.reject('总装机容量范围为50~200,可输入2位小数点');
            } else {
                if (formState.totalProjectCapacity < formateValue) {
                    return Promise.reject('本期装机容量不能大于总装机容量');
                }
                formState.currentProjectCapacity = formateValue.toFixed(2);
                return Promise.resolve();
            }
        }
    };
    let validateStorageRatio = async (_rule, value) => {
        if (formState.energyStorage !== 3 && formState.select == null) {
            return Promise.reject('请选择配置容量占本期比例');
        } else {
            return Promise.resolve();
        }
    };
    let validateStoragePrice = async (_rule, value) => {
        if (formState.energyStorage == 2 && !formState.rentalUnitPrice) {
            return Promise.reject('请输入租借单价');
        } else {
            return Promise.resolve();
        }
    };
    let validateCheckBestIsSelect = async (_rule, value) => {
        // 检查formState.boosterStationLocations中best为1的，返回数组
        const bestValue = formState.boosterStationLocations.filter((item) => item.isBest === 1);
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
                formState.preferDeviceCodes = resultStr;
                return Promise.resolve();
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

    const { resetFields, validate, validateInfos } = useForm(formState, rules);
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
    // 风机点位文件变量
    const fanPointFileList = ref([]);
    // 风机校验过后解析出来的原始数据
    const fanPointFileData = ref('[]');
    // 更改场区坐标导入方式
    const onChangePointType = () => {
        console.log(fanPointFileList.value);
        if (fanPointFileList.value.length > 0) {
            Modal.confirm({
                title: '操作提示',
                content:
                    '已存在风机点位文件，切换后场区导入方式后风机点位数据将被清空，是否继续操作？',
                onOk() {
                    fanPointFileList.value = [];
                    fanPointFileData.value = '[]';
                    fanLocationRef.value.deleteItem();
                },
                onCancel() {
                    formState.pointType = formState.pointType == 0 ? 1 : 0;
                },
            });
        }
    };
    // 场区坐标文件上传
    const upPointFileList = async (file) => {
        txMapPointData.value = [];
        pointFileList.value = [];
        pointFileData.value = [];
        const formData = new FormData();
        formData.append('file', file);
        formData.append('uniqueIdentification', uniqueIdentificationUUID.value);
        const data = await checkAreaPointData(formData);
        if (data && data.code === 200) {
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
                txMapPointData.value = Object.values(pointDataObj);
            }
            // txMapPointData.value = [
            //     [
            //         // [40.03854009824492, 116.26174449920654],
            //         // [40.03854009824492, 116.26260280609131],
            //         // [40.03870438053774, 116.26341819763184],
            //         // [40.038342958971086, 116.26384735107422],
            //         // [40.037882965115706, 116.26423358917236],
            //         // [40.03768582394209, 116.2642765045166],
            //         // [40.037455825185845, 116.26311779022217],
            //         // [40.037258682777356, 116.26328945159912],
            //         // [40.03719296851454, 116.26243114471436],
            //         [40.037488682198514, 116.26165866851807],
            //         [40.03791582192258, 116.26208782196045],
            //         [40.038178675807515, 116.26140117645264],
            //         [40.03847438521698, 116.26140117645264],
            //     ],
            //     [
            //         [40.041117253378246, 116.2722415837743],
            //         [40.03942536171407, 116.2726277820093],
            //         [40.03970460886076, 116.27483769345417],
            //         [40.041404706498625, 116.27443003983899],
            //     ],
            // ];
        } else {
            // 接口失败情况下
            pointLocationRef.value.deleteItem();
            // 存在校验信息情况下
            if (data.data) {
                pointErrorInfos.value = data.data.split('/n');
            }
        }
    };
    // 风机点位文件上传
    const upFileList = async (file) => {
        fanPointFileList.value = [file];
        let pointAreaData = [];
        if (
            (formState.pointType == 0 && pointFileList.value.length) ||
            (formState.pointType == 1 && handlePointRef.value.getData().length)
        ) {
            if (formState.pointType == 1) {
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
        const formData = new FormData();
        formData.append('file', file);
        formData.append('coordinates', JSON.stringify(pointAreaData));
        formData.append('uniqueIdentification', uniqueIdentificationUUID.value);
        const data = await checkPointInArea(formData);
        fanPointFileData.value = '[]';
        fanLocationErrorInfos.value = [];
        if (data && data.code === 200) {
            // 校验成功！
            if (data.data) {
                fanPointFileData.value = data.data;
            }
        } else {
            // 接口失败情况，存在校验信息情况下
            fanPointFileList.value = [];
            fanLocationRef.value.deleteItem();
            if (data.data) {
                fanLocationErrorInfos.value = data.data.split('/n');
            }
        }
    };
    // 自定义验证逻辑
    const customValidate = () => {
        // 手动触发自己封装组件的验证情况，不通过会显示报错信息
        handlePointRef.value.getData();
        fanClassifyRef.value.getData();
        uploadImgLandformRef.value.getData();
    };
    // 手动提交表单
    const onSubmitForm = (type) => {
        customValidate();
        formRef.value
            .validate()
            .then(() => {
                // 表单验证通过
                console.log(formState);
                formateSubmitFormData();
                // debugger;
                // eventBus.emit('validateStep', 2);
            })
            .catch((err) => {
                // 表单验证没通过
                formRef.value.scrollToField(err.errorFields[0].name);
                console.log('错误', err);
            });
    };
    // 提交时，表单数据格式整理
    const formateSubmitFormData = async () => {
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
            projectName: checkProjectName(formState.projectName), // 项目名称
            totalProjectCapacity: formState.totalProjectCapacity, // 总规划装机容量
            currentProjectCapacity: formState.currentProjectCapacity, // 本期装机容量
            energyStorage: formState.energyStorage, // 储能系统
            rentalUnitPrice: formState.energyStorage == 2 ? formState.rentalUnitPrice : 0, // 储能租借单价
            capacityProportion: formState.energyStorage !== 3 ? formState.capacityProportion : 0, // 储能配置比例
            storageHours: formState.energyStorage !== 3 ? formState.storageHours : 0, // 储能配置电量时长
            isTerrainImage: uploadImgLandformRef.value.getData().length ? 1 : 0, // 是否存在地形现场图片 0不存在 1存在
            terrainImageFile: JSON.stringify(uploadImgLandformRef.value.getData()), // 地形现场图片文件
            isHaveDevicePoints: 0, // 是否存在风机点位文件 0不存在 1存在
            devicePoints: fanPointFileData.value, // 风机点位数据
            boosterStationLocations: formState.boosterLocation
                ? JSON.stringify(formState.boosterStationLocations)
                : JSON.stringify([]), // 升压站点位数据
            preferDeviceCodes: '',
            // pointType: formState.pointType,
            // preferDeviceCodes: formState.preferDeviceCodes,
            // storageRatio: formState.storageRatio,

            // boosterLocation: formState.boosterLocation,
            // boosterStationLocations: formState.boosterStationLocations,
            // fanClassify: formState.fanClassify,
            // fanLocation: formState.fanLocation,
            // pointFileList: pointFileList.value,
            // fanPointFileList: fanPointFileList.value,
            // uploadImgLandform: uploadImgLandformRef.value.getData(),
        };
        // 场区坐标数据格式处理
        if (formState.pointType == 0) {
            // 批量导入情况
            params.coordinate = JSON.stringify(pointFileData.value);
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
        // 将整理好的入参，通过接口传给后台
        console.log(params);
        // debugger;
        const data = await saveFormData(params);
        if (data && data.code == 200) {
            // 临时存储唯一标识和项目id
            sessionStorage.setItem('uniqueIdentification', uniqueIdentificationUUID.value);
            sessionStorage.setItem('projectID', data.data);
            // 接口保存成功
            eventBus.emit('validateStep', 2);
        } else {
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
        formState.boosterStationLocations = [{}];
        for (let i = 1; i < count; i++) {
            formState.boosterStationLocations.push({});
        }
    };
    // 验证输入格式是否正确
    const checkLngLat = (value, index) => {};
    // 切换配置容量占本期比例事件
    const onChangeSelectStorageRatio = () => {
        // 10% 1
        // 10% 2
        // 20% 1
        // 20% 2
        switch (formState.select) {
            case 0:
                formState.capacityProportion = 1;
                formState.storageHours = 1;
                break;
            case 1:
                formState.capacityProportion = 1;
                formState.storageHours = 2;
                break;
            case 2:
                formState.capacityProportion = 2;
                formState.storageHours = 1;
                break;
            case 3:
                formState.capacityProportion = 2;
                formState.storageHours = 2;
                break;
            default:
                break;
        }
    };
    // 根据项目ID进行回显
    const getProjectInfoByID = async (projectID) => {
        // const data = await selectProjectInfoById({ id: projectID });
        // console.log(data);
        const data = {
            code: 200,
            data: {
                id: 12,
                projectName: 'TEXT工程工程',
                projectCode: 'FD-KY20240006',
                parentId: 0,
                userId: 3,
                projectStatus: 1,
                sunNum: 0,
                projectSort: 0,
                coordinate:
                    '[{"regionCode":1,"longitude":73.33,"latitude":3.51},{"regionCode":1,"longitude":86,"latitude":32},{"regionCode":1,"longitude":98,"latitude":36}]',
                devicePoints: '[]',
                totalProjectCapacity: 300,
                currentProjectCapacity: 200,
                energyStorage: 2,
                capacityProportion: 1,
                storageHours: 2,
                collocationMethod: null,
                rentalUnitPrice: 12,
                terrainType: null,
                otherTerranName: null,
                isTerrainImage: 1,
                isAnemometerImage: null,
                isWeatherStationImage: null,
                preferDeviceCodes: '金风,6.34;和美,6.22',
                boosterStationLocations: '[{"lng":99,"lat":3.51,"isBest":1}]',
                substationRatedVoltage: null,
                isAnemometerTowerData: null,
                anemometerTowerNum: null,
                isGeologicalSurveyReport: null,
                geologicalReportType: null,
                isTopographicMap: null,
                isSystemReport: null,
                isWeatherStationData: null,
                isEiaReport: null,
                isWaterConservationReport: null,
                accessSubstationName: null,
                accessSubstationPoints: null,
                deleted: null,
                creator: null,
                updater: null,
                projectDevice: null,
                projectReport: null,
                projectDetailDTO: null,
                projectFileList: [
                    {
                        id: 4,
                        projectId: 12,
                        filePath:
                            'https://test-dt.obs.cn-east-3.myhuaweicloud.com:443/one-step2/point-file/custom/%E5%BE%AE%E4%BF%A1%E5%9B%BE%E7%89%87_20240306135614.jpg?AccessKeyId=TIMPO1DXC0N8Z0OUSVKP&Expires=1709718937&Signature=TALnSYGIgO3fUnWwDZuL7D4lTGI%3D',
                        fileType: 1,
                        fileSuffix: '.jpg',
                        deleted: null,
                        createTime: null,
                        updateTime: null,
                    },
                ],
            },
        };
        if (data && data.code == 200) {
            const infos = data.data;
            // step: 1, // step第一步
            // projectName: '',
            // totalProjectCapacity: '', // 总装机容量
            // currentProjectCapacity: '', // 本期装机容量
            // energyStorage: 3, // 储能系统
            // storageRatio: null, // 配置容量占本期比例 **
            // rentalUnitPrice: '', // 配置容量租借单价
            // pointType: 0, // 场区坐标类型 0批量导入 1手动录入 **
            // pointData: null, // 手动录入场区坐标数据集 **
            // fanLocation: 0, // 风机点位
            // boosterLocation: 0, // 升压站点位
            // boosterStationLocations: [{}],
            formState = Object.assign(
                formState,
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
            console.log(formState);
            // 配置容量占本期比例下拉框回显
            if (infos.storageHours && infos.capacityProportion) {
                const energyStorageValue = infos.storageHours + ',' + infos.capacityProportion;
                console.log(energyStorageValue);
                switch (energyStorageValue) {
                    case '1,1':
                        formState.select = 0;
                        break;
                    case '2,1':
                        formState.select = 1;
                        break;
                    case '1,2':
                        formState.select = 2;
                        break;
                    case '2,2':
                        formState.select = 3;
                        break;
                    default:
                        break;
                }
            } else {
                formState.select = null;
            }
            // 场区坐标回显(目前有问题，新增时候木有给后端文件路径信息)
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
            // 腾讯地图场区数据回显
                if (infos.coordinate && JSON.parse(infos.coordinate).length > 4) {
                    formState.pointType = 0;
                    const pointDataObj = {};
                    const pointFileOriginData = JSON.parse(infos.coordinate);
                    pointFileOriginData.map((ele) => {
                        if (!pointDataObj[ele.regionCode]) {
                            pointDataObj[ele.regionCode] = [];
                        }
                        pointDataObj[ele.regionCode].push([ele.latitude, ele.longitude]);
                    });
                    console.log(pointDataObj);
                    txMapPointData.value = Object.values(pointDataObj);
                } else if (infos.coordinate && JSON.parse(infos.coordinate).length < 5) {
                    formState.pointType = 1;
                    console.log(JSON.parse(infos.coordinate));
                    const formateResult = [];
                    JSON.parse(infos.coordinate).map((ele) => {
                        formateResult.push({
                            lng: ele.longitude,
                            lat: ele.latitude,
                        });
                    });
                    handlePointRef.value.updatePointData(formateResult)
                }

            // 推荐使用的风机类型数据回显
            formState.preferDeviceCodes = infos.preferDeviceCodes;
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

            // 风机点位数据回显

            // 升压站数据回显
            if (JSON.parse(infos.boosterStationLocations).length > 0) {
                handlePointCount.value = JSON.parse(infos.boosterStationLocations).length;
            }
            // 地形现场照片回显
            if (infos.projectFileList && infos.projectFileList.length) {
            }
        } else {
        }
    };
</script>
<style scoped lang="scss">
    @import './FirstStep.scss';
    @import './components/handlePoint/handlePoint.scss';
</style>
