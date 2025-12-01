<template>
    <div class="create-project-template">
        <div
            class="create-project-box"
            :class="isFull ? 'create-project-box full-step' : 'create-project-box'"
        >
            <iconpark-icon
                class="return-back-icon"
                name="fanhui"
                size="24"
                @click="goHome"
            ></iconpark-icon>
            <div class="report-title"> 一键生成风电场可行性研究报告（{{publicDataStore?.createProjectMode == PACKAGE_TYPE.distributedDefault ? '分散式' : publicDataStore?.createProjectMode == PACKAGE_TYPE.default ? '集中式' : '基地项目'}}）</div>
            <steps>
                <template #header="slotProps">
                    <FirstStep v-show="slotProps.stepCount == 0"></FirstStep>
                    <second-step
                        v-show="slotProps.stepCount == 1"
                        :stepProps="slotProps.stepCount"
                        @showTopographicRendering="showTopographicRenderingEvent"
                        @getTopographicRenderingData="getTopographicRenderingData"
                    ></second-step>
                    <ThreeStep v-show="slotProps.stepCount == 2"></ThreeStep>
                </template>
            </steps>
        </div>
        <tdMapNew
            :isResult="false"
            ref="tdMapNewRef"
            :class="isFull ? 'tdMap-template tdMap-full-template' : 'tdMap-template'"
        >
            <div
                class="handle-icon-template"
                @click="(isFull = !isFull), (isMouseOver = false), tdMapNewRef.resizeMapView()"
                @mouseenter="isMouseOver = true"
                @mouseleave="isMouseOver = false"
            >
                <iconpark-icon size="25" name="moren" v-if="!isMouseOver"></iconpark-icon>
                <iconpark-icon
                    size="25"
                    name="hoverzhankai"
                    v-if="isFull && isMouseOver"
                    class="windHover"
                ></iconpark-icon>
                <iconpark-icon
                    size="25"
                    name="hovershouqi"
                    v-if="!isFull && isMouseOver"
                    class="windHover"
                ></iconpark-icon>
            </div>
            <div class="project-map-footer">
                <span>
                    <iconpark-icon size="13" name="cefengta" style="color: #66E64A;"></iconpark-icon>
                    测风塔
                </span>
                <a-divider type="vertical" />
                <span>
                    <iconpark-icon size="13" name="cefengta" style="color: #7999ff;"></iconpark-icon>
                    中尺度
                </span>
                <a-divider type="vertical" />
                <span>
                    <iconpark-icon size="14" name="fengji" style="color: #ffd72b"></iconpark-icon>
                    风机
                </span>
                <a-divider type="vertical" />
                <span>
                    <iconpark-icon size="14" name="shengyazhan"></iconpark-icon>
                    {{publicDataStore?.createProjectMode == 2 ? '开关站' : '升压站'}}
                </span>
                <a-divider type="vertical" />
                <span>
                    <iconpark-icon name="jieruzhan"></iconpark-icon>
                    接入站
                </span>
            </div>
            <div class="tdmap-control-header">
                <span @click="tdMapNewRef.zoomMap(1)">
                    <iconpark-icon size="14" name="jia"></iconpark-icon>
                </span>
                <span @click="tdMapNewRef.zoomMap(-1)">
                    <iconpark-icon size="14" name="jian"></iconpark-icon>
                </span>
                <span @click="tdMapNewRef.zoomMap()">
                    <iconpark-icon size="14" name="huidaoyuandian"></iconpark-icon>
                </span>
            </div>
            <div class="topographic-rendering" v-if="showTopographicRendering" :class="isHide ? 'hide-topographic-rendering' : ''">
                <header>
                    <img src="@/assets/img/customer-icon.png" alt="">
                    <span>地形图自动解析结果确认</span>
                </header>
                <p class="tip">
                    说明：您可调整图层的数据类型，对于无需参与项目计算（规划道路、线路、风机选址、升压站选址）的数据可设置是否参与计算。如对数据解析有问题可联系平台客服
                </p>
                <div style="margin-bottom: 16px;">
                    <ul>
                        <li>
                            <span>渲染展示</span>
                            <span>图层名称</span>
                            <span>类型</span>
                            <span>是否参与计算</span>
                        </li>
                        <li v-for="item in topographicRenderingData">
                            <span @click="item.isShow = !item.isShow" style="cursor: pointer">
                                <eye-outlined v-if="item.isShow" style="color: #036B64;font-size: 14px;" />
                                <eye-invisible-outlined v-else style="color: #aaaaaa;font-size: 14px;" />
                            </span>
                            <span>{{ item.name }}</span>
                            <span>
                                <a-select :popupClassName="'smallCustomClassName'" size="small" :bordered="false" style="width: 90%" v-model:value="item.type" :options="LayerType"></a-select>
                            </span>
                            <span>
                                <a-switch size="small" v-model:checked="item.isCalculate"></a-switch>
                            </span>
                        </li>
                    </ul>
                </div>
                <div class="confirm-btn">
                    <a-button style="width: 80px;font-size: 12px;" size="small" type="primary">确认</a-button>
                    <p><check-circle-outlined style="margin-right: 8px" />您已确认解析结果，在提交项目计算前可进行调整</p>
                </div>
                <footer @click="isHide = !isHide"><vertical-align-top-outlined v-if="!isHide" /><vertical-align-bottom-outlined v-else /></footer>
            </div>
        </tdMapNew>
    </div>
