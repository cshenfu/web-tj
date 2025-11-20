<template>
    <div class="add-wind-device">
        <div class="decive-detail-bread"><span @click="goBack">风机设备</span> > {{route.query.type ? '设备编辑' : '新增设备'}}</div>
        <h4 class="content-title">
            <img src="@/assets/img/detail-title.png" alt="" />
            基本信息
        </h4>
        <a-form
            ref="windDeviceForm"
            :model="formState"
            name="windDeviceForm"
            :label-col="{ span: 6 }"
            :wrapper-col="{ span: 16 }"
            autocomplete="off"
        >
            <a-row :gutter="24">
                <a-col :span="8">
                    <a-form-item
                        label="风机名称"
                        name="deviceModel"
                        :rules="[{ required: true, message: '请输入风机名称' }]"
                    >
                        <a-input
                            v-model:value="formState.deviceModel"
                            placeholder="请输入风机名称"
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="8">
                    <a-form-item
                        label="制造商"
                        name="manufacturer"
                        :rules="[{ required: true, message: '请输入制造商' }]"
                    >
                        <a-input v-model:value="formState.manufacturer" placeholder="请输入制造商">
                        </a-input>
                    </a-form-item>
                </a-col>
                <a-col :span="8">
                    <a-form-item
                        label="额定功率"
                        name="ratedPower"
                        :rules="[{ required: true, message: '请输入额定功率' }]"
                    >
                        <a-input-number
                            style="width: 100%"
                            v-model:value="formState.ratedPower"
                            placeholder="请输入"
                            :precision="0"
                            addon-after="kW"
                        >
                        </a-input-number>
                    </a-form-item>
                </a-col>
            </a-row>

            <a-row :gutter="24">
                <a-col :span="8">
                    <a-form-item
                        label="IEC等级"
                        name="authLevel"
                        :rules="[{ required: true, message: '请选择IEC等级' }]"
                    >
                        <a-select
                            v-model:value="formState.authLevel"
                            placeholder="请选择"
                            :options="ICEOPTIONS"
                            :getPopupContainer="(trigger) => trigger.parentNode"
                        >
                        </a-select>
                    </a-form-item>
                </a-col>
                <a-col :span="8">
                    <a-form-item
                        label="叶轮直径"
                        name="wheelDiameter"
                        :rules="[{ required: true, message: '请输入叶轮直径' }]"
                    >
                        <a-input-number
                            v-model:value="formState.wheelDiameter"
                            placeholder="请输入"
                            style="width: 100%"
                            addon-after="m"
                        />
                    </a-form-item>
                </a-col>
                <a-col :span="8">
                    <a-form-item
                        label="风机类型"
                        name="deviceType"
                        :rules="[{ required: true, message: '请选择风机类型' }]"
                    >
                        <a-select
                            v-model:value="formState.deviceType"
                            placeholder="请选择"
                            :options="GENERATOR_TYPE"
                            :getPopupContainer="(trigger) => trigger.parentNode"
                        >
                        </a-select>
                    </a-form-item>
                </a-col>
                <a-col :span="8">
                    <a-form-item
                        label="功率调节"
                        name="powerType"
                        :rules="[{ required: true, message: '请选择功率调节' }]"
                    >
                        <a-select
                            v-model:value="formState.powerType"
                            placeholder="请选择"
                            :options="POWER_REGULATION"
                            :getPopupContainer="(trigger) => trigger.parentNode"
                        >
                        </a-select>
                    </a-form-item>
                </a-col>
                <a-col :span="8">
                    <a-form-item
                        label="额定电压"
                        name="ratedVoltage"
                        :rules="[{ required: true, message: '请选择额定电压' }]"
                    >
                        <a-input-number
                            style="width: 100%"
                            :min="100"
                            :max="10000"
                            v-model:value="formState.ratedVoltage"
                            placeholder="请输入"
                            addon-after="V"
                        >
                        </a-input-number>
                    </a-form-item>
                </a-col>

                <a-col :span="8">
                    <a-form-item
                        label="额定频率"
                        name="ratedFrequency"
                        :rules="[{ required: true, message: '请输入额定频率' }]"
                    >
                        <a-input-number
                            style="width: 100%"
                            v-model:value="formState.ratedFrequency"
                            placeholder="请输入"
                            addon-after="Hz"
                        >
                        </a-input-number>
                    </a-form-item>
                </a-col>
            </a-row>

            <a-row :gutter="24" v-show="showMoreKey">
                <a-col :span="8">
                    <a-form-item
                        label="安全风速"
                        name="safeWindSpeed"
                        :rules="[{ required: false, message: '请输入安全风速' }]"
                    >
                        <a-input-number
                            style="width: 100%"
                            v-model:value="formState.safeWindSpeed"
                            placeholder="请输入安全风速"
                            addon-after="m/s"
                        >
                        </a-input-number>
                    </a-form-item>
                </a-col>
                <a-col :span="8">
                    <a-form-item label="生存环境温度" class="temperature-item">
                        <div
                            class="range-number-cont"
                            :class="
                                survivalTempState.isError
                                    ? 'error'
                                    : survivalTempState.isActive
                                      ? 'active'
                                      : 'unActive'
                            "
                        >
                            <div class="range-number-input">
                                <a-input-number
                                    style="width: 100%; height: 34px"
                                    @mouseover="() => mouseover('survival')"
                                    @mouseout="() => mouseout('survival')"
                                    @focus="() => focus('survival')"
                                    @blur="() => blur('survival')"
                                    :controls="false"
                                    placeholder="最小值"
                                    :min="0"
                                    v-model:value="formState.minLiveEnvTemperature"
                                ></a-input-number>
                            </div>
                            <span class="custom-icon">~</span>
                            <div class="range-number-input range-number-input-last">
                                <a-input-number
                                    style="width: 100%; height: 34px"
                                    @mouseover="() => mouseover('survival')"
                                    @mouseout="() => mouseout('survival')"
                                    @focus="() => focus('survival')"
                                    @blur="() => blur('survival')"
                                    :controls="false"
                                    placeholder="最大值"
                                    v-model:value="formState.maxLiveEnvTemperature"
                                ></a-input-number>
                                <span class="custom-unit">°C</span>
                            </div>
                        </div>
                    </a-form-item>
                </a-col>
                <a-col :span="8">
                    <a-form-item label="运行环境温度" class="temperature-item">
                        <div
                            class="range-number-cont"
                            :class="
                                operatingTempState.isError
                                    ? 'error'
                                    : operatingTempState.isActive
                                      ? 'active'
                                      : 'unActive'
                            "
                        >
                            <div class="range-number-input">
                                <a-input-number
                                    style="width: 100%; height: 34px"
                                    @mouseover="() => mouseover('operating')"
                                    @mouseout="() => mouseout('operating')"
                                    @focus="() => focus('operating')"
                                    @blur="() => blur('operating')"
                                    :controls="false"
                                    placeholder="最小值"
                                    :min="0"
                                    v-model:value="formState.minOperateTemperature"
                                ></a-input-number>
                            </div>
                            <span class="custom-icon">~</span>
                            <div class="range-number-input range-number-input-last">
                                <a-input-number
                                    style="width: 100%; height: 34px"
                                    @mouseover="() => mouseover('operating')"
                                    @mouseout="() => mouseout('operating')"
                                    @focus="() => focus('operating')"
                                    @blur="() => blur('operating')"
                                    :controls="false"
                                    placeholder="最大值"
                                    v-model:value="formState.maxOperateTemperature"
                                ></a-input-number>
                                <span class="custom-unit">°C</span>
                            </div>
                        </div>
                    </a-form-item>
                </a-col>
            </a-row>
            <a-row :gutter="24">
                <a-col :span="8">
                    <a-form-item
                        label="发电机额定功率"
                        name="ratedPowerOfGenerator"
                        :rules="[
                            {
                                required: false,
                                trigger: 'blur',
                            },
                        ]"
                    >
                        <a-input-number
                            style="width: 100%"
                            v-model:value="formState.ratedPowerOfGenerator"
                            placeholder="请输入"
                            addon-after="kW"
                            @blur="() => blurCheckRatedPower()"
                        >
                        </a-input-number>
                    </a-form-item>
                </a-col>
                <a-col :span="8">
                    <a-form-item
                        label="空气密度"
                        name="airDensity"
                        :rules="[
                            {
                                required: true,
                                trigger: 'blur',
                            },
                        ]"
                    >
                        <a-input-number
                            style="width: 100%"
                            v-model:value="formState.airDensity"
                            placeholder="请输入"
                            :min="0.5"
                            :max="1.3"
                            :precision="3"
                            addon-after="kg/m³"
                        >
                        </a-input-number>
                    </a-form-item>
                </a-col>
            </a-row>
            <a-row>
                <a-col :span="6">
                    <div class="show-more" @click="showMoreKey = !showMoreKey">
                        <span>{{ !showMoreKey ? '高级参数设置' : '收起' }}</span>
                        <iconpark-icon
                            :size="10"
                            :class="showMoreKey ? 'retract-icon' : ''"
                            name="shuangjiantoushouqi"
                        ></iconpark-icon>
                    </div>
                </a-col>
            </a-row>
        </a-form>
        <h4 class="content-title content-title-self">
            <img src="@/assets/img/detail-title.png" alt="" />
            <span>功率曲线&推力系数</span>
            <p class="content-title-icon-content">
                <span
                    class="icon-bg"
                    :class="isColumnOrVertical == 'vertical' ? 'columnActive' : ''"
                >
                    <iconpark-icon
                        name="zongxiang"
                        class="content-title-icon"
                        @click="changeColumn('vertical')"
                    ></iconpark-icon>
                </span>
                <span
                    class="icon-bg second-bg"
                    :class="isColumnOrVertical == 'column' ? 'columnActive' : ''"
                >
                    <iconpark-icon
                        name="hengxiang"
                        class="content-title-icon"
                        @click="changeColumn('column')"
                    ></iconpark-icon>
                </span>
            </p>
        </h4>
        <!-- 竖向表格实现 -->
        <power-curve ref="powerCurveRef" :isChangeColumn="isColumnOrVertical"></power-curve>
        <!--  风机相关重量-->
        <div class="add-wind-weight">
            <h4 class="content-title">
                <img src="@/assets/img/detail-title.png" alt="" />
                风机相关重量
            </h4>
            <wind-weight
                :desc="'第1节为塔筒最顶端，依次往下类推'"
                :columns="WIND_WEIGHT"
                windType="weight"
                ref="windWeightRef"
            ></wind-weight>
        </div>
        <!--  塔筒荷载-->
        <div class="add-wind-weight">
            <h4 class="content-title">
                <img src="@/assets/img/detail-title.png" alt="" />
                塔筒荷载
            </h4>
            <wind-weight :columns="LOAD_COLUMN" windType="load" ref="loadColumnRef"></wind-weight>
        </div>
        <a-row>
            <a-col :span="24" style="text-align: center">
                <a-form-item :wrapper-col="{ span: 24 }">
                    <a-space>
                        <a-button @click="goBack">取消</a-button>
                        <a-button type="primary" @click="onFinish">保存</a-button>
                    </a-space>
                </a-form-item>
            </a-col>
        </a-row>
    </div>
