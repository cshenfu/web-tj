<script setup>
import {message} from 'ant-design-vue';
import zhCN from 'ant-design-vue/es/locale/zh_CN';
  // import copyRight from './components/copyRight/CopyRight.vue';
  import { onBeforeUpdate, onMounted } from 'vue';
  import customerService from './components/customerService/customerService.vue';
  import {checkLogIsOpen} from './utils/utils.js'
  import dayjs from 'dayjs';
  import 'dayjs/locale/zh-cn';
  dayjs.locale('zh-cn');

onMounted(()=> {
  // window.addEventListener('vite:preloadError', (event) => {
  //   window.location.reload() // 例如，刷新页面
  // })
  // checkLogIsOpen()
  // document.addEventListener('keydown', function(event){
  //   return 123 != event.keyCode || (event.returnValue = false)
  // });
  // document.addEventListener('contextmenu', function(event){
  //   return event.returnValue = false
  // })
})
// onBeforeUpdate(()=> {
//   //
//   checkLogIsOpen()
// })
// checkLogIsOpen()
</script>

<template>
  <a-config-provider :locale="zhCN"  :theme="{
      token: {
        colorPrimary: '#036b64',
      }
    }">
      <router-view></router-view>
      <!-- <copyRight></copyRight> -->
      <customerService></customerService>
    </a-config-provider>
</template>

<style scoped>
.logo {
  height: 6em;
  padding: 1.5em;
  will-change: filter;
  transition: filter 300ms;
}
.logo:hover {
  filter: drop-shadow(0 0 2em #646cffaa);
}
.logo.vue:hover {
  filter: drop-shadow(0 0 2em #42b883aa);
}
</style>
