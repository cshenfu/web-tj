<template>
    <div class="wind-weight">
        <div class="wind-weight-header">
            <a-radio-group
                @change="changeIsWindWeight"
                v-model:value="isWindWeight"
                :options="windWeightOptions"
            />
            <span @click="addWeight">+添加轮毂高度</span>
            <!-- <span @click="addWeight">+添加轮毂高度</span> -->
        </div>
        <template v-if="isWindWeight">
            <div class="add-wind-table" v-for="(item, parentIndex) in formState" :key="parentIndex">
                <ul class="add-wind-table-ul">
                    <li>
                        <span>轮毂高度 </span>
                        <a-select
                            @change="(e, option) => changHeight(e, option, parentIndex)"
                            style="width: 250px"
                            v-model:value="item.hubHeight"
                            placeholder="请选择"
                            :options="heightOptions"
                            :getPopupContainer="(trigger) => trigger.parentNode"
                        >
                        </a-select>
                    </li>
                    <li v-if="windType == 'weight'">
                        <span>塔筒节数 </span>
                        <a-select
                            @change="(e, option) => changeTowerNum(e, option, parentIndex)"
                            style="width: 250px"
                            v-model:value="item.num"
                            placeholder="请选择"
                            :options="
                                item.hubHeight <= 140
                                    ? TOWER_NUMBER.filter((item) => item.value <= 10)
                                    : TOWER_NUMBER
                            "
                            :getPopupContainer="(trigger) => trigger.parentNode"
                        >
                        </a-select>
                    </li>
                    <li v-if="props.desc" class="table-description"> 说明：{{ props.desc }} </li>
                </ul>

                <iconpark-icon
                    v-if="formState.length > 1"
                    name="shanjian"
                    class="shanjian-icon"
                    @click="deleteData(parentIndex)"
                ></iconpark-icon>
                <a-table
                    :dataSource="item.dataInfo"
                    :columns="item.columns"
                    bordered
                    size="small"
                    :pagination="false"
                >
                    <template #headerCell="{ column }">
                        <p class="self_table_title"
                            >{{ column.title }} <span v-if="column.required">*</span></p
                        >
                    </template>
                    <template #bodyCell="{ column, record, index }">
                        <div
                            class="cell-wrapper"
                            :style="{
                                height:
                                    errorState.visible &&
                                    errorState.errors.findIndex(
                                        (ele) =>
                                            ele.type == 'CHILD' &&
                                            ele.parentIndex == parentIndex &&
                                            ele.childIndex == index,
                                    ) > -1
                                        ? '50px'
                                        : 'auto',
                            }"
                        >
                            <a-input
                                v-if="
                                    column.formTypes == 'input' &&
                                    !changeDisabled(column, record, index, item, parentIndex)
                                "
                                :disabled="changeDisabled(column, record, index, item, parentIndex)"
                                :placeholder="column.placeholder"
                                v-model:value="record[column.dataIndex]"
                                @blur="handleBlur($event, parentIndex, index, column.dataIndex)"
                                @paste="handlePaste($event, parentIndex, index, column.dataIndex)"
                                :class="{
                                    'error-input': hasError(parentIndex, index, column.dataIndex),
                                }"
                            />
                            <a-select
                                v-if="
                                    column &&
                                    column.formTypes == 'select' &&
                                    !changeDisabled(column, record, index, item, parentIndex)
                                "
                                :disabled="changeDisabled(column, record, index, item, parentIndex)"
                                style="width: 130px"
                                v-model:value="record[column.dataIndex]"
                                :placeholder="column.placeholder"
                                :status="
                                    hasError(parentIndex, index, column.dataIndex) ? 'error' : ''
                                "
                                :options="TOWER_TUBE_MATERIAL"
                                :getPopupContainer="(trigger) => trigger.parentNode"
                            >
                            </a-select>
                            <span
                                v-if="changeDisabled(column, record, index, item, parentIndex)"
                                class="desc-tip"
                                >{{
                                    column && column.dataIndex == 'weight'
                                        ? column.desc || column.placeholder
                                        : column && column.dataIndex !== 'barrelSeq'
                                          ? '/'
                                          : ''
                                }}</span
                            >
                            <div
                                v-if="hasError(parentIndex, index, column ? column.dataIndex : 0)"
                                class="error-tip"
                            >
                                <!-- {{ column.placeholder || '该字段必填' }} -->
                                {{ getFieldErrorMessage(parentIndex, index, column.dataIndex) }}
                            </div>
                            <span
                                style="font-size: 12px"
                                v-if="column && column.formTypes === 'fixedName'"
                                >{{ record[column.dataIndex] }}</span
                            >
                        </div>
                    </template>
                </a-table>
                <div
                    v-if="hasError(parentIndex)"
                    style="color: red; font-size: 12px; margin-top: 16px"
                >
                    *轮毂高度>140m的塔筒材料必须满足前几节为Q355、后几节为C80，不能交叉；也不能前面为C80后面为Q355分布
                </div>
            </div>
        </template>
        <p class="add-empty-memo">说明：未填写时，系统会自动引用平台数据库较接近的风机数据</p>
    </div>
