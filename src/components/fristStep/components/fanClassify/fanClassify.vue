<template>
    <div>
        <p class="flex-horizontal" v-for="(exist,existIndex) in existData">
            <a-select v-model:value="exist.classify" placeholder="">
                <a-select-option v-for="item in fanSelectOptions" :value="item['value']">{{
                    item['label']
                }}</a-select-option>
            </a-select>
            <span class="cursor-point" v-show="existData.length > 1" @click="subExist(existIndex)">
                <iconpark-icon name="shanjian"></iconpark-icon>
            </span>
            <span class="cursor-point" v-show="absentData.length + existData.length <= 5" @click="addExist()">
                <iconpark-icon name="tianjia"></iconpark-icon>
            </span>
        </p>
        <p class="item-illustrate">
            若系统库中无符合您的型号，点击
            <span @click="handleComponentKey = !handleComponentKey">手动填写</span>
        </p>
    </div>
    <!-- 手动填写模块 -->
    <div v-show="handleComponentKey">
        <div class="flex-horizontal" v-for="absent in absentData">
            <span>
                <label>品牌</label>
                <a-input placeholder="如：金风" v-model:value="absent.classify" />
            </span>
            <span class="float-left">
                <label>额定功率</label>
                <a-input placeholder="如：6.25" v-model:value="absent.power" />
            </span>
            <span class="cursor-point">
                <iconpark-icon name="shanjian"></iconpark-icon>
            </span>
            <span class="cursor-point">
                <iconpark-icon name="tianjia"></iconpark-icon>
            </span>
        </div>
    </div>
</template>
<style lang="scss" scoped>
    @import './fanClassify.scss';
</style>
<script setup>
    import { reactive, ref } from 'vue';
    // 控制手动填写模块显隐
    let handleComponentKey = ref(false);
    // 不存在的风机类型数据
    const absentData = reactive([{
        classify: ''
    }]);
    // 已存在的风机类型数据
    const existData = reactive([{
        classify: '',
        power: ''
    }]);

    const fanClassifyData = reactive({
        absent: absentData,
        exist: existData,
    });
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
</script>