</template>

<script setup>
    import { ref, reactive, onMounted, onBeforeUnmount, onUnmounted } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import { message } from 'ant-design-vue';
    import WindWeight from './components/WindWeight.vue';
    import {
        WIND_WEIGHT,
        LOAD_COLUMN,
        POWER_REGULATION,
        GENERATOR_TYPE,
        LOAD_TYPE_MAP,
        ICEOPTIONS,
    } from './windDevice';
    import PowerCurve from './components/PowerCurve.vue';
    import {
        createWindDevice,
        getWindDeviceDetail,
        updateWindDevice,
    } from '@/api/modules/wind/windDevice';

    const route = useRoute();
    const router = useRouter();
    // 校验密度
    const validateAirDensity = (rule, value, callback) => {
        if (value === null || value === undefined || value === '') {
            return Promise.reject('请输入空气密度');
        }

        const num = Number(value);
        if (isNaN(num)) {
            return Promise.reject('必须为有效数字');
        }

        if (num < 0.5 || num > 1.3) {
            return Promise.reject('超出正常值0.5～1.3范围');
        } else {
            return Promise.resolve();
        }
    };
    const survivalTempState = reactive({
        isActive: false,
        isError: false,
        isFocus: false,
    });

    const operatingTempState = reactive({
        isActive: false,
        isError: false,
        isFocus: false,
    });

    const mouseover = (type) => {
        if (type === 'survival') {
            survivalTempState.isActive = true;
        } else {
            operatingTempState.isActive = true;
        }
    };

    const mouseout = (type) => {
        if (type === 'survival') {
            survivalTempState.isActive = survivalTempState.isFocus;
        } else {
            operatingTempState.isActive = operatingTempState.isFocus;
        }
    };

    const focus = (type) => {
        if (type === 'survival') {
            survivalTempState.isActive = true;
            survivalTempState.isFocus = true;
        } else {
            operatingTempState.isActive = true;
            operatingTempState.isFocus = true;
        }
    };

    const blur = (type) => {
        if (type === 'survival') {
            survivalTempState.isActive = false;
            survivalTempState.isFocus = false;
        } else {
            operatingTempState.isActive = false;
            operatingTempState.isFocus = false;
        }
    };
    // 要求发电机额定功率要大于等于额定功率
    const blurCheckRatedPower = () => {
        if (formState.value.ratedPowerOfGenerator && formState.value.ratedPower && formState.value.ratedPowerOfGenerator < formState.value.ratedPower) {
            formState.value.ratedPowerOfGenerator = formState.value.ratedPower;
        }
    }
    // 是否显示高级参数
    let showMoreKey = ref(false);
    const windDeviceForm = ref(null);
    // 表单数据
    const formState = ref({
        deviceModel: '',
        manufacturer: '',
        ratedPower: '',
        authLevel: undefined,
        wheelDiameter: undefined,
        deviceType: undefined,
        powerType: undefined,
        ratedVoltage: undefined,
        ratedFrequency: 50,
        safeWindSpeed: 50,
        minLiveEnvTemperature: -40,
        maxLiveEnvTemperature: 50,
        minOperateTemperature: -30,
        maxOperateTemperature: 40,
        ratedPowerOfGenerator: null, // 发电机额定功率
        airDensity: '', //空气密度
    });
    // 功率曲线
    const powerCurveRef = ref(null);
    // 风机重量
    const windWeightRef = ref(null);
    // 塔筒载荷
    const loadColumnRef = ref(null);

    const isColumnOrVertical = ref('vertical');
    // 表单提交成功
    const onFinish = async (values) => {
        let flag = await checkDataRequried();
        if (flag) {
            let powerThrustCurveList = powerCurveRef.value.dynamicColumns.map((m) => {
                return {
                    ...convertValuesToNumbers(m),
                };
            });
            let towerBarrelList = windWeightRef.value.formState.map((m, pIndex) => {
                return {
                    hubHeight: m.hubHeight,
                    dataInfo: m.dataInfo.map((n, index) => {
                        return {
                            ...convertValuesToNumbers(n, ['weight','material','tmm']),
                            barrelSeq: index,
                        };
                    }),
                };
            });
            let towerBottomLoadList = loadColumnRef.value.formState.map((m, pIndex) => {
                return {
                    hubHeight: m.hubHeight,
                    dataInfo: m.dataInfo.map((n, index) => {
                        return {
                            ...convertValuesToNumbers(n),
                            towerLoadType: LOAD_TYPE_MAP[n.towerLoadType],
                        };
                    }),
                };
            });
            try {
                let data = {
                    ...formState.value,
                    ...powerCurveRef.value.formStateSpeed,
                    powerThrustCurveList,
                    towerBarrelList:
                        towerBarrelList && towerBarrelList[0]?.dataInfo.length > 0
                            ? towerBarrelList
                            : [],
                    towerBottomLoadList:
                        towerBottomLoadList && towerBottomLoadList[0]?.dataInfo.length > 0
                            ? towerBottomLoadList
                            : [],
                };
                console.log('data', data);
                // return false;
                let res = !route.query.id
                    ? await createWindDevice(data)
                    : await updateWindDevice(data);
                let msg = route.query.id ? '更新设备成功' : '新增设备成功';
                if (res.code == 200 && res.data) {
                    message.success(msg);
                    router.push({
                        path: '/windDevice',
                    });
                } else {
                    message.warn(res.msg);
                }
            } catch (err) {
                console.log('报错', err);
            }
        }
    };
    // 校验数据
    const checkDataRequried = async () => {
        try {
            // 并行校验表单和功率曲线
            const [formValid, curveValid, windWeightValid, loadColumnValid] = await Promise.all([
                windDeviceForm.value.validateFields(),
                powerCurveRef.value.checkDataRequried(),
                windWeightRef.value.validateFormState(),
                loadColumnRef.value.validateFormState(),
            ]);
            const result =
                formValid &&
                !curveValid.errors.length &&
                !curveValid.visible &&
                !windWeightValid.length &&
                !loadColumnValid.length;

            return result;
        } catch (error) {
            console.error('全局验证异常:', error);
            return false;
        }
    };
    const convertValuesToNumbers = (obj, preservedKeys = []) => {
        const numericObj = {};

        Object.keys(obj).forEach((key) => {
            // 特殊字段保留原始类型
            if (preservedKeys.includes(key)) {
                const customKey = {
                    'weight': null,
                    'material': 'Q355',
                    'tmm': 33
                }
                numericObj[key] = obj[key] ? (key == 'weight' ? Number(obj[key]) : obj[key]) : customKey[key];
            }
            // 其他字段转换数字
            else {
                numericObj[key] = isNaN(obj[key]) ? obj[key] : Number(obj[key]);
            }
        });

        return numericObj;
    };

    // 返回上一页
    const goBack = () => {
        router.back();
    };
    const changeColumn = (val) => {
        isColumnOrVertical.value = val;
    };
    const fileData = ref('');
    // 编辑初始化表单数据
    const getDetailData = async () => {
        try {
            const res = await getWindDeviceDetail(route.query.id);
            if (res.code === 200 && res.data) {
                // 基础字段映射
                formState.value = Object.keys(formState.value).reduce(
                    (acc, key) => {
                        if (res.data.hasOwnProperty(key)) {
                            acc[key] = res.data[key];
                        }
                        return acc;
                    },
                    { ...formState.value },
                );
                formState.value.id = res.data.id;
                formState.value.deviceCode = res.data.deviceCode;
                // 功率曲线数据
                if (res.data.powerThrustCurveList) {
                    let powerThrustCurveList = res.data.powerThrustCurveList;
                    powerCurveRef.value.updateData({
                        powerThrustCurveList: powerThrustCurveList,
                        allData: res.data,
                    });
                }

                // 风机重量数据
                if (res.data.towerBarrelList) {
                    const formatColumns = (WIND_WEIGHT, height) => {
                        console.log('height', height);
                        const newColumns = JSON.parse(JSON.stringify(WIND_WEIGHT));
                        for (let index = 0; index < newColumns.length; index++) {
                            const column = newColumns[index];
                            if (column.dataIndex == 'material' || column.dataIndex == 'thickness') {
                                column.required = height > 140;
                            }
                        }
                        return newColumns;
                    };
                    let weightData = res.data.towerBarrelList.map((barrel) => ({
                        num: barrel.dataInfo.length - 1,
                        hubHeight: barrel.hubHeight,
                        dataInfo: barrel.dataInfo.map((info) => ({
                            ...info,
                            barrelSeq:
                                info.barrelSeq === 0 ? '风机机舱+叶轮' : `${info.barrelSeq}节`,
                            material: info.barrelSeq === 0 ? null : info.material,
                            tmm: info.barrelSeq === 0 ? null : info.tmm,
                        })),
                        columns: formatColumns(WIND_WEIGHT, barrel.hubHeight),
                    }));
                    console.log('数据呢', weightData);
                    windWeightRef.value.updateData(weightData);
                }

                // 塔筒荷载数据
                if (res.data.towerBottomLoadList) {
                    let towerBottomLoadList = res.data.towerBottomLoadList.map((load) => ({
                        ...load,
                        dataInfo: load.dataInfo.map((info) => {
                            return {
                                ...info,
                                towerLoadType: convertLoadType(info.towerLoadType),
                            };
                        }),
                        columns: LOAD_COLUMN,
                    }));

                    loadColumnRef.value.updateData(towerBottomLoadList);
                }
            }
        } catch (err) {
            console.error('获取设备详情失败:', err);
        }
    };
    // 解析wtg文件格式内容,并且赋值
    const getWtgFileData = (val) => {
        console.log('数据呢3333333', val);

        formState.value.deviceModel = val.description || val.Description;
        formState.value.airDensity = val.performance.airDensity || val.performance.AirDensity;
        formState.value.ratedPowerOfGenerator = val.performance.ratedPowerOfGenerator || val.performance.GeneratorRating;
        formState.value.wheelDiameter = val.rotorDiameter || val.RotorDiameter;
        formState.value.manufacturer = val.manufacturerName || val.ManufacturerName;
        let maxPower = 0;
        if (val.performance?.dataTable.length) {
            maxPower = Math.max(...val.performance.dataTable.map((item) => item.powerOutput));
        }
        let speedData = (val.performance?.dataTable || val.performance?.DataTable).map((m) => {
            return {
                speed: m.windSpeed || m.WindSpeed,
                power: maxPower && maxPower > 100000 ? m.powerOutput / 1000 : m.powerOutput,
                // power:
                    // (m.powerOutput > 100000 ? m.powerOutput / 1000 : m.powerOutput) ||
                    // (m.PowerOutput > 100000 ? m.PowerOutput / 1000 : m.PowerOutput),
                thrust: m.thrustCoEfficient,
            };
        });
        // 计算出风速间隔
        let intervalSpeed =
            speedData.length > 1 ? (speedData[1].speed * 100 - speedData[0].speed * 100) / 100 : 0;
        let speedPara = {
            cutInWindSpeed:
                val.performance.startStopStrategy.lowSpeedCutIn ||
                val.performance.startStopStrategy.LowSpeedCutIn ||
                val.performance.StartStopStrategy?.LowSpeedCutIn ||
                val.performance.StartStopStrategy.lowSpeedCutIn,
            cutoutWindSpeed:
                val.performance.startStopStrategy.highSpeedCutIn ||
                val.performance.startStopStrategy.HighSpeedCutln ||
                val.performance.StartStopStrategy?.HighSpeedCutln ||
                val.performance.StartStopStrategy.highSpeedCutIn,
            wslnterval: intervalSpeed,
        };
        powerCurveRef.value.updateData({
            powerThrustCurveList: speedData,
            allData: speedPara,
        });
    };
    // 荷载类型转换
    const convertLoadType = (type) => {
        const typeMap = {
            1: '正常运行荷载工况',
            2: '极端荷载工况',
            5: '疲劳荷载工况（上限）',
            6: '疲劳荷载工况（下限）',
        };
        return typeMap[type] || type;
    };

    // 初始化
    onMounted(() => {
        if (route.query.type === 'wtg' && sessionStorage.getItem('wtgFileResult')) {
            getWtgFileData(JSON.parse(sessionStorage.getItem('wtgFileResult')));
        }
        if (route.query.id) {
            getDetailData();
        }
    });
    onBeforeUnmount(() => {
        sessionStorage.removeItem('wtgFileResult');
    });
</script>

<style scoped lang="scss">
    @import './detail.scss';
    @import './addWindDevice.scss';
</style>
