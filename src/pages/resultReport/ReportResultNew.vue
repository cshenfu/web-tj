<template>
    <div class="report-result">
        <div class="report-result-content">
            <div class="report-title" v-if="percentage !== 100">报告生成中…</div>
            <div class="report-title" v-else>报告已生成</div>
            <div class="result-logo">
                <img
                    v-if="percentage !== 100"
                    src="@/assets/img/GIF2.gif"
                    alt=""
                    class="report-gif"
                />
                <iconpark-icon v-else name="wancheng" :size="32" style="color: #10B510;"></iconpark-icon>
            </div>
            <div class="report-progress">
                <div class="progress-bar">
                    <div class="progress-bar__outer">
                        <div class="progress-bar__inner" :style="barStyle">
                            <div
                                class="progress__text"
                                :style="{ '--border-color': fontSizeMargin }"
                            >
                                {{ percentage }}%
                            </div>
                        </div>
                        <div :style="barIconStyle" class="progress-icon-content">
                            <iconpark-icon
                                v-if="percentage !== 100"
                                name="huojian"
                                class="progress-icon"
                            ></iconpark-icon>
                        </div>
                    </div>
                </div>
            </div>

            

            <div class="report-content" v-if="percentage !== 100">
                预计<span class="report-content-time">{{ dayLong }}</span
                >个小时可完成报告生成，会以短信方式推送您报告生成结果 您也可到<span
                    class="report-content-item"
                    @click="goMyItem"
                    >【我的项目】</span
                >中查看报告生成状态及报告文件
            </div>
            <div class="report-content" v-else>
                可到<span class="report-content-item" @click="goMyItem">【我的项目】</span
                >中查看报告生成状态及报告文件
            </div>

            <div class="report-tel" v-if="percentage !== 100">
                <div class="report-tel-title">推送报告结果的手机号</div>
                <a-input
                    placeholder="请输入手机号"
                    @blur="blurChange"
                    :class="isError ? 'is-error' : ''"
                    :maxlength="11"
                    v-model:value="tel"
                    style="width: 158px; height: 32px; margin: 0 12px 0 16px"
                ></a-input>
                <span
                    style="color: #036b64; font-weight: bold; margin-left: 8px; cursor: pointer"
                    type="text"
                    @click="saveTel"
                    >提交</span
                >
            </div>
        </div>
        <div class="report-tips" style="text-align: center">
            <div>
                <header>项目版本说明</header>
                <p>您可自定义项目版本说明</p>
                <a-textarea
                    style="width: 386px"
                    v-model:value="version"
                    placeholder="可输入此次版本的说明"
                    :rows="4"
                />
            </div>

            <a-button type="primary" @click="saveTips">保存</a-button>
        </div>
        
    </div>
    <div class="report-cover">
        <!-- 报告封面 -->
        <header>您可选择报告封面</header>
        <div class="report-cover-content">
            <a-row :gutter="[20,20]" align="middle" justify="center">
                <a-col :span="8">
                    <img src="@/assets/img/index/index-bg.png" alt="" class="report-cover-img-main">
                </a-col>
                <a-col :span="16">
                    <a-row :gutter="[20,20]" justify="start" :wrap="true">
                        <a-col :span="6" v-for="(item,itemIndex) in 8" @click.stop="reportCoverIndex = itemIndex">
                            <img src="@/assets/img/index/index-bg.png" alt="" class="report-cover-img" :class="reportCoverIndex === itemIndex ? 'report-cover-item-active report-cover-item' : 'report-cover-item'">
                        </a-col>
                    </a-row>
                </a-col>
            </a-row>
            <a-row :gutter="[20,20]" justify="center">
                <a-col :span="8" align="center">
                    <span class="report-cover-desc">已选择封面预览</span>
                </a-col>
                <a-col :span="16" align="center">
                    <span class="report-cover-desc">如需自定义封面，可联系平台客服</span>
                </a-col>
            </a-row>
        </div>
    </div>
    <div class="report-tip">温馨提示：您可关闭该页面，不会影响报告生成</div>
</template>

