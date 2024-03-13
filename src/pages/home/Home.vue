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
    const userStore = useUserStore();
    console.log('---userStore--', userStore.firstName);
    const router = useRouter();
    onBeforeMount(() => {
        if (
            !sessionStorage.getItem('isInitiate') ||
            sessionStorage.getItem('isInitiate') == 'false'
        ) {
            message.error('套餐信息有误');
            router.push({
                path: '/index',
            });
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
