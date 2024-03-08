<template>
    <div class="second-step">
        <a-form
            class="second-step-form"
            ref="formRef"
            :colon="false"
            :model="formState"
            :rules="rules"
            :label-col="labelCol"
            :wrapper-col="wrapperCol"
            :scrollToFirstError="true"
        >
            <a-form-item
                label="拟接入变电站额定电压"
                name="substationRatedVoltage"
                class="form-item-margin"
            >
                <a-radio-group v-model:value="formState.substationRatedVoltage">
                    <a-radio :value=1>110kV</a-radio>
                    <a-radio :value=2>220kV</a-radio>
                </a-radio-group>
            </a-form-item>
            <a-form-item label="测风塔数据" name="isAnemometerTowerData" class="form-item-margin">
                <a-radio-group
                    v-model:value="formState.isAnemometerTowerData"
                    :class="formState.isAnemometerTowerData == 1 ? 'position-margin' : ''"
                    @change="changeTower('anemometerTowerFile')"
                >
                    <a-radio :value="1">有</a-radio>
                    <a-radio :value="0">暂无</a-radio>
                </a-radio-group>
                <a-form-item
                    label=""
                    name="anemometerTowerFile"
                    v-if="formState.isAnemometerTowerData == 1"
                    class="input-margin"
                >
                    <div class="upload-tower-content">
                        <Upload
                            ref="anemometerTowerFile"
                            :isImmediatelyUpload="false"
                            :showUploadList="false"
                            v-model:defaultFiles="formState.anemometerTowerFile"
                            :fileTypes="'txt'"
                            :fileSize="100"
                            :dataObj="dataObj"
                            :maxCount="1"
                            :fileTypeMessage="'请选择正确的文件类型'"
                            fileSizeMessage="请选择大小限制的"
                            @upFileList="getTowerUploadFileList"
                        >
                            <template #tip>
                                <div class="tip"
                                    >目前支持NRG导出 txt格式的测风塔数据。<br />
                                    一个txt仅包含一个测风塔的数据，单个文件最大100M
                                </div>
                            </template>
                        </Upload>
                        <anemometer-tower-upload
                            :filesList="formState.anemometerTowerFile"
                            @upImgLists="uploadTowerImgList"
                            @deleteTowerUploadFileItem="deleteTowerUploadFileItem"
                            @deleteTowerImgItem="deleteTowerImgItem"
                        ></anemometer-tower-upload>
                    </div>
                </a-form-item>
            </a-form-item>
            <a-form-item
                label="地质勘查报告"
                name="isGeologicalSurveyReport"
                class="form-item-margin"
            >
                <a-radio-group
                    v-model:value="formState.isGeologicalSurveyReport"
                    :class="
                        formState.isGeologicalSurveyReport == 1
                            ? 'position-margin form-item-margin'
                            : ''
                    "
                >
                    <a-radio :value="1">有</a-radio>
                    <a-radio :value="0">暂无</a-radio>
                </a-radio-group>
                <template v-if="formState.isGeologicalSurveyReport == 1">
                    <a-form-item
                        label="是否本场区"
                        name="geologicalReportType"
                        class="input-margin"
                    >
                        <a-radio-group v-model:value="formState.geologicalReportType">
                            <a-radio :value="1">是本场区</a-radio>
                            <a-radio :value="2">临近场区</a-radio>
                        </a-radio-group>
                    </a-form-item>
                    <a-form-item label="" name="geologicalReportFile" class="input-margin">
                        <Upload
                            v-model:defaultFiles="formState.geologicalReportFile"
                            :fileTypes="FILE_TYPES"
                            :fileSize="500"
                            :dataObj="dataObj"
                            :maxCount="1"
                            :fileTypeMessage="'文件类型只支持doc、docx、pdf'"
                            fileSizeMessage="文件最大200M"
                            @upFileList="(val) => getUploadFile(val, 'geologicalReportFile')"
                        >
                            <template #tip>
                                <div class="tip"
                                    >目前支持 doc、docx、pdf 格式<br />
                                    pdf需非拍摄、扫描照片/图片，最多上传1个文件
                                </div>
                            </template>
                        </Upload>
                    </a-form-item>
                </template>
            </a-form-item>
            <a-form-item label="地形图" name="isTopographicMap" class="form-item-margin">
                <a-radio-group
                    v-model:value="formState.isTopographicMap"
                    :class="formState.isTopographicMap == 1 ? 'position-margin' : ''"
                >
                    <a-radio :value="1">有</a-radio>
                    <a-radio :value="0">暂无</a-radio>
                </a-radio-group>
                <a-form-item
                    label=""
                    name="topographicMapFile"
                    v-if="formState.isTopographicMap == 1"
                    class="input-margin"
                >
                    <Upload
                        v-model:defaultFiles="formState.topographicMapFile"
                        :fileTypes="'tif,shp'"
                        :fileSize="500"
                        :dataObj="dataObj"
                        :maxCount="1"
                        fileTypeMessage="请选择正确的文件类型"
                        fileSizeMessage="请选择大小限制的"
                        @upFileList="(val) => getUploadFile(val, 'topographicMapFile')"
                    >
                        <template #tip>
                            <div class="tip"
                                >目前支持 tif、shp 格式，<br />
                                最多上传一个文件，文件最大500M。如有更大文件请联系客服处理</div
                            >
                        </template>
                    </Upload>
                </a-form-item>
            </a-form-item>
            <a-form-item label="接入系统报告" name="isSystemReport" class="form-item-margin">
                <a-radio-group
                    v-model:value="formState.isSystemReport"
                    class="position-margin position-margin-bottom"
                >
                    <a-radio :value="1">有</a-radio>
                    <a-radio :value="0">暂无</a-radio>
                </a-radio-group>
                <a-form-item label="拟接入变电站名称" name="accessSubstationName">
                    <a-input
                        v-model:value="formState.accessSubstationName"
                        placeholder="请输入拟接入变电站名称"
                        class="public-input-large"
                    />
                </a-form-item>
                <a-form-item label="拟接入变电站位置" class="form-item-margin-zero">
                    <a-input-group compact>
                        <a-input-number
                            placeholder="请输入经度坐标"
                            max="135.05"
                            min="73.33"
                            :step="0.000001"
                            :controls="false"
                            v-model:value="formState.accessSubstationLat"
                            style="width: 138px"
                        />
                        <a-input-number
                            placeholder="请输入纬度坐标"
                            max="53.33"
                            min="3.51"
                            :step="0.000001"
                            :controls="false"
                            v-model:value="formState.accessSubstationLng"
                            style="width: 138px"
                        />
                    </a-input-group>
                </a-form-item>
                <template v-if="formState.isSystemReport == 1">
                    <a-form-item label="" name="systemReportFile">
                        <Upload
                            v-model:defaultFiles="formState.systemReportFile"
                            :fileTypes="FILE_TYPES"
                            :fileSize="200"
                            :dataObj="dataObj"
                            :maxCount="1"
                            fileTypeMessage="文件类型只支持doc、docx、pdf"
                            fileSizeMessage="文件最大200M"
                            @upFileList="(val) => getUploadFile(val, 'systemReportFile')"
                        >
                            <template #tip>
                                <div class="tip"
                                    >目前支持 doc、docx、pdf 格式，<br />
                                    pdf需非拍摄、扫描的纯照片/图片格式，最多上传1个文件，文件最大200M
                                </div>
                            </template>
                        </Upload>
                    </a-form-item>
                </template>
            </a-form-item>
            <a-form-item ref="name" name="isWeatherStationData">
                <template v-slot:label>
                    <div class="custom-bable">
                        <span>气象站相关数据 </span>
                        <a-popover trigger="hover" style="width: 400px">
                            <template #content>
                                <ClimateTip></ClimateTip>
                            </template>
                            <iconpark-icon
                                name="bangzhu"
                                size="14"
                                class="tip-data"
                            ></iconpark-icon>
                        </a-popover>
                    </div>
                </template>
                <a-radio-group
                    v-model:value="formState.isWeatherStationData"
                    :class="formState.isWeatherStationData == 1 ? 'position-margin' : ''"
                >
                    <a-radio :value="1">有</a-radio>
                    <a-radio :value="0">暂无</a-radio>
                </a-radio-group>
                <a-form-item
                    label=""
                    name="weatherStationFile"
                    v-if="formState.isWeatherStationData == 1"
                >
                    <div class="custom-content">
                        <div class="custom-btn">
                            <a>点击这里先</a><span>下载导入模版.xlsx</span>
                        </div>
                        <Upload
                            v-model:defaultFiles="formState.weatherStationFile"
                            class="weather-file-content"
                            fileTypes="xlsx,xls"
                            :fileSize="200"
                            :dataObj="dataObj"
                            :maxCount="1"
                            fileTypeMessage="文件类型只支持xlsx"
                            fileSizeMessage="文件最大200M"
                            @upFileList="(val) => getUploadFile(val,'weatherStationFile')"
                        >
                            <template #tip>
                                <div class="tip"
                                    >目前支持 xlsx,xls格式<br />
                                    最多上传1个文件，文件最大200M
                                </div>
                            </template>
                        </Upload>
                    </div>
                </a-form-item>
                <a-form-item
                    label="气象图片"
                    v-if="formState.isWeatherStationData == 1"
                    class="form-item-margin-zero"
                >
                    <div class="weather-content">
                        <Upload
                            name="pic"
                            :showUploadList="false"
                            class="input-margin-top"
                            fileTypes="jpg,jpeg,png"
                            :fileSize="5"
                            :dataObj="dataObj"
                            :maxCount="1"
                            fileTypeMessage="文件类型只支持jpg,jpeg,png"
                            fileSizeMessage="文件最大5M"
                            @upFileList="(val) => getUploadFile(val,'weatherStationImageFile')"
                        >
                        </Upload>
                        <ul class="img-list">
                            <li
                                v-for="(item, childrenIndex) in formState.weatherStationImageFile"
                                :key="childrenIndex"
                                @mouseover="showImgDelteBtn(item.filePath)"
                                @mouseleave="hideImgDelteBtn()"
                            >
                                <img :src="item.filePath" alt="" />
                                <iconpark-icon
                                    v-show="imgShowBtnIndex === item.filePath"
                                    name="guanbi"
                                    size="14"
                                    class="upload-img-shanchu"
                                    @click="deleteWeatherImgItem(childrenIndex)"
                                ></iconpark-icon>
                            </li>
                        </ul>
                    </div>
                    <div class="tip weather-tip"
                        >目前支持jpg、jpeg、png 格式，最多上传1个文件，文件最大5M</div
                    >
                </a-form-item>
            </a-form-item>
            <a-divider />
            <a-flex :justify="'center'" :align="'center'" v-if="!showContent">
                <div class="show-more" v-show="!showContent" @click="changeAdvanced">
                    <span>高级参数设置</span>
                    <iconpark-icon :size="10" name="shuangjiantoushouqi"></iconpark-icon>
                    <div class="show-more-illustrate">
                        <i>!</i>
                        <span>点击这里可进行更详细数据参数设置</span>
                    </div>
                </div>
            </a-flex>
            <template v-if="showContent">
                <a-form-item label="环评报告" name="isEiaReport" class="form-item-margin">
                    <a-radio-group
                        v-model:value="formState.isEiaReport"
                        :class="formState.isEiaReport == 1 ? 'position-margin' : ''"
                    >
                        <a-radio :value="1">有</a-radio>
                        <a-radio :value="0">暂无</a-radio>
                    </a-radio-group>
                    <a-form-item label="" name="eiaReportFile" v-if="formState.isEiaReport == 1">
                        <Upload
                            v-model:defaultFiles="formState.eiaReportFile"
                            :fileTypes="FILE_TYPES"
                            :fileSize="200"
                            :dataObj="dataObj"
                            :maxCount="1"
                            fileTypeMessage="目前支持 doc、docx、pdf 格式"
                            fileSizeMessage="文件最大200M"
                            @upFileList="(val) => getUploadFile(val,'eiaReportFile')"
                        >
                            <template #tip>
                                <div class="tip"
                                    >目前支持 doc、docx、pdf 格式<br />
                                    pdf需非拍摄、扫描的纯照片/图片格式，最多上传1个文件，文件最大200M
                                </div>
                            </template>
                        </Upload>
                    </a-form-item>
                </a-form-item>
                <a-form-item label="水保报告" name="isWaterConservationReport">
                    <a-radio-group
                        v-model:value="formState.isWaterConservationReport"
                        :class="formState.isWaterConservationReport == 1 ? 'position-margin' : ''"
                    >
                        <a-radio :value="1">有</a-radio>
                        <a-radio :value="0">暂无</a-radio>
                    </a-radio-group>
                    <a-form-item
                        label=""
                        name="waterConservationReportFile"
                        v-if="formState.isWaterConservationReport == 1"
                    >
                        <Upload
                            v-model:defaultFiles="formState.waterConservationReportFile"
                            :fileTypes="FILE_TYPES"
                            :fileSize="200"
                            :dataObj="dataObj"
                            :maxCount="1"
                            fileTypeMessage="目前支持 doc、docx、pdf 格式"
                            fileSizeMessage="文件最大200M"
                            @upFileList="(val) => getUploadFile(val,'waterConservationReportFile')"
                        >
                            <template #tip>
                                <div class="tip"
                                    >目前支持 doc、docx、pdf 格式<br />
                                    pdf需非拍摄、扫描的纯照片/图片格式，最多上传1个文件，文件最大200M
                                </div>
                            </template>
                        </Upload>
                    </a-form-item>
                </a-form-item>
            </template>
            <a-flex :justify="'center'" :align="'center'" v-if="showContent">
                <div class="put-away-btn" @click="changeAdvanced"
                    >收起
                    <iconpark-icon
                        name="shuangjiantoushouqi"
                        size="12"
                        class="advanced-icon put-away-icon"
                    ></iconpark-icon
                ></div>
            </a-flex>
            <a-form-item class="form-btn-footer" :wrapperCol="{ style: { width: '100%' } }">
                <a-button @click="onSubmit" class="save-btn" html-type="submit" v-if="isEditOrAdd"
                    >保存草稿</a-button
                >
                <a-button class="next-step" @click="nexThreetStep" type="primary">下一步</a-button>
            </a-form-item>
        </a-form>
    </div>
