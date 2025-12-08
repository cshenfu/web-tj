<template>
    <div class="second-step">
        <div class="loading-template" v-if="formLoading">
            <a-spin size="large"></a-spin>
            <p>{{ loadingTip }}</p>
        </div>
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
                label="拟接入电压等级"
                name="substationRatedVoltage"
                class="form-item-margin"
            >
                <a-radio-group
                    @change="checkCurrentProjectCapacity"
                    v-model:value="formState.substationRatedVoltage"
                >
                    <template
                        v-if="publicDataStore.createProjectMode !== PACKAGE_TYPE.distributedDefault"
                    >
                        <a-radio :value="220">220kV</a-radio>
                        <a-radio
                            :value="110"
                            v-if="publicDataStore.createProjectMode !== PACKAGE_TYPE.baseDefault"
                            >110kV</a-radio
                        >
                    </template>
                    <template v-else>
                        <a-radio :value="35">35kV</a-radio>
                        <a-radio :value="10">10kV</a-radio>
                    </template>
                </a-radio-group>
            </a-form-item>
            <a-form-item label="测风塔数据" name="isAnemometerTowerData" class="form-item-margin">
                <a-radio-group
                    v-model:value="formState.isAnemometerTowerData"
                    :class="formState.isAnemometerTowerData == 1 ? 'position-margin' : ''"
                    @change="changeEmptyData('anemometerTowerFile')"
                >
                    <a-radio :value="1">有</a-radio>
                    <a-radio :value="0">暂无</a-radio>
                </a-radio-group>
                <AnemometerTower
                    v-if="formState.isAnemometerTowerData == 1"
                    ref="anemometerTowerFileRef"
                    @upAnemomentTowerFiles="getAnemomentTowerFiles"
                ></AnemometerTower>
            </a-form-item>
            <a-form-item
                label="地质勘查报告"
                name="isGeologicalSurveyReport"
                class="form-item-margin"
            >
                <a-radio-group
                    v-model:value="formState.isGeologicalSurveyReport"
                    @change="changeEmptyData('geologicalReportFile')"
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
                    @change="changeEmptyData('topographicMapFile')"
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
                        :fileTypes="'dwg,dxf'"
                        :fileSize="500"
                        :dataObj="dataObj"
                        :maxCount="1"
                        fileTypeMessage="请选择正确的文件类型"
                        fileSizeMessage="请选择大小限制范围内的文件进行操作"
                        @upFileList="(val) => getUploadFile(val, 'topographicMapFile')"
                    >
                        <template #tip>
                            <div class="tip">
                                目前支持 dwg、dxf 格式，<br />最多上传1个文件，文件最大500M。如有更大文件请联系客服处理
                                <!-- 目前支持 tif、dwg 压缩的zip格式，<br />
                                最多上传一个文件，文件最大500M。如有更大文件请联系客服处理 -->
                            </div>
                        </template>
                    </Upload>
                </a-form-item>
            </a-form-item>
            <a-form-item label="接入系统报告" name="isSystemReport" class="form-item-margin">
                <a-radio-group
                    v-model:value="formState.isSystemReport"
                    class="position-margin position-margin-bottom"
                    @change="changeEmptyData('systemReportFile')"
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
                <a-form-item
                    name="accessSubstationLat"
                    label="拟接入变电站位置"
                    class="form-item-margin-zero"
                >
                    <a-input-group compact>
                        <a-input-number
                            placeholder="请输入经度坐标"
                            :step="0.000001"
                            :controls="false"
                            v-model:value="formState.accessSubstationLng"
                            style="width: 138px"
                            @blur="checkStationLngLat"
                        />
                        <a-input-number
                            placeholder="请输入纬度坐标"
                            :step="0.000001"
                            :controls="false"
                            v-model:value="formState.accessSubstationLat"
                            style="width: 138px"
                            @blur="checkStationLngLat"
                        />
                    </a-input-group>
                </a-form-item>
                <a-form-item
                    label="送出工程接入方式"
                    name="sendOutType"
                    style="margin: 24px 0 -16px 0"
                >
                    <a-radio-group
                        v-model:value="formState.sendOutType"
                        class="position-margin position-margin-bottom"
                        @change="changeSendOutType"
                    >
                        <a-radio :value="1">架空线路</a-radio>
                        <a-radio
                            :value="2"
                            v-if="
                                publicDataStore.createProjectMode == PACKAGE_TYPE.distributedDefault
                            "
                            >电缆铺设</a-radio
                        >
                    </a-radio-group>
                </a-form-item>
                <a-form-item
                    name="sendOutUnitPrice"
                    label="送出工程单价&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;"
                    style="margin-top: 24px"
                    class="form-item-margin-zero"
                >
                    <a-input-group compact>
                        <a-input
                            style="width: 278px"
                            autocomplete="off"
                            placeholder="请输入送出工程单价"
                            suffix="万元/km"
                            v-model:value="formState.sendOutUnitPrice"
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

            <a-divider />
            <a-flex :justify="'center'" :align="'center'" v-if="!showContent">
                <div class="show-more" v-show="!showContent" @click="changeAdvanced">
                    <span>高级参数设置</span>
                    <iconpark-icon
                        class="put-away-icon"
                        :size="10"
                        name="shuangjiantoushouqi"
                    ></iconpark-icon>
                    <div class="show-more-illustrate">
                        <i>!</i>
                        <span>点击这里可进行更详细数据参数设置</span>
                    </div>
                </div>
            </a-flex>
            <template v-if="showContent">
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
                        @change="changeEmptyData('weatherStationFile')"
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
                                <a href="javascript:;">点击这里先</a
                                ><span @click="downTemplate">下载导入模版.xlsx</span>
                            </div>
                            <Upload
                                ref="weatherStationFileRef"
                                v-model:defaultFiles="formState.weatherStationFile"
                                class="weather-file-content"
                                fileTypes="xlsx,xls"
                                :fileSize="200"
                                :dataObj="dataObj"
                                :maxCount="1"
                                fileTypeMessage="文件类型只支持xlsx"
                                fileSizeMessage="文件最大200M"
                                @deleteFile="changeWeatherImgShow"
                                @upFileList="(val) => getUploadFile(val, 'weatherStationFile')"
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
                        v-if="formState.isWeatherStationData == 1 && weatherStationFileIsPass"
                        class="form-item-margin-zero"
                    >
                        <div class="weather-content">
                            <Upload
                                v-model:defaultFiles="formState.weatherStationImageFile"
                                name="pic"
                                :showUploadList="false"
                                class="input-margin-top"
                                fileTypes="jpg,jpeg,png"
                                :fileSize="5"
                                :dataObj="dataObj"
                                :maxCount="1"
                                fileTypeMessage="文件类型只支持jpg,jpeg,png"
                                fileSizeMessage="文件最大5M"
                                @upFileList="(val) => getUploadFile(val, 'weatherStationImageFile')"
                            >
                            </Upload>
                            <ul class="img-list">
                                <li
                                    v-for="(
                                        item, childrenIndex
                                    ) in formState.weatherStationImageFile"
                                    :key="childrenIndex"
                                >
                                    <img :src="item.filePath" alt="" />
                                    <iconpark-icon
                                        name="guanbi"
                                        size="14"
                                        class="upload-img-shanchu"
                                        @click="changeEmptyData('weatherStationImageFile')"
                                    ></iconpark-icon>
                                </li>
                            </ul>
                        </div>
                        <div class="tip weather-tip"
                            >目前支持jpg、jpeg、png 格式，最多上传1个文件，文件最大5M</div
                        >
                    </a-form-item>
                </a-form-item>
                <a-form-item label="避让区域" name="isAvoidAreasData">
                    <a-radio-group
                        v-model:value="formState.isAvoidAreasData"
                        @change="changeEmptyData('avoidAreasDataJson')"
                        :class="formState.isAvoidAreasData == 1 ? 'position-margin' : ''"
                    >
                        <a-radio :value="1">有</a-radio>
                        <a-radio :value="0">暂无</a-radio>
                    </a-radio-group>
                    <a-form-item
                        label=""
                        name="avoidAreasDataJson"
                        v-if="formState.isAvoidAreasData == 1"
                    >
                        <uploadFolder
                            ref="avoidAreasReportRef"
                            @getCheckData="(val) => getCheckAvoidData(val, 'avoidAreasDataJson')"
                        ></uploadFolder>
                    </a-form-item>
                </a-form-item>
                <a-form-item label="可布机区域" name="isCanDeployableAreaData">
                    <a-radio-group
                        v-model:value="formState.isCanDeployableAreaData"
                        @change="changeEmptyData('canDeployableAreaDataJson')"
                        :class="formState.isCanDeployableAreaData == 1 ? 'position-margin' : ''"
                    >
                        <a-radio :value="1">有</a-radio>
                        <a-radio :value="0">暂无</a-radio>
                    </a-radio-group>
                    <a-form-item
                        label=""
                        name="canDeployableAreaDataJson"
                        v-if="formState.isCanDeployableAreaData == 1"
                    >
                        <uploadFolder
                            ref="distributedMachineAreaRef"
                            :maxGroupNum="1"
                            :descTip="'支持shp文件，一个shp通常有.shp/.shx/.prj/.dbf（这4个格式必须有）等文件格式组成。最多上传1个shp文件，最大支持100M'"
                            @getCheckData="
                                (val) => getCheckAvoidData(val, 'canDeployableAreaDataJson')
                            "
                        ></uploadFolder>
                    </a-form-item>
                </a-form-item>
                <a-form-item class="auto-form-item" label="线路铺设方式" name="cableLayingMethod">
                    <a-select class="special-select" v-model:value="formState.cableLayingMethod">
                        <a-select-option
                            v-for="item in LAYING_METHOD_OPTIONS"
                            :value="item['value']"
                            >{{ item['label'] }}</a-select-option
                        >
                    </a-select>
                </a-form-item>
                <a-form-item class="auto-form-item" label="覆冰厚度" name="iceThickness">
                    <a-select class="special-select" v-model:value="formState.iceThickness">
                        <a-select-option
                            v-for="item in ICE_THICKNESS_OPTIONS"
                            :value="item['value']"
                            >{{ item['label'] }}</a-select-option
                        >
                    </a-select>
                </a-form-item>
                <a-form-item class="auto-form-item" label="电网污秽等级" name="dirtyLevel">
                    <a-select class="special-select" v-model:value="formState.dirtyLevel">
                        <a-select-option
                            v-for="item in POWER_GRID_OPTIONS"
                            :value="item['value']"
                            >{{ item['label'] }}</a-select-option
                        >
                    </a-select>
                </a-form-item>
                <a-form-item
                    label="进站道路占地"
                    name="landAcquisitionType"
                    class="form-item-margin"
                >
                    <a-radio-group v-model:value="formState.landAcquisitionType">
                        <a-radio :value="0">永久征地</a-radio>
                        <a-radio :value="1">长期征地</a-radio>
                    </a-radio-group>
                </a-form-item>
                <a-form-item label="环评报告" name="isEiaReport" class="form-item-margin">
                    <a-radio-group
                        v-model:value="formState.isEiaReport"
                        @change="changeEmptyData('eiaReportFile')"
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
                            @upFileList="(val) => getUploadFile(val, 'eiaReportFile')"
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
                        @change="changeEmptyData('waterConservationReportFile')"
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
                            @upFileList="(val) => getUploadFile(val, 'waterConservationReportFile')"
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
                <a-form-item name="isMesoscaleFile" class="form-item-margin">
                    <template v-slot:label>
                        <div class="custom-bable">
                            <span>中尺度数据 </span>
                            <a-popover trigger="hover" style="width: 400px">
                                <template #content>
                                    <MesoscaleTip></MesoscaleTip>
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
                        v-model:value="formState.isMesoscaleFile"
                        @change="changeEmptyData('mesoscalePointFile')"
                        :class="formState.isMesoscaleFile == 1 ? 'position-margin' : ''"
                    >
                        <a-radio :value="1">有</a-radio>
                        <a-radio :value="0">暂无</a-radio>
                    </a-radio-group>

                    <div class="custom-content" v-if="formState.isMesoscaleFile == 1">
                        <div class="custom-btn">
                            <a href="javascript:;">点击这里先</a
                            ><span @click="downMesoscaleTemplate">下载数据模版.txt</span>
                        </div>
                        <MesoscalePoint
                            v-if="formState.isMesoscaleFile == 1"
                            ref="mesoscalePointFileRef"
                            @upMesoscaleFiles="getMesoscalePointFiles"
                        ></MesoscalePoint>
                    </div>
                </a-form-item>
            </template>
            <a-flex :justify="'center'" :align="'center'" v-if="showContent">
                <div class="put-away-btn" @click="changeAdvanced"
                    >收起
                    <iconpark-icon
                        name="shuangjiantoushouqi"
                        size="10"
                        class="advanced-icon"
                    ></iconpark-icon>
                </div>
            </a-flex>
            <a-form-item class="form-btn-footer" :wrapperCol="{ style: { width: '100%' } }">
                <!-- <a-button @click="nextThreetStep('draft')" class="save-btn" html-type="submit" v-if="isEditOrAdd"
                    >保存草稿</a-button
                >
                <a-button class="next-step" @click="nextThreetStep('next')" type="primary">下一步</a-button> -->
                <a-button
                    :disabled="disabled"
                    v-softDog="{
                        callback: nextThreetStep,
                        params: 'draft',
                        packageType: publicDataStore.createProjectMode,
                    }"
                    class="save-btn"
                    html-type="submit"
                    v-if="isEditOrAdd"
                    >保存草稿</a-button
                >
                <a-button
                    :disabled="disabled"
                    class="next-step"
                    v-softDog="{
                        callback: nextThreetStep,
                        params: 'next',
                        packageType: publicDataStore.createProjectMode,
                    }"
                    type="primary"
                    >下一步</a-button
                >
            </a-form-item>
        </a-form>
    </div>
