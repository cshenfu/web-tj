<template>
    <div class="head-component">
        <div class="head-logo">
            <img src="@/assets/img/login/login-logo.png" alt="">
            <span>新能源投资智能评估平台</span>
        </div>
        <div class="head-menu">
            <span @click="goJump(item, itemIndex)" v-for="(item, itemIndex) in menu" :key="item.route" :class="activeIndex == itemIndex ? 'active' : ''">{{ item['title'] }}</span>
            <!-- <span @click="activeIndex = 0" >资源图谱</span>
            <span @click="activeIndex = 1" :class="activeIndex == 1 ? 'active' : ''">一键生成报告</span>
            <span @click="activeIndex = 2" :class="activeIndex == 2 ? 'active' : ''">我的项目</span> -->
        </div>
        <div class="head-user">
            <a-dropdown placement="bottomRight">
                <div class="ant-dropdown-link" @click.prevent>
                    <span class="name">中国大唐集团有限公司</span>
                    <iconpark-icon name="sanjiaoxiala"></iconpark-icon>
                </div>
                <template #overlay>
                    <a-menu class="account-management system-wrap">
                        <a-menu-item>
                            <div class="item">退出系统</div>
                        </a-menu-item>
                    </a-menu>
                </template>
            </a-dropdown>
        </div>
    </div>
</template>
<style scoped lang="scss">
@import './Head.scss';
</style>
<script setup>
import {reactive, ref} from 'vue';
import { useRouter } from 'vue-router';
const route = useRouter();
let activeIndex = ref(1);
const menu = reactive([
    {
        title: '资源图谱',
        route: '/aaa'
    },{
        title: '一键生成报告',
        route: '/index'
    },{
        title: '我的项目',
        route: '/project'
    }
])
const goJump = (menu, index) => {
    activeIndex.value = index;
    route.push({
        path: menu['route']
    })
}
</script>
