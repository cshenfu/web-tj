<template>
    <div>
      <!-- <iframe :src="src" frameborder="0"  SameSite=None width="1000" height="600"></iframe> -->
      <button @click="sendMessageToParent">向父窗口发送消息</button>
    </div>
  </template>
  
  <script>
  export default {
    methods: {
      sendMessageToParent() {
        // 使用window.opener向父窗口发送消息
        console.log('向父窗口发送ssss消息',window.parent);
        // window.opener.postMessage({code:'Hello from child window!'}, '*');
        window.opener.location.href = 'http://172.16.12.240:3200/tripartiteAuthorization?aaa="asfasfa awre wqea weqw ewqe qwe qweqw eqw eq "';
        // window.close();
      }
    }
  };
  </script>
  <script setup>
  import { onMounted,ref } from 'vue';
  const src = ref('');
  onMounted(()=> {
   setTimeout(() => {
    src.value = 'https://whlv.bitanswer.cn/login/auth?tab_key=9c98e4fa-afa0-11ee-a63e-00163e03d653';
   }, 0);
   console.log('window',window);
   
  })
</script>
  