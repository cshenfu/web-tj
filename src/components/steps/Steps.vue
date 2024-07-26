<template>
    <div class="step-component">
        <div class="step-one-active step-item" @click="stepCount = 0">
            <span>1</span>
            <span>项目基本信息</span>
        </div>
        <div
            class="step-item"
            @click="stepCount >= 1 && (stepCount = 1)"
            :class="stepCount >= 1 ? 'step-two-active' : 'step-two'"
        >
            <span>2</span>
            <span>项目建设信息</span>
        </div>
        <div class="step-item" :class="stepCount >= 2 ? 'step-three-active' : 'step-three'">
            <span>3</span>
            <span>项目投资设置</span>
        </div>
    </div>
    <slot name="header" :stepCount="stepCount"></slot>
    <!-- <div class="step-handle">
        <a-button @click="validate(2)">保存</a-button>
        <a-button @click="validate(1)" class="step-next" v-if="stepCount < 2" type="primary"  html-type="submit">下一步</a-button>
        <a-button class="step-next" v-else type="primary">一键生成报告</a-button>
    </div> -->
    <!-- <ObsClient></ObsClient> -->
</template>
<style scoped lang="scss">
    @import './Steps.scss';
</style>
<script setup>
    import eventBus from '../../utils/eventBus';
    import { reactive, ref, onMounted, onUnmounted } from 'vue';
    // import ObsClient from '@/components/obsClient/obsClient.vue'; 
    let stepCount = ref(0);
    const props = defineProps({
        resultData: {
            type: Object,
            deep: true,
            default: () => {
                return {};
            },
        },
    });
    onMounted(() => {
        eventBus.on('validateStep', onValidateStep);
        // setTimeout(() => {
        //     eventBus.emit('validateStep', 3);
        // }, 3000);
    });
    onUnmounted(() => {
        eventBus.off('validateStep');
    });
    // 手动触发验证
    const validate = (type) => {
        eventBus.emit('handleValidateEvent', type); // 2代表保存成草稿 1代表进行保存并进行下一步
    };
    // 变更步骤
    const onValidateStep = (value) => {
        stepCount.value = value - 1;
    };
</script>
