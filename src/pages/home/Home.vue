<template>
    <div class="report-title">《风电电站项目》一键生成可行性研究报告</div>
    <steps>
        <template #header="slotProps">
            <FirstStep v-show="slotProps.stepCount==0"></FirstStep>
            <second-step v-show="slotProps.stepCount==1"></second-step>
            <ThreeStep v-show="slotProps.stepCount==2"></ThreeStep>
        </template>
    </steps>
    <!-- <ReportResult></ReportResult> -->
</template>

<script setup>
    import { ref, reactive, toRefs, onBeforeMount, onMounted, watchEffect, computed, h } from 'vue';

    import Upload from '@/components/upload/Upload.vue';
    import secondStep from '@/components/steps/secondStep/secondStep.vue';
    import ReportResult from '@/components/ReportResult.vue';
    import steps from '@/components/steps/Steps.vue';
    import ThreeStep from '@/components/steps/threeStep/ThreeStep.vue';
    import FirstStep from '@/components/steps/firstStep/FirstStep.vue';

    import { useRoute, useRouter } from 'vue-router';

    import useUserStore from '@/pinia/modules/login';
    const action = 'https://www.mocky.io/v2/5cc8019d300000980a055e76';
    const fileSize = 0.09;
    const fileType = 'xlsx,xls';
    const maxCount = 2;
    const dataObj = ref({
        id: 1,
        val: 2,
    });
    const userStore = useUserStore();
    console.log('---userStore--', userStore.firstName);

    const fileList = ref([]);
    const headers = {
        authorization: 'authorization-text',
    };
    /**
     * 路由对象
     */
    const route = useRoute();
    /**
     * 路由实例
     */
    const router = useRouter();
    //console.log('1-开始创建组件-setup')
    /**
     * 数据部分
     */
    const data = reactive({});
    onBeforeMount(() => {
        //console.log('2.组件挂载页面之前执行----onBeforeMount')
    });
    onMounted(() => {
        //console.log('3.-组件挂载到页面之后执行-------onMounted')
    });
    watchEffect(() => {});

    const onCustomValidate = () => {
        console.log(111);
    }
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
