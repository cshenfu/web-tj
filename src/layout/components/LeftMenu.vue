<template>
    <a-layout-sider
        width="150"
        :style="siderStyle"
        collapsible
        v-model:collapsed="collapsed"
        :trigger="null"
        collapsedWidth="50"
    >
        <!-- <ul class="left-menu">
            <li
                v-for="item in getLeftMenuData"
                :key="item.path"
                :class="item.path === leftMenuActiveIndex ? 'left-menu-active' : ''"
                @click="goPath(item)"
            >
                <iconpark-icon
                    :name="
                        item.path === leftMenuActiveIndex ? item.meta.iconActive : item.meta.icon
                    "
                    class="left-icon"
                ></iconpark-icon>
                <template v-if="!collapsed">
                    {{ item.meta.title }}
                </template>
            </li>
        </ul> -->
        <a-menu
            @select="onSelectMenuEvent"
            mode="inline"
            v-model:selectedKeys="selectedKeys"
            :collapsed="collapsed"
            style="margin-top: 12px;"
        >
            <a-menu-item :key="item.path" v-for="item in getLeftMenuData">
                <template #icon>
                    <iconpark-icon
                        :name="
                            item.path === leftMenuActiveIndex
                                ? item.meta.iconActive
                                : item.meta.icon
                        "
                        class="left-icon" :style="{ 'color' : item.meta.iconIsLight ? '#ff8411' : '#109B8F'}"
                    ></iconpark-icon>
                </template>
                <span>{{ item.meta.title }}</span>
            </a-menu-item>
        </a-menu>
        <div class="handle-collapsed" @click="collapsed = !collapsed">
            <iconpark-icon v-if="collapsed" name="caidanzhankai"></iconpark-icon>
            <iconpark-icon v-else name="caidanshouqi"></iconpark-icon>
        </div>
    </a-layout-sider>
</template>

<script setup>
    import { ref, reactive, watch, onBeforeMount, onMounted, onBeforeUnmount, computed } from 'vue';
    import { useRoute, useRouter } from 'vue-router';
    import usePublicDataStore from '@/pinia/modules/public';
    import { routes } from '@/router/config';
    const collapsed = ref(false);
    const selectedKeys = ref([]);
    const siderStyle = {
        height: 'calc(100vh - 50px)',
        textAlign: 'left',
        color: '#363B4D',
        backgroundColor: '#fff',
        boxShadow: '0px 0px 6px 6px rgba(235,235,235,0.3)',
        overflow: 'auto',
    };
    const publicDataStore = usePublicDataStore();
    const route = useRoute();
    const router = useRouter();
    // 选中的菜单
    const leftMenuActiveIndex = ref();
    // 计算出菜单
    const getLeftMenuData = computed(() => {
        publicDataStore.headActiveKey = route.meta?.parentActiveKey;
        let activeKeyRoutes = [];
        let leftMenuData = [];
        if (publicDataStore.headActiveKey && publicDataStore.headActiveKey !== -1) {
            activeKeyRoutes = findActiveKeyRoutes(
                routes[0]['children'],
                publicDataStore.headActiveKey,
            );
            if (activeKeyRoutes) {
                leftMenuData = activeKeyRoutes.filter((route) => route.meta?.leftMenu);
            }
        }
        // console.log(leftMenuData, '计算结果', publicDataStore.headActiveKey);
        return leftMenuData;
    });
    const findActiveKeyRoutes = (routes, activeKey) => {
        let matchedRoutes = [];
        routes.forEach((route) => {
            if (route.meta?.activeKey === activeKey) {
                matchedRoutes = route.children;
            }
        });
        return matchedRoutes;
    };
    // 跳转路由
    const goPath = (item) => {
        leftMenuActiveIndex.value = item.path;
        router.push({
            path: item.path,
        });
    };
    // 点击菜单
    const onSelectMenuEvent = (e) => {
        leftMenuActiveIndex.value = e.key;
        router.push({
            path: e.key,
        });
    };
    // 检测1280，小于缩进菜单
    const checkWindowInnerWidth = () => {
      window.innerWidth < 1280 ? collapsed.value = true : collapsed.value = false;
    }
    watch(
        () => route,
        (newVal) => {
            if (newVal.meta?.leftActive) {
                publicDataStore.headActiveKey = newVal.meta?.parentActiveKey;
                leftMenuActiveIndex.value = newVal.meta?.leftActive;
            } else {
                leftMenuActiveIndex.value = newVal.path;
                selectedKeys.value = [newVal.path];
            }
            const menus = getLeftMenuData.value;
            const index = menus.findIndex((item) => item.path === newVal.path);
            if (index == -1) {
                leftMenuActiveIndex.value = null;
                selectedKeys.value = [];
            }
        },
        { immediate: true, deep: true },
    );
    onBeforeMount(() => {
      checkWindowInnerWidth();
    });
    onMounted(() => {
      window.addEventListener('resize', checkWindowInnerWidth)
    });
    onBeforeUnmount(() => {
      window.removeEventListener('resize', checkWindowInnerWidth)
    })
</script>
<style scoped lang="scss">
$primary-color: var(--theme);
$primary-light-color: var(--themeLight);
    .left-menu {
        background: #ffffff;
        backdrop-filter: blur(10px);
        padding-top: 11px;

        li {
            display: flex;
            align-items: center;
            height: 40px;
            border-left: 3px solid transparent;
            font-size: 14px;
            color: #363b4d;
            line-height: 14px;
            text-align: left;
            cursor: pointer;

            &:hover {
                color: $primary-color;
                border-left: 3px solid $primary-color;
                background: $primary-light-color;
            }

            .left-icon {
                font-size: 14px;
                margin: 0 13px;
            }
        }

        .left-menu-active {
            color: $primary-color;
            border-left: 3px solid $primary-color;
            background: $primary-light-color;
            font-weight: bold;
        }
    }
    .handle-collapsed {
        cursor: pointer;
        position: fixed;
        bottom: 40px;
        left: 18px;
    }
    :deep(.ant-menu-light.ant-menu-root.ant-menu-vertical) {
      border-inline-end: none;
    }
    :deep(.ant-menu-light:not(.ant-menu-horizontal) .ant-menu-item:not(.ant-menu-item-selected):hover) {
      background-color: $primary-light-color;
    }
    :deep(.ant-menu-item) {
      margin: 0;
      width: 100%;
      border-radius: 0;
      border-left: 3px solid transparent;
      height: 44px;
      line-height: 44px;
    }
    :deep(.ant-menu-item-selected) {
      background-color: $primary-light-color;
      border-left-color: $primary-color;
      font-weight: bold;
      color: $primary-color;
    }
    :deep(.ant-menu-title-content) {
      padding-left: 2px;
    }
</style>
