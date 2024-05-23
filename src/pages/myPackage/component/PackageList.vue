<template>
     <table-list
        class="project-table"
        :loading="loading"
        :tableData="dataList"
        :tableColumn="tableColumn"
        :page="page"
        @changePage="changePage"
    >
        <template #areaCode="record">
            <div>{{record.areaName}}</div>
        </template>
    </table-list>
</template>

<script setup>
import { ref, reactive, toRefs, onBeforeMount, onMounted, watchEffect, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import TableList from '@/components/tableList/TableList.vue';
import {OPENGING_RECORD_TABLE_LIST_CLOUMN,USAGE_RECORD_TABLE_LIST_CLOUMN} from '../myPackage'
const props = defineProps({
    activeKey: {
        type: Number,
    }
    
})
const route = useRoute();
const router = useRouter();
const tableColumn = ref([])
const loading = ref(false)
const dataList = reactive([])
const page = ref({
    pageNo: 1,
    pageSize: 10,
    totalNum: 100,
});
// 获取页面分页
const changePage = (val) => {
    let { pageNo, pageSize } = val;
    page.value.pageNo = pageNo;
    page.value.pageSize = pageSize;
    initData()
};
watch(()=>props.activeKey,(nl,ol)=> {
    if(nl ==1) {
        tableColumn.value = OPENGING_RECORD_TABLE_LIST_CLOUMN
    } else {
        tableColumn.value = USAGE_RECORD_TABLE_LIST_CLOUMN
    
    }
})
// 初始化数据
const initData = () => {}
onBeforeMount(() => {
    tableColumn.value = OPENGING_RECORD_TABLE_LIST_CLOUMN
})
onMounted(() => {
  //console.log('3.-组件挂载到页面之后执行-------onMounted')
})
watchEffect(()=>{
})

</script>
<style scoped lang='scss'>
.project-table{
    margin: 16px 24px
}
</style>