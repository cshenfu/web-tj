<template>
    <div class="head-component">
        <div class="head-logo">
            <!-- <img src="@/assets/img/login/login-logo-new.png" alt="" /> -->
            <img
                style="cursor: pointer"
                src="@/assets/img/login/login-logo.png"
                alt=""
                @click="goJump(menu[0])"
            />
            <div>
                <div class="platform-template">
                    <a-popover v-model:open="isShowPlatform" trigger="click" placement="bottomLeft">
                        <template #content>
                            <div class="platform-template-content">
                                <ul>
                                    <li>
                                        <!-- <i>天机平台</i> -->
                                        <!-- <span
                                            @click="
                                                goJump(item, itemIndex),
                                                    (isShowPlatform = !isShowPlatform)
                                            "
                                            v-for="(item, itemIndex) in menu"
                                            :key="item.route"
                                            :class="
                                                item.meta?.disabled
                                                    ? ''
                                                    : activeIndex == item.meta.activeKey
                                                      ? item.meta.activeKey == 'wind'
                                                          ? 'windActive'
                                                          : 'lightActive'
                                                      : ''
                                            "
                                        >
                                            <template v-if="!item.meta.isShowHeadMenu">
                                                <div
                                                    class="wind-head platform-head"
                                                    v-if="item.meta.activeKey == 'wind'"
                                                >
                                                    <img src="@/assets/img/head/wind.png" alt="" />
                                                </div>
                                                <div
                                                    class="light-head platform-head"
                                                    v-if="
                                                        item.meta.activeKey == 'light'
                                                    "
                                                >
                                                    <img src="@/assets/img/head/light.png" alt="" />
                                                </div>
                                            </template>
                                        </span> -->
                                        <span>
                                            <div>
                                                <img src="@/assets/img/head/tianji.png" alt="">
                                            </div>
                                        </span>
                                    </li>
                                    <li>
                                        <!-- <i>天同平台</i> -->
                                        <span @click="(isShowPlatform = !isShowPlatform),goPlatFrom('weather')">
                                            <div class="weather-head platform-head">
                                                <img src="@/assets/img/head/tiantong.png" alt="" />
                                            </div>
                                        </span>
                                    </li>
                                    <li>
                                        <!-- <i>天同平台</i> -->
                                        <span class="" @click="goTianliang()">
                                            <div
                                                    class="wind-head platform-head"
                                                >
                                                    <img src="@/assets/img/head/tianliang.png" alt="" />
                                                </div>
                                        </span>
                                    </li>
                                </ul>
                            </div>
                        </template>
                        <img class="platform-template-image" :src="currentPlatformIcon" alt="" />
                        <iconpark-icon
                            :class="isShowPlatform ? 'platform-template-iconpark-active' : ''"
                            name="sanjiaoxiala"
                            :size="8"
                        ></iconpark-icon>
                        <!-- <template #content>
                            <a-row type="flex">
                                <a-col
                                    :flex="plat.platform == '天同平台' ? '500px' : '150px'"
                                    v-for="plat in platformData"
                                >
                                    <div class="platform-header"> {{ plat.platform }} </div>
                                    <a-row>
                                        <a-col
                                            :span="24 / plat.platList.length"
                                            v-for="item in plat.platList"
                                        >
                                            <div
                                                v-if="item.subPlatForm"
                                                class="sub-platform-header"
                                            >
                                                {{ item.subPlatForm }}
                                            </div>
                                            <a-row class="platform-list">
                                                <a-col
                                                    :span="24"
                                                    v-for="subItem in item.subPlatList"
                                                    >{{ subItem.platName }}</a-col
                                                >
                                            </a-row>
                                        </a-col>
                                    </a-row>
                                </a-col>
                            </a-row>
                        </template> -->
                    </a-popover>
                </div>

                <!-- <span
                    @click="goJump(item, itemIndex)"
                    v-for="(item, itemIndex) in menu"
                    :key="item.route"
                    :class="
                        item.meta?.disabled
                            ? ''
                            : activeIndex == item.meta.activeKey
                              ? 'active'
                              : ''
                    "
                >
                    <template v-if="!item.meta.isShowHeadMenu">
                        <div class="wind-head" v-if="item.meta.activeKey == 'wind'">
                            <img src="@/assets/img/head/wind.png" alt="" />
                        </div>
                        <div
                            class="light-head"
                            v-if="item.meta.activeKey == 'light' && isDevelopment"
                        >
                            <img src="@/assets/img/head/light.png" alt="" />
                        </div>
                    </template>
                </span> -->
            </div>
        </div>
        <!-- <div class="head-menu">
            <img style="height: 24px" src="@/assets/img/head/guoqi.png" alt="" />
        </div> -->
        
        <div class="head-menu">
            <span
                @click="goJump(item, itemIndex)"
                v-for="(item, itemIndex) in menu"
                :key="item.route"
                :class="item.meta?.disabled ? '' : activeIndex == item.meta.activeKey ? 'active' : ''"
            >
            <template  v-if="!item.meta.isShowHeadMenu">
                <div class="wind-head" v-if="item.meta.activeKey =='wind'">
                    <img src="@/assets/img/head/wind.png" alt=""/>
                    <img
                        class="ment-icon"
                        v-if="item.meta.isBeta"
                        src="@/assets/img/index/beta.png"
                        alt=""
                    />
                </div>
                <div class="light-head" v-if="item.meta.activeKey =='light'">
                    <img src="@/assets/img/head/light.png" alt=""/>
                    <!-- <img src="@/assets/img/head/light-info.png" alt="" class="light-pop"/> -->
                </div>
            </template>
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
                        <!-- <a-menu-item key="package">
                            <div class="item">我的服务</div>
                        </a-menu-item> -->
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
    $primary-color: var(--theme);
    $primary-color-light: var(--themeLight);
    :deep(.ant-dropdown-menu-item:hover) {
        color: $primary-color;
        font-weight: bold;
        background-color: $primary-color-light;
    }

    :deep(.ant-popover-inner) {
        background: #fff !important;
        padding: 0px !important;
    }
    .platform-template-content {
        top: 40px;
        left: 30px;
        border-radius: 8px;
        // width: 258px;
        padding: 0px 8px;
        ul {
            li {
                list-style: none;
                display: flex;
                align-items: center;
                // margin: 16px 0;
                i {
                    flex: none;
                    font-style: normal;
                    color: #7c8294;
                    margin-right: 8px;
                }
                span {
                    cursor: pointer;
                    flex: none;
                    width: 80px;
                    height: 38px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 4px;
                    img {
                        height: 14px;
                        margin-top: -2px;
                    }
                    &.windActive {
                        background: url(../../assets/img/head/wind-bg.png) no-repeat;
                        background-size: cover;
                    }
                    &.lightActive {
                        background: url(../../assets/img/head/light-bg.png) no-repeat;
                        background-size: cover;
                    }
                }
            }
        }
    }
