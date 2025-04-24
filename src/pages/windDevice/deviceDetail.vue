<template>
    <div class="device-detail equipment-detail">
        <div class="decive-detail-bread"><span @click="goBack">风机设备</span> > 设备详情</div>
        <h4 class="content-title">
            <img src="@/assets/img/detail-title.png" alt="" />
            基本信息
        </h4>
        <div class="content-body">
            <a-row>
                <a-col :span="6">
                    <span>风机名称</span>
                    <p>{{ devicePowerInfo?.deviceModel }}</p>
                </a-col>
                <a-col :span="6">
                    <span>制造商</span>
                    <p>{{ devicePowerInfo?.manufacturer }}</p>
                </a-col>
                <a-col :span="6">
                    <span>MW类别</span>
                    <p>{{ devicePowerInfo?.deviceCapacity }}</p>
                </a-col>
                <a-col :span="6">
                    <span>额定功率/kW</span>
                    <p v-if="devicePowerInfo">
                        {{ devicePowerInfo.ratedPower }}
                    </p>
                </a-col>
            </a-row>
            <a-row>
                <a-col :span="6">
                    <span>IEC等级</span>
                    <p v-if="devicePowerInfo">
                        {{ devicePowerInfo.authLevel }}
                    </p>
                </a-col>
                <a-col :span="6">
                    <span>叶轮直径(m)</span>
                    <p v-if="devicePowerInfo">
                        {{ devicePowerInfo.wheelDiameter }}
                    </p>
                </a-col>
                <a-col :span="6">
                    <span>发电机类型</span>
                    <p v-if="devicePowerInfo">
                        {{ GETDEVICETYPE[devicePowerInfo.deviceType] }}
                    </p>
                </a-col>
                <a-col :span="6">
                    <span>功率调节</span>
                    <p v-if="devicePowerInfo">
                        {{ getPowerStr(devicePowerInfo.powerType) }}
                    </p>
                </a-col>
            </a-row>
            <a-row>
                <a-col :span="6">
                    <span>切入风速(m/s)</span>
                    <p>
                        {{ devicePowerInfo?.cutInWindSpeed }}
                    </p>
                </a-col>
                <a-col :span="6">
                    <span>切出风速(m/s)</span>
                    <p>
                        {{ devicePowerInfo?.cutoutWindSpeed }}
                    </p>
                </a-col>
                <a-col :span="6">
                    <span>额定风速(m/s)</span>
                    <p>
                        {{ devicePowerInfo?.ratedWindSpeed }}
                    </p>
                </a-col>
                <a-col :span="6">
                    <span>额定电压(v)</span>
                    <p>
                        {{ devicePowerInfo?.ratedVoltage }}
                    </p>
                </a-col>
            </a-row>
            <a-row>
                <a-col :span="6">
                    <span>额定频率(Hz)</span>
                    <p>
                        {{ devicePowerInfo?.ratedFrequency }}
                    </p>
                </a-col>
                <a-col :span="6" class="special-item">
                    <span>生存环境温度(°C)</span>
                    <p>
                        {{ devicePowerInfo?.minLiveEnvTemperature }} ~
                        {{ devicePowerInfo?.maxLiveEnvTemperature }}
                    </p>
                </a-col>
                <a-col :span="6">
                    <span>运行环境温度(°C)</span>
                    <p>
                        {{ devicePowerInfo?.minOperateTemperature }} ~
                        {{ devicePowerInfo?.maxOperateTemperature }}
                    </p>
                </a-col>
            </a-row>
        </div>
        <h4 class="content-title" id="powerThrustCurveRef">
            <img src="@/assets/img/detail-title.png" alt="" />
            功率曲线&推力系数
        </h4>
        <template v-if="devicePowerInfo?.powerThrustCurveList">
            <a-row class="self-table-list">
                <a-col :span="2">
                    <div class="self-table-column has-bg">风速</div>
                    <div class="self-table-column has-bg">功率KW</div>
                    <div class="self-table-column has-bg">Ct</div>
                </a-col>
                <a-col
                    :span="2"
                    v-for="(item, index) in devicePowerInfo.powerThrustCurveList || []"
                    :key="index"
                    class="list-item-content"
                >
                    <div class="self-table-column">{{ item.speed }}</div>
                    <div class="self-table-column">{{ item.power }}</div>
                    <div class="self-table-column">{{ item.thrust }}</div>
                </a-col>
            </a-row>
        </template>
        <a-row>
            <a-col :span="9">
                <lineCharts
                    id="powerFirst"
                    :colorRange="['#036B64']"
                    :isSHowLegend="false"
                    :xAxis="xAxis"
                    :yAxis="yAxis"
                    :series="[
                        {
                            type: 'line',
                            symbol: 'rect',
                            name: '功率',
                            emphasis: {
                                focus: 'series',
                            },
                            encode: {
                                y: 'power',
                            },
                        },
                    ]"
                    :title="title"
                    :dataset="{
                        source: devicePowerInfo ? devicePowerInfo?.powerThrustCurveList : [],
                        dimensions: ['speed', 'power'],
                    }"
                ></lineCharts>
            </a-col>
            <a-col :span="12">
                <lineCharts
                    id="powerSecond"
                    :colorRange="['#4B74FE']"
                    :isSHowLegend="false"
                    :xAxis="xAxis"
                    :yAxis="yAxisCt"
                    :series="[
                        {
                            type: 'line',
                            symbol: 'rect',
                            name: '推力',
                            emphasis: {
                                focus: 'series',
                            },
                            encode: {
                                y: 'thrust',
                            },
                        },
                    ]"
                    :title="titleCt"
                    :dataset="{
                        source: devicePowerInfo ? devicePowerInfo?.powerThrustCurveList : [],
                        dimensions: ['speed', 'thrust'],
                    }"
                ></lineCharts>
            </a-col>
        </a-row>
        <div class="impeller-content" id="towerBarrelRef">
            <h4 class="content-title">
                <img src="@/assets/img/detail-title.png" alt="" />
                风机相关质量
            </h4>
            <template v-if="devicePowerInfo?.towerBarrelList">
                <div class="user-tabs" style="margin-bottom: 12px">
                    <ul class="user-tabs-ul" v-if="devicePowerInfo">
                        <li
                            class="user-tabs-li"
                            @click="chooseTabs(towerBarrelIndex, 'towerInfo')"
                            :class="activeKeyTowerInfo == towerBarrelIndex ? 'active' : ''"
                            v-for="(
                                towerBarrel, towerBarrelIndex
                            ) in devicePowerInfo.towerBarrelList"
                            :key="towerBarrelIndex"
                        >
                            {{ towerBarrel.hubHeight }}m
                            <span
                                v-if="
                                    !devicePowerInfo.towerBarrelList[activeKeyTowerInfo]['dataInfo']
                                        .length
                                "
                                >（空）</span
                            >
                        </li>
                    </ul>
                </div>
                <div class="toer-info"
                    >风机重量：{{
                        devicePowerInfo.towerBarrelList[activeKeyTowerInfo]['totalWeight']
                            ? devicePowerInfo.towerBarrelList[activeKeyTowerInfo]['totalWeight'] +
                              't'
                            : '暂无'
                    }}</div
                >
                <table-list
                    :isShowPage="false"
                    bordered
                    class="user-table"
                    :loading="loading"
                    :tableData="devicePowerInfo.towerBarrelList[activeKeyTowerInfo]['dataInfo']"
                    :tableColumn="TOWER_INFORMATION_TABLE_LIST_CLOUMN"
                >
                    <template #barrelSeq="record">
                        <template v-if="record.barrelSeq == 0"> 风机机舱叶轮 </template>
                        <template v-else> 第{{ record.barrelSeq }}节塔筒 </template>
                    </template>
                </table-list>
            </template>
            <template v-else><span class="info-empty">未录入信息</span></template>
        </div>
        <div class="impeller-content" id="towerBottomRef">
            <h4 class="content-title">
                <img src="@/assets/img/detail-title.png" alt="" />
                塔架底部荷载
            </h4>
            <template v-if="devicePowerInfo?.towerBottomLoadList">
                <div class="user-tabs" style="margin-bottom: 12px">
                    <ul class="user-tabs-ul">
                        <li
                            class="user-tabs-li"
                            @click="chooseTabs(towerBottomLoadIndex)"
                            v-for="(
                                towerBottomLoad, towerBottomLoadIndex
                            ) in devicePowerInfo.towerBottomLoadList"
                            :class="activeKey == towerBottomLoadIndex ? 'active' : ''"
                        >
                            {{ towerBottomLoad.hubHeight }}m
                            <span
                                v-if="
                                    !devicePowerInfo.towerBottomLoadList[activeKey]['dataInfo']
                                        .length
                                "
                                >（空）</span
                            >
                        </li>
                    </ul>
                </div>
                <a-row class="self-table-list">
                    <a-col :span="3">
                        <div class="self-table-column has-bg">工况名称</div>
                        <div class="self-table-column has-bg">正常运行荷载工况</div>
                        <div class="self-table-column has-bg">极端荷载工况</div>
                        <!-- <div class="self-table-column has-bg">多遇地震工况</div>
                    <div class="self-table-column has-bg">罕遇地震工况</div> -->
                        <div class="self-table-column has-bg">疲劳荷载工况(上限)</div>
                        <div class="self-table-column has-bg">疲劳荷载工况(下限)</div>
                    </a-col>
                    <template
                        v-for="(m, mIndex) in towerBottomLoad(
                            devicePowerInfo?.towerBottomLoadList[activeKey]['dataInfo'],
                        ) || []"
                        :key="mIndex"
                    >
                        <a-col :span="3" class="list-item-content">
                            <div class="self-table-column">{{ m.name }}</div>
                            <div class="self-table-column">{{ m[1] }}</div>
                            <div class="self-table-column">{{ m[2] }}</div>
                            <!-- <div class="self-table-column">{{ m[3] }}</div>
                        <div class="self-table-column">{{ m[4] }}</div> -->
                            <div class="self-table-column">{{ m[5] }}</div>
                            <div class="self-table-column">{{ m[6] }}</div>
                        </a-col>
                    </template>
                </a-row>
            </template>
            <template v-else><span class="info-empty">未录入信息</span></template>
        </div>
    </div>