<script setup>
    import {
        ref,
        reactive,
        toRefs,
        onBeforeMount,
        onBeforeUnmount,
        onMounted,
        watchEffect,
        computed,
    } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import { message } from 'ant-design-vue';
    import { submitPhone, getProjectStatus } from '@/api/modules/wind/threeStep';

    const router = useRouter();
    const percentage = ref(0);
    /**
     * 路由对象
     */
    const route = useRoute();
    const num = Number(((427 / 100) * percentage.value).toFixed(2));

    const barWidth = computed(() => {
        return percentage.value > 100 ? 100 : percentage.value < 8 ? 10 : percentage.value;
    });
    const barStyle = computed(() => {
        return {
            width: barWidth.value + '%',
            height: '26px',
            background: 'linear-gradient(90deg, #3FAFA8 0%, #049087 100%)',
        };
    });
    const barIconWidth = computed(() => {
        return num > 426 ? 102 : percentage.value < 10 ? 12 : percentage.value + 2;
    });
    const fontSizeMargin = computed(() => (percentage.value < 11 ? '5px' : '10px'));
    const barIconStyle = computed(() => {
        return { left: barIconWidth.value + '%' };
    });

    const dayLong = ref(18);
    const goMyItem = () => {
        // 用户行为日志--项目列表查看
        gtag('event', 'view_project_list', {
            user_info_id: sessionStorage.getItem('userId'),
        });
        router.push({ path: '/project' });
    };
    // 手机号规则校验
    const verifyPhone = () => {
        return /^1[3-9]\d{9}$/;
    };
    const tel = ref('');
    // 版本说明
    const version  = ref('新建项目');
    const isError = ref(false);
    const blurChange = (e) => {
        // 手机号规则校验
        if (!verifyPhone().test(e.target.value)) {
            isError.value = true;
            message.error(`请输入正确的手机号码`);
            return;
        } else {
            isError.value = false;
            return;
        }
    };
    // 报告索引值
    const reportCoverIndex = ref(0);
    const saveTel = async () => {
        gtag('event', 'submit_phone', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: sessionStorage.getItem('projectID'),
        });
        // 验证手机号输入情况
        blurChange();

        if (isError.value) return;
        try {
            let data = {
                projectId: sessionStorage.getItem('projectID'),
                phone: tel.value,
            };
            let res = await submitPhone(data);
            // 保存手机号
            if (res.code === 200) {
                message.success('手机号提交成功');
            }
        } catch (error) {}
    };
    const saveTips = async () => {
       // 用户行为日志--项目版本信息提交
       gtag('event', 'submit_version', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: sessionStorage.getItem('projectID'),
        });
        try {
            let data = {
                projectId: sessionStorage.getItem('projectID'),
                version: version.value || '',
            };
            let res = await submitVersion(data);
            console.log(res);
            // 保存版本说明
            if (res.code === 200) {
                message.success('版本说明提交成功');
            }
        } catch (error) {}
    };
    // 查询项目状态
    const getProjectStatusData = async () => {
        let id = sessionStorage.getItem('projectID');
        try {
            let res = await getProjectStatus(id);
            if (res.code === 200) {
                percentage.value = res.data.doneRate * 100;
                tel.value = res.data.notifyPhone;
                dayLong.value = res.data.preDoneDuration;
            }
        } catch (error) {}
    };
    // 根据ID查详情，获取版本说明信息
    const getProjectInfoById = async () => {
        try {
            let res = await selectProjectInfoById({ id: sessionStorage.getItem('projectID') });
            if (res.code === 200) {
                version.value = res.data.version || '新建项目';
            }
        } catch (error) {}
    };

    onBeforeMount(() => {
        getProjectStatusData();
        getProjectInfoById();
        // 用户行为日志--项目状态查看
        gtag('event', 'view_project_states', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: sessionStorage.getItem('projectID'),
        });

    });
    onBeforeUnmount(() => {
        // sessionStorage.removeItem('projectID');
    });
