<template>
    <div class="align-center">
        <h2>
            <img src="../../assets/img/index/title-left-icon.png" alt="" />
            <span>一键生成新能源工程投资可行性研究报告</span>
            <img src="../../assets/img/index/title-right-icon.png" alt="" />
        </h2>
        <h4>
            <span>专业</span>
            <span>智能</span>
            <span>高效</span>
            <span>极致</span>
            <span>便捷</span>
        </h4>
        <div class="flex-horizontal">
            <div v-loading="[isShowLoading, false]">
                <h4>风电场</h4>
                <h6>可行性研究报告</h6>
                <p>陆上</p>
                <a-button v-softDog="{callback: reporting, params: 1}" type="primary" shape="round" size="large">
                    一键生成报告
                </a-button>
                <!-- <a-button @click="reporting('1')" type="primary" shape="round" size="large">
                    一键生成报告
                </a-button> -->
            </div>
            <div>
                <h4>模板名称</h4>
                <h6>模板类型</h6>
                <p>类别</p>
                <a-button class="close-button" type="primary" shape="round" size="large">
                    一键生成报告
                    <img src="../../assets/img/index/beta.png" alt="" />
                </a-button>
            </div>
            <div>
                <h4>光伏电站</h4>
                <h6>可行性研究报告</h6>
                <p>陆上</p>
                <!-- <a-button v-softDog="{callback: reporting, params: 1}" class="close-button" type="primary" shape="round" size="large"> -->
                <a-button class="close-button" type="primary" shape="round" size="large">
                    一键生成报告
                    <img src="../../assets/img/index/beta.png" alt="" />
                </a-button>
            </div>
        </div>
    </div>
    <a-modal :width="418" v-model:open="TipsDialogVisible" :footer="null">
        <slot name="title">
            <span class="model-title-info">
                <iconpark-icon
                    :class="messageInfoData[messageType]['type']"
                    size="22"
                    name="jinggao"
                ></iconpark-icon>
                {{ messageInfoData[messageType]['title'] }}
            </span>
        </slot>

        <p class="model-content">{{ messageInfoData[messageType]['describe'] }}</p>
        <p class="model-content model-content-desc">
            <i>您的客户经理：</i> {{customInfos?.name}} {{customInfos?.phone}}<br /><i>平台客服：</i>400-8067888
        </p>
        <slot name="footer">
            <p align="right">
                <a-button
                    :style="{
                        background:
                            messageInfoData[messageType]['type'] == 'success'
                                ? '#036B64'
                                : '#FE830F',
                        color: '#ffffff',
                    }"
                    @click.stop="TipsDialogVisible = false"
                    >我知道了</a-button
                >
            </p>
        </slot>
    </a-modal>
</template>
<style scoped lang="scss">
    @import './Index.scss';
</style>
<script setup>
    // 生成报告
    import { useDebounceFn } from '@vueuse/core';
    import { onMounted, ref } from 'vue';
    import { useRouter } from 'vue-router';
    import { checkPackageEffective } from '@/api/modules/reportIndex.js';
    const router = useRouter();
    const messageType = ref(4);
    const customInfos = ref();
    const messageInfoData = {
        1: {
            type: 'warning',
            title: '套餐续费提醒',
            describe:
                '您的套餐已到期，需重新购买后才能使用，请联系您的客户经理或平台客服进行套餐购买',
        },
        2: {
            type: 'success',
            title: '套餐购买提示',
            describe: '您未购买此功能的套餐，请联系您的客户经理或平台客服进行套餐购买',
        },
        3: {
            type: 'success',
            title: '提示',
            describe: '当前功能受限访问，请联系您的客户经理或平台客服解除功能限制',
        },
        4: {
            type: 'warning',
            title: '套餐续费提示',
            describe:
                '您的套餐次数已消耗完，需重新购买才能使用，请联系您的客户客服或平台客户进行套餐购买',
        },
        5: {
            type: 'warning',
            title: '试用期到期提示',
            describe: '您的试用期会员服务已到期，请联系您的客户经理或平台客服进行套餐购买',
        },
    };
    const isShowLoading = ref(false);
    const TipsDialogVisible = ref(false);
    const reporting = useDebounceFn(async (type) => {
        isShowLoading.value = true;
        // 进入前验证用户套餐是否失效，失效给出相应提示
        const params = {
            companyId: sessionStorage.getItem('userId'),
            functionType: type, // 字符串类型 1风电可研 2光伏可研
            packageStatus: 0, // 套餐状态 1已经生效 2待生效 3已失效
            packageType: 0, // 套餐类型 1按年付费 2半年付费 3季度付费 4按次付费 5试用一个月
        };
        try {
            const data = await checkPackageEffective(params);
            if (data && data.code == 200) {
                sessionStorage.setItem('isInitiate', data.data.isInitiate);
                if (data.data.isInitiate) {
                    // 可以去创建模板
                    router.push({
                        path: '/home',
                    });
                } else {
                    if (data.data.notInitiateType) {
                        messageType.value = data.data.notInitiateType;
                        TipsDialogVisible.value = true;
                    }
                }
                isShowLoading.value = false;
            } else {
                isShowLoading.value = false;
            }
        } catch (error) {
            isShowLoading.value = false;
        }
        // 验证套餐有效情况
    }, 500);
    onMounted(() => {
        if (sessionStorage.getItem('customerInfo')) {
            customInfos.value = JSON.parse(sessionStorage.getItem('customerInfo'));
        }
    })
</script>
