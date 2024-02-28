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
            <a-form-item label="项目名称" name="name">
                <a-input
                    v-model:value="formState.name"
                    placeholder="请输入您的项目名称"
                    autocomplete="off"
                />
            </a-form-item>
            <a-form-item label="项目总规装机容量" name="totalCapacity">
                <a-input
                    autocomplete="off"
                    placeholder="请输入总装机容量"
                    suffix="MW"
                    v-model:value="formState.totalCapacity"
                />
            </a-form-item>
            <a-form-item label="本期规划装机容量" name="currentCapacity">
                <a-input
                    autocomplete="off"
                    placeholder="请输入本期装机容量"
                    suffix="MW"
                    v-model:value="formState.currentCapacity"
                />
            </a-form-item>
            <a-form-item has-feedback label="储能系统" name="storage">
                <a-radio-group v-model:value="formState.storage" :options="storageOptions" />
            </a-form-item>
            <div class="left-indent" style="margin-bottom: 0" v-if="formState.storage === 2">
                <a-form-item
                    class="auto-form-item"
                    has-feedback
                    label="租借单价"
                    name="storagePrice"
                >   
                    <a-row type="flex" align="middle">
                        <a-input-number v-model:value="formState.storagePrice" :controls="false"></a-input-number>
                        <span style="margin-left: 12px;">万元 MWH/年</span>
                    </a-row>
                    
                </a-form-item>
            </div>
            <div class="left-indent" style="margin-bottom: 0" v-if="formState.storage">
                <a-form-item
                    class="auto-form-item"
                    has-feedback
                    label="配置容量占本期比例"
                    name="storageRatio"
                >
                    <a-select
                        class="special-select"
                        v-model:value="formState.select"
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
            <!-- <a-form-item has-feedback label="场区地形" name="terrain">
                <a-radio-group v-model:value="formState.terrain" :options="siteOptions" />
            </a-form-item> -->
            <!-- 其他类型逻辑 -->
            <!-- <div class="left-indent">
                <a-form-item
                    class="auto-form-item"
                    has-feedback
                    label="其他类型"
                    name="otherTerrain"
                    v-show="formState.terrain == 4"
                >
                    <a-input
                        class="special-input"
                        placeholder="请输入其他类型名称"
                        v-model:value="formState.otherTerrain"
                    />
                </a-form-item>
                <p class="form-item-p">
                    <label>地形现场照片</label>
                    <uploadImg></uploadImg>
                </p>
                <p class="form-item-illustrate left-deep-indent">
                    非必填，支持 JPG、PNG格式，上限2个，单文件最大5M。用于报告中展示
                </p>
            </div> -->
            <a-form-item has-feedback label="场区坐标" name="pointType">
                <a-radio-group v-model:value="formState.pointType" :options="pointOptions" />
            </a-form-item>
            <!-- 批量导入逻辑 -->
            <div class="left-indent" v-show="formState.pointType == 0">
                <p class="line-download">
                    <span>点击这里先</span>
                    <a href="javascript:;">下载导入模板.xlsx</a>
                </p>
                <Upload
                    :fileTypes="'xlsx'"
                    :fileSizeMessage="'每个文件最大限制为5M'"
                    :fileTypeMessage="'请上传.xlsx格式模板数据文件'"
                    @upFileList="upFileList"
                >
                    <template v-slot:tip>
                        <span class="illustrate">上传已填写的模板数据</span>
                    </template>
                </Upload>
            </div>
            <!-- 手动录入逻辑 -->
            <div class="left-indent" v-show="formState.pointType == 1">
                <handlePoint
                    :pointData="formState.pointData || []"
                    ref="handlePointRef"
                ></handlePoint>
                <p class="form-item-illustrate">
                    <span>说明：</span>
                    <span
                        >手动输入暂不支持4个点以上点位数据，超过4个点请使用批量导入功能。请按照封闭区域点位顺序添加。经纬度需是基于CGCS
                        2000坐标系</span
                    >
                </p>
            </div>
            <div class="left-indent" v-if="formState.pointType == 0">
                <!-- <PolyMap></PolyMap> -->
                <txMap></txMap>
            </div>
            <div class="line-break"></div>
            <!-- 高级参数设置 -->
            <div v-show="showMoreKey">
                <a-form-item label="倾向使用的风机类型" name="fanClassify">
                    <fanClassifyNew @checkValue="validateFanClassify()" ref="fanClassifyRef" />
                    <!-- <fanClassify ref="fanClassifyRef"></fanClassify> -->
                </a-form-item>
                <a-form-item has-feedback label="风机点位" name="fanLocation">
                    <a-radio-group
                        v-model:value="formState.fanLocation"
                        :options="fanLocationOptions"
                    />
                </a-form-item>

                <!-- 批量导入逻辑 -->
                <div class="left-indent">
                    <p class="line-download">
                        <span>点击这里先</span>
                        <a href="javascript:;">下载导入模板.xlsx</a>
                    </p>
                    <Upload
                        :fileTypes="'xlsx'"
                        :fileTypeMessage="'请上传.xlsx格式模板数据文件'"
                        @upFileList="upFileList"
                    >
                        <template v-slot:tip>
                            <span class="illustrate">上传已填写的模板数据</span>
                        </template>
                    </Upload>
                    <template v-if="fanLocationErrorInfos.length">
                        <p class="error-info-title">
                            <InfoCircleOutlined style="color: #FE830F;" />
                            导入数据存在以下异常，请修正后重新上传
                        </p>
                        <ul class="error-info-list">
                            <li>第08行，坐标不在拐点坐标区域内</li>
                            <li>第08行，坐标不在拐点坐标区域内</li>
                            <li>第10行，坐标数据格式不对</li>
                        </ul>
                    </template>
                </div>
                <a-form-item has-feedback label="升压站点位" name="boosterLocation">
                    <a-radio-group
                        :class="formState.boosterLocation==1?'position-margin':''"
                        v-model:value="formState.boosterLocation"
                        :options="fanLocationOptions"
                    />
                    <div class="handle-point-component" v-if="formState.boosterLocation == 1">
                            <p class="handle-point-content">
                                <span class="handle-point-control-other">
                                    <i :class="handlePointCount == 1 ? 'active' : ''" @click="changePointCount(1)">1</i>
                                    <i :class="handlePointCount == 2 ? 'active' : ''" @click="changePointCount(2)">2</i>
                                </span>
                                <span>个升压站点位</span>
                            </p>
                            <a-flex justify="flex-start" class="booster-list" v-for="(item, itemIndex) in formState.handlePointData">
                                <a-form-item :rules="[{  required: true,trigger: 'blur',message:'请输入经度坐标'}]"  has-feedback label=""  :name="['handlePointData', itemIndex,'lng']" class="booster-list-item">
                                    <a-input-number  :step="0.000001" :min="73.33" :max="135.05" :controls="false" placeholder="请输入经度坐标" @blur="checkLngLat(item.lng, itemIndex)" v-model:value="item.lng" autocomplete="off" />
                                </a-form-item>
                                <a-form-item :rules="[{  required: true,trigger: 'blur',message:'请输入纬度坐标'}]" has-feedback label=""  :name="['handlePointData', itemIndex,'lat']"  class="booster-list-item">
                                    <a-input-number :step="0.000001" :min="3.51" :max="53.33" :controls="false" placeholder="请输入纬度坐标" @blur="checkLngLat(item.lat, itemIndex)" v-model:value="item.lat" autocomplete="off" />
                                </a-form-item>
                                <a-form-item :rules="[{  required: true, validator: checkBestIsSelect,}]" has-feedback label="" :name="['handlePointData', itemIndex,'best']"  class="booster-list-item ">
                                    <a-select
                                        class="booster-select"
                                        v-model:value="item.best"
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
                    <uploadImg></uploadImg>
                    <p class="form-item-illustrate">
                        非必填，支持 JPG、PNG格式，上限2个，单文件最大5M。用于报告中展示
                    </p>
                    <!-- <div class="left-indent">
                        <p class="form-item-p">
                            <label>地形现场照片</label>
                            <uploadImg></uploadImg>
                        </p>
                        <p class="form-item-illustrate left-deep-indent">
                            非必填，支持 JPG、PNG格式，上限2个，单文件最大5M。用于报告中展示
                        </p>
                    </div> -->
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
        <!-- <obsClient></obsClient> -->
    </div>