</template>

<script setup>
    import {
        ref,
        reactive,
        toRefs,
        onBeforeMount,
        onMounted,
        watchEffect,
        computed,
        watch,
    } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import { message } from 'ant-design-vue';
    import { TOWER_TUBE_MATERIAL } from '../windDevice';
    const props = defineProps({
        columns: {
            type: Array,
            default: [],
        },
        windType: {
            type: String,
        },
        desc: {
            type: String,
        },
    });
    const windWeightOptions = [
        {
            label: '暂无',
            value: 0,
        },
        {
            label: '有',
            value: 1,
        },
    ];
    const heightOptions = ref([
        {
            label: '115m',
            value: 115,
            disabled: false,
        },
        {
            label: '120m',
            value: 120,
            disabled: false,
        },
        {
            label: '125m',
            value: 125,
            disabled: false,
        },
        {
            label: '130m',
            value: 130,
            disabled: false,
        },
        {
            label: '135m',
            value: 135,
            disabled: false,
        },
        {
            label: '140m',
            value: 140,
            disabled: false,
        },
        {
            label: '160m',
            value: 160,
            disabled: false,
        },
        {
            label: '180m',
            value: 180,
            disabled: false,
        },
    ]);
    const TOWER_NUMBER = ref([
        {
            label: '5节',
            value: 5,
        },
        {
            label: '6节',
            value: 6,
        },
        {
            label: '7节',
            value: 7,
        },
        {
            label: '8节',
            value: 8,
        },
        {
            label: '9节',
            value: 9,
        },
        {
            label: '10节',
            value: 10,
        },
    ]);
    // 表格字段合集
    const dataIndexObject = ref({});
    const formState = ref([
        {
            hubHeight: 115,
            num: 5,
            dataInfo: [],
            columns: props.columns,
        },
    ]);
    // 校验数据是否完整
    const errorState = ref({
        visible: false,
        errors: [],
    });

    const isWindWeight = ref(0);

    const formatDataInfo = () => {
        const formatFormState = JSON.parse(JSON.stringify(formState.value));
        formatFormState.forEach((item) => {
            item.columns.forEach((column) => {
                if (column.dataIndex == 'material' || column.dataIndex == 'tmm') {
                    column.required = item.hubHeight > 140;
                }
            });
            console.log(item.columns);
            item.dataInfo.forEach((data) => {
                // 超过140属于混塔
                if (item.hubHeight > 140) {
                    // if (data.material == '/') {
                    //     data.material = null;
                    // }
                    // if (data.tmm == '/') {
                    //     data.tmm = '';
                    // }
                } else {
                    data.material = null;
                    data.tmm = null;
                }
            });
        });
        console.log(formatFormState, '最后处理完的');
        formState.value = [...formatFormState];
        console.log(formState.value, 'formState.value');
    };
    // 选择是否有数据
    const changeIsWindWeight = (e) => {
        console.log('选择', e);

        if (!e.target.value) {
            formState.value = [
                {
                    hubHeight: 115,
                    num: 5,
                    dataInfo: [],
                    columns: props.columns,
                },
            ];
        } else {
            fillData();
        }
        updateHeightOptions();
    };
    // 初始化是否禁用
    const changeDisabled = (column, record, index, partent, parentIndex) => {
        // console.log(partent,parentIndex,'我就是看看', column.dataIndex, record, index);
        if (column) {
            if (column.dataIndex == 'weight' && index !== 0) {
                return true;
            }
            if (partent.hubHeight > 140) {
                if (
                    (column.dataIndex == 'material' && index == 0) ||
                    (column.dataIndex == 'tmm' && index == 0)
                ) {
                    return true;
                }
            }
            if (partent.hubHeight <= 140) {
                // console.log(column.dataIndex, '我就是看看ssssss');
                if (column.dataIndex == 'material' || column.dataIndex == 'tmm') {
                    return true;
                }
            }
        }
        return false;
    };
    const getFieldErrorMessage = (parentIdx, childIdx, field) => {
        const valName = `风机${parentIdx + 1}`;
        const sectionName = `${valName} - 第${childIdx + 1}节`;
        const err = errorState.value.errors.find(
            (e) => e.location === sectionName && e.field === field,
        );
        return err?.expected || '该字段有误';
    };
    // 高度调整逻辑
    const changHeight = (e, options, index) => {
        console.log('我就是看看', e, options, index);
        // 小于等于140高度，塔筒节数会有变化
        if (e <= 140 && formState.value[index]['num'] && formState.value[index]['num'] > 10) {
            formState.value[index]['num'] = 10;
            fillData(index);
        }
        updateHeightOptions();
        props.windType == 'weight' && formatDataInfo();
        validateFormState();
    };
    // 改变塔筒
    const changeTowerNum = (e, options, index) => {
        console.log(index, '塔筒节数', e, options);
        fillData(index);
        validateFormState();
    };
    // 删除数据
    const deleteData = (parentIndex) => {
        console.log('删除数据', parentIndex);
        formState.value.splice(parentIndex, 1);
        updateHeightOptions(); // 删除后更新选项状态
    };
    const route = useRoute();

    const router = useRouter();
    // 增加数据
    const addWeight = () => {
        if (!isWindWeight.value) return;
        // 前置验证
        errorState.value = {
            visible: false,
            errors: [],
        };
        validateFormState();
        console.log(errorState.value, '错误情况');
        if (errorState.value.errors.length > 0) return;
        updateHeightOptions();
        // 获取所有已选的高度值
        const selectedLevels = new Set(formState.value.map((item) => item.hubHeight));

        // 计算未选的高度选项
        const availableHeights = heightOptions.value
            .filter((opt) => !selectedLevels.has(opt.value))
            .map((opt) => opt.value);
        if (availableHeights.length === 0) {
            message.warning('所有可选高度均已添加');
            return;
        }

        // 添加第一个可用高度
        formState.value.push({
            hubHeight: availableHeights[0],
            num: 5,
            dataInfo: [],
            columns: props.columns,
        });
        fillData();
    };
    const updateHeightOptions = () => {
        const selectedHeights = new Set(formState.value.map((item) => item.hubHeight));
        heightOptions.value = heightOptions.value.map((opt) => ({
            ...opt,
            disabled: selectedHeights.has(opt.value),
        }));
        console.log(heightOptions.value, selectedHeights);
    };
    // 校验塔筒材料是否符合需求规则（超过140m塔筒材料必须满足前几节为Q355，后几节为C80，不能交叉）
    const validateMaterialOrder = (arr) => {
        if (!Array.isArray(arr)) {
            throw new Error('输入必须是一个数组');
        }
        if (
            arr.filter((ele) => ele.material == 'Q355').length == arr.length ||
            arr.filter((ele) => ele.material == 'C80').length == arr.length
        ) {
            return false;
        }

        let hasSwitched = false; // 标记是否已经从 Q355 切换到 C80
        let previousValue = null; // 记录前一个值

        for (const item of arr) {
            // 检查对象是否有 material 属性
            if (!item.hasOwnProperty('material')) {
                throw new Error('数组中的对象必须包含 material 属性');
            }

            const currentValue = item.material;

            // 检查值是否有效
            if (currentValue !== 'Q355' && currentValue !== 'C80') {
                throw new Error('material 的值只能是 Q355 或 C80');
            }

            // 如果是第一个元素，只需记录值
            if (previousValue === null) {
                previousValue = currentValue;
                continue;
            }

            // 检查顺序是否正确
            if (hasSwitched) {
                // 如果已经切换过，后面必须都是 C80
                if (currentValue !== 'C80') {
                    return false;
                }
            } else {
                // 如果还没切换过
                if (currentValue === 'C80' && previousValue === 'Q355') {
                    // 从 Q355 切换到 C80
                    hasSwitched = true;
                } else if (currentValue === 'Q355' && previousValue === 'C80') {
                    // 出现 C80 在 Q355 前面的情况
                    return false;
                }
                // 其他情况继续检查
            }

            previousValue = currentValue;
        }

        return true;
    };
    // 校验材料分布规则
    const validateMaterilaDistribution = (val, valIndex, errors) => {
        const valName = `风机${valIndex + 1}`;
        const materials = val.dataInfo.map((section) => section.material);
        // 1. 查找所有材料变化点
        const changePoints = [];
        for (let i = 1; i < materials.length; i++) {
            if (materials[i] !== materials[i - 1]) {
                changePoints.push(i);
            }
        }

        // 2. 检查变化次数（只允许一个变化点）
        if (changePoints.length > 1) {
            // 报告所有多余的变化点（第一个变化点除外）
            changePoints.slice(1).forEach((changeIndex) => {
                errors.push({
                    title: '材料分布错误',
                    location: `${valName} - 第${changeIndex + 1}节`,
                    description: `材料从 ${materials[changeIndex - 1]} 变为 ${
                        materials[changeIndex]
                    }`,
                    expected: '只允许一次材料变化（Q355→C80 或 C80→Q355）',
                    field: 'material',
                });
            });
        }

        // 3. 检查变化点后的材料一致性
        if (changePoints.length > 0) {
            const firstChangePoint = changePoints[0];
            const expectedMaterial = materials[firstChangePoint];

            // 检查从第一个变化点开始的所有节段
            for (let i = firstChangePoint; i < materials.length; i++) {
                if (materials[i] !== expectedMaterial) {
                    errors.push({
                        title: '材料分布不一致',
                        location: `${valName} - 第${i + 1}节`,
                        description: `应为 ${expectedMaterial}，实际为 ${materials[i]}`,
                        expected: '变化后所有节段材料必须相同',
                        field: 'material',
                    });
                }
            }
        }
    };
    // 校验每一项数据的每一项是否填写以及必填逻辑
    const validateFormState = () => {
        let errors = [];
        if (!isWindWeight.value) return errors;
        formState.value.forEach((parentItem, parentIndex) => {
            const valName = `风机${parentIndex + 1}`;

            // 校验子级表格数据 dataInfo
            parentItem.dataInfo.forEach((childItem, childIndex) => {
                const sectionName = `${valName} - 第${childIndex + 1}节`;

                Object.entries(childItem).forEach(([key, value]) => {
                    const column = parentItem.columns.find((c) => c.dataIndex === key);
                    const isRequired = column?.required !== false;
                    if (props.windType === 'weight') {
                        if (key === 'weight' && childIndex !== 0) {
                            return false;
                        }
                        if ((key === 'material' || key === 'tmm') && childIndex === 0) {
                            return false;
                        }
                    }
                    if (isRequired && (value === undefined || value === null || value === '')) {
                        console.log(props.windType, parentItem)
                        errors.push({
                            title: '字段未填写',
                            location: sectionName,
                            description: `${column?.title || key} 为空`,
                            expected: `请输入${column?.title || key}`,
                            field: key,
                        });
                    } 
                });
            });

            // 塔筒材料数据填写完整情况下需要验证塔筒材料填写顺序
            const filterMaterialDatas = parentItem.dataInfo.filter((item) => item.material);
            console.log(filterMaterialDatas, '塔筒材料数据', props.windType, parentItem.hubHeight, parentItem.dataInfo);
            if (
                parentItem.hubHeight > 140 &&
                filterMaterialDatas.length == parentItem.dataInfo.length - 1
            ) {
                const checkResult = validateMaterialOrder(filterMaterialDatas);
                console.log('checkResult', checkResult);
                if (!checkResult) {
                    errors.push({ type: 'PARENT', index: parentIndex });
                }
            }
        });
        console.log('进入验证', errors);

        // 附加塔筒重量类校验（材料、厚度等）
        // if (errors.length === 0 && props.windType === 'weight') {
        //     const towerErrors = validateTowerForm();
        //     errors.push(...towerErrors);
        // }

        // 更新错误状态
        errorState.value = {
            visible: errors.length > 0,
            errors,
        };
        return errors;
    };
    // const validateFormState = () => {
    //     const errors = [];
    //     if (!isWindWeight.value) return errors;
    //     formState.value.forEach((parentItem, parentIndex) => {
    //         if (!parentItem.hubHeight) {
    //             errors.push({ type: 'PARENT', index: parentIndex });
    //         }
    //         console.log('parentItem', parentItem.columns);

    //         // 验证子级dataInfo
    //         parentItem.dataInfo.forEach((childItem, childIndex) => {
    //             console.log('childItem', childItem, parentItem.columns, childIndex);
    //             const emptyFields = Object.entries(childItem)
    //                 .filter(([key]) => {
    //                     let column = null;
    //                     if (childIndex == 0) {
    //                         column = parentItem.columns.find((c) => c.dataIndex === key && (key != 'material' || key == 'tmm'));
    //                     } else {
    //                         column = parentItem.columns.find((c) => c.dataIndex === key && key != 'weight');
    //                     }
    //                     // column = parentItem.columns.find((c) => c.dataIndex === key && !(c.dataIndex == 'weight' && childIndex == 0) && !(c.dataIndex == 'material' && childIndex > 0));
    //                     return column?.required !== false;
    //                 })
    //                 .filter(([_, value]) => !value && value !== 0)
    //                 .map(([key]) => key);
    //             console.log(emptyFields)
    //             if (emptyFields.length > 0) {
    //                 errors.push({
    //                     type: 'CHILD',
    //                     parentIndex,
    //                     childIndex,
    //                     fields: emptyFields,
    //                 });
    //             }
    //         });
    //         const filterMaterialDatas = parentItem.dataInfo.filter((item) => item.material);
    //         if (
    //             parentItem.hubHeight > 140 &&
    //             filterMaterialDatas.length == parentItem.dataInfo.length
    //         ) {
    //             const checkResult = validateMaterialOrder(parentItem.dataInfo);
    //             console.log('checkResult', checkResult);
    //             if (!checkResult) {
    //                 errors.push({ type: 'PARENT', index: parentIndex });
    //             }
    //         }
    //     });
    //     if (errors.length > 0) {
    //         errorState.value = {
    //             visible: true,
    //             errors: errors,
    //         };
    //     } else {
    //         errorState.value = {
    //             visible: false,
    //             errors: [],
    //         };
    //     }
    //     console.log('组件内', errors);

    //     return errors;
    // };
    // 页面提示错误
    const hasError = (parentIdx, childIdx, field) => {
        let result = false;
        if (field) {
            const valName = `风机${parentIdx + 1}`;
            const sectionName = `${valName} - 第${childIdx + 1}节`;
            result = errorState.value.errors.some(
                (err) => err.location === sectionName && err.field === field,
            );
        } else {
            result = errorState.value.errors.some(
                (err) => err.type === 'PARENT' && err.index === parentIdx,
            );
        }
        return result;

        // let result;

        // if (field) {
        //     result = errorState.value.errors.some(
        //         (err) =>
        //             err.type === 'CHILD' &&
        //             err.parentIndex === parentIdx &&
        //             err.childIndex === childIdx &&
        //             err.fields.includes(field),
        //     );
        // } else {
        //     result = errorState.value.errors.some(
        //         (err) => err.type === 'PARENT' && err.index === parentIdx,
        //     );
        // }
        // return result;
    };

    // 失去焦点
    const handleBlur = (event, parentIndex, childIndex, field) => {
        // console.log(event, parentIndex, childIndex, field);
        const index = formState.value[parentIndex]['columns'].findIndex(
            (col) => col.dataIndex === field,
        );
        // console.log(index, formState.value[parentIndex], formState.value[parentIndex]['hubHeight']);
        // console.log(
        //     formState.value[parentIndex].dataInfo[childIndex][field],
        //     formState.value[parentIndex]['columns'][index].min,
        // );
        // 数字类型若输入非数字，则清空
        if (formState.value[parentIndex]['columns'][index]['dataType'] === 'number') {
            if (isNaN(Number(formState.value[parentIndex].dataInfo[childIndex][field]))) {
                formState.value[parentIndex].dataInfo[childIndex][field] = null;
                return false;
            }
        }
        if (
            index > -1 &&
            formState.value[parentIndex]['columns'][index].required &&
            formState.value[parentIndex]['columns'][index].min
        ) {
            if (
                formState.value[parentIndex].dataInfo[childIndex][field] <
                formState.value[parentIndex]['columns'][index].min
            ) {
                formState.value[parentIndex].dataInfo[childIndex][field] =
                    formState.value[parentIndex]['columns'][index].min;
            } else if (
                formState.value[parentIndex].dataInfo[childIndex][field] >
                formState.value[parentIndex]['columns'][index].max
            ) {
                formState.value[parentIndex].dataInfo[childIndex][field] =
                    formState.value[parentIndex]['columns'][index].max;
            }
        }
    };
    // 粘贴
    const handlePaste = (event, parentIndex, startRowIndex, startColKey) => {
        event.preventDefault();
        try {
            const clipboardData = event.clipboardData || window.clipboardData;
            const pastedData = clipboardData.getData('text');

            // 解析粘贴数据
            const rows = pastedData
                .trim()
                .split(/\r\n|\n|\r/)
                .map((row) => row.split('\t'));

            // 空内容校验
            if (rows.length === 0 || rows[0].length === 0) {
                message.warning('粘贴内容为空');
                return;
            }

            // 获取可编辑列配置
            const colKeys = formState.value[parentIndex]['columns']
                .filter((col) => col.required)
                .map((col) => col.dataIndex);

            const startColIndex = colKeys.indexOf(startColKey);

            // 列起始位置校验
            if (startColIndex === -1) {
                message.error('当前列不可编辑');
                return;
            }

            // 列数一致性校验
            const expectedColCount = rows[0].length;
            const isConsistent = rows.every((row) => row.length === expectedColCount);
            if (!isConsistent) {
                message.error('粘贴数据的列数不一致');
                return;
            }

            // 可用列数校验
            const availableCols = colKeys.length - startColIndex;
            if (expectedColCount > availableCols) {
                message.error(`超出可粘贴列数限制，最大允许 ${availableCols} 列`);
                return;
            }

            // 行数限制校验（可选）
            const maxAllowedRows = 100; // 根据需求配置
            if (rows.length > maxAllowedRows) {
                message.error(`超过最大允许粘贴行数（${maxAllowedRows}）`);
                return;
            }
            const existingRowCount = formState.value[parentIndex].dataInfo.length;
            const endRowIndex = startRowIndex + rows.length - 1;
            if (endRowIndex >= existingRowCount) {
                message.warning(
                    `粘贴行数超出现有数据行数，将截断至 ${existingRowCount - startRowIndex} 行`,
                );
                rows.length = existingRowCount - startRowIndex;
            }
            rows.forEach((row, rowOffset) => {
                const currentRowIndex = startRowIndex + rowOffset;
                if (currentRowIndex < existingRowCount) {
                    row.forEach((value, colOffset) => {
                        const currentColIndex = startColIndex + colOffset;
                        const colKey = colKeys[currentColIndex];

                        if (colKey) {
                            formState.value[parentIndex].dataInfo[currentRowIndex][colKey] = value;
                        }
                    });
                }
            });
        } catch (error) {
            console.log('粘贴报错', error);

            message.error('粘贴失败: ' + error.message);
        }
    };
    // 填充数据
    const fillData = (index) => {
        let dataInfoIndex = index || index == 0 ? index : formState.value.length - 1;
        console.log(dataInfoIndex, '索引值');
        const currentData = formState.value[dataInfoIndex];
        console.log(currentData, '当前数据')
        if (props.windType == 'weight') {
            // dataInfo的数组为空时直接赋值
            if (currentData.dataInfo.length === 0) {
                // let num = currentData.num + 1
                for (let i = 0; i <= currentData.num; i++) {
                    const newItem = JSON.parse(JSON.stringify(dataIndexObject.value));
                    newItem.barrelSeq = i === 0 ? '风机机舱+叶轮' : `${i}节`;
                    currentData.dataInfo.push(newItem);
                }
            } else {
                const diff = currentData.num - (currentData.dataInfo.length - 1);
                if (diff > 0) {
                    const startIndex = currentData.dataInfo.length;
                    for (let i = 0; i < diff; i++) {
                        const newItem = JSON.parse(JSON.stringify(dataIndexObject.value));
                        newItem.barrelSeq = `${startIndex + i}节`;
                        currentData.dataInfo.push(newItem);
                    }
                } else if (diff < 0) {
                    currentData.dataInfo.splice(currentData.num + 1, -diff);
                }
            }
            console.log('currentData:', currentData);
            props.windType == 'weight' && formatDataInfo();
        } else {
            let keArr = {
                0: '正常运行荷载工况',
                1: '极端荷载工况',
                2: '疲劳荷载工况（上限）',
                3: '疲劳荷载工况（下限）',
            };
            for (let i = 0; i < 4; i++) {
                const newItem = { ...dataIndexObject.value };
                newItem.towerLoadType = keArr[i];
                formState.value[dataInfoIndex].dataInfo.push(newItem);
            }
        }
        console.log('formState:', formState.value);
    };
    // 更新数据
    const updateData = (val) => {
        let obj = [
            {
                hubHeight: 115,
                num: 5,
                dataInfo: [],
                columns: [...props.columns],
            },
        ];
        formState.value = val && val.length > 0 ? val : [...obj];
        isWindWeight.value = val.length > 0 ? 1 : 0;
        updateHeightOptions();
    };
    onBeforeMount(() => {
        TOWER_NUMBER.value = [];
        for (let index = 5; index <= 60; index++) {
            TOWER_NUMBER.value.push({
                label: index + '节',
                value: index,
            });
        }
        dataIndexObject.value = props.columns.reduce((acc, column) => {
            acc[column.dataIndex] = '';
            return acc;
        }, {});
    });
    onMounted(() => {
        if (!route.query.type) {
            if (isWindWeight.value) {
                fillData();
            }
        } else {
            // 编辑；编辑时更新数据
        }
    });
    watch(
        () => props.columns,
        () => {},
        {
            deep: true,
            immediate: true,
        },
    );
    // 暴露给父组件
    defineExpose({ formState, validateFormState, updateData });
