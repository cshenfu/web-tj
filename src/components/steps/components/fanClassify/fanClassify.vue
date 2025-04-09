<template>
    <div class="fan-classify-components">
        <p class="flex-horizontal" v-for="(exist, existIndex) in existData" :key="existIndex">
            <a-radio-group v-model:value="existType" name="radioGroup" @change="changeExistType">
                <a-radio value="1">有</a-radio>
                <a-radio value="0">系统自动比选</a-radio>
            </a-radio-group>
        </p>
    </div>
    <!-- 风机类型 -->
    <div class="handleComponent" v-if="existType == '1'">
        <div class="handele-content" v-for="(absent, absentIndex) in absentData">
            <div class="flex-horizontal handle-item">
                <span>
                    <label>品牌</label>
                    <a-tooltip
                        :trigger="['focus']"
                        placement="topLeft"
                        overlay-class-name="numeric-input"
                    >
                        <template v-if="absent.classify" #title>
                            <span class="numeric-input-title">
                                {{ absent.classify }}
                            </span>
                        </template>
                        <a-input
                            autocomplete="off"
                            placeholder="如：金风"
                            style="width: 120px"
                            v-model:value="absent.classify"
                        />
                    </a-tooltip>
                </span>
                <span class="float-left">
                    <label>额定功率</label>
                    <a-input-number
                        :min="5"
                        autocomplete="off"
                        style="width: 140px"
                        :controls="false"
                        placeholder="如：6.25"
                        addon-after="MW"
                        v-model:value="absent.power"
                        @blur="(e) => changeAbsentPower(e, absentIndex)"
                    />
                </span>
                <div class="cursor-point-components">
                    <span class="cursor-point" v-show="absentData.length > 1">
                        <iconpark-icon
                            name="shanjian"
                            @click="subAbsent(absentIndex)"
                        ></iconpark-icon>
                    </span>
                    <span class="cursor-point" v-show="fanClassifyCountMax">
                        <iconpark-icon name="tianjia" @click="addAbsent()"></iconpark-icon>
                    </span>
                </div>
            </div>
            <div
                class="upload-error"
                v-if="absent.errorMsg"
                style="color: #ff4d4f; font-size: 12px; margin: 5px 0"
            >
                <iconpark-icon name="jinggao" size="14px" class="upload-error-icon"></iconpark-icon
                >{{ absent.errorMsg }}
            </div>
        </div>
    </div>
    <p class="fan-classify-tips" v-if="existType == '1'">在机型比选阶段，若仅有一个指定机型系统最终会选择此机型；若有多个指定机型，最终以实际比选最优的机型为准；若无倾向机型系统会按自动按照默认策略进行最优比选</p>
</template>
<style lang="scss" scoped>
    @import './fanClassify.scss';
</style>
<script setup>
    import { message } from 'ant-design-vue';
    // import { emit } from 'process';
    import { reactive, ref, computed } from 'vue';
    import { getSimpleCapacityList } from '@/api/modules/wind/firstStep';
    const emits = defineEmits(['checkValue']);
    // 是否有风机类型
    const existType = ref('0');
    // 不存在的风机类型数据
    let absentData = ref([
        {
            classify: '',
            power: '',
            errorMsg: '',
        },
    ]);
    // 已存在的风机类型数据
    const existData = reactive([
        {
            classify: '',
            power: '',
        },
    ]);
    // 容量
    const simpleCapacityList = ref([]);
    // 判断用户添加风机类型数量
    const fanClassifyCountMax = computed(() => {
        // 手动填写显示情况下判断
        return absentData.value.length + existData.length < 6;
    });
    // 删减手填风机类型
    const subAbsent = (index) => {
        absentData.value.splice(index, 1);
        // 手动触发风电类型表单验证
        emits('checkValue', true);
    };
    // 添加手填风机类型
    const addAbsent = () => {
        absentData.value.push({
            classify: '',
            power: '',
        });
    };
    // 获取风机类型数据结果
    const getData = () => {
        // console.log(absentData.filter(ele => ele.classify !== '' && ele.power !== ''));
        return absentData.value.filter((ele) => ele.power !== '');
    };
    // 表单调整时候风机数据结果回显
    const updatePointData = (data) => {
        console.log(data);
        existType.value = data ? '1' : '0';
        absentData.value = data;
    };
    const changeAbsentPower = async (e, index) => {
        if (absentData.value.length) {
            for (let index = 0; index < absentData.value.length; index++) {
                const ele = absentData.value[index];
                console.log(ele);
                ele.power && (ele.power = (ele.power * 1).toFixed(2));
            }
        }
        if (!absentData.value.filter(ele => !!ele.power).length) {
            return;
        }
        if (simpleCapacityList.value < 1) {
            await getCapacityList();
        }
        let result = simpleCapacityList.value.filter(
            (m) => m == Number(absentData.value[index]['power']),
        );
        console.log(result);
        if (result.length < 1) {
            absentData.value[index]['errorMsg'] =
                `系统暂未收录${e.target.value}MW机型，请调整额定功率或联系平台客服处理`;
        } else {
            absentData.value[index]['errorMsg'] = '';
        }
        emits('checkValue', true);
    };
    // 切换倾向使用风机类型单选按钮
    const changeExistType = (target) => {
        if (target.target.value == '0') {
            absentData.value = [
                {
                    classify: '',
                    power: '',
                    errorMsg: '',
                },
            ];
            // 已存在的风机类型数据
            existData.value = [
                {
                    classify: '',
                    power: '',
                },
            ];
        }
    }
    // 获取容量列表
    const getCapacityList = async () => {
        try {
            let res = await getSimpleCapacityList();
            if (res.code == 200) {
                simpleCapacityList.value = res.data ? res.data : [];
            }
        } catch (err) {
            console.log('报错', err);
        }
    };
    defineExpose({
        getData,
        existType,
        updatePointData,
    });
</script>