</template>
<script setup>
    import { onMounted, ref } from 'vue';
    import { useRouter,useRoute } from 'vue-router';
    import { GETDEVICETYPE,TOWER_INFORMATION_TABLE_LIST_CLOUMN,POWER_REGULATION } from './windDevice';
    import lineCharts from '@/components/echarts/line.vue';
    import TableList from '@/components/tableList/TableList.vue';
    import { getWindDeviceDetail } from '@/api/modules/wind/windDevice';
    const router = useRouter();
    const route = useRoute();
    const goBack = () => {
        router.go(-1);
    };
    const loading = ref(false);
    const activeKeyTowerInfo = ref(0);
    const activeKey = ref(0);
    const devicePowerInfo = ref({
        deviceModel: 22222,
        powerThrustCurveList: [],
    });
    const chooseTabs = (index, type) => {
        type == 'towerInfo' ? (activeKeyTowerInfo.value = index) : (activeKey.value = index);
    };
    const title = ref({
        show: true,
        text: '功率曲线',
        left: 'center', // 或者 'right'
        bottom: '0', // 设置一个较大的值，确保标题出现在图表的上边界之
        textStyle: {
            fontSize: 12,
            fontWeight: 'bolder',
            color: '#363B4D',
        },
    });
    const titleCt = ref({
        show: true,
        text: '推力曲线',
        left: 'center', // 或者 'right'
        bottom: '0', // 设置一个较大的值，确保标题出现在图表的上边界之
        textStyle: {
            fontSize: 12,
            fontWeight: 'bolder',
            color: '#363B4D',
        },
    });
    const xAxis = ref([
        {
            type: 'category',
            name: '风速（m/s）',
            nameLocation: 'center',
            nameTextStyle: {
                fontSize: '12px',
                fontWeight: 500,
                color: ' #7C8294',
                padding: [20, 0, 0, 340],
            },
        },
    ]);
    const yAxis = ref([
        {
            type: 'value',
            name: '功率（动态）KW',
            nameLocation: 'end',
            nameGap: 30,
            nameTextStyle: {
                fontSize: '12px',
                fontWeight: 500,
                color: ' #7C8294',
            },
            splitLine: {
                lineStyle: {
                    width: 1,
                    type: 'solid',
                    color: '#7C8294',
                },
            },
        },
    ]);

    const yAxisCt = ref([
        {
            type: 'value',
            name: 'Ct',
            nameLocation: 'end',
            nameGap: 30,
            nameTextStyle: {
                fontSize: '12px',
                fontWeight: 500,
                color: ' #7C8294',
            },
            splitLine: {
                lineStyle: {
                    width: 1,
                    type: 'solid',
                    color: '',
                },
            },
        },
    ]);
    // 获取详情
    const getDetailInfo = () => {
        getWindDeviceDetail(route.query.id).then((res) => {
            if (res.code == 200) {
                devicePowerInfo.value = res.data;
                if (route.query.detailType) {
                    setTimeout(() => {
                        switch (route.query.detailType) {
                            case '1':
                                document
                                    .getElementsByClassName('equipment-detail')[0]
                                    .scrollTo({
                                        top:
                                            document.getElementById('powerThrustCurveRef')
                                                .offsetTop - 120,
                                        behavior: 'auto',
                                    });
                                break;
                            case '2':
                                document
                                    .getElementsByClassName('equipment-detail')[0]
                                    .scrollTo({
                                        top:
                                            document.getElementById('towerBarrelRef').offsetTop -
                                            120,
                                        behavior: 'auto',
                                    });
                                break;
                            case '3':
                                document
                                    .getElementsByClassName('equipment-detail')[0]
                                    .scrollTo({
                                        top:
                                            document.getElementById('towerBottomRef').offsetTop -
                                            120,
                                        behavior: 'auto',
                                    });
                                break;
                            default:
                                break;
                        }
                        sessionStorage.removeItem('detailType');
                    }, 200);
                }
            }
        });
    };
    const getPowerStr= (val)=> {
        let str =  POWER_REGULATION.filter((n) => n.value == val);
        return str.length ? str[0]['label'] :'--'
    }
    const towerBottomLoad = (data) => {
        const formatArr = [];
        const nameArr = ['Fx或Fr(kN)', 'Fy(kN)', 'Fz(kN)', 'Mx或Mr(kNm)', 'My(kNm)', 'Mz(kNm)'];
        const argumentArr = ['fxFr', 'fy', 'fz', 'mxMr', 'my', 'mz'];
        data.length &&
            data.map((ele) => {
                formatArr[ele.towerLoadType - 1] = ele;
            });
        const resultArr = [];
        argumentArr.map((ele, eleIndex) => {
            const obj = {
                name: nameArr[eleIndex],
            };
            formatArr.length &&
                formatArr.map((item, itemIndex) => {
                    obj[itemIndex + 1] = item[ele] || item[ele] == 0 ? item[ele] : '';
                });
            resultArr.push(obj);
        });
        // 塔架荷载类型 1-正常运行载荷工况 2-极端载荷工况 3-多遇地震工况 4-罕遇地震工况 5-疲劳载荷工况（上限） 6-疲劳荷载工况（下限）
        return resultArr;
    };
    onMounted(() => {
        if (route.query.id) {
            getDetailInfo();
        }
    });
