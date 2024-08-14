<template>
  <ul class="left-menu">
    <li v-for="item in getLeftMenuData" :key= "item.path" :class="item.path ===leftMenuActiveIndex?'left-menu-active':''" @click="goPath(item)">
      <iconpark-icon :name="item.path === leftMenuActiveIndex?item.meta.iconActive:item.meta.icon" class="left-icon"></iconpark-icon>
      {{ item.meta.title }}
    </li>   
  </ul>
</template>

<script setup>
import { ref, reactive, toRefs, onBeforeMount, onMounted, watchEffect, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import usePublicDataStore from '@/pinia/modules/public';
import { routes } from '@/router/config';
const publicDataStore = usePublicDataStore()
const route = useRoute();
const router = useRouter();
// 选中的菜单
const leftMenuActiveIndex = ref()
// 计算出菜单
const getLeftMenuData = computed(()=> {
  let activeKeyRoutes =[]
  let leftMenuData =[]
  if(publicDataStore.headActiveKey !==-1) {
    activeKeyRoutes = findActiveKeyRoutes(routes[0]['children'],publicDataStore.headActiveKey)
    leftMenuData = activeKeyRoutes.filter(route => route.meta?.leftMenu);
  }
  return leftMenuData
})
const findActiveKeyRoutes = (routes, activeKey)=>{
    let matchedRoutes = [];
  routes.forEach(route => {
      if (route.meta?.activeKey === activeKey) {
          matchedRoutes = route.children;
      }
    });
  return matchedRoutes;
}
// 跳转路由
const goPath =(item)=> {
  leftMenuActiveIndex.value = item.path
  router.push({
    path:item.path
  })
}
onBeforeMount(() => {
  leftMenuActiveIndex.value = route.path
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
</style>