</template>

<script setup>
    import { onBeforeMount, onMounted, watchEffect, onBeforeUnmount, ref } from 'vue';
    import secondStep from '@/components/steps/wind/windFarmStep/secondStep/secondStep.vue';
    import steps from '@/components/steps/wind/Steps.vue';
    import ThreeStep from '@/components/steps/wind/windFarmStep/threeStep/ThreeStep.vue';
    import FirstStep from '@/components/steps/wind/windFarmStep/firstStep/FirstStep.vue';
    import { useRouter } from 'vue-router';
    import useUserStore from '@/pinia/modules/login';
    import tdMapNew from '@/components/polyMap/tdMapNew.vue';
    import usePublicDataStore from '@/pinia/modules/public.js';
    import { PACKAGE_TYPE } from '../../../assets/js/static';
    import {VerticalAlignTopOutlined, VerticalAlignBottomOutlined, EyeOutlined, EyeInvisibleOutlined, CheckCircleOutlined} from '@ant-design/icons-vue';
    const publicDataStore = usePublicDataStore();
    const tdMapNewRef = ref(null);
    const isFull = ref(false);
    const isHide = ref(false);
    const isMouseOver = ref(false);
    const userStore = useUserStore();
    console.log('---userStore--', userStore.firstName);
    const router = useRouter();
    const topographicRenderingData = ref([{
        isShow: true,
        name: 'DLSS',
        type: 6,
        isCalculate: true
    },{
        isShow: true,
        name: 'DLSS',
        type: 6,
        isCalculate: true
    },{
        isShow: true,
        name: 'DLSS',
        type: 6,
        isCalculate: true
    },{
        isShow: true,
        name: 'DLSS',
        type: 6,
        isCalculate: true
    },{
        isShow: true,
        name: 'DLSS',
        type: 6,
        isCalculate: true
    },{
        isShow: true,
        name: 'DLSS',
        type: 6,
        isCalculate: true
    },{
        isShow: true,
        name: 'DLSS',
        type: 6,
        isCalculate: true
    },{
        isShow: true,
        name: 'DLSS',
        type: 6,
        isCalculate: true
    }])
    const LayerType = ref([{
        label: '水系设施',
        value: 1
    },{
        label: '管线设施',
        value: 2
    }, {
        label: '居民地',
        value: 3
    },  {
        label: '独立地物',
        value: 4
    }, {
        label: '道路设施3.5m及以上',
        value: 5
    }, {
        label: '道路设施3.5m以下',
        value: 6
    }, {
        label: '植被',
        value: 7
    }, {
        label: '地貌',
        value: 8
    }, {
        label: '风机设施',
        value: 9
    }, {
        label: '光伏设施',
        value: 10
    }, {
        label: '未定义',
        value: 11
    }])
    const goHome = () => {
        router.go(-1);
    };
    onBeforeMount(async () => {
        console.log(publicDataStore.createProjectMode);
    });
    watchEffect(() => {});
    const handleBeforeUnload = (event) => {
        // 阻止默认行为，以防止页面刷新或跳转
        event.preventDefault();
        event.returnValue = '是否需要取消';
    };
    // onMounted(() => {
    //     window.addEventListener('beforeunload', handleBeforeUnload);
    //     window.addEventListener('unload', handleBeforeUnload);
    // });
    // onBeforeUnmount(() => {
    //     window.removeEventListener('beforeunload', handleBeforeUnload);
    //     window.removeEventListener('unload', handleBeforeUnload);
    // });
    const showTopographicRendering = ref(false);
    // 地形图解析
    const showTopographicRenderingEvent = (value) => {
        showTopographicRendering.value = value;
        isHide.value = false;
    }
    // 获取地形图解析数据
    const getTopographicRenderingData = async () => {
    }
