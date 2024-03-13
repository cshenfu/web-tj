<template>
    <div class="fan-classify-components">
        <p class="flex-horizontal" v-for="(exist,existIndex) in existData" :key="existIndex">
            <a-radio-group v-model:value="existType" name="radioGroup">
                <a-radio value="1">有</a-radio>
                <a-radio value="0">暂无</a-radio>
            </a-radio-group>
        </p>
    </div>
    <!-- 风机类型 -->
    <div class="handleComponent" v-if="existType == '1'">
        <div class="flex-horizontal handle-item" v-for="(absent, absentIndex) in absentData">
            <span>
                <label>品牌</label>
                <a-tooltip :trigger="['focus']" placement="topLeft" overlay-class-name="numeric-input">
                    <template v-if="absent.classify" #title>
                    <span class="numeric-input-title">
                        {{ absent.classify }}
                    </span>
                    </template>
                    <a-input autocomplete="off" placeholder="如：金风" style="width: 120px;" v-model:value="absent.classify" />
                </a-tooltip>
            </span>
            <span class="float-left">
                <label>额定功率</label>
                <a-input-number autocomplete="off" style="width: 120px;" :controls="false" placeholder="如：6.25" v-model:value="absent.power" />
            </span>
            <div class="cursor-point-components">
                <span class="cursor-point" v-show="absentData.length > 1">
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
    import { message } from 'ant-design-vue';
// import { emit } from 'process';
import { reactive, ref, computed } from 'vue';
const emits = defineEmits(['checkValue'])
    // 是否有风机类型
    const existType = ref('0')
    // 控制手动填写模块显隐
    let handleComponentKey = ref(false);
    // 不存在的风机类型数据
    let absentData = reactive([{
        classify: '',
        power: ''
    }]);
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
        // 手动触发风电类型表单验证
        emits('checkValue',true)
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
        // console.log(existData);
        // console.log(absentData);
        console.log(absentData.filter(ele => ele.classify !== '' && ele.power !== ''));
        return absentData.filter(ele => ele.classify !== '' && ele.power !== '')
    }
    // 表单调整时候风机数据结果回显
    const updatePointData = (data) => {
        console.log(data);
        existType.value = data ? '1' : '0';
        absentData = data;
    }
    defineExpose({
        getData,
        existType,
        updatePointData
    })
</script>
