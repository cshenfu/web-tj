<template>
    <div class="edit-table-component">
        <a-table :pagination="false" :columns="columns" :data-source="dataSource" bordered>
            <template #bodyCell="{ column, text, record }">
                <template v-if="column.dataIndex === 'address'">
                    <a-input-number
                    :min="0"
                    v-model:value="record.address"
                    :controls="false"
                    style="margin: -5px 0"
                />
                </template>
            </template>
        </a-table>
    </div>
</template>
<style scoped lang="scss">
.edit-table-component{
  margin: 0 auto 40px auto;
}
:deep(.ant-table-thead > tr > th){
    background: #F2F7F7;
    font-size: 14px;
    font-weight: 500;
}
:deep(.ant-table-tbody > tr > td) {
    border-right: 1px solid #E4E6EE !important;
    font-size: 12px;
}
:deep(.ant-table-cell) {
    padding: 0 !important;
    height: 34px;
    min-height: 34px;
    background: #FAFAFA;
    border-color: #E4E6EE;
    border-right-color: #E4E6EE;
}
:deep(.ant-table-cell .ant-input-number){
    border: none;
    width: 100%;
    border-radius: 0;
    margin-bottom: 1px !important;
}
:deep(.ant-input-number-input){
    text-align: center;
    font-size: 12px;
}
</style>
<script setup lang="ts">
import { reactive, ref } from 'vue';

const columns = [
  {
    title: '单位',
    dataIndex: 'name',
    width: '25%',
    align: 'center'
  },
  {
    title: '单位',
    dataIndex: 'name',
    width: '25%',
    align: 'center'
  },
  {
    title: '默认值/单价(元)',
    dataIndex: 'age',
    width: '25%',
    align: 'center'
  },
  {
    title: '调整值/单价(元)',
    dataIndex: 'address',
    width: '25%',
    align: 'center'
  }
];
const data = [];
for (let i = 0; i < 10; i++) {
  data.push({
    key: i.toString(),
    name: `Edrward ${i}`,
    age: 32,
    address: '',
  });
}
const dataSource = ref(data)

</script>