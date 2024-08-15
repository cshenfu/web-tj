<template>
    <tips-modal
        title="删除提示"
        okText="确认删除"
        :openTipsModal.sync="openDeleteModal"
        @handleChangeFileModal="handleDeleteFileModal"
    >
        <span class="modalTip"> 确定删除此项目及所有历史版本么？删除后不可恢复</span>
    </tips-modal>
</template>

<script setup>
import { ref, reactive, toRefs, onBeforeMount, onMounted,watch } from 'vue';
import { message, Modal } from 'ant-design-vue';
import TipsModal from './TipsModal.vue';
import {
        detaleProject,
    } from '@/api/modules/project';
const props = defineProps({

    msg: {
        type: String,

    }
});
const emits = defineEmits(['updateList']);
const chooseListDetil = ref({})
const openDeleteModalFn = (val)=> {
    chooseListDetil.value = val
    openDeleteModal.value = true;
}
const openDeleteModal = ref(false);
const handleDeleteFileModal = (val) => {
        if (val) {
            detaleProject(chooseListDetil.value.id).then((res) => {
                if (res.code === 200) {
                    message.success('删除成功');
                    openDeleteModal.value = false;
                    emits('updateList',val);
                }
            });
        } else {
            openDeleteModal.value = false;
            emits('updateList',val);
        }
    };
onBeforeMount(() => {
})
onMounted(() => {
})

defineExpose({
    openDeleteModalFn
});
</script>
<style scoped lang='less'>
</style>