</template>
<script setup>
    import { reactive, ref, toRaw } from 'vue';
    import PolyMap from '@/components/polyMap/polyMap.vue';
    import txMap from '../../polyMap/txMap.vue';
    import handlePoint from './components/handlePoint/handlePoint.vue';
    import fanClassify from './components/fanClassify/fanClassify.vue';
    import fanClassifyNew from './components/fanClassify/fanClassifyNew.vue';
    import uploadImg from './components/uploadImg/uploadImg.vue';
    import Upload from '../../upload/Upload.vue';
    // import obsClient from '../../obsClient/obsClient.vue';
    import { Form } from 'ant-design-vue';
    import eventBus from '../../../utils/eventBus';
    import { InfoCircleOutlined } from '@ant-design/icons-vue';
    const formRef = ref();
    const handlePointRef = ref(null);
    const fanClassifyRef = ref(null);
    const useForm = Form.useForm;
    const labelCol = { style: { width: '270px', marginRight: '16px' } };
    const formState = reactive({
        name: '',
        totalCapacity: '', // 总装机容量
        currentCapacity: '', // 本期装机容量
        storage: 0, // 储能系统
        storageRatio: null, // 配置容量占本期比例
        storagePrice: '', // 配置容量租借单价
        terrain: 1, // 地形类型
        otherTerrain: '', // 其他地形名称
        pointType: 0, // 场区坐标类型 0批量导入 1手动录入
        pointData: null, // 手动录入场区坐标数据集
        fanLocation: 0, // 风机点位
        boosterLocation: 0, // 升压站点位
        handlePointData:[{}]
    });
    // 验证反馈
    let validateName = async (_rult, value) => {
        if (!value) {
            return Promise.reject('请输入您的项目名称');
        } else {
            return Promise.resolve();
        }
    };
    let validateTotalCapacity = async (_rult, value) => {
        const formateValue = Number(value);
        if (!value || isNaN(formateValue)) {
            formState.totalCapacity = '';
            return Promise.reject('请输入总装机容量');
        } else {
             if(formateValue < 50 || formateValue > 1000) {
                return Promise.reject('总装机容量范围为50~1000,可输入2位小数点');
            }else{
                if(formState.currentCapacity&&(formState.currentCapacity < formateValue || formState.currentCapacity > formateValue) ){
                    formRef.value.validateFields(['currentCapacity']);
                }
                formState.totalCapacity = formateValue.toFixed(2);
                return Promise.resolve();
            }
        
        }
    };
    let validateCurrentCapacity = async (_rult, value) => {
        const formateValue = Number(value);
        if (!value || isNaN(formateValue)) {
            formState.currentCapacity = '';
            return Promise.reject('请输入本期装机容量');
        } else {
             if(formateValue < 50 || formateValue > 200) {
                return Promise.reject('总装机容量范围为50~200,可输入2位小数点');
            }else{
                if(formState.totalCapacity < formateValue){
                    return Promise.reject('本期装机容量不能大于总装机容量');
                }
                formState.currentCapacity = formateValue.toFixed(2);
                return Promise.resolve();
            }
        
        }
    };
    let validateOtherTerrain = async (_rule, value) => {
        console.log(formState.terrain);
        if (formState.terrain == 4 && value === '') {
            return Promise.reject('请输入其他类型名称');
        } else {
            return Promise.resolve();
        }
    };
    let validateStorageRatio = async (_rule, value) => {
        // if (formState.storage == 1 && !value) {
        if (formState.storage && formState.select == null) {
            return Promise.reject('请选择配置容量占本期比例');
        } else {
            return Promise.resolve();
        }
    };
    let validateStoragePrice = async (_rule, value) => {
        if (formState.storage == 2 && !formState.storagePrice) {
            return Promise.reject('请输入租借单价');
        } else {
            return Promise.resolve();
        }
    }
    let checkBestIsSelect = async(_rule, value) => {
        // 检查formState.handlePointData中best为1的，返回数组
        const bestValue = formState.handlePointData.filter(item => item.best === 1);        
        if (!value && value !== 0) {
            return Promise.reject('请选择是否最优');
        } else {
           // 检查
           if(bestValue.length > 1){
                return Promise.reject('最优只能选择一个');
            }else{    
                return Promise.resolve();
            }
        }
    }
    let validateFanClassify = async(_rule, value) => {
        formRef.value.clearValidate(['fanClassify'])
        // 检查风机类型
        if (fanClassifyRef.value.existType * 1 && !fanClassifyRef.value.getData().length) {
            return Promise.reject('请至少输入一组有效的风机类型信息');
        } else {
            let errorKey = false;
            const data = fanClassifyRef.value.getData()
            data.map(ele => {
                const filterResult = data.filter(item => item.classify === ele.classify && item.power === ele.power)
                if (filterResult.length > 1) {
                    errorKey = true
                }            
            })
            if (errorKey) {
                return Promise.reject('风机类型信息中存在重复项');
            } else {
                return Promise.resolve();
            }
        }
    }
    const rules = reactive({
        name: [
            {
                required: true,
                validator: validateName,
                trigger: 'blur',
            },
        ],
        totalCapacity: [
            {
                required: true,
                validator: validateTotalCapacity,
                trigger: 'blur',
            },
        ],
        currentCapacity: [
            {
                required: true,
                validator: validateCurrentCapacity,
                trigger: 'blur',
            },
        ],
        // 储能
        storage: [
            {
                required: true,
            },
        ],
        // 地形
        terrain: [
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
            }
        ],
        // 风机点位
        fanLocation: [
            {
                required: true,
            },
        ],
        // 其他类型
        otherTerrain: [
            {
                required: true,
                validator: validateOtherTerrain,
                trigger: 'blur',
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
        storagePrice: [
            {
                required: true,
                validator: validateStoragePrice,
                trigger: 'blur'
            }
        ],
        // 升压站点位
        boosterLocation: [
            {
                required: true,
            },
        ]
    });

    const { resetFields, validate, validateInfos } = useForm(formState, rules);
    const oneCheck = () => {
        formRef.value.validateFields(['name'], { force: true });
    };
    // 是否显示高级参数
    let showMoreKey = ref(false);
    // 储能系统常量
    const storageOptions = [
        // {
        //     label: '配置',
        //     value: 1,
        // },
        {
            label: '自建',
            value: 1,
        },
        {
            label: '租借',
            value: 2
        },
        {
            label: '不配置',
            value: 0,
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
    // 场区地形常量
    const siteOptions = [
        {
            label: '山地',
            value: 1,
        },
        {
            label: '丘陵',
            value: 2,
        },
        {
            label: '平原',
            value: 3,
        },
        {
            label: '其他',
            value: 4,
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
    // 上传模板文件常量
    const handleChange = (info) => {
        if (info.file.status !== 'uploading') {
            console.log(info.file, info.fileList);
        }
        if (info.file.status === 'done') {
            message.success(`${info.file.name} file uploaded successfully`);
        } else if (info.file.status === 'error') {
            message.error(`${info.file.name} file upload failed.`);
        }
    };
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
    const fanLocationErrorInfos = [];
    const fileList = ref([]);
    const layout = {
        labelCol: {
            span: 4,
        },
        wrapperCol: {
            span: 14,
        },
    };
    // 文件上传
    const upFileList = (file) => {
        console.log(file);
    };
    // 自定义验证逻辑
    const customValidate = () => {
        handlePointRef.value.getData();
        fanClassifyRef.value.getData();
    };
    // 手动提交表单
    const onSubmitForm = (type) => {
        customValidate();
        formRef.value.validate()
            .then(() => {
                // 表单验证通过
                console.log(formRef.value);
                eventBus.emit('validateStep', 2);
            })
            .catch((err) => {
                // 表单验证没通过
                formRef.value.scrollToField(err.errorFields[0].name);
                console.log('错误', err);
            });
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
        },]
    // 升压站坐标点数据变量
    const handlePointCount = ref(1);
    // const handlePointData = ref([{}]);
    // 切换拐点类型事const
    const changePointCount = (count) => {
        handlePointCount.value = count;
        formState.handlePointData = [{}];
        for (let i = 1; i < count; i++) {
            formState.handlePointData.push({});
        }
    };
    // 验证输入格式是否正确
    const checkLngLat = (value, index) => {

    }
</script>
<style scoped lang="scss">
    @import './FirstStep.scss';
    @import './components/handlePoint/handlePoint.scss';
    .handle-point-control-other{
        background-color: #E5F0EF;
        border-radius: 20px;
        margin-right: 5px;
        i{
            cursor: pointer;
            display: inline-block;
            text-align: center;
            font-style: normal;
            line-height: 20px;
            font-size: 12px;
            width: 20px;
            height: 20px;
            margin-right: 5px;
            border-radius: 100%;
            &.active{
                background: #036B64;
                color: #ffffff;
            }
            &:last-child{
                margin-right: 0;
            }
        }
    }
    .handle-point-component{
        margin-top: 12px;
        :deep(.ant-form-item) {
            .ant-input-number-affix-wrapper {
                border-radius: 4px 0 0 4px;
            }
            &:nth-child(2n) {
                .ant-input-number-affix-wrapper {
                    border-radius: 0 4px 4px 0;
                    border-left: none;
                }
            }
        }
    }
</style>
