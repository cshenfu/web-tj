<template>
    <div class="align-center">
        <h2>
            <img src="../../assets/img/index/title-left-icon.png" alt="" />
            <!-- <span>一键生成新能源工程投资可行性研究报告</span> -->
            <span>一键生成风电场可行性研究报告</span>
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
                <a-button
                    v-softDog="{ callback: reporting, params: 1 }"
                    type="primary"
                    shape="round"
                    size="large"
                >
                    一键生成报告
                    <img src="../../assets/img/index/beta.png" alt="" />
                </a-button>
            </div>
            <!-- <div>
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
                <a-button class="close-button" type="primary" shape="round" size="large">
                    一键生成报告
                    <img src="../../assets/img/index/beta.png" alt="" />
                </a-button>
            </div> -->
        </div>
    </div>
    <projectPackage
        :TipsDialogVisible="TipsDialogVisible"
        :messageType="messageType"
        @changeShowKey="TipsDialogVisible = false"
    ></projectPackage>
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
    import projectPackage from '../../components/projectPackage/projectPackage.vue';
    const router = useRouter();
    const messageType = ref(4);
    const customInfos = ref();
    const isShowLoading = ref(false);
    const TipsDialogVisible = ref(false);
    const reporting = useDebounceFn(async (type) => {
        // 用户行为日志--创建项目
        gtag('event', 'create_project', {
            user_info_id: sessionStorage.getItem('userId'),
        });
        isShowLoading.value = true;
        // 进入前验证用户服务是否失效，失效给出相应提示
        const params = {
            companyId: sessionStorage.getItem('userId'),
            functionType: type, // 字符串类型 1风电可研 2光伏可研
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
        // 验证服务有效情况
    }, 500);
    onMounted(() => {
        if (sessionStorage.getItem('customerInfo')) {
            customInfos.value = JSON.parse(sessionStorage.getItem('customerInfo'));
        }
    });
</script>
