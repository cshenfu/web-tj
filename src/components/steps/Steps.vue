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
    <slot name="header"></slot>
    <div class="step-handle">
        <span>保存</span>
        <span class="step-next" v-if="stepCount < 2">下一步</span>
        <span class="step-next" v-else>一键生成报告</span>
    </div>
</template>
<style scoped lang="scss">
    @import './Steps.scss';
</style>
<script setup lang="ts">
    import { reactive, ref, defineProps, onMounted } from 'vue';
    let stepCount = ref(1);
    const props = defineProps({
      resultData: {
        type: Object,
        deep: true,
        default: () => {
          return {

          }
        }
      }
    })
    onMounted(() => {
      console.log(props.resultData);
    })
</script>
