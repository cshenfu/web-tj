<template>
    <div class="edit-table-component">
        <a-table :pagination="false" :columns="props.columns" :data-source="dataList" bordered>
            <template #bodyCell="{ column, text, record }">
                <template v-if="column.isEdit">
                  
                    <a-input-number
                        v-if="column.type"
                        :min="record.min"
                        :max="record.max"
                        v-model:value="record[column.dataIndex]"
                        :controls="false"
                        style="margin: -5px 0"
                        :parser="value => record.isParseInt ? parseInt(value) : value"
                    />
                     
                    <a-input v-else v-model:value="record[column.dataIndex]" style="margin: -5px 0" />
                </template>
            </template>
        </a-table>
    </div>
</template>
<style scoped lang="scss">
    @import './EditTable.scss';
</style>
<script setup>
    import { reactive, ref, watch } from 'vue';
    import { useRoute } from 'vue-router';
    const route = useRoute();
    const props = defineProps({
        columns: {
            type: Array,
            default: () => {
                return [];
            },
        },
        dataSource: {
          type: Array,
            default: () => {
                return [];
            },
        }
    });
    const dataList = ref([]);
    watch(() => props.dataSource, (newValue, oldValue) => {
        console.log(newValue, oldValue, '结果对比');
        const arrs = [];
        if (route.query.type == 'edit') {
            newValue && newValue.forEach(ele => {
                if (ele.isEdit && (ele.default || ele.default == 0)) {
                    arrs.push(ele);
                }
            });
        } else {
            newValue && newValue.forEach(ele => {
                if (ele.default || ele.default == 0) {
                    arrs.push(ele);
                }
            });
        }
        dataList.value = arrs;
    }, {
        deep: true,
        immediate: true
    })
    const filterResult = (column, data) => {
        console.log(column);
        console.log(data);
    }
</script>
