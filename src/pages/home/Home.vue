<template>
    <div class="report-title">《风电电站项目》一键生成可行性研究报告</div>
    <steps>
        <template #header="slotProps">
            <FirstStep v-show="slotProps.stepCount == 0"></FirstStep>
            <second-step
                v-show="slotProps.stepCount == 1"
                :stepProps="slotProps.stepCount"
            ></second-step>
            <ThreeStep v-show="slotProps.stepCount == 2"></ThreeStep>
        </template>
    </steps>
</template>

<script setup>
    import { onBeforeMount, onMounted, watchEffect, onBeforeUnmount } from 'vue';
    import secondStep from '@/components/steps/secondStep/secondStep.vue';
    import steps from '@/components/steps/Steps.vue';
    import ThreeStep from '@/components/steps/threeStep/ThreeStep.vue';
    import FirstStep from '@/components/steps/firstStep/FirstStep.vue';
    import { useRouter } from 'vue-router';
    import useUserStore from '@/pinia/modules/login';
    import { message } from 'ant-design-vue';
    import { checkPackageEffective } from '@/api/modules/reportIndex.js';
    const userStore = useUserStore();
    console.log('---userStore--', userStore.firstName);
    const router = useRouter();
    onBeforeMount(async () => {
        if (
            !sessionStorage.getItem('isInitiate') ||
            sessionStorage.getItem('isInitiate') == 'false'
        ) {
            const params = {
                companyId: sessionStorage.getItem('userId'),
                functionType: 1, // 字符串类型 1风电可研 2光伏可研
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
                } else {
                    // isShowLoading.value = false;
                    message.error('套餐信息有误');
                    router.push({
                        path: '/index',
                    });
                }
            } catch (error) {
                // isShowLoading.value = false;
                message.error('套餐信息有误');
                router.push({
                    path: '/index',
                });
            }
        }
    });
    watchEffect(() => {});
    const handleBeforeUnload = (event) => {
        // 阻止默认行为，以防止页面刷新或跳转
        event.preventDefault();
        event.returnValue = '是否需要取消';
    };
    onMounted(() => {
        window.addEventListener('beforeunload', handleBeforeUnload);
        window.addEventListener('unload', handleBeforeUnload);
    });
    onBeforeUnmount(() => {
        window.removeEventListener('beforeunload', handleBeforeUnload);
        window.removeEventListener('unload', handleBeforeUnload);
    });
</script>
<style scoped lang="less">
    .report-title {
        text-align: center;
        font-size: 24px;
        font-weight: 600;
        color: #363b4d;
        line-height: 28px;
        margin: 40px 0 32px 0;
    }
</style>
