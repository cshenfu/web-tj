<template>
  <a-layout-sider :style="siderStyle" collapsible v-model:collapsed="collapsed" :trigger="null" collapsedWidth="50">
    <ul class="left-menu">
      <li v-for="item in getLeftMenuData" :key="item.path"
        :class="item.path === leftMenuActiveIndex ? 'left-menu-active' : ''" @click="goPath(item)">
        <iconpark-icon :name="item.path === leftMenuActiveIndex ? item.meta.iconActive : item.meta.icon"
          class="left-icon"></iconpark-icon>
       <template v-if="!collapsed">
        {{ item.meta.title }}
       </template>
      </li>
    </ul>
    <div class="handle-collapsed" @click="collapsed = !collapsed">
        <iconpark-icon v-if="collapsed" name="caidanzhankai"></iconpark-icon>
        <iconpark-icon v-else name="caidanshouqi"></iconpark-icon>
      </div>
  </a-layout-sider>
</template>

<script setup>
import { ref, reactive, watch, onBeforeMount, onMounted, watchEffect, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import usePublicDataStore from '@/pinia/modules/public';
import { routes } from '@/router/config';
const collapsed = ref(false);
const siderStyle = {
  height: 'calc(100vh - 50px)',
  textAlign: 'left',
  color: '#363B4D',
  backgroundColor: '#fff',
  boxShadow: '0px 0px 6px 6px rgba(235,235,235,0.3)',
  overflow: 'auto',
};
const publicDataStore = usePublicDataStore()
const route = useRoute();
const router = useRouter();
// 选中的菜单
const leftMenuActiveIndex = ref()
// 计算出菜单
const getLeftMenuData = computed(() => {
  publicDataStore.headActiveKey = route.meta?.parentActiveKey;
  let activeKeyRoutes = []
  let leftMenuData = []
  if ( publicDataStore.headActiveKey && publicDataStore.headActiveKey !== -1) {
    activeKeyRoutes = findActiveKeyRoutes(routes[0]['children'], publicDataStore.headActiveKey)
    if (activeKeyRoutes) {
      leftMenuData = activeKeyRoutes.filter(route => route.meta?.leftMenu);
    }
  }
  console.log(leftMenuData, '计算结果',publicDataStore.headActiveKey);
  return leftMenuData
})
const findActiveKeyRoutes = (routes, activeKey) => {
  let matchedRoutes = [];
  routes.forEach(route => {
    if (route.meta?.activeKey === activeKey) {
      matchedRoutes = route.children;
    }
  });
  return matchedRoutes;
}
// 跳转路由
const goPath = (item) => {
  leftMenuActiveIndex.value = item.path
  router.push({
    path: item.path
  })
}
watch(() => route, (newVal) => {
  if(newVal.meta?.leftActive) {
    publicDataStore.headActiveKey = newVal.meta?.parentActiveKey;
    leftMenuActiveIndex.value = newVal.meta?.leftActive
  }else {
    leftMenuActiveIndex.value = newVal.path
  }
},{immediate:true,deep:true})
onBeforeMount(() => {
 
})
onMounted(() => {
})

</script>
<style scoped lang='scss'>
.left-menu {
  background: #FFFFFF;
  backdrop-filter: blur(10px);
  padding-top: 11px;

  li {
    display: flex;
    align-items: center;
    height: 40px;
    border-left: 3px solid transparent;
    font-size: 14px;
    color: #363B4D;
    line-height: 14px;
    text-align: left;
    cursor: pointer;

    &:hover {
      color: #036B64;
      border-left: 3px solid #109B8F;
      background: #F2F7F7;
    }

    .left-icon {
      font-size: 14px;
      margin: 0 13px
    }
  }

  .left-menu-active {
    color: #036B64;
    border-left: 3px solid #109B8F;
    background: #F2F7F7;
  }
  
}
.handle-collapsed{
    cursor: pointer;
    position: fixed;
    bottom: 40px;
    left: 16px;
  }
</style>