</style>
<script setup>
    import { reactive, ref, onBeforeMount, onMounted, onUnmounted, watch, h } from 'vue';
    import { message } from 'ant-design-vue';
    import { useRouter } from 'vue-router';
    import eventBus from '../../utils/eventBus';
    import { routes } from '@/router/config';
    import usePublicDataStore from '@/pinia/modules/public';
    import { logout } from '@/api/modules/login';
    import windPlatformIcon from '@/assets/img/head/wind.png';
    import lightPlatformIcon from '@/assets/img/head/light.png';
    import tianjiPlatformIcon from '@/assets/img/head/tianji.png';
    import { TTPlatform } from '@/assets/js/static.js';
    import { Modal } from 'ant-design-vue';
    const publicDataStore = usePublicDataStore();
    const router = useRouter();
    const activeIndex = ref(-1);
    const isShow = ref(false);
    const isShowPlatform = ref(false);
    const menu = ref([]);
    const userName = ref('');
    const isDevelopment = ref(true);
    const currentPlatformIcon = ref(null);

    const isTestUser = ref(false);

    const platformData = ref([
        {
            platform: '天机平台',
            platTheme: '#3654ff',
            platList: [
                {
                    subPlatForm: '',
                    subPlatList: [
                        {
                            platName: '风范AI',
                        },
                        {
                            platName: '光御AI',
                        },
                    ],
                },
            ],
        },
        {
            platform: '天同平台',
            platTheme: '#ffa500',
            platList: [
                {
                    subPlatForm: '风电设计工具套件',
                    subPlatList: [
                        {
                            platName: 'AI测风塔分析',
                        },
                        {
                            platName: 'AI发电量计算',
                        },
                        {
                            platName: '技经概算',
                        },
                        {
                            platName: '财务评价分析',
                        },
                        {
                            platName: '以大代小技经测算',
                        },
                        {
                            platName: 'AI集电线路设计',
                        },
                        {
                            platName: 'AI道路设计',
                        },
                        {
                            platName: 'AI升压站选址',
                        },
                    ],
                },
                {
                    subPlatForm: '光伏设计工具套件',
                    subPlatList: [
                        {
                            platName: '光伏总平面布置',
                        },
                        {
                            platName: 'AI道路设计',
                        },
                        {
                            platName: 'AI集电线路设计',
                        },
                        {
                            platName: 'AI升压站选址',
                        },
                    ],
                },
                {
                    subPlatForm: '气象精灵平台',
                    subPlatList: [
                        {
                            platName: '气象精灵',
                        },
                    ],
                },
            ],
        },
        {
            platform: '天相平台',
            platTheme: '#ff0000',
            platList: [
                {
                    subPlatForm: '',
                    subPlatList: [
                        {
                            platName: '智能绑扎机器人',
                        },
                    ],
                },
            ],
        },
        {
            platform: '天梁平台',
            platTheme: '#ffff00',
            platList: [
                {
                    subPlatForm: '',
                    subPlatList: [
                        {
                            platName: 'AI数字监理',
                        },
                    ],
                },
            ],
        },
    ]);
    const goJump = (menu, index) => {
        console.log(menu, '胆大');
        // if (menu['route'] == '/project') {
        //     // 用户行为日志--项目列表查看
        //     gtag('event', 'view_project_list', {
        //         user_info_id: sessionStorage.getItem('userId'),
        //     });
        // }
        if (!menu.meta?.disabled) {
            // 专门开放给测试用户逻辑
            // if (menu.meta.activeKey == 'light' && !isTestUser.value && process.env.NODE_ENV === 'production') {
            //     Modal.info({
            //         title: '温馨提示',
            //         content: h(
            //             'div',
            //             {
            //                 class: 'softdog-modal-content',
            //             },
            //             [
            //                 h('p', '该服务升级更新中，敬请期待。'),
            //                 h(
            //                     'p',
            //                     {
            //                         class: 'softdog-modal-description',
            //                     },
            //                     [
            //                         '',
            //                         h('div', [
            //                             '如有问题可联系平台客服：',
            //                             h(
            //                                 'span',
            //                                 {
            //                                     class: 'self-bar',
            //                                 },
            //                                 '155-6259-8617',
            //                             ),
            //                         ]),
            //                     ],
            //                 ),
            //             ],
            //         ),
            //     });
            //     return false;
            // }
            activeIndex.value = menu.meta.activeKey;
            publicDataStore.headActiveKey = menu.meta.activeKey;
            console.log(menu, '菜单情况');
            router.push({
                path: menu.children[0].path,
            });
        }
    };
    const platFormPath = {
        wind: window.location.origin + '/styleAI/home',
        light: window.location.origin + '/light/home',
        // weather: window.location.origin + '/weather/home',
        weather: TTPlatform[process.env.NODE_ENV] + '?origin=wh',
    };
    let targetWindow = null;
    // 给气象精灵页面发送消息
    const postMessageEvent = () => {
        targetWindow.postMessage(JSON.stringify(sessionStorage), '*');
    };
    const getMessageEvent = (e) => {
        console.log('接收到来自气象精灵平台消息', e);
        if (e.data == 'weather') {
            // 给气象精灵平台发消息
            postMessageEvent();
        }
    };
    const goPlatFrom = (item) => {
        targetWindow = window.open(platFormPath[item]);
    };

    const goTianliang = () => {
        router.push({
            path:'/tianliang'
        })
    }
    const visibleChange = (value) => {
        isShow.value = value;
    };
    const onClick = ({ key }) => {
        activeIndex.value = -1;
        publicDataStore.headActiveKey = -1;
        if (key === 'logout') {
            gtag('event', 'user_logout', {
                user_info_id: sessionStorage.getItem('userId'),
            });
            logout().then(() => {
                // message.success('退出成功')
                sessionStorage.clear();
                // 退出操作
                router.push({
                    path: '/wh/login',
                });
            });
        }
        if (key === 'package') {
            // 用户行为日志--我的服务查看
            gtag('event', 'view_user_package', {
                user_info_id: sessionStorage.getItem('userId'),
            });
            router.push({
                path: '/myPackage',
            });
        }
        isShow.value = false;
    };
    onBeforeMount(() => {
        menu.value = routes[0]['children'].filter((item) => !item.meta.isShowHeadMenu);
        eventBus.on('updateUserInfo', (name) => {
            userName.value = name;
        })
    });
    onMounted(() => {
        window.addEventListener('message', getMessageEvent);
        // 判断是否是开发环境
        isDevelopment.value = process.env.NODE_ENV === 'development';
        // 获取用户信息
        userName.value = sessionStorage.getItem('userName') || '';
        // 获取当前路由
        const currentRoute = router.currentRoute.value.path;
        findParentRoute(menu.value, currentRoute, null);
        isTestUser.value =
            sessionStorage.getItem('userId') == '25' || sessionStorage.getItem('userName') == 'WHLN-YANSHI';
    });
    // 筛选路由
    const findParentRoute = (routes, targetPath, parent = null) => {
        activeIndex.value = -1;
        publicDataStore.headActiveKey = -1;
        for (let route of routes) {
            // 检查当前路由是否是目标路径
            if (route.path === targetPath) {
                activeIndex.value = parent?.meta?.activeKey;
                publicDataStore.headActiveKey = parent?.meta?.activeKey;
                console.log(activeIndex.value, publicDataStore.headActiveKey);
                // currentPlatformIcon.value =
                //     publicDataStore.headActiveKey == 'wind' ? windPlatformIcon : lightPlatformIcon;
                currentPlatformIcon.value = tianjiPlatformIcon;
                return parent;
            }

            // 如果有子路由，递归查找
            if (route.children && route.children.length > 0) {
                const result = findParentRoute(route.children, targetPath, route);
                if (result) {
                    return result;
                }
            }
        }
        return null; // 如果未找到匹配的路径，返回null
    };
    //监听路由
    watch(
        () => router.currentRoute.value.path,
        (nl) => {
            findParentRoute(menu.value, nl, null);
        },
        { immediate: true, deep: true },
    );
    onUnmounted(() => {
        eventBus.off('updateUserInfo');
    });
</script>
