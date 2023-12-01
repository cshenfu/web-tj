<template>
    <div class="three-component">
        <div class="illustrate">
            <iconpark-icon class="illustrate-icon" name="jinggao"></iconpark-icon>
            <span>说明：系统提供以下费用项的默认值，您可根据公司项目进行相关费用的单价调整，也可不进行调整</span>    
        </div>
        <EditTable></EditTable>
    </div>
</template>
<script setup>
import EditTable from '../../editTable/EditTable.vue';
</script>
<style lang="scss" scoped>
.three-component{
    width: 672px;
    margin: 0 auto;
    .illustrate{
        height: 42px;
        background: #FEF1DF;
        border-radius: 4px;
        display: flex;
        align-items: center;
        margin-bottom: 16px;
        .illustrate-icon{
            margin: 0 12px;
        }
    }
}

</style>