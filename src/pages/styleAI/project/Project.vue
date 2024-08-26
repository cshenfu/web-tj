<template>
    <div class="project-list">
        <div class="project-tabs" v-show="isShowList">
            <ul class="project-tabs-ul">
                <li
                    v-if="projectListTotal"
                    class="project-tabs-li"
                    @click="chooseTabs(1)"
                    :class="activeKey == 1 ? 'active' : ''"
                    >一键可研({{ projectListTotal }})</li
                >
                <li
                    v-if="automaticTotal"
                    class="project-tabs-li"
                    @click="chooseTabs(2)"
                    :class="activeKey == 2 ? 'active' : ''"
                    >自动布机({{ automaticTotal }})</li
                >
            </ul>
        </div>
        <div class="project-content" v-show="isShowList">
            <my-project-list
                v-show="activeKey == 1"
                v-model:projectListTotal="projectListTotal"
            ></my-project-list>
            <automatic-list
                v-show="activeKey == 2"
                v-model:automaticTotal="automaticTotal"
            ></automatic-list>
        </div>
        <div class="empty-img-wrap" v-show="!isShowList">
            <img src="@/assets/img/index/empty-home.png" class="empty-img" alt="" />
            <p>暂无数据</p>
        </div>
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
        nextTick,
    } from 'vue';
    import MyProjectList from './components/MyProjectList.vue';
    import AutomaticList from './components/AutomaticList.vue';
    import { useRoute, useRouter } from 'vue-router';
    import { getProvince } from '@/api/modules/base';
    import useAreaDataStore from '@/pinia/modules/areaData';
    let areaDataStore = useAreaDataStore();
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
    const automaticTotal = ref(0); // 自动布机
    const activeKey = ref(!automaticTotal.value ? '1' : '2'); // 默认显示一键可研
    const isShowList = computed(() => {
        // activeKey.value = projectListTotal.value ? '1' : '2';
        // 用于自动布机历史版本返回项目列表tab 展示对应位置
        if (sessionStorage.getItem('activeIndex')) {
            activeKey.value = sessionStorage.getItem('activeIndex');
            sessionStorage.removeItem('activeIndex');
        }
        return projectListTotal.value || automaticTotal.value;
    });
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
    onMounted(() => {
        nextTick(() => {});
    });
</script>
<style scoped lang="scss">
    @import './project.scss';
</style>
