<template>
    <div class="head-component">
        <div class="head-logo">
            <img src="@/assets/img/login/login-logo-new.png" alt="" />
            <!-- <img src="@/assets/img/login/login-logo.png" alt="" /> -->
            <!-- <span>风电可研Ai平台</span> -->
        </div>
        <div class="head-menu">
            <span
                @click="goJump(item, itemIndex)"
                v-for="(item, itemIndex) in menu"
                :key="item.route"
                :class="item.disabled ? 'disabled' : activeIndex == itemIndex ? 'active' : ''"
            >
                {{ item['title']}}
                <img
                    class="ment-icon"
                    v-if="item.isBeta"
                    src="../../assets/img/index/beta.png"
                    alt=""
                />
            </span>
        </div>
        <div class="head-user">
            <a-dropdown :trigger="['click']" placement="bottomRight" @openChange="visibleChange">
                <div class="ant-dropdown-link" @click.prevent>
                    <span class="name">{{ userName }}</span>
                    <iconpark-icon
                        :name="isShow ? 'sanjiaoshouqi' : 'sanjiaoxiala'"
                    ></iconpark-icon>
                </div>
                <template #overlay>
                    <a-menu class="account-management system-wrap" @click="onClick">
                        <a-menu-item key="package">
                            <div class="item">我的服务</div>
                        </a-menu-item>
                        <a-menu-item key="logout">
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
    import { reactive, ref, onMounted, onUnmounted,watch } from 'vue';
    import { useRouter } from 'vue-router';
    import eventBus from '../../utils/eventBus';
    const router = useRouter();
    const activeIndex = ref(-1);
    const isShow = ref(false);
    const menu = reactive([
        {
            title: '资源图谱',
            route: '/aaa',
            disabled: true,
        },
        {
            title: '一键生成报告',
            route: '/index',
            children: [
                {
                    route: '/home',
                },
            ],
            isBeta: true,
        },
        {
            title: '我的项目',
            route: '/project',
            children: [
                {
                    route: '/historical',
                },
            ],
        },
    ]);
    const userName = ref('');
    const goJump = (menu, index) => {
        if (menu['route'] == '/project') {
            // 用户行为日志--项目列表查看
            gtag('event', 'view_project_list', {
                user_info_id: sessionStorage.getItem('userId'),
            });
        }
        if (!menu['disabled']) {
            activeIndex.value = index;
            router.push({
                path: menu['route'],
            });
        }
    };
    const visibleChange = (value) => {
        isShow.value = value;
    };
    const onClick = ({ key }) => {
        console.log(key);
        if (key === 'logout') {
            gtag('event', 'user_logout', {
                user_info_id: sessionStorage.getItem('userId')
            });
            sessionStorage.clear();
            // 退出操作
            router.push({
                path: '/wh/login',
            });
        }
        if (key === 'package') {
            // 用户行为日志--我的服务查看
            gtag('event', 'view_user_package', {
                user_info_id: sessionStorage.getItem('userId')
            });
            router.push({
                path: '/myPackage',
            });
        }
        isShow.value = false;
    };
    onMounted(() => {
        eventBus.on('activeRoute', onGetActiveRoute);
        // 获取用户信息
        userName.value = sessionStorage.getItem('userName') || '';
        // 获取当前路由
        const currentRoute = router.currentRoute.value.path;
        filterRouter(currentRoute)
        
    });
    // 筛选路由
    const  filterRouter = (currentRoute)=> {
        activeIndex.value = -1;    
        menu.forEach((item, index) => {
            if (item.route === currentRoute) {
                activeIndex.value = index;    
            }
            if (item.children) {
                item.children.forEach((child, childIndex) => {
                    if (child.route === currentRoute) {
                        activeIndex.value = index;
                    }
                });
            }
        });
    }
    //监听路由

    watch(()=>router.currentRoute.value.path,(nl)=> {
        filterRouter(nl)
    },{immediate:true,deep:true})
    onUnmounted(() => {
        eventBus.off('activeRoute', onGetActiveRoute);
    })
    const onGetActiveRoute = (index) => {
        console.log(index);
        activeIndex.value = index;
    }
</script>