</script>
<style scoped lang="scss">
    @import './detail.scss';
    @import '@/assets/css/tabs.scss';
    .device-detail {
        background: #ffff;
        margin: 8px 0 0 50px;
        height: calc(100vh - 50px);
        // height: 100vh;
        border-radius: 16px 0 0 0;
        padding: 24px;
        box-shadow: 0px 0px 6px 6px rgba(235, 235, 235, 0.1);
        overflow-y: auto;
        // border: 1px solid red;
        .decive-detail-bread {
            color: #363b4d;
            margin-bottom: 24px;
            span {
                cursor: pointer;
            }
        }
        .self-table-list {
            margin-bottom: 20px;

            .self-table-column {
                // width: 109px;
                height: 40px;
                text-align: center;
                line-height: 40px;
                border: 1px solid #e4e6ee;
                font-size: 12px;
                // font-weight: bold;
                color: #363b4d;

                &:nth-child(2n) {
                    border-top: none;
                    border-bottom: none;
                }
            }

            .list-item-content {
                .self-table-column {
                    // border-left:none ;
                    border-right: none;

                    &:first-child,
                    &:nth-child(n) {
                        border-left: none;
                        border-right: 1px solid #e4e6ee;
                    }

                    &:first-child {
                        background: #fafafa;
                        font-weight: bold;
                    }
                }
            }
        }
        .impeller-content {
            margin-top: 24px;
        }
        .info-empty {
            color: #7c8294;
            margin: 0 16px 16px;
            display: inline-block;
        }
        .toer-info{
            margin-bottom: 12px;
        }
    }
</style>
