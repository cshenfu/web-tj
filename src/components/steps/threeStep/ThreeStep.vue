<template>
    <div class="three-component">
        <div class="illustrate">
            <iconpark-icon class="illustrate-icon" name="jinggao"></iconpark-icon>
            <span
                >说明：系统提供以下费用项的默认值，您可根据公司项目进行相关费用的单价调整，也可不进行调整</span
            >
        </div>
        <EditTable :columns="columns" :dataSource="dataSource"></EditTable>
        <div class="handle-submit-group">
            <a-button @click.prevent="onSubmitForm(1)">保存草稿</a-button>
            <a-button class="step-next" @click.prevent="onSubmitForm(2)">一键生成报告</a-button>
        </div>
        <!-- <pdfPreview style="margin-bottom: 200px;" :src="'https://cdn.jsdelivr.net/gh/themusecatcher/resources@0.0.3/Markdown.pdf'" :theme="'light'" :width="'100vw'" height="calc(100vh - 94px)" :downloadComplete="false"></pdfPreview> -->
        <!-- <obsClient></obsClient> -->
    </div>
</template>
<script setup>
    import { reactive } from 'vue';
    import EditTable from '../../editTable/EditTable.vue';
    import pdfPreview from '../../pdfPreview/pdfPreview.vue';
    import obsClient from '../../obsClient/obsClient.vue';
    const searchKey = reactive({
        a: 'CHN',
        b: 'US'
    });
    // 搜索
    const handleSearch = (searchKey) => {
        console.log(searchKey);
    }
    // 重置
    const resetSearch = () => {
        for (const key in searchKey) {
            if (Object.hasOwnProperty.call(searchKey, key)) {
                searchKey[key] = '';
            }
        }
        handleSearch({});
    }
    // 数据源常量
    const dataSource = reactive([{
        name: '项目资金比例',
        unit: '%',
        default: 20,
        price: null,
        min: 0,
        max: 100
    },{
        name: '定员人数',
        unit: '人',
        default: 12,
        price: null,
        min: 1,
        max: 100
    },{
        name: '人工工资及福利',
        unit: '人/年',
        default: 15000,
        price: null,
        min: 0,
        max: 1000000
    }]);
    // 表头常量
    const columns = reactive([
        {
            title: '费用项',
            dataIndex: 'name',
            width: '25%',
            align: 'center',
        },
        {
            title: '单位',
            dataIndex: 'unit',
            width: '25%',
            align: 'center',
        },
        {
            title: '默认值/单价(元)',
            dataIndex: 'default',
            width: '25%',
            align: 'center',
        },
        {
            title: '调整值/单价(元)',
            dataIndex: 'price',
            width: '25%',
            align: 'center',
            isEdit: true,
            type: 1,
        },
    ]);
    // 提交数据操作
    const onSubmitForm = (type) => {
        console.log(type);
        if (type == 2) {
            
        }
    };
</script>
<style lang="scss" scoped>
    @import './ThreeStep.scss';
</style>
