<template>
    <div class="project-list">
        <div class="project-tabs">
            <ul class="project-tabs-ul">
                <li
                    class="project-tabs-li"
                    @click="chooseTabs(1)"
                    :class="activeKey == 1 ? 'active' : ''"
                    >我的项目({{ projectListTotal }})</li
                >
                <!-- <li
                    class="project-tabs-li"
                    @click="chooseTabs(2)"
                    :class="activeKey == 2 ? 'active' : ''"
                    >项目草稿({{ draftListTotal }})</li
                > -->
                <li
                    class="project-tabs-li"
                    @click="chooseTabs(2)"
                    :class="activeKey == 2 ? 'active' : ''"
                    >自动布机({{ automaticTotal }})</li
                >
            </ul>
        </div>
        <div class="project-content">
            <my-project-list
                v-show="activeKey == 1"
                v-model:projectListTotal="projectListTotal"
            ></my-project-list>
            <automatic-list   v-show="activeKey == 2" v-model:automaticTotal="automaticTotal"></automatic-list>
            <!-- <draft-project-list
                v-show="activeKey == 2"
                v-model:draftListTotal="draftListTotal"
            ></draft-project-list> -->
        </div>
    </div>
</template>
<script setup>
    import { ref, reactive, toRefs, onBeforeMount, onMounted, watchEffect, computed } from 'vue';
    import MyProjectList from './components/MyProjectList.vue';
    import DraftProjectList from './components/DraftProjectList.vue';
    import AutomaticList from './components/AutomaticList.vue';
    import { useRoute, useRouter } from 'vue-router';
    import { getProvince } from '@/api/modules/base';
    import useAreaDataStore from '@/pinia/modules/areaData';
    let areaDataStore = useAreaDataStore();
    const activeKey = ref('1');
    const chooseTabs = (index) => {
        if (index == 1) {
          console.log('项目列表查看');
            // 用户行为日志--项目列表查看
            gtag('event', 'view_project_list', {
                user_info_id: sessionStorage.getItem('userId'),
            });
        } else {
            // 用户行为日志--项目草稿查看
            gtag('event', 'view_project_draft', {
                user_info_id: sessionStorage.getItem('userId'),
            });
        }

        activeKey.value = index;
    };
    const projectListTotal = ref(0); //一键可研
    const draftListTotal = ref(0);
    const automaticTotal = ref(0); // 自动布机
    /**
     * 路由对象
     */
    const route = useRoute();
    /**
     * 路由实例
     */
    const router = useRouter();
    const getAllAreaData = async () => {
        return await getProvince().then((res) => {
            if (res.code === 200) {
                areaDataStore.areaArr = res.data?.subList;
            } else {
                areaDataStore.areaArr = [];
            }
        });
    };
    onBeforeMount(async () => {
        await getAllAreaData();
    });
    onMounted(() => {});
</script>
<style scoped lang="scss">
    @import './project.scss';
</style>
