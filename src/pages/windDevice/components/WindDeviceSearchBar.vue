<template>
        <SearchBar
            :searchKey="searchKey"
            @handleSearch="(e) => handleSearch(e)"
            @resetSearch="resetSearch"
        >
            <a-flex :vertical="false" wrap="wrap" class="my-project-list-search">
                <div class="search-item">
                    <a-input
                        v-model:value="searchKey.deviceCode"
                        placeholder="编号"
                        style="width: 220px; text-align: center"
                        allowClear
                    >
                        <template #suffix>
                            <iconpark-icon name="sousuo" size="12"></iconpark-icon>
                        </template>
                    </a-input>
                </div>
                <div class="search-item">
                    <a-input
                        v-model:value="searchKey.deviceModel"
                        placeholder="型号名称"
                        style="width: 220px; text-align: center"
                        allowClear
                    >
                        <template #suffix>
                            <iconpark-icon name="sousuo" size="12"></iconpark-icon>
                        </template>
                    </a-input>
                </div>
                <div class="search-item">
                    <a-input
                        v-model:value="searchKey.ratedPower"
                        placeholder="额定功率kW"
                        style="width: 220px; text-align: center"
                        allowClear
                    >
                        <template #suffix>
                            <iconpark-icon name="sousuo" size="12"></iconpark-icon>
                        </template>
                    </a-input>
                </div>
                <div class="search-item">
                    <a-input
                        v-model:value="searchKey.manufacturer"
                        placeholder="制造厂家"
                        style="width: 220px; text-align: center"
                        allowClear
                    >
                        <template #suffix>
                            <iconpark-icon name="sousuo" size="12"></iconpark-icon>
                        </template>
                    </a-input>
                </div>
            </a-flex>
        </SearchBar>
</template>

<script setup>
import { ref, reactive, toRefs, onBeforeMount, onMounted, watchEffect, computed } from 'vue';
import SearchBar from '@/components/searchBar/SearchBar.vue';
const emits = defineEmits(['search']);
const searchKey = ref({
    deviceCode:'',
    deviceModel: '',
    ratedPower:'',
    manufacturer:''
});
// 搜索
/**
 * 处理搜索事件的方法
 * 触发父组件的 search 事件，传递搜索关键字和页码参数
 * @emits search - 发送搜索事件，参数为 {searchKey: string, page: number}
 */
const handleSearch = () => {
    emits('search', searchKey.value);
};
// 重置
const resetSearch = () => {
    for (const key in searchKey.value) {
        if (Object.hasOwnProperty.call(searchKey.value, key)) {
            searchKey.value[key] = null;
        }
    }
    emits('search', searchKey.value);
};
onBeforeMount(() => {
})
onMounted(() => {
})

defineExpose({
    resetSearch,
    searchKey
})


</script>
<style scoped lang='scss'>
$primary-color: var(--theme);
$illustrate-color: #7C8294;
.my-project-list-search {
    display: flex;
    align-items: flex-start;
}
.search-item {
    display: flex;
    justify-content: flex-start;
    align-items: center;
    margin-right: 12px;
    margin-bottom: 14px;
    //  border: 1px solid red;

    &:last-child {
        margin-right: 0;
    }
    .custom-time-picker {
        height: 30px;
    }

    .search-label-self {
        flex: 0 0 auto;
        margin-right: 12px;
        font-size: 12px;
        color: #363b4d;
    }

    .site-input-split {
        margin-left: 1px;
        background-color: #fff;
    }

    .site-input-left {
        border-right-width: 1px;
        border-right-color: transparent;

        &:hover,
        &:focus {
            border-right-color: $primary-color;
            border-left-width: 1px;
            border-right-width: 1px;
        }
    }

    .site-input-right {
        border-left-width: 1px;
        border-left-color: transparent;

        &:hover,
        &:focus {
            border-left-color: $primary-color;
            border-left-width: 1px;
            border-right-width: 1px;
        }
    }

    // 联合输入框
    .range-number-cont {
        height: 30px;
        border: 1px solid red;
        display: flex;
        justify-content: space-between;
        z-index: 1;
        white-space: nowrap;
        border: 1px solid #ccc;
        box-sizing: border-box;
        border-radius: 6px;
        align-items: center;
        background-color: #fff;
        transition: all linear 0.1s;

        .custom-icon {
            flex: none;
            width: 12px;
            text-align: center;
        }

        &.unActive {
            border-color: #ccc;
        }

        &.active {
            border-color: $primary-color;
        }

        &.error {
            border-color: red;
        }

        :deep(.ant-input-number) {
            flex: 1;
            position: relative;
            z-index: 11;
            border-color: transparent;
            background-color: transparent;
            box-shadow: none;

            &:first-child {
                border-radius: 6px 0 0 6px;
                border-right: none;
            }

            &:last-child {
                border-radius: 0 6px 6px 0;
                border-left: none;
            }
        }

        :deep(
                .ant-input-number-status-error:not(.ant-input-number-disabled):not(
                        .ant-input-number-borderless
                    ).ant-input-number:hover
            ) {
            border-color: transparent;
            box-shadow: none;
        }

        :deep(
                .ant-input-number-status-error:not(.ant-input-number-disabled):not(
                        .ant-input-number-borderless
                    ).ant-input-number:focus
            ) {
            border-color: transparent;
            box-shadow: none;
        }
    }
}
</style>