</script>
<style scoped lang="scss">
 $primary-color: var(--theme);
 .windHover{
    color: #31D998;
}
    .full-step {
        transform: translateX(-80%);
    }
    .create-project-template {
        position: fixed;
        top: 50px;
        bottom: 0;
        left: 0;
        right: 0;
        background-color: #fff;
        overflow-y: auto;
    }
    .report-title {
        text-align: center;
        font-size: 24px;
        font-weight: 600;
        color: #363b4d;
        line-height: 28px;
        margin: 40px 0 32px 0;
    }
    .create-project-box {
        width: calc(60% - 40px);
        position: relative;
        transition: all ease 0.2s;
        .return-back-icon {
            position: fixed;
            left: 26px;
            cursor: pointer;
            z-index: 999;
            color: $primary-color;
        }
    }
    .tdMap-template {
        position: fixed;
        top: 50px;
        bottom: 0px;
        width: 40%;
        transition: width 0.1s linear;
        right: 0;
        overflow: hidden;
        .handle-icon-template {
            position: absolute;
            top: 50%;
            width: 40px;
            height: 100px;
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 999;
            cursor: pointer;
        }
        .topographic-rendering {
            position: absolute;
            top: 20px;
            left: 32px;
            width: 420px;
            background: #ffffff;
            z-index: 999;
            border-radius: 8px;
            overflow: hidden;
            transition: all 0.5s;
            box-shadow: 0px 2px 25px 0px rgba(27,51,112,0.1);
            header {
                padding: 16px 8px;
                font-weight: 600;
                display: flex;
                align-items: center;
                img {
                    height: 32px;
                    margin-right: 8px;
                }
            }
            .tip {
                font-size: 12px;
                color: #999;
                padding: 0 8px 16px 8px;
            }
            footer {
                text-align: center;
                padding: 8px;
                cursor: pointer;
                font-size: 20px;
                background: $primary-color;
                color: #fff;
                margin-top: 16px;
            }
            ul {
                margin: 0 8px;
                font-size: 12px;
                li {
                    display: flex;
                    text-align: center;
                    &:first-child {
                        font-weight: 500;
                        background-color: #f2f7f8;
                        height: 32px;
                    }
                    >span {
                        flex: 1;
                        padding: 6px 4px;
                        border: 1px solid rgba(0, 0, 0, 0.14);
                        border-bottom: none;
                        border-right: none;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        &:first-child {
                            flex: none;
                            width: 60px;
                        }
                        &:nth-child(2) {
                            background: #f2f7f8;
                        }
                        &:nth-child(3) {
                            flex: none;
                            width: 160px;
                        }
                        &:last-child {
                            flex: none;
                            width: 90px;
                            border-right: 1px solid rgba(0, 0, 0, 0.14);
                        }
                        :deep(.ant-select-selection-item) {
                            font-size: 12px;
                        }
                    }
                    &:last-child {
                        border-bottom: 1px solid rgba(0, 0, 0, 0.14);
                    }
                }
            }
        }
        .hide-topographic-rendering {
            transform: translateY(calc(-100% + 20px));
        }
    }
    .tdMap-full-template {
        transition: width 0.1s linear;
        width: calc(100vw - 120px);
    }
    .project-map-footer {
        position: fixed;
        right: 24px;
        bottom: 24px;
        background: rgba(0, 0, 0, 0.24);
        z-index: 999;
        color: #fff;
        display: flex;
        align-items: center;
        border-radius: 4px;
        box-shadow: 0px 0px 14px 0px rgba(255, 255, 255, 0.16);
        span {
            display: flex;
            align-items: center;
            padding: 8px 16px;
            iconpark-icon {
                margin-right: 8px;
            }
        }
        :deep(.ant-divider-vertical) {
            border-inline-start-color: rgba(255, 255, 255, 0.3);
            top: 0;
            height: 18px;
        }
    }
    .tdmap-control-header {
        position: fixed;
        right: 24px;
        top: 100px;
        display: flex;
        z-index: 999;
        span {
            flex: none;
            width: 36px;
            height: 32px;
            background: rgba(0, 0, 0, 0.24);
            display: flex;
            align-items: center;
            justify-content: center;
            cursor: pointer;
            iconpark-icon {
                margin-right: 0;
            }
            &:hover {
                background: #4F4F4F;
            }
            &:last-child {
                width: 32px;
                margin-left: 16px;
                border-radius: 4px;
            }
            &:first-child {
                border-right: 1px solid rgba(255, 255, 255, 0.28);
                border-radius: 4px 0 0 4px;
            }
            &:nth-child(2) {
                border-radius: 0 4px 4px 0;
            }
        }
    }
    .confirm-btn {
        text-align: center;
        button {
            box-shadow: none;
        }
        p {
            margin-top: 16px;
            color: $primary-color;
            font-size: 12px;
        }
    }
</style>