</script>
<style scoped lang="scss">
    .wind-weight {
        .wind-weight-header {
            span {
                color: #036b64;
                font-weight: bold;
                cursor: pointer;
            }
        }
        .add-wind-table {
            width: calc(80% - 30px);
            margin-top: 20px;
            position: relative;
            .add-wind-table-ul {
                display: flex;
                background: #f2f7f7;
                height: 60px;

                li {
                    display: flex;
                    justify-content: center; // 水平居中
                    align-items: center; // 垂直居中
                    margin: 0 20px;
                    span {
                        margin-right: 15px;
                    }
                    &.table-description {
                        margin-left: auto;
                        color: #999;
                    }
                }
            }
            .shanjian-icon {
                font-size: 16px;
                position: absolute;
                top: 30px;
                right: -40px;
                transform: translate(-50%, -50%);
                cursor: pointer;
            }
            .self_table_title {
                span {
                    color: red;
                }
            }
        }
        .add-empty-memo {
            margin-top: 20px;
            color: rgba(187, 187, 187, 1);
            font-size: 14px;
        }
        .cell-wrapper {
            position: relative;
            display: flex;
            flex-direction: column;
            justify-content: center;
            // height: 50px;
        }
        .error-input {
            border-color: #ff4d4f !important;
        }
        .error-tip {
            color: #ff4d4f;
            font-size: 12px;
            // position: absolute;
            // bottom: -18px;
            // left: 0;
        }
        .desc-tip {
            color: #999;
            font-size: 12px;
        }
        :deep(.error-select .ant-select-selector) {
            border-color: #ff4d4f !important;
        }
        :deep(.ant-select-disabled .ant-select-selector) {
            background: rgba($color: #3d3d3d, $alpha: 0.08) !important;
        }
        :deep(.ant-input-disabled) {
            background: rgba($color: #3d3d3d, $alpha: 0.08) !important;
        }
    }
</style>