</script>
<style scoped lang="scss">
    .report-result {
        margin: 24px 32px;
        display: flex;
        justify-content: center;
        align-items: stretch;
        background: #F6FAFA;
        box-shadow: 0px 0px 6px 6px rgba(235,235,235,0.1);
        >div{
            flex: 1;
            text-align: center;
            display: flex;
            justify-content: flex-start;
            flex-direction: column;
            align-items: center;
            padding: 16px;
        }
        .result-logo {
            position: relative;
            width: 127px;
            height: 106px;
            background-image: url('@/assets/img/result-bg.png');
            background-size: 100% 100%;
            background-repeat: no-repeat;
            .report-gif,
            iconpark-icon {
                width: 34px;
                height: 34px;
                position: absolute;
                top: 34px;
                left: 53px;
                // transform: translate(-50%,-48%);
            }
        }
        .report-progress {
            width: 429px;
            margin: 25px 0 10px 0;
        }
        .progress-bar {
            display: flex;
            align-items: center;
            justify-content: center;
            box-sizing: border-box;
            height: 38px;
            background: #f2f7f7;
            border-radius: 19px;
            width: 427px;
            .progress-bar__outer {
                width: 95%;
                height: 26px;
                border-radius: 19px;
                background-color: linear-gradient(90deg, #3fafa8 0%, #049087 100%);
                position: relative;
            }
            .progress-bar__inner {
                border-radius: 19px;
                height: 100%;
                transition: width 0.6s ease;
                text-align: right;
                .progress__text {
                    line-height: 26px;
                    padding-right: var(--border-color);
                    color: #ffffff;
                    font-size: 16px;
                    // padding: 0 10px;
                }
            }
            .progress-icon-content {
                position: absolute;
                top: -4px;
                left: 0;
            }
            .progress-icon {
                font-size: 34px;
            }
        }
        .report-title {
            font-size: 18px;
            font-family:
                PingFangSC,
                PingFang SC;
            font-weight: bold;
            color: #363b4d;
            line-height: 28px;
            margin-bottom: 12px;
        }
        .report-content {
            width: 427px;
            overflow-wrap: break-word;
            font-size: 14px;
            color: #21263f;
            line-height: 26px;
            // font-weight: bold;
            text-align: center;
            .report-content-time {
                color: #fc5f55;
                margin: 0 6px;
                // cursor: pointer;
            }
            .report-content-item {
                font-weight: bold;
                color: #036b64;
                cursor: pointer;
            }
        }
        .report-tel {
            display: flex;
            justify-content: flex-start;
            align-items: center;
            margin: 24px 0 4px 0;
            .report-tel-title {
                font-size: 14px;
                color: #5c6170;
                line-height: 12px;
            }
            .report-line {
                width: 427px;
            }
        }
    
        .is-error {
            border: 1px solid #fc5f55;
        }
        .report-tips {
            text-align: center;
            border-left: 1px solid #E8EBF6;
            header{
                font-size: 18px;
                font-weight: bold;
                margin-bottom: 24px;
            }
            p{
                font-size: 12px;
                color: #7C8294;
                text-align: left;
                margin-bottom: 14px;
            }
            button {
                margin: 16px auto 40px auto;
                box-shadow: none;
            }
        }
    }
    .report-cover {
        width: 75%;
        margin: 0 auto;
        .report-cover-img-main {
            width: 100%;
            height: 276px;
        }
        .report-cover-img {
            width: 100%;
            height: 128px;
            transition: all 0.2s ease;
        }
        header {
            font-size: 18px;
            font-weight: bold;
            text-align: center;
            margin-bottom: 24px;
        }
        .report-cover-content{
            text-align: center;
        }
        .report-cover-desc{
            font-size: 12px;
            color: #7C8294;
            display: inline-block;
            margin: 16px 0;
        }
    }
    .report-tip {
            font-size: 12px;
            font-weight: 400;
            color: #5c6170;
            line-height: 12px;
            text-align: center;
        }
        .report-cover-item{
            cursor: pointer;
            border: 2px solid #fff;
            position: relative;
        }
        .report-cover-item-active {
            border-color: #036b64;
            &::after{
                content: '√';
                border: 24px solid #036b64;
                color: #fff;
                position: absolute;
                right: 0;

            }
        }
</style>
