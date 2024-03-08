<template>
    <div>
      <h1>父窗口</h1>
      <a-button type="primary" @click="openChildWindow">打开子窗口</a-button>
      <p>接收到的来自子窗口的消息：{{ receivedData }}</p>
    </div>
</template>
<script setup>
import { ref,onMounted,onBeforeUnmount } from 'vue';
const handleMessageFn = ref(null);
const receivedData = ref('默认值');
const openChildWindow = ()=> {
     // 打开子窗口，并传递父窗口的引用
    //  const childWindow = window.open('https://whlv.bitanswer.cn/login/auth?tab_key=111111&redirect_uri=http://172.16.12.240:3200/tripartiteAuthorization', '_blank', 'width=800,height=1000');
     const childWindow = window.open('/children', '_blank', 'width=800,height=1000');
        childWindow.opener = window;
        const checkWindowClosed = setInterval(() => {
          console.log('11111');
        if (childWindow.closed) {
          console.log('关闭');
          clearInterval(checkWindowClosed);
          // 在这里可以执行跳转逻辑或其他操作
        }
      }, 1000);
        console.log(' childWindow.opener', childWindow.opener);
        // 监听来自子窗口的消息
        const handleMessage = (event) => {
            console.log('----',event.data.code);
            // 处理来自子窗口的消息
            if(event.data.code) {
                receivedData.value = event.data.code;
            }
        };
        // window.addEventListener('message', handleMessage);
        // 使用命名函数
        handleMessageFn.value = handleMessage;
}
const  clearEventListeners =()=> {
    // 在组件销毁前清除事件监听器
    window.removeEventListener('message',  handleMessageFn.value);
}

onMounted(()=> {
})
onBeforeUnmount(()=> {
    clearEventListeners();
})
</script>
  <!-- <script>
  export default {
    data() {
      return {
        receivedData: ''
      };
    },
    methods: {
         // 监听来自子窗口的消息
         handleMessage (event){
            console.log('----',event);
            // 处理来自子窗口的消息
            if(event.data.code) {
                this.receivedData = event.data.code;
            }
        },
      openChildWindow() {
        // 打开子窗口，并传递父窗口的引用
        const childWindow = window.open('/children', '_blank', 'width=400,height=300');
        childWindow.opener = window;
  
        // 监听来自子窗口的消息
        const handleMessage = (event) => {
            console.log('----',event);
            // 处理来自子窗口的消息
            if(event.data.code) {
                this.receivedData = event.data.code;
            }
        };
        window.addEventListener('message', handleMessage);
        // 使用命名函数
        this.handleMessage = handleMessage;
      },
      clearEventListeners() {
        // 在组件销毁前清除事件监听器
        window.removeEventListener('message', ()=>{});
        console.log('终止');
        
      }
    },
    beforeUnmount() {
      // 在组件销毁前清除事件监听器
      this.clearEventListeners();
    }
  };
  </script> -->
  