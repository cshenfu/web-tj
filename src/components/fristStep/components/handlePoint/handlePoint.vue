<template>
    <div class="handle-point-component">
        <a-radio-group v-model:value="formState.handlePointCount" button-style="solid">
            <a-radio-button :value="1">1</a-radio-button>
            <a-radio-button :value="3">3</a-radio-button>
            <a-radio-button :value="4">4</a-radio-button>
        </a-radio-group>
        个拐点
        <ul>
            <li v-for="(item,itemIndex) in formState.handlePointCount">
                <span>{{ itemIndex + 1}}</span>
                <a-input-number
                    placeholder="请输入经度坐标"
                    :controls="false"
                    suffix="MW"
                    v-model:value="formState.checkPass"
                    autocomplete="off"
                />
                <a-input-number
                    placeholder="请输入纬度坐标"
                    :controls="false"
                    suffix="MW"
                    v-model:value="formState.checkPass"
                    autocomplete="off"
                />
            </li>
        </ul>
    </div>
</template>
<style scoped lang="scss">
    @import './handlePoint.scss';
</style>
<script setup>
    import { reactive } from 'vue';

    const formState = reactive({
        handlePointCount: 1
    });
</script>