</template>
<script setup>
    import { reactive, ref, toRaw } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import eventBus from '../../../utils/eventBus';
    import { FILE_TYPES } from './secondStep';
    import { useShowBtn } from '../step';
    import Upload from '../../upload/Upload.vue';
    import ClimateTip from '../components/ClimateTip.vue';
    import AnemometerTowerUpload from '../components/AnemometerTowerUpload.vue';
    import { message } from 'ant-design-vue';
    import { checkWindTowerFileData } from '@/api/modules/secondStep';
    import {saveFormData} from '@/api/modules/firstStep';
    const { imgShowBtnIndex, showImgDelteBtn, hideImgDelteBtn } = useShowBtn();
    import { useObsUpload } from '../../obsClient/obsUpload';

    const route = useRoute();
    const router = useRouter();
    // console.log('==route==',route);

    const maxCount = 2;
    const dataObj = ref({
        id: 1,
        val: 2,
    });
    const formRef = ref();
    const labelCol = {
        style: {
            width: '270px',
            marginRight: '6px',
        },
    };
    const wrapperCol = {
        style: {
            width: '534px',
        },
    };
    const isEditOrAdd = ref(route.query.id ? false : true);
    // 展开收起
    const showContent = ref(false);
    const changeAdvanced = () => {
        showContent.value = !showContent.value;
    };
    //form表单字段
    const formState = ref({
        substationRatedVoltage: 1,
        isAnemometerTowerData: 0,
        anemometerTowerFile: [],
        isGeologicalSurveyReport: 0,
        geologicalReportType: 1,
        geologicalReportFile: [],
        isTopographicMap: 0,
        topographicMapFile: [],
        isSystemReport: 0,
        accessSubstationName: '',
        accessSubstationLat: '',
        accessSubstationLng: '',
        systemReportFile: [],
        isWeatherStationData: 0,
        weatherStationFile: [],
        weatherStationImageFile: [],
        isEiaReport: 0,
        eiaReportFile: [],
        isWaterConservationReport: 0,
        waterConservationReportFile: [],
    });
    // 表单校验规则
    const rules = {
        substationRatedVoltage: [
            {
                required: true,
                message: '请选择拟接入变电站额定电压',
                trigger: 'change',
            },
        ],
        isAnemometerTowerData: [
            {
                required: true,
                message: '请选择测风塔数据',
                trigger: 'change',
            },
        ],
        anemometerTowerFile: [
            {
                required: true,
                trigger: ['blur'],
                message: '请上传测风塔文件',
            },
        ],
        isGeologicalSurveyReport: [
            {
                required: true,
                trigger: ['change'],
                message: '请选择地质勘查报告',
            },
        ],
        geologicalReportType: [
            {
                required: true,
                trigger: ['change'],
                message: '请选择是否本场区',
            },
        ],
        geologicalReportFile: [
            {
                required: true,
                trigger: ['blur'],
                message: '请上传地址勘察报告',
            },
        ],
        isTopographicMap: [
            {
                required: true,
                trigger: ['change'],
                message: '请选择地形图',
            },
        ],
        topographicMapFile: [
            {
                required: true,
                trigger: ['blur'],
                message: '请上传地形图',
            },
        ],
        isSystemReport: [
            {
                required: true,
                trigger: ['change'],
                message: '请选择接入系统报告',
            },
        ],
        accessSubstationName: [
            {
                trigger: ['change'],
                message: '请选择拟接入变电站名称',
            },
        ],
        accessSubstationLat: [],
        accessSubstationLng: [],
        systemReportFile: [
            {
                required: true,
                trigger: ['blur'],
                message: '请上传接入系统报告',
            },
        ],
        isWeatherStationData: [
            {
                required: true,
                trigger: ['change'],
                message: '请选择气象站相关数据',
            },
        ],
        weatherStationFile: [
            {
                required: true,
                trigger: ['blur'],
                message: '请上传气象站文件',
            },
        ],
        isEiaReport: [
            {
                required: true,
                trigger: ['change'],
                message: '请选择环评报告',
            },
        ],
        eiaReportFile: [
            {
                required: true,
                trigger: ['blur'],
                message: '请上传环评报告',
            },
        ],
        isWaterConservationReport: [
            {
                required: true,
                trigger: ['change'],
                message: '请选择水保报告',
            },
        ],
        waterConservationReportFile: [
            {
                required: true,
                trigger: ['blur'],
                message: '请上传水保报告',
            },
        ],
    };
    // 获取测风塔数据文件
    const getTowerUploadFileList = async (val) => {
        const formData = new FormData();
        formData.append('file', val);
        let obj;
        await checkWindTowerFileData(formData).then(async (res) => {
            let obsUpload = useObsUpload();
            let uploadResult = await obsUpload.uploadFile(val);
            obj = Object.assign(val, { msg: res.msg, filePath: uploadResult.obsPath });
            // if(res.data) {
            //     let obsUpload = useObsUpload();
            //     let uploadResult = await obsUpload.uploadFile(val);
            //     obj = Object.assign(val,{msg:res.msg,filePath:uploadResult.obsPath})
            // }else {
            //     obj = Object.assign(val,{msg:res.msg})
            // }
        });
        formState.value.anemometerTowerFile.push(obj);
        formState.value.anemometerTowerFile.forEach((item, index) => {
            item.children = [];
        });
        formRef.value.validateFields(['anemometerTowerFile']);
    };
    // 删除测风塔数据文件
    const deleteTowerUploadFileItem = (index) => {
        formState.value.anemometerTowerFile.splice(index, 1);
    };

    // 获取测风塔图片数据
    const uploadTowerImgList = (val) => {
        // 需要拼接数据
        if (formState.value.anemometerTowerFile[val.index]['children'].length < 2) {
            formState.value.anemometerTowerFile[val.index]['children'].push(val.result.filePath);
        } else {
            message.warning('最多上传两张图片');
        }
        formState.value.anemometerTowerFile = formState.value.anemometerTowerFile.splice(0);
    };
    // 删除测风塔图片数据
    const deleteTowerImgItem = (index, childrenIndex) => {
        formState.value.anemometerTowerFile[index]['children'].splice(childrenIndex, 1);
    };
    // 单选按钮更改时，需要变更数据
    const changeTower = (e) => {
        console.log('更改数据', e);
        formState.value[e] = [];
    };
    // 获取上传文件
    const getUploadFile = (val,type) => {
        console.log(val,'获取文件',type);
        
        formState.value[type] = [val];
        formRef.value.validateFields([type]);
    };
    // 获取地质勘查报告
    const getGeoReport = (val) => {
        formState.value.geologicalReportFile = [val];
        formRef.value.validateFields(['geologicalReportFile']);
    };
    // 获取地形图文件
    const getTerrainMap = (val) => {
        formState.value.topographicMapFile = [val];
        formRef.value.validateFields(['topographicMapFile']);
    };
    // 获取接入系统报告文件
    const getSystemReport = (val) => {
        formState.value.systemReportFile = [val];
        formRef.value.validateFields(['systemReportFile']);
    };
    // 获取气象站文件
    const getWeatherFile = (val) => {
        formState.value.weatherStationFile = [val];
        formRef.value.validateFields(['weatherStationFile']);
    };
    // 获取气候图片
    const getWeatherImg = (val) => {
        formState.value.weatherStationImageFile = [val];
    };
    // 删除气候图片
    const deleteWeatherImgItem = (index) => {
        formState.value.weatherStationImageFile.splice(index, 1);
    };
    // 获取环评报告
    const getEIA = (val) => {
        formState.value.eiaReportFile = [val];
        formRef.value.validateFields(['eiaReportFile']);
    };
    // 获取水保报告
    const getWaterReport = (val) => {
        formState.value.waterConservationReportFile = [val];
        formRef.value.validateFields(['waterConservationReportFile']);
    };
    // 校验表单数据
    const validateForm = async () => {
        let flag = false;
        return formRef.value
            .validate()
            .then(() => {
                flag = true;
                console.log('values', formState);
                return flag;
            })
            .catch((error) => {
                flag = false;
                formRef.value.scrollToField(error.errorFields[0].name); // 滚动到对应字段位置
                console.log('error', error);
                return flag;
            });
    };
    // 保存数据为草稿
    const onSubmit = async () => {
        let result = await validateForm();
        if (!result) return;
        submitFormData('draft');
    };
    const submitFormData = (type) => {
        let  data = {
            ...transformObjToString(formState.value),
            step:2,
            id: sessionStorage.getItem('projectID') || 5
        }
        saveFormData(data).then(res => {
            if(res.code === 200) {
                message.success('保存成功');
                if(type ==='next') {
                    eventBus.emit('validateStep', 3);   
                }
            }
        })
    }
    const transformObjToString = (obj) => {
        let waitHandle = ['anemometerTowerFile', 'geologicalReportFile', 
        'topographicMapFile','systemReportFile','weatherStationFile','weatherStationImageFile','eiaReportFile','waterConservationReportFile']
        let newObj = {};
        for (let key in obj) {
            if (waitHandle.includes(key)) {
                newObj[key] = JSON.stringify(obj[key]);
            } else {
                newObj[key] = obj[key];
            }
        }
        return newObj;
    };
    // 进入第三步
    const nexThreetStep = async () => {
        let result = await validateForm();
        console.log('---22222--', result);
        if (!result) return;
        submitFormData('next')
        // eventBus.emit('validateStep', 3);
    };
</script>
<style scoped lang="scss">
    @import './second.scss';
</style>
