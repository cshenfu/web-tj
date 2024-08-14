<template>
    <a-layout>
        <!-- <a-affix :offset-top="top"> -->
        <Head class="fix-top"></Head>
        <!-- </a-affix> -->
        <a-layout class="content-box">
            <a-layout-sider :style="siderStyle" v-if='showLeftmenu'> 
                <left-menu></left-menu>
            </a-layout-sider>
            <a-layout-content>
                <router-view></router-view>
            </a-layout-content>
        </a-layout>
        <CopyRight></CopyRight>
    </a-layout>
</template>

<script setup>
    import {watch,ref} from 'vue'
    import Head from '@/components/head/Head.vue';
    import CopyRight from '../components/copyRight/CopyRight.vue';
    import LeftMenu from './components/LeftMenu.vue';
    import {useRoute} from 'vue-router'
    const route = useRoute()
    const showLeftmenu =  ref(true)
    const siderStyle = {
        textAlign: 'left',
        color: '#363B4D',
        backgroundColor: '#fff',
        boxShadow: '0px 0px 6px 6px rgba(235,235,235,0.1)',
    };
    watch(()=>route.path, (val) => {
        showLeftmenu.value =  !route.meta?.isShowLeftMenu? true : false;
    },{immediate:true})
</script>

<style lang="scss" scoped>
    .ant-layout {
        background-color: #F5F6FA;
        min-height: calc(100vh);
        .fix-top{
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            z-index: 1001;
        }
    }
    .content-box{
        padding-top: 50px;
    }

    .ant-layout-content {
        // background-color: transparent;
        background-color: #F5F6FA;
    }

    .custom-dark-layout-content {
        height: calc(100% - 47px);
        background-color: transparent;
    }

    .custom-dark-layout-header {
        box-shadow: 0 0 35px #737373;
    }
</style>
