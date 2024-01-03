<template>
    <div class="fan-classify-components">
        <p class="flex-horizontal" v-for="(exist,existIndex) in existData" :key="existIndex">
            <a-select v-model:value="exist.classify" placeholder="请选择风机类型">
                <a-select-option v-for="item in fanSelectOptions" :value="item['value']">{{
                    item['label']
                }}</a-select-option>
            </a-select>
            <div class="cursor-point-components">
                <span class="cursor-point" v-if="existData.length > 1" @click="subExist(existIndex)">
                    <iconpark-icon name="shanjian"></iconpark-icon>
                </span>
                <span class="cursor-point" v-if="fanClassifyCountMax" @click="addExist()">
                    <iconpark-icon name="tianjia"></iconpark-icon>
                </span>
            </div>
        </p>
        <p class="item-illustrate">
            若系统库中无符合您的型号，点击
            <span :class="absentData.length || existData.length === 5 ? 'disable' : ''" @click="!absentData.length && existData.length !==5 && absentData.push({})">手动填写</span>
        </p>
    </div>
    <!-- 手动填写模块 -->
    <div class="handleComponent">
        <div class="flex-horizontal handle-item" v-for="(absent, absentIndex) in absentData">
            <span>
                <label>品牌</label>
                <a-tooltip :trigger="['focus']" placement="topLeft" overlay-class-name="numeric-input">
                    <template v-if="absent.classify" #title>
                    <span class="numeric-input-title">
                        {{ absent.classify }}
                    </span>
                    </template>
                    <a-input placeholder="如：金风" style="width: 120px;" v-model:value="absent.classify" />
                </a-tooltip>
            </span>
            <span class="float-left">
                <label>额定功率</label>
                <a-input-number style="width: 120px;" :controls="false" placeholder="如：6.25" v-model:value="absent.power" />
            </span>
            <div class="cursor-point-components">
                <span class="cursor-point">
                    <iconpark-icon name="shanjian" @click="subAbsent(absentIndex)"></iconpark-icon>
                </span>
                <span class="cursor-point" v-show="fanClassifyCountMax">
                    <iconpark-icon name="tianjia" @click="addAbsent()"></iconpark-icon>
                </span>
            </div>
        </div>
    </div>
</template>
<style lang="scss" scoped>
    @import './fanClassify.scss';
</style>
<script setup>
    import { reactive, ref, computed } from 'vue';
    // 控制手动填写模块显隐
    let handleComponentKey = ref(false);
    // 不存在的风机类型数据
    const absentData = reactive([]);
    // 已存在的风机类型数据
    const existData = reactive([{
        classify: '',
        power: ''
    }]);

    // 判断用户添加风机类型数量
    const fanClassifyCountMax = computed(() => {
        // 手动填写显示情况下判断
        return (absentData.length + existData.length) < 5
    })
    // 风机下拉框常量
    const fanSelectOptions = [
        {
            label: '风机1',
            value: 1,
        },
        {
            label: '风机2',
            value: 2,
        },
    ];
    // 删减已有风机类型
    const subExist = (index) => {
        existData.splice(index,1)
        console.log(existData);
    }
    // 添加已有风机类型
    const addExist = () => {
        existData.push({
            classify: ''
        })
    }
    // 删减手填风机类型
    const subAbsent = (index) => {
        absentData.splice(index,1)
    }
    // 添加手填风机类型
    const addAbsent = () => {
        absentData.push({
            classify: '',
            power: ''
        })
    }
    // 获取风机类型数据结果
    const getData = () => {
        console.log(existData);
        console.log(absentData);
    }
    defineExpose({
        getData
    })
</script>