</template>

<script setup>
    import { useDebounceFn } from '@vueuse/core';
    import { ref, nextTick, onMounted, watch, h, createVNode } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import eventBus from '@/utils/eventBus';
    import {
        FILE_TYPES,
        LAYING_METHOD_OPTIONS,
        ICE_THICKNESS_OPTIONS,
        POWER_GRID_OPTIONS,
    } from './secondStep';
    import { useShowBtn } from '@/components/steps/step';
    import Upload from '@/components/steps/components/upload/Upload.vue';
    import AnemometerTower from '@/components/steps/components/upload/AnemometerTower.vue';
    import MesoscalePoint from '@/components/steps/components/mesoscalePoint/mesoscalePoint.vue';
    import ClimateTip from '@/components/steps/components/ClimateTip.vue';
    import MesoscaleTip from '@/components/steps/components/MesoscaleTip.vue';
    import { message, Modal } from 'ant-design-vue';
    import {
        checkWindTowerFileData,
        checkRadius,
        checkClimateFile,
        checkAccessAndBooster,
        checkMesoscaleAndWindTowerAndRegion,
        postTerrainData,
        getTerrainData,
    } from '@/api/modules/wind/secondStep';
    import {
        saveFormData,
        updateFormData,
        selectProjectInfoById,
    } from '@/api/modules/wind/firstStep';
    import { useOssUpload } from '@/components/ossClient/modifytUpload';
    const { imgShowBtnIndex, showImgDelteBtn, hideImgDelteBtn } = useShowBtn();
    import { cloneDeep } from 'lodash-es';
    import uploadFolder from '@/components/steps/components/UploadFolder.vue';
    import {
        templatePath,
        PACKAGE_TYPE,
        topographicType,
        isCalculateTopographicType,
    } from '@/assets/js/static.js';
    import { coverPoints } from '@/api/modules/base.js';
    import usefieldFanDataStore from '@/pinia/modules/fieldFanData.js';
    import usePublicDataStore from '@/pinia/modules/public.js';
    import { extractOssPath } from '@/utils/utils';
    import { generateWindProfile } from '@/utils/generateWind.js';
    import axios from 'axios';
    const degree3EPSG = ref(); // 地理度带信息
    const areaPoints = ref(); // 场区地理坐标数据集
    const fieldFanDataStore = usefieldFanDataStore();
    const publicDataStore = usePublicDataStore();
    const route = useRoute();
    const router = useRouter();
    const props = defineProps({
        stepProps: {
            type: Number,
        },
        topographicRenderingData: {
            type: Array,
            default: () => {
                return []                
            }
        },
        topographicSureKey: {
            type: Boolean,
            default: false
        }
    });
    const emit = defineEmits(['showTopographicRendering']);
    const anemometerTowerFileRef = ref(null);
    const mesoscalePointFileRef = ref(null);
    const weatherStationFileRef = ref(null);
    const pointList = ref([]); // 测风塔数据点位
    const mesoscalePoint = ref([]); // 中尺度数据点位
    const weatherStationFileIsPass = ref(false);
    const ossUpload = useOssUpload();
    const formLoading = ref(false);
    const loadingTip = ref('121234');
    const dataObj = ref({
        id: 1,
        val: 2,
    });
    // 本期容量超过140或者等于100能选择220V，未超过只能选110V
    const currentProjectCapacity = ref(0);
    // 对象字段对应的值
    const detailObj = {
        3: 'anemometerTowerFile',
        4: 'geologicalReportFile',
        5: 'topographicMapFile',
        6: 'systemReportFile',
        7: 'weatherStationFile',
        8: 'eiaReportFile',
        9: 'waterConservationReportFile',
        12: 'weatherStationImageFile',
        16: 'mesoscalePointFile',
    };
    const formRef = ref();
    const labelCol = {
        style: {
            width: '270px',
            marginRight: '6px',
        },
    };
    const disabled = ref(false);
    const wrapperCol = {
        style: {
            width: '534px',
        },
    };
    // 客服信息
    const customInfos = ref();
    const isEditOrAdd = ref(route.query.type == 'edit' ? false : true);
    // 展开收起
    const showContent = ref(false);
    const changeAdvanced = () => {
        showContent.value = !showContent.value;
        if (showContent.value) {
            nextTick(() => {
                if (formState.value.isAvoidAreasData) {
                    avoidAreasReportRef.value.loadExistingData(formState.value.avoidAreasDataJson);
                }
                if (formState.value.isCanDeployableAreaData) {
                    distributedMachineAreaRef.value.loadExistingData(
                        formState.value.canDeployableAreaDataJson,
                    );
                }
            });
        }
    };
    //form表单字段
    const formState = ref({
        substationRatedVoltage: 110,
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
        accessSubstationPoints: [],
        systemReportFile: [],
        isWeatherStationData: 0,
        weatherStationFile: [],
        weatherStationImageFile: [],
        isEiaReport: 0,
        eiaReportFile: [],
        isWaterConservationReport: 0,
        waterConservationReportFile: [],
        isAvoidAreasData: 0, // 避让区域
        avoidAreasDataJson: [], // 避让区域
        isCanDeployableAreaData: 0, // 可布机区域
        canDeployableAreaDataJson: [], // 可布机区域
        cableLayingMethod: 0, //线路铺设方式
        iceThickness: 999, //覆冰厚度
        dirtyLevel: 0, //电网污秽等级
        sendOutUnitPrice: '', // 送出工程单价
        sendOutType: 1, // 送出工程接入方式 1架空线路 2电缆铺设
        landAcquisitionType: 0, // 进站道路占地 0永久征地 1长期征地
        isMesoscaleFile: 0, // 是否有中尺度数据
        mesoscalePointFile: [], // 中尺度文件数据
        eachHeightSpeed: [], // 降尺度风速数据
    });
    const waitHandle = [
        // 'anemometerTowerFile',
        'geologicalReportFile',
        'accessSubstationPoints',
        'topographicMapFile',
        'systemReportFile',
        // 'weatherStationFile',
        // 'weatherStationImageFile',
        'eiaReportFile',
        'waterConservationReportFile',
    ];
    const checkFilePathUpload = (rule, value, callback) => {
        if (value.length > 0) {
            return new Promise((resolve, reject) => {
                let isAllHasPassed = value.some(
                    (item) => item.isPassed && item.isPassed === 'false',
                );
                if (isAllHasPassed) {
                    return reject('');
                }
                let isAllHasFilePath = value.every((item) => item.filePath);
                if (!isAllHasFilePath) {
                    return reject('请等待文件全部上传成功后再提交');
                } else {
                    resolve();
                }
            });
        } else {
            return Promise.reject(`${rule.fieldMessage}`);
        }
    };
    const checkAvoidAreasFilePath = (rule, value, callback) => {
        if (value.length > 0) {
            return new Promise((resolve, reject) => {
                let isAllHasPassed = value.some((item) => item.errorMessage);
                if (isAllHasPassed) {
                    return reject('');
                }
                const isAllHasFilePath = value.every((obj) =>
                    obj.files.every((file) => file.filePath),
                );

                if (!isAllHasFilePath) {
                    return reject('请等待文件全部上传成功后再提交');
                } else {
                    return resolve();
                }
            });
        } else {
            return Promise.reject(`${rule.fieldMessage}`);
        }
    };
    const checkLatData = () => {
        if (formState.value.accessSubstationLat && formState.value.accessSubstationLng) {
            const lngIsRight =
                (formState.value.accessSubstationLng <= 135.05 &&
                    formState.value.accessSubstationLng >= 73.33) ||
                (formState.value.accessSubstationLng <= 45503314.048 &&
                    formState.value.accessSubstationLng >= 20727653.648);
            const latIsRight =
                (formState.value.accessSubstationLat * 1 <= 53.33 &&
                    formState.value.accessSubstationLat * 1 >= 3.51) ||
                (formState.value.accessSubstationLat * 1 <= 5935831.83 &&
                    formState.value.accessSubstationLat * 1 >= 453351.689);
            if (lngIsRight && latIsRight) {
                return Promise.resolve();
            } else {
                return Promise.reject('经度纬度坐标格式错误，请重新填写！');
            }
        } else if (!formState.value.accessSubstationLat && !formState.value.accessSubstationLng) {
            return Promise.resolve();
        } else {
            return Promise.reject('请录入变电站经度纬度坐标！');
        }
    };
    // 检测送出工程单价输入范围是否符合
    const checkAccessSubstationPrice = (_rule, value, callback) => {
        let minValue = 80;
        let maxValue = 130;
        const values = {
            110: {
                minValue: 80,
                maxValue: 130,
            },
            220: {
                minValue: 170,
                maxValue: 250,
            },
            35: {
                minValue: 60,
                maxValue: 110,
                minOtherValue: 40,
                maxOtherValue: 55,
            },
            10: {
                minValue: 13,
                maxValue: 18,
                minOtherValue: 30,
                maxOtherValue: 45,
            },
        };
        if (value) {
            minValue = values[formState.value.substationRatedVoltage]['minValue'];
            maxValue = values[formState.value.substationRatedVoltage]['maxValue'];
            if (formState.value.sendOutType == 2) {
                minValue = values[formState.value.substationRatedVoltage]['minOtherValue'];
                maxValue = values[formState.value.substationRatedVoltage]['maxOtherValue'];
            }
            console.log(minValue, maxValue);
            if (value >= minValue && value <= maxValue) {
                return Promise.resolve();
            } else {
                return Promise.reject(`请输入${minValue}~${maxValue}之间的数字`);
            }
        } else {
            return Promise.reject(`请输入送出工程单价`);
        }
    };
    const checkIsMesoscaleFile = (_rule, value, callback) => {
        console.log(value, 'value', _rule);
        if (value) {
            if (formState.value.mesoscalePointFile.length) {
                return Promise.resolve();
            } else {
                message.error('请上传中尺度数据');
                return Promise.reject('请上传中尺度数据');
            }
        } else {
            return Promise.resolve();
        }
    };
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
                fieldMessage: '请上传测风塔文件',
                validator: checkFilePathUpload,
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
                fieldMessage: '请上传地址勘察报告',
                validator: checkFilePathUpload,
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
                fieldMessage: '请上传地形图',
                validator: checkFilePathUpload,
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
        sendOutUnitPrice: [
            {
                trigger: ['change'],
                validator: checkAccessSubstationPrice,
            },
        ],
        accessSubstationLat: [
            {
                required: false,
                trigger: ['blur'],
                validator: checkLatData,
            },
        ],
        systemReportFile: [
            {
                required: true,
                trigger: ['blur'],
                fieldMessage: '请上传接入系统报告',
                validator: checkFilePathUpload,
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
                fieldMessage: '请上传气象站文件',
                validator: checkFilePathUpload,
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
                fieldMessage: '请上传环评报告',
                validator: checkFilePathUpload,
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
                fieldMessage: '请上传水保报告',
                validator: checkFilePathUpload,
            },
        ],
        isAvoidAreasData: [
            {
                required: true,
                trigger: ['change'],
                message: '请选择避让区域',
            },
        ],
        avoidAreasDataJson: [
            {
                required: true,
                trigger: ['blur'],
                fieldMessage: '请上传避让区域',
                validator: checkAvoidAreasFilePath,
            },
        ],
        isCanDeployableAreaData: [
            {
                required: true,
                trigger: ['change'],
                message: '请选择可布机区域',
            },
        ],
        canDeployableAreaDataJson: [
            {
                required: true,
                trigger: ['blur'],
                fieldMessage: '请上传可布机区域',
                validator: checkAvoidAreasFilePath,
            },
        ],
        cableLayingMethod: [
            {
                required: true,
                trigger: ['change'],
                message: '请选择线路铺设方式',
            },
        ],
        iceThickness: [
            {
                required: true,
                trigger: ['change'],
                message: '请选择覆冰厚度',
            },
        ],
        dirtyLevel: [
            {
                required: true,
                trigger: ['change'],
                message: '请选择电网污秽等级',
            },
        ],
        landAcquisitionType: [
            {
                required: true,
                trigger: ['change'],
                message: '请选择进站道路占地',
            },
        ],
        isMesoscaleFile: [
            {
                required: true,
                message: '请上传中尺度数据',
                trigger: 'change',
                validator: checkIsMesoscaleFile,
            },
        ],
        mesoscalePointFile: [
            {
                required: true,
                trigger: ['blur'],
                fieldMessage: '请上传中尺度数据文件',
                validator: checkFilePathUpload,
            },
        ],
    };
    // 避让区域文件上传Ref
    const avoidAreasReportRef = ref(null);
    // 可选风机区域文件上传Ref
    const distributedMachineAreaRef = ref(null);
    // obs上传文件路径
    const obsFilePath = ref('');

    // 获取测风塔数据
    const getAnemomentTowerFiles = (val) => {
        formState.value.anemometerTowerFile = val.file;
        pointList.value = val.pointList;
        eventBus.emit('uploadTower', pointList.value);
        let isAllHasMsg = val.file.every((item) => !item.msg);
        if (isAllHasMsg) {
            formRef.value.validateFields(['anemometerTowerFile']);
        }
    };
    // 获取中尺度数据
    const getMesoscalePointFiles = (val) => {
        console.log('获取中尺度数据', val);
        formState.value.mesoscalePointFile = val.file;
        mesoscalePoint.value = val.pointList;
        eventBus.emit('uploadTower1', mesoscalePoint.value);
        let isAllHasMsg = val.file.every((item) => !item.msg);
        if (isAllHasMsg) {
            formRef.value.validateFields(['isMesoscaleFile']);
            formRef.value.validateFields(['mesoscalePointFile']);
        }
    };
    // 单选按钮更改时，需要变更数据
    const changeEmptyData = (e) => {
        formState.value[e] = [];
        if (e === 'weatherStationFile') {
            formState.value.weatherStationImageFile = [];
            weatherStationFileIsPass.value = false;
        }
    };
    // 切换送出工程接入方式会更改送出工程单价
    const changeSendOutType = (e) => {
        // 只有分散式会出现切换接入方式的情况，切换后需要重置送出工程单价的默认值
        formState.value.sendOutType = e.target.value;
        setDefaultSendOutUnitPrice(formState.value.substationRatedVoltage);
        // 手动触发送出工程单价验证
        formRef.value.validateFields(['sendOutUnitPrice']);
    };
    // 拿到gis解析完的数据进行渲染化处理
    const handleGisDataToRender = async (result) => {
        // 拿到gis传过来的数据进行格式化判断处理
        const gisData = result.data;
        // 只要道路中心线数据
        const hasDLSS_POLYGONIndex = gisData.data.result.extractResults.findIndex(
            (item) => item.outputFormat == 'shp' && item.layerName == 'DLSS_POLYGON',
        );
        if (hasDLSS_POLYGONIndex != -1) {
            gisData.data.result.extractResults.splice(hasDLSS_POLYGONIndex, 1);
        }

        const hasDLSSIndex = gisData.data.result.extractResults.findIndex(
            (item) => item.outputFormat == 'shp' && item.layerName == 'DLSS',
        );
        const hasDLSS_CENTERLINEIndex = gisData.data.result.extractResults.findIndex(
            (item) => item.outputFormat == 'shp' && item.layerName == 'DLSS_CENTERLINE',
        );
        if (hasDLSS_CENTERLINEIndex != -1) {
            gisData.data.result.extractResults.splice(hasDLSS_CENTERLINEIndex, 1);
        }
        
        // if (hasDLSSIndex != -1 && hasDLSS_CENTERLINEIndex != -1) {
        //     gisData.data.result.extractResults[hasDLSSIndex]['filePath'] = gisData.data.result.extractResults[hasDLSS_CENTERLINEIndex]['filePath'];
        //     gisData.data.result.extractResults[hasDLSSIndex]['geojsonFilePath'] = gisData.data.result.extractResults[hasDLSS_CENTERLINEIndex]['geojsonFilePath'];
        //     gisData.data.result.extractResults[hasDLSSIndex]['featureCount'] = gisData.data.result.extractResults[hasDLSS_CENTERLINEIndex]['featureCount'];
        //     gisData.data.result.extractResults.splice(hasDLSS_CENTERLINEIndex, 1);
        // }

        console.log('gisData', gisData);
        
        let formatGisShpData = [];
        let formatGisTifData = [];
        if (gisData.code == 200 && gisData.data) {
            const shpOriginPath = gisData.data.result.shpOutputDir;
            const tifOriginPath = gisData.data.result.tifOutputDir;
            const gisFileData = gisData.data.result.extractResults || [];
            const gisShpData = gisFileData.filter((item) => item.outputFormat == 'shp' && item.geojsonFilePath);
            const gisTifData = gisFileData.filter((item) => item.outputFormat == 'tif' && item.layerName == 'DGX');
            const shpFileDataJson = [];
            const tifFileDataJson = [];
            // 处理tif文件
            if (gisTifData && gisTifData.length) {
                for (let i = 0; i < gisTifData.length; i++) {
                    const item = gisTifData[i];
                    const tifFileDataItem = {
                        shpFileList: [
                            {
                                fileName: item.layerName,
                                filePath: tifOriginPath + '/' + item.layerName + '.tif',
                                fileSuffix: '.tif',
                            },
                        ],
                        shpFileName: item.layerName,
                        isShow: 0,
                        fileType: 4,
                        subFileType: null,
                        isCalculate: 0,
                        shpGeoDataFilePath: null,
                    };
                    tifFileDataJson.push(tifFileDataItem);
                }
            }
            formatGisTifData = tifFileDataJson;
            // 处理shp文件
            if (gisShpData && gisShpData.length) {
                for (let i = 0; i < gisShpData.length; i++) {
                    const item = gisShpData[i];
                    const shpData = await getLineGeoJsonData(item.geojsonFilePath);

                    const fileListType = ['shp', 'shx', 'prj', 'dbf'];
                    const filePath = [];
                    for (let index = 0; index < fileListType.length; index++) {
                        const fileItem = fileListType[index];
                        const shpFileDataItem = {
                            fileName: item.layerName,
                            filePath: shpOriginPath + '/' + item.layerName + '.' + fileItem,
                            fileSuffix: '.' + fileItem,
                        };
                        filePath.push(shpFileDataItem);
                    }
                    const shpFileData = {
                        shpFileName: item.layerName,
                        shpFileList: filePath,
                        fileType: topographicType[item.layerName] ? item.layerName : 'WDY', // 没有的认定为避让区域
                        subFileType: topographicType[item.layerName] ? topographicType[item.layerName]['subFileType'] : 99, // 没有的认定为未定义不可用
                        isCalculate: isCalculateTopographicType.includes(item.layerName) ? 1 : 0,
                        isShow: 1,
                        shpData: shpData,
                        shpGeoDataFilePath: item.geojsonFilePath || '',
                    };
                    formatGisShpData.push(shpFileData);
                }
                formLoading.value = false;
                console.log('formatGisShpData', formatGisShpData);
            } else {
                if (gisTifData && gisTifData.length) {
                    emit('showTopographicRendering', {
                        isShow: true,
                        data: [...tifFileDataJson],
                    });
                } else {
                    message.error('未解析到地形数据，请检查文件内容或联系客服处理');
                }
                formLoading.value = false;
                return false;
            }
        }
        formatGisShpData.length &&
            emit('showTopographicRendering', {
                isShow: true,
                data: [...formatGisShpData, ...formatGisTifData],
            });
        // 地图只渲染shp文件数据
        eventBus.emit('uploadTopographic', formatGisShpData);
    };
    // 请求线上geojson数据
    const getLineGeoJsonData = async (path) => {
        const result = await axios.get('/gisApi' + path.split('https://gis.wh-ge.com/')[1]);
        console.log('result', result);
        if (result.status == 200) {
            return result.data;
        }
    };
    // 轮询查看任务状态
    const getTaskStatus = async (taskId) => {
        // formLoading.value = false;
//         const gisResult = {data:{
//             code: 200,
//             data: {
//     "taskId": "2036",
//     "projectId": 2036,
//     "status": "completed",
//     "message": "任务处理完成",
//     "createdAt": "2025-12-04 09:01:07",
//     "completedAt": "2025-12-04 09:02:35",
//     "result": {
//         "projectId": 2036,
//         "totalLayers": 9,
//         "successCount": 11,
//         "failedCount": 0,
//         "tifOutputDir": "https://gis.wh-ge.com/data/cad/output/tif/2036",
//         "shpOutputDir": "https://gis.wh-ge.com/data/cad/output/shp/2036",
//         "geojsonOutputDir": "https://gis.wh-ge.com/data/cad/output/geojson/2036",
//         "extractResults": [
//             {
//                 "layerName": "GCD",
//                 "layerType": "高程点",
//                 "outputFormat": "tif",
//                 "filePath": "https://gis.wh-ge.com/data/cad/output/tif/2036/DEM.tif",
//                 "geojsonFilePath": null,
//                 "featureCount": 0,
//                 "success": true,
//                 "errorMessage": null
//             },
//             {
//                 "layerName": "DGX",
//                 "layerType": "等高线",
//                 "outputFormat": "tif",
//                 "filePath": "https://gis.wh-ge.com/data/cad/output/tif/2036/DEM.tif",
//                 "geojsonFilePath": null,
//                 "featureCount": 0,
//                 "success": true,
//                 "errorMessage": null
//             },
//             {
//                 "layerName": "SXSS",
//                 "layerType": "水系设施",
//                 "outputFormat": "shp",
//                 "filePath": "https://gis.wh-ge.com/data/cad/output/shp/2036/SXSS.shp",
//                 "geojsonFilePath": "https://gis.wh-ge.com/data/cad/output/geojson/2036/SXSS.geojson",
//                 "featureCount": 181,
//                 "success": true,
//                 "errorMessage": null
//             },
//             {
//                 "layerName": "GXYZ",
//                 "layerType": "管线设施",
//                 "outputFormat": "shp",
//                 "filePath": "https://gis.wh-ge.com/data/cad/output/shp/2036/GXYZ.shp",
//                 "geojsonFilePath": "https://gis.wh-ge.com/data/cad/output/geojson/2036/GXYZ.geojson",
//                 "featureCount": 3745,
//                 "success": true,
//                 "errorMessage": null
//             }
// ,
//             {
//                 "layerName": "JMD",
//                 "layerType": "居民地",
//                 "outputFormat": "shp",
//                 "filePath": "https://gis.wh-ge.com/data/cad/output/shp/2036/JMD.shp",
//                 "geojsonFilePath": "https://gis.wh-ge.com/data/cad/output/geojson/2036/JMD.geojson",
//                 "featureCount": 153,
//                 "success": true,
//                 "errorMessage": null
//             },
//             {
//                 "layerName": "DLDW",
//                 "layerType": "独立地物",
//                 "outputFormat": "shp",
//                 "filePath": "https://gis.wh-ge.com/data/cad/output/shp/2036/DLDW.shp",
//                 "geojsonFilePath": "https://gis.wh-ge.com/data/cad/output/geojson/2036/DLDW.geojson",
//                 "featureCount": 944,
//                 "success": true,
//                 "errorMessage": null
//             },
//             {
//                 "layerName": "DLSS",
//                 "layerType": "道路设施",
//                 "outputFormat": "shp",
//                 "filePath": "https://gis.wh-ge.com/data/cad/output/shp/2036/DLSS.shp",
//                 "geojsonFilePath": "https://gis.wh-ge.com/data/cad/output/geojson/2036/DLSS.geojson",
//                 "featureCount": 2299,
//                 "success": true,
//                 "errorMessage": null
//             },
//             {
//                 "layerName": "DLSS_POLYGON",
//                 "layerType": "道路面",
//                 "outputFormat": "shp",
//                 "filePath": "https://gis.wh-ge.com/data/cad/output/shp/2036/DLSS_POLYGON.shp",
//                 "geojsonFilePath": "https://gis.wh-ge.com/data/cad/output/geojson/2036/DLSS_POLYGON.geojson",
//                 "featureCount": 925,
//                 "success": true,
//                 "errorMessage": null
//             },
//             {
//                 "layerName": "DLSS_CENTERLINE",
//                 "layerType": "道路中心线",
//                 "outputFormat": "shp",
//                 "filePath": "https://gis.wh-ge.com/data/cad/output/shp/2036/DLSS_CENTERLINE.shp",
//                 "geojsonFilePath": "https://gis.wh-ge.com/data/cad/output/geojson/2036/DLSS_CENTERLINE.geojson",
//                 "featureCount": 925,
//                 "success": true,
//                 "errorMessage": null
//             },
//             {
//                 "layerName": "ZBTZ",
//                 "layerType": "植被",
//                 "outputFormat": "shp",
//                 "filePath": "https://gis.wh-ge.com/data/cad/output/shp/2036/ZBTZ.shp",
//                 "geojsonFilePath": "https://gis.wh-ge.com/data/cad/output/geojson/2036/ZBTZ.geojson",
//                 "featureCount": 25910,
//                 "success": true,
//                 "errorMessage": null
//             },
//             {
//                 "layerName": "DMTZ",
//                 "layerType": "地貌",
//                 "outputFormat": "shp",
//                 "filePath": "https://gis.wh-ge.com/data/cad/output/shp/2036/DMTZ.shp",
//                 "geojsonFilePath": "https://gis.wh-ge.com/data/cad/output/geojson/2036/DMTZ.geojson",
//                 "featureCount": 526,
//                 "success": true,
//                 "errorMessage": null
//             }
//         ]
//     }
// }
//         }}
//         handleGisDataToRender(gisResult);
//         return false;




        const pollInterval = setInterval(async () => {
            try {
                const result = await axios.get('/gisApi/whln-cad-service/map/task/' + taskId);
                console.log('result', result);
                if (result.data.code == 200) {
                    if (result.data.data.status == 'completed') {
                        // 任务完成
                        clearInterval(pollInterval);
                        handleGisDataToRender(result);
                    } else if (result.data.data.status == 'processing') {
                        // 任务进行时
                    } else if (result.data.data.status == 'failed') {
                        // 获取任务失败
                        formLoading.value = false;
                        message.error(result.data.data.message);
                        console.log('任务失败');
                        formState.value.topographicMapFile = [];
                        // 需要删除地形图文件
                        changeEmptyData('topographicMapFile');
                        clearInterval(pollInterval);
                    }
                } else {
                    formLoading.value = false;
                    message.error(result.data.data.message);
                    formState.value.topographicMapFile = [];
                    // 需要删除地形图文件
                    changeEmptyData('topographicMapFile');
                }
            } catch (error) {
                formLoading.value = false;
                console.log('请求异常：' + error);
            }
        }, 2000);
        setTimeout(() => {
            if (pollInterval) {
                console.log(pollInterval, '定时器');
                clearInterval(pollInterval);
                formLoading.value = false;
            }
        }, 600000);
    };

    // 获取上传文件
    const getUploadFile = async (val, type) => {
        console.log('val', val);
        if (type == 'weatherStationImageFile') {
            let result = cloneDeep([val]);
            result.forEach((item, index) => {
                getObsImgPath2(item, index, 'weather');
            });
            formRef.value.validateFields([type]);
            return false;
        }
        if (type == 'weatherStationFile') {
            // 校验文件，联调接口
            let result = await checkWeatherFile(val);
            formState.value[type] = [val];
            if (!result.data) {
                formState.value[type][0]['isPassed'] = result.data ? `${result.data}` : 'false';
                formState.value[type][0]['msg'] = `${result.msg}` || '文件校验失败';
            } else {
                weatherStationFileIsPass.value = true;
            }
            weatherStationFileRef.value.updateFileData(formState.value[type]);
            formRef.value.validateFields([type]);

            // console.log(formState.value[type],'--校验文件---',result);
            return false;
        }
        // 地形图需要请求gis解析，返回我想要的数据
        if (type == 'topographicMapFile') {
            console.log('进来', val);
            // 拿到地形图线上链接给gis去解析
            ossUpload.getFileUrl(decodeURIComponent(val.filePath)).then((path) => {
                formLoading.value = true;
                loadingTip.value = '地形图文件解析中，请勿关闭页面'
                // const params = {
                //         dwgUrl: path,
                //         epsgCode: degree3EPSG.value,
                //         fileTif: 0,
                //         demResolution: 30,
                //         projectId: sessionStorage.getItem('projectID'),
                //         regions: areaPoints.value,
                //     }
                //     console.log(params, '所有的参数');
                //     return;
                // 需要把场区数据格式处理成数字格式
                if (areaPoints.value.length > 0) {
                    areaPoints.value = areaPoints.value.map((item) => {
                        item.regionCode = item.regionCode * 1;
                        item.coordinates = item.coordinates.map((item) => {
                            return {
                                longitude: item['longitude'] * 1,
                                latitude: item['latitude'] * 1,
                            }
                        });
                        return item;
                    });
                }
                axios
                    .post('/gisApi/whln-cad-service/map/extract', {
                        dwgUrl: path,
                        epsgCode: degree3EPSG.value,
                        fillTif: 0,
                        demResolution: 30,
                        projectId: sessionStorage.getItem('projectID'),
                        regions: areaPoints.value,
                    })
                    .then((res) => {
                        console.log('res', res);
                        if (res.data.code == 200) {
                            // 解析任务已经创建开始轮询查看状态
                            res.data.data.taskId && getTaskStatus(res.data.data.taskId);
                        } else {
                            formLoading.value = false;
                            message.error(res.data.message);
                        }
                    }).catch((err) => {
                        formLoading.value = false;
                        message.error(err);
                    });
            });
        }
        formState.value[type] = [val];
        formRef.value.validateFields([type]);
    };
    // 验证变电站位置经纬度（渲染到地图）
    const checkStationLngLat = async () => {
        if (formState.value.accessSubstationLng && formState.value.accessSubstationLat) {
            const res = await formatLatLng(
                [
                    {
                        lng: formState.value.accessSubstationLng,
                        lat: formState.value.accessSubstationLat,
                    },
                ],
                'lng',
                'lat',
            );
            console.log(res);
            res.length &&
                eventBus.emit('uploadSubStation', [
                    { longitude: res[0]['lng'], latitude: res[0]['lat'] },
                ]);
        } else {
            eventBus.emit('uploadSubStation', []);
        }
    };
    // 校验测风塔文件
    const checkWindTowerFileIsPass = async () => {
        let result = false;
        try {
            let params = {
                capacityMode: 1,
                currentProjectCapacity: sessionStorage.getItem('currentProjectCapacity'),
                coordinateList: fieldFanDataStore.pointData,
                cftPointList: pointList.value,
                projectId: sessionStorage.getItem('projectID'),
            };
            let res = await checkRadius(params);
            if (res.code == 200) {
                if (res.data && res.data.length > 0) {
                    // 根据数组里面的下标值，拼接字符串
                    res.data.forEach((item, index) => {
                        formState.value.anemometerTowerFile[item]['msg'] =
                            '该塔位置导致场区计算面积超过系统计算阈值，请删除或联系客服处理';
                    });
                    anemometerTowerFileRef.value.recordData(formState.value.anemometerTowerFile);
                    Modal.warning({
                        title: '温馨提示',
                        content: h('div', { class: 'modal-content-div' }, [
                            h(
                                'p',
                                `存在测风塔位置偏离场区过远，导致场区计算面积超过系统计算阈值，请删除该塔或联系客服处理`,
                            ),
                            h('p', { class: 'modal-content-desc' }),
                            h('p', { class: 'modal-content-desc' }, `平台客服：155-6259-8617`),
                        ]),
                        okText: '去查看测风塔',
                        onOk: () => {
                            anemometerTowerFileRef.value.scrollToSpecificItem(res.data[0]);
                        },
                    });
                    return result;
                } else {
                    return (result = true);
                }
            } else {
                message.error(res.msg);
                return (result = false);
            }
        } catch (err) {
            return (result = false);
        }
    };
    // 校验中尺度文件
    const checkMesoscaleFileIsPass = async () => {
        let result = false;
        console.log('进入校验事件');
        try {
            let params = {
                capacityMode: 1,
                currentProjectCapacity: sessionStorage.getItem('currentProjectCapacity'),
                coordinateList: fieldFanDataStore.pointData,
                mesoscalePoint: mesoscalePoint.value,
                projectId: sessionStorage.getItem('projectID'),
            };

            // 校验降尺度风速数据
            const eachHeightSpeedData = mesoscalePointFileRef.value.getData();
            if (!formState.value.mesoscalePointFile.length) {
                formState.value.mesoscalePointFile[0]['msg'] = '请上传中尺度文件';
                message.error('请上传中尺度文件');
                return false;
            }
            if (!eachHeightSpeedData) {
            //     formState.value.mesoscalePointFile[0]['msg'] = '请至少完整填写3个降尺度风速数据';
            //     mesoscalePointFileRef.value.recordData(formState.value.mesoscalePointFile);
            //     message.error('请至少完整填写3个降尺度风速数据');
                formState.value.eachHeightSpeed = [];
                return false;
            } else {
                formState.value.eachHeightSpeed = eachHeightSpeedData;
            }
            console.log(mesoscalePoint.value, '中尺度点位数据');
            console.log(fieldFanDataStore.pointData, '场区点位数据');
            console.log(pointList.value, '测风塔点位数据');
            const mesoscaleData = JSON.parse(JSON.stringify(mesoscalePoint.value[0]));
            delete mesoscaleData.alt;
            mesoscaleData.latitude = parseFloat(mesoscaleData.latitude);
            mesoscaleData.longitude = parseFloat(mesoscaleData.longitude);
            const rew = await checkMesoscaleAndWindTowerAndRegion({
                towerPoints: pointList.value,
                mesoscalePoint: mesoscaleData,
                regionPoints: fieldFanDataStore.pointData,
            });
            if (rew.code !== 200) {
                formState.value.mesoscalePointFile[0]['msg'] = rew.msg;
                message.error(rew.msg);
                mesoscalePointFileRef.value.recordData(formState.value.mesoscalePointFile);
                return false;
            }
            console.log(rew, '结果数据');
            return true;
        } catch (err) {
            return (result = false);
        }
    };
    // 校验表单数据
    const validateForm = async () => {
        let flag = false;
        return formRef.value
            .validate()
            .then(async () => {
                if (!formState.value.isAnemometerTowerData && !formState.value.isMesoscaleData) {
                    flag = true;
                }
                if (formState.value.isAnemometerTowerData == 1) {
                    let result = await checkWindTowerFileIsPass();
                    result ? (flag = true) : (flag = false);
                }
                if (formState.value.isMesoscaleFile == 1) {
                    console.log('中尺度校验');
                    let result = await checkMesoscaleFileIsPass();
                    result ? (flag = true) : (flag = false);
                }

                return flag;
            })
            .catch((error) => {
                // formRef.value.scrollToField(error.errorFields[0].name); // 滚动到对应字段位置
                console.log('error', error);
                setTimeout(() => {
                    const errorDiv = document.getElementsByClassName('ant-form-item-explain-error');
                    errorDiv.length &&
                        errorDiv[0].scrollIntoView({ behavior: 'smooth', block: 'center' });
                }, 20);
                return (flag = false);
            });
    };
    // 获取地形图数据
    const getTerrainDataInfo = (datas) => {
        if (!datas) {
            // 获取父级页面地形图数据解析内容
            emit('getTopographicRenderingData');
        } else {
            datas.length && datas.forEach(data => {
                data['fileType'] = topographicType[data['fileType']]['fileType'] || 5;
                delete data['shpData'];
            })
            console.log(datas, '能不能获取到呢？');
            return datas;
        }
    }
    // 保存数据
    const submitFormData = (data, type) => {
        formLoading.value = true;
        loadingTip.value = '';
        saveFormData(data)
            .then((res) => {
                formLoading.value = false;
                if (res.code === 200) {
                    message.success('保存成功');
                    if (type === 'next') {
                        eventBus.emit('validateStep', 3);
                    } else {
                        gtag('event', 'save_draft', {
                            user_info_id: sessionStorage.getItem('userId'),
                            project_info_id: sessionStorage.getItem('projectID'),
                        });
                        router.push({
                            path: router.currentRoute.value.fullPath,
                            query: {
                                type: 'draft',
                            },
                        });
                    }
                } else {
                    if (res.code == 409) {
                        Modal.warning({
                            title: '温馨提示',
                            content: h('div', { class: 'modal-content-div' }, [
                                h('p', res.msg),
                                h('p', { class: 'modal-content-desc' }),
                                h('p', { class: 'modal-content-desc' }, `平台客服：155-6259-8617`),
                            ]),
                            okText: '我知道了',
                            onOk: () => {
                                console.log('关闭，并回到第一步！');
                            },
                        });
                    }
                    message.error(res.msg);
                }
            })
            .catch((err) => {
                formLoading.value = false;
            });
    };
    // 更新接口
    const updateFormDataSubmit = (data, type) => {
        formLoading.value = true;
        loadingTip.value = '';
        updateFormData(data).then((res) => {
            formLoading.value = false;
            if (res.code === 200) {
                message.success('更新成功');
                if (type === 'next') {
                    eventBus.emit('validateStep', 3);
                }
            } else {
                message.error(res.msg);
            }
        }).catch(error => {
            formLoading.value = false;
        });
    };

    const transformObjToString = (obj) => {
        let newObj = {};
        for (let key in obj) {
            if (waitHandle.includes(key)) {
                newObj[key] = JSON.stringify(obj[key]);
            } else {
                newObj[key] = obj[key];
            }
        }
        delete newObj.weatherStationImageFile;
        delete newObj.accessSubstationLat;
        delete newObj.accessSubstationLng;
        return newObj;
    };
    // 获取项目详情
    const getProjectInfo = async () => {
        let id = sessionStorage.getItem('projectID');
        let result = await selectProjectInfoById({ id });
        if (result.code === 200) {
            console.log(result.data);
            pointList.value = result.data.cftPointList ? JSON.parse(result.data.cftPointList) : [];
            mesoscalePoint.value = result.data.mesoscalePoint
                ? [JSON.parse(result.data.mesoscalePoint)]
                : [];
            eventBus.emit('uploadTower', pointList.value);
            eventBus.emit('uploadTower1', mesoscalePoint.value);
            let {
                substationRatedVoltage,
                isAnemometerTowerData,
                isGeologicalSurveyReport,
                geologicalReportType,
                isTopographicMap,
                isSystemReport,
                accessSubstationName,
                isWeatherStationData,
                isEiaReport,
                isWaterConservationReport,
                id,
                isAvoidAreasData,
                isCanDeployableAreaData,
                cableLayingMethod,
                iceThickness,
                dirtyLevel,
                sendOutUnitPrice,
                sendOutType,
                landAcquisitionType,
                isMesoscaleFile,
                eachHeightSpeed,
            } = result.data;
            formState.value = {
                substationRatedVoltage: substationRatedVoltage,
                isAnemometerTowerData: isAnemometerTowerData || 0,
                isGeologicalSurveyReport: isGeologicalSurveyReport || 0,
                geologicalReportType: geologicalReportType || 1,
                isTopographicMap: isTopographicMap || 0,
                isSystemReport: isSystemReport || 0,
                accessSubstationName: accessSubstationName || '',
                isWeatherStationData: isWeatherStationData || 0,
                isEiaReport: isEiaReport || 0,
                isWaterConservationReport: isWaterConservationReport || 0,
                isAvoidAreasData: isAvoidAreasData || 0,
                isCanDeployableAreaData: isCanDeployableAreaData || 0,
                cableLayingMethod: cableLayingMethod || 0,
                iceThickness: iceThickness || 999,
                dirtyLevel: dirtyLevel || 0,
                id,
                sendOutUnitPrice: sendOutUnitPrice,
                sendOutType: sendOutType || 1,
                landAcquisitionType: landAcquisitionType || 0,
                isMesoscaleFile: isMesoscaleFile || 0, // 中尺度数据
            };
            degree3EPSG.value = result.data?.degree3EPSG
                ? result.data.degree3EPSG.match(/\d+/g)[0]
                : null;
            const regionsData =
                result.data && result.data?.coordinate ? JSON.parse(result.data.coordinate) : [];
            areaPoints.value = [];
            if (regionsData.length) {
                const regionObject = {};
                regionsData.forEach((ele) => {
                    if (!regionObject[ele['regionCode']]) {
                        regionObject[ele['regionCode']] = [];
                    }
                    regionObject[ele['regionCode']].push({
                        longitude: ele['longitude'],
                        latitude: ele['latitude'],
                    });
                });
                console.log('regionObject', regionObject);
                if (Object.keys(regionObject).length) {
                    // 代表有场区坐标数据
                    for (const key in regionObject) {
                        if (Object.hasOwnProperty.call(regionObject, key)) {
                            const element = regionObject[key];
                            areaPoints.value.push({
                                regionCode: key,
                                coordinates: element,
                            });
                        }
                    }
                }
            }

            // 没有额定电压，选取默认
            if (!formState.value.substationRatedVoltage) {
                setDefaultsubstationRatedVoltage();
            }
            // 没有送出工程单价，根据额定电压渲染默认值
            if (!formState.value.sendOutUnitPrice) {
                setDefaultSendOutUnitPrice(formState.value.substationRatedVoltage);
            }
            // 如果第一步本期规划有了更改，需要重新渲染默认额定电压和工程单价
            if (
                sessionStorage.getItem('oldCurrentProjectCapacity') &&
                sessionStorage.getItem('oldCurrentProjectCapacity') * 1 !==
                    sessionStorage.getItem('currentProjectCapacity') * 1
            ) {
                setDefaultsubstationRatedVoltage();
                console.log('进这里面了？');
                setDefaultSendOutUnitPrice(formState.value.substationRatedVoltage);
            }
            // formState.value.sendOutUnitPrice = sendOutUnitPrice || setDefaultSendOutUnitPrice(formState.value.substationRatedVoltage);
            for (let key in detailObj) {
                let dataKey = result.data.projectFileList?.filter((item) => item.fileType == key);
                let checkData = dataKey.map((item) => {
                    let { fileName, filePath, fileSuffix: suffix, id, uid, projectId } = item;
                    return {
                        fileName,
                        filePath,
                        suffix,
                        id,
                        uid,
                        projectId,
                    };
                });
                formState.value[detailObj[key]] = dataKey ? checkData : [];
            }
            console.log(formState.value);
            let points = result.data.accessSubstationPoints
                ? JSON.parse(result.data.accessSubstationPoints)
                : [];
            formState.value.accessSubstationLng = points?.length > 0 ? points[0] : '';
            formState.value.accessSubstationLat = points?.length > 1 ? points[1] : '';
            formState.value.anemometerTowerFile =
                formState.value.anemometerTowerFile.length > 0
                    ? JSON.parse(formState.value.anemometerTowerFile[0]['filePath'])
                    : [];
            console.log(formState.value.anemometerTowerFile);
            formState.value.weatherStationFile.length > 0
                ? (weatherStationFileIsPass.value = true)
                : (weatherStationFileIsPass.value = false);
            let result1 = cloneDeep(formState.value.weatherStationImageFile);
            result1 &&
                result1.forEach((item, index) => {
                    getObsImgPath2(item, index, 'weather');
                });
            let result2 = cloneDeep(formState.value.anemometerTowerFile);
            result2.forEach((item, index) => {
                if (item.children.length > 0) {
                    item.children.forEach((child, childIndex) => {
                        getObsImgPath2(child, index, childIndex, 'anemometerTowerFile');
                    });
                }
            });
            // 渲染测风塔数据
            if (formState.value.isAnemometerTowerData) {
                nextTick(() => {
                    anemometerTowerFileRef.value.recordData(formState.value.anemometerTowerFile);
                    anemometerTowerFileRef.value.recordPointList(
                        result.data.cftPointList ? JSON.parse(result.data.cftPointList) : [],
                    );
                });
            }
            // 渲染中尺度数据
            if (formState.value.isMesoscaleFile) {
                nextTick(() => {
                    mesoscalePointFileRef.value.recordData(formState.value.mesoscalePointFile);
                    mesoscalePointFileRef.value.recordPointList(
                        result.data.mesoscalePoint ? JSON.parse(result.data.mesoscalePoint) : [],
                    );
                    formState.value.eachHeightSpeed = result.data.eachHeightSpeed
                        ? JSON.parse(result.data.eachHeightSpeed)
                        : [];
                    setTimeout(() => {
                        console.log(mesoscalePointFileRef.value);
                        mesoscalePointFileRef.value.setData(
                            result.data.eachHeightSpeed
                                ? JSON.parse(result.data.eachHeightSpeed)
                                : [],
                        );
                        // mesoscalePointFileRef.value.mesoscaleListRef.value[0].mesoscaleListData =
                        //     result.data.eachHeightSpeed
                        //         ? JSON.parse(result.data.eachHeightSpeed)
                        //         : [];
                    }, 1000);
                });
            }
            formState.value.avoidAreasDataJson = result.data.avoidAreaFileGroupList
                ? result.data.avoidAreaFileGroupList
                : [];
            formState.value.canDeployableAreaDataJson = result.data.canDeployableAreaGroupList
                ? result.data.canDeployableAreaGroupList
                : [];
            isShowContentFn();
            // Todo 回显避让区域
            nextTick(() => {
                if (formState.value.isAvoidAreasData) {
                    avoidAreasReportRef.value.loadExistingData(formState.value.avoidAreasDataJson);
                }
                if (formState.value.isCanDeployableAreaData) {
                    distributedMachineAreaRef.value.loadExistingData(
                        formState.value.canDeployableAreaDataJson,
                    );
                }
                // 回显地质文件解析数据
                if (sessionStorage.getItem('topographicData')) {
                    console.log('拿到了数据')
                    emit('showTopographicRendering', {
                        isShow: true,
                        data: JSON.parse(sessionStorage.getItem('topographicData')),
                    });
                }
            });
            // console.log(pointList.value, '详情---', formState.value);
        }
    };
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
    // 进入第三步
    const nextThreetStep = useDebounceFn(async (type) => {
        let isEdit = route.query.type;
        let result = await validateForm();
        if (!result) return;
        formLoading.value = true;
        loadingTip.value = '';
        let checkweatherImg =
            formState.value.weatherStationImageFile &&
            formState.value.weatherStationImageFile.length > 0
                ? formState.value.weatherStationImageFile.map((item) => {
                      let pathDetail = extractOssPath(item.filePath);
                      return {
                          ...item,
                          filePath: pathDetail,
                          fileType: '12',
                      };
                  })
                : [];
        formState.value.weatherStationFile.forEach((item) => {
            item.fileType = '7';
        });
        // 如果存在变电站位置需要转换经纬度坐标
        let stationLocationData = [];
        if (formState.value.accessSubstationLat && formState.value.accessSubstationLng) {
            const res = await formatLatLng(
                [
                    {
                        lng: formState.value.accessSubstationLng,
                        lat: formState.value.accessSubstationLat,
                    },
                ],
                'lng',
                'lat',
            );
            stationLocationData = res;
        }
        let data = {
            ...transformObjToString(formState.value),
            accessSubstationPoints:
                formState.value.accessSubstationLat && formState.value.accessSubstationLng
                    ? JSON.stringify(
                          stationLocationData.length
                              ? [
                                    stationLocationData[0]['lng'] * 1,
                                    stationLocationData[0]['lat'] * 1,
                                ]
                              : [],
                      )
                    : '',
            step: 2,
            itemType: publicDataStore.createProjectMode,
            id: sessionStorage.getItem('projectID'),
            weatherStationFile:
                formState.value.isWeatherStationData == 1
                    ? JSON.stringify([formState.value.weatherStationFile[0]])
                    : '[]',
            weatherStationImageFile: JSON.stringify(checkweatherImg),
            obsPath: obsFilePath.value,
            cftPointList: JSON.stringify(pointList.value), // 测风塔数据坐标
            mesoscalePoint: JSON.stringify(
                mesoscalePoint.value.length ? mesoscalePoint.value[0] : [],
            ), // 中尺度数据坐标
            svg: formState.substationRatedVoltage == 10 ? 0 : 1, // 是否配置svg，10kV无，其他有
        };
        data.sendOutUnitPrice = data.sendOutUnitPrice * 1;
        console.log(data.anemometerTowerFile);
        let anemometerTowerFile = data.anemometerTowerFile.map((item) => {
            return {
                fileName: item.fileName,
                filePath: item.filePath,
                children: item?.children.map((child) => {
                    let pathDetail = extractOssPath(child, null, true);
                    console.log(pathDetail);
                    return pathDetail;
                }),
            };
        });
        data.anemometerTowerFile = JSON.stringify(anemometerTowerFile);
        let mesoscaleFile = data.mesoscalePointFile.map((item) => {
            return {
                fileName: item.fileName,
                filePath: item.filePath,
                fileSuffix: item.fileName.split('.')[item.fileName.split('.').length - 1],
            };
        });
        data.mesoscaleFilePath = JSON.stringify(mesoscaleFile[0]); // 第一版中尺度
        delete data.mesoscalePointFile;
        // data.eachHeightSpeed = JSON.stringify(formState.value.eachHeightSpeed);
        if (typeof formState.value.eachHeightSpeed == 'string') {
            formState.value.eachHeightSpeed = JSON.parse(formState.value.eachHeightSpeed);
        }
        if (formState.value.eachHeightSpeed?.length) {
            // 存在降尺度风速情况下，需要计算出风切变数据
            const alphaObj = generateWindProfile(formState.value.eachHeightSpeed);
            console.log(alphaObj);
            data.eachHeightSpeed = JSON.stringify(alphaObj.profile);
        } else {
            data.eachHeightSpeed = null;
        }
        // 关闭中尺度需要把相关字段置为空
        if (!formState.value.isMesoscaleFile) {
            data.mesoscaleFilePath = '';
            data.mesoscalePoint = null;
            data.eachHeightSpeed = null;
        }
        // console.log('避让区域', formState.value.avoidAreasDataJson);
        // console.log(data);
        // return false;
        // 避让区域
        const avoidAreasDataJson = changeDataFormat(
            formState.value.avoidAreasDataJson,
            'avoidAreasDataJson',
        );
        // 可布机区域
        const canDeployableAreaDataJson = changeDataFormat(
            formState.value.canDeployableAreaDataJson,
            'canDeployableAreaDataJson',
        );
        data.avoidAreasDataJson = JSON.stringify(avoidAreasDataJson);
        data.canDeployableAreaDataJson = JSON.stringify(canDeployableAreaDataJson);

        const submitEvent = async () => {
            // 存在地形图解析情况下，先判断用户是否已经确认解析结果
            let topographicCheckDataKey = true;
            if (formState.value.topographicMapFile.length) {
               console.log(props.topographicRenderingData);
               if (!props.topographicSureKey) {
                    message.warning('请确认地形图解析结果！');
                    formLoading.value = false;
                    return false;
               }
               if (props.topographicRenderingData.length) {
                const topographicData = JSON.parse(JSON.stringify(props.topographicRenderingData));
                topographicData.forEach(item => {
                    item.fileType = topographicType[item.fileType] ? topographicType[item.fileType].fileType : item.fileType;
                    delete item.shpData;
                })
                const result = await postTerrainData({
                    projectId: sessionStorage.getItem('projectID'),
                    shpFileDataJson: JSON.stringify(topographicData)
                })
                topographicCheckDataKey = result.code == 200;
                console.log(result, '提交给后端的shp数据')
               }  
            }
            if (!topographicCheckDataKey) {
                formLoading.value = false;
                // 没有验证通过需要拦截
                return false;
            }

            if (isEdit === 'edit') {
                data.projectId = sessionStorage.getItem('projectID');
                delete data.id;
            }
            console.log(formState.value.weatherStationFile, '提交数据', data);
            // return;
            if (type === 'next') {
                isEdit == 'edit'
                    ? updateFormDataSubmit(data, 'next')
                    : submitFormData(data, 'next');
            } else {
                submitFormData(data, 'draft');
            }
        };

        // 分散式存在变电站位置，需要验证直线距离
        if (
            stationLocationData.length &&
            publicDataStore.createProjectMode == PACKAGE_TYPE.distributedDefault
        ) {
            // 如果超过10km拦截，超过5km提示用户确认，小于5放行;如果有开关站数据先验证开关站，没有就验证风机数据
            // fieldFanDataStore.switchStationData 开关站数据对比
            // fieldFanDataStore.fanData 风机数据对比
            // 变电站数据格式单独处理
            console.log(stationLocationData, '变电站数据');
            if (fieldFanDataStore.switchStationData?.length || fieldFanDataStore.fanData?.length) {
                const checkResultData = await checkAccessAndBooster({
                    accessSubstationPoints: JSON.stringify([
                        stationLocationData[0]['lng'] * 1,
                        stationLocationData[0]['lat'] * 1,
                    ]),
                    projectId: sessionStorage.getItem('projectID'),
                });
                if (checkResultData.code == 200) {
                    submitEvent();
                } else if (checkResultData.code == 400) {
                    Modal.confirm({
                        title: '温馨提醒',
                        // icon: createVNode(ExclamationCircleOutlined),
                        content: createVNode(
                            'div',
                            {
                                style: '',
                            },
                            checkResultData.msg,
                        ),
                        cancelText: '再考虑下',
                        okText: '确定',
                        onOk() {
                            submitEvent();
                        },
                        onCancel() {
                            console.log('Cancel');
                        },
                    });
                }
            } else {
                // 只有接入站，功能放行
                submitEvent();
            }
        } else {
            // 没有接入站，功能放行
            submitEvent();
        }
    });
    // 获取变电站额定电压默认值
    const setDefaultsubstationRatedVoltage = async () => {
        if (sessionStorage.getItem('currentProjectCapacity')) {
            let value = 110;
            if (publicDataStore.createProjectMode == PACKAGE_TYPE.distributedDefault) {
                // 分散式
                if (currentProjectCapacity.value >= 5 && currentProjectCapacity.value < 12.5) {
                    value = 10;
                } else if (
                    currentProjectCapacity.value >= 12.5 &&
                    currentProjectCapacity.value <= 40
                ) {
                    value = 35;
                }
            } else if (publicDataStore.createProjectMode == PACKAGE_TYPE.default) {
                // 集中式
                if (currentProjectCapacity.value >= 30 && currentProjectCapacity.value < 140) {
                    value = 110;
                } else if (
                    currentProjectCapacity.value >= 140 &&
                    currentProjectCapacity.value <= 500
                ) {
                    value = 220;
                }
            } else if (publicDataStore.createProjectMode == PACKAGE_TYPE.baseDefault) {
                // 基地型
                value = 220;
            }
            formState.value.substationRatedVoltage = value;
        }
    };
    // 获取送出工程单价默认值
    const setDefaultSendOutUnitPrice = (substationRatedVoltage) => {
        switch (substationRatedVoltage) {
            case 110:
                // 110kv 默认 110
                formState.value.sendOutUnitPrice = 110;
                break;
            case 220:
                // 220kv 默认 220
                formState.value.sendOutUnitPrice = 220;
                break;
            case 35:
                // 35kv 默认 80
                if (formState.value.sendOutType == 1) {
                    // 架空线路 默认 80
                    formState.value.sendOutUnitPrice = 80;
                } else {
                    // 电缆铺设 默认 45
                    formState.value.sendOutUnitPrice = 45;
                }
                break;
            case 10:
                // 10kv 默认 15
                if (formState.value.sendOutType == 1) {
                    // 架空线路 默认 15
                    formState.value.sendOutUnitPrice = 15;
                } else {
                    // 电缆铺设 默认 35
                    formState.value.sendOutUnitPrice = 35;
                }
                break;
            default:
                break;
        }
    };
    watch(
        () => props.stepProps,
        async (val) => {
            if (val === 1) {
                obsFilePath.value = sessionStorage.getItem('obsFilePath');
                if (sessionStorage.getItem('currentProjectCapacity')) {
                    currentProjectCapacity.value = sessionStorage.getItem('currentProjectCapacity');
                    setTimeout(async () => {
                        if (!route.query.type) {
                            formState.value.sendOutType =
                                publicDataStore.createProjectMode !==
                                PACKAGE_TYPE.distributedDefault
                                    ? 1
                                    : 2;
                            // 集中式、基地型默认值给1，分散式默认值给2

                            await setDefaultsubstationRatedVoltage();
                            setDefaultSendOutUnitPrice(formState.value.substationRatedVoltage);
                        }
                    }, 500);
                }
                if (route.query.type) {
                    if (sessionStorage.getItem('stepCountBack')) {
                        sessionStorage.removeItem('stepCountBack');
                    }
                    getProjectInfo();
                } else {
                    // 用来获取坐标度带信息
                    let result = await selectProjectInfoById({
                        id: sessionStorage.getItem('projectID'),
                    });
                    console.log(result);
                    degree3EPSG.value = result.data?.degree3EPSG
                        ? result.data.degree3EPSG.match(/\d+/g)[0]
                        : null;
                    const regionsData =
                        result.data && result.data?.coordinate
                            ? JSON.parse(result.data.coordinate)
                            : [];
                    areaPoints.value = [];
                    if (regionsData.length) {
                        const regionObject = {};
                        regionsData.forEach((ele) => {
                            if (!regionObject[ele['regionCode']]) {
                                regionObject[ele['regionCode']] = [];
                            }
                            regionObject[ele['regionCode']].push({
                                longitude: ele['longitude'],
                                latitude: ele['latitude'],
                            });
                        });
                        console.log('regionObject', regionObject);
                        if (Object.keys(regionObject).length) {
                            // 代表有场区坐标数据
                            for (const key in regionObject) {
                                if (Object.hasOwnProperty.call(regionObject, key)) {
                                    const element = regionObject[key];
                                    areaPoints.value.push({
                                        regionCode: key,
                                        coordinates: element,
                                    });
                                }
                            }
                        }
                    }
                }
                console.log(fieldFanDataStore, '存储的风机场区数据');
            }
        },
        { immediate: true },
    );
    watch(
        () => formState.value.topographicMapFile,
        () => {
            console.log('地质文件', formState.value.topographicMapFile);
            if (formState.value.topographicMapFile.length == 0) {
                // 代表文件被清除
                emit('showTopographicRendering', {
                    isShow: false,
                    data: [],
                });
                eventBus.emit('uploadTopographic', []);
            }
        },
        {
            deep: true,
            immediate: true,
        },
    );
    const getObsImgPath2 = (path, index, childIndex, type) => {
        if (type == 'anemometerTowerFile') {
            // 测风塔
            if (path.includes('http')) {
                formState.value.anemometerTowerFile[index].children[childIndex] = path;
                return;
            }
            ossUpload
                .getFileUrl(decodeURIComponent(path), sessionStorage.getItem('obsFilePath') || '')
                .then((res) => {
                    formState.value.anemometerTowerFile[index].children[childIndex] = res;
                });
        } else {
            // 气象站图片
            if (path.filePath.includes('http')) {
                formState.value.weatherStationImageFile[index] = {
                    fileName: path.fileName,
                    filePath: path.filePath,
                    suffix: path.suffix || path.fileSuffix,
                };
                return;
            }
            ossUpload
                .getFileUrl(
                    decodeURIComponent(path.filePath),
                    sessionStorage.getItem('obsFilePath') || '',
                )
                .then((res) => {
                    formState.value.weatherStationImageFile[index] = {
                        fileName: path.fileName,
                        filePath: res,
                        suffix: path.suffix || path.fileSuffix,
                    };
                });
        }
    };
    const downTemplate = () => {
        window.open(templatePath['weather']);
    };
    const downMesoscaleTemplate = () => {
        window.open(templatePath['windMesoscale']);
    };
    // 检测本期容量临界逻辑
    const checkCurrentProjectCapacity = (val) => {
        let maxCurrentProjectCapacity = 200;
        if (publicDataStore.createProjectMode == PACKAGE_TYPE.baseDefault) {
            maxCurrentProjectCapacity = 200;
        }
        const logicObj = {
            110: {
                msg: '110kV',
                logic:
                    currentProjectCapacity.value >= 30 &&
                    currentProjectCapacity.value <= maxCurrentProjectCapacity, // 110kv逻辑
            },
            220: {
                msg: '220kV',
                logic: currentProjectCapacity.value >= 50 && currentProjectCapacity.value <= 500, // 220kv逻辑
            },
            35: {
                msg: '35kV',
                logic: currentProjectCapacity.value >= 5 && currentProjectCapacity.value <= 40, // 35kv逻辑
            },
            10: {
                msg: '10kV',
                logic: currentProjectCapacity.value >= 5 && currentProjectCapacity.value < 12.5, // 10kv逻辑
            },
        };
        if (!logicObj[val.target.value]['logic']) {
            Modal.warning({
                title: '温馨提示',
                content: h('div', { class: 'modal-content-div' }, [
                    h(
                        'p',
                        `目前系统${logicObj[val.target.value]['msg']}暂不支持本期规划${
                            currentProjectCapacity.value
                        }MW方案，如有问题可联系平台客服处理`,
                    ),
                    h('p', { class: 'modal-content-desc' }, `平台客服：155-6259-8617`),
                ]),
                okText: '知道了',
                onOk: () => {
                    setDefaultsubstationRatedVoltage();
                    setDefaultSendOutUnitPrice(formState.value.substationRatedVoltage);
                },
            });
            return false;
        }
        console.log(currentProjectCapacity.value);
        setDefaultSendOutUnitPrice(val.target.value);
        formRef.value.validateFields(['sendOutUnitPrice']);
    };
    // 删除文件之后
    const changeWeatherImgShow = () => {
        weatherStationFileIsPass.value = false;
        formState.value.weatherStationImageFile = [];
        formRef.value.validateFields(['weatherStationFile']);
    };
    // 校验气象文件
    const checkWeatherFile = async (val) => {
        weatherStationFileIsPass.value = false;
        try {
            let params = {
                objectKey: val.filePath,
            };
            let res = await checkClimateFile(params);
            return res;
        } catch (err) {}
    };
    // 获取避让区域数据
    const getCheckAvoidData = (val, type) => {
        formState.value[type] = val;
        if (val.length.length) {
            formRef.value.validateFields([type]);
        }
        console.log('获取避让区域', val);
    };
    // 转换避让区域与可布机风机区域
    const changeDataFormat = (data, type) => {
        let result = [];
        if (!data.length > 0) {
            return result;
        }
        result = formState.value[type].map((item) => {
            return {
                fileName: item.baseName,
                files: item.files.map((m) => {
                    return {
                        fileName: m.file.name,
                        filePath: m.filePath,
                        fileSuffix: m.ext,
                    };
                }),
            };
        });
        return result;
    };
    // 判断内容是否为空，显示 showContent
    const isShowContentFn = () => {
        let result;
        let flagArr = [
            'isCanDeployableAreaData',
            'isAvoidAreasData',
            'isEiaReport',
            'isWaterConservationReport',
            'isMesoscaleFile',
        ];
        result = flagArr.find((element) => {
            return formState.value[element] == 1;
        });
        showContent.value = result ? true : false;
    };
    onMounted(() => {
        if (sessionStorage.getItem('customerInfo')) {
            customInfos.value = JSON.parse(sessionStorage.getItem('customerInfo'));
        }
    });
    defineExpose({
        getTerrainDataInfo
    })
</script>

<style scoped lang="scss">
    @import './second.scss';
    .loading-template {
        position: fixed;
        z-index: 99999;
        display: flex;
        flex-direction:column;
        justify-content: center;
        align-items: center;
        top: 0;
        bottom: 0;
        right: 0;
        left: 0;
        padding-top: 80px;
        background: rgba(255,255,255,0.8);
        p {
            margin: 24px;
        }
    }
</style>
