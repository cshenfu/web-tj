<template>
    <a-layout>
        <!-- <a-affix :offset-top="top"> -->
        <Head class="fix-top"></Head>
        <!-- </a-affix> -->
        <a-layout-content>
            <router-view></router-view>
        </a-layout-content>
        <CopyRight></CopyRight>
    </a-layout>
</template>

<script setup>
    import Head from '@/components/head/Head.vue';
    import CopyRight from '../components/copyRight/CopyRight.vue';
</script>

<style lang="scss" scoped>
    .ant-layout {
        background-color: transparent;
        padding-top: 50px;
        min-height: calc(100vh);
        .fix-top{
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            z-index: 1001;
        }
    }

    .ant-layout-content {
        background-color: transparent;
    }

    .custom-dark-layout-content {
        height: calc(100% - 47px);
        background-color: transparent;
    }

    .custom-dark-layout-header {
        box-shadow: 0 0 35px #737373;
    }
</style>
