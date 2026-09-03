<template>
  <div class="tianliang-wrap" :style="bgStyle">
    <!-- 顶部导航栏 -->
    <div class="top-header">
      <div class="header-left">
        <img class="logo" src="@/assets/img/login/login-logo.png" @click="goHome" alt="logo" />
        <a-popover v-model:open="popOpen" trigger="click" placement="bottomLeft">
          <template #content>
            <div class="pop-list">
              <div class="pop-item" @click="goHome()">
                <img src="@/assets/img/head/tianji.png" alt="" />
              </div>
              <div class="pop-item" @click="goTianTong()">
                <img src="@/assets/img/head/tiantong.png" alt="" />
              </div>
              <div v-if="isTestUser" class="pop-item" @click="goPlatFrom2('weather')">
                <img src="@/assets/img/head/tflogo.png" alt="" />
              </div>
              <div class="pop-item">
                <img src="@/assets/img/head/tianliang.png" alt="" />
              </div>
            </div>
          </template>
          <div class="platform-select">
            <img src="@/assets/img/head/tianliang.png" alt="" />
            <iconpark-icon name="sanjiaoxiala" size="8"></iconpark-icon>
          </div>
        </a-popover>
      </div>
      <div class="header-right">
        <a-dropdown :trigger="['click']" @openChange="dropShow = $event">
          <div class="user-name">{{ userName }}</div>
          <template #overlay>
            <a-menu>
              <a-menu-item key="logout" @click="logoutHandle()">退出系统</a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </div>
    </div>

    <!-- 主体内容盒子：高度 = 100vh - head高度，宽度 100% -->
    <div class="main-box">
      <div class="title-row">
        <!-- ① “敬请期待”移到标题上方，成为独立标签 -->
        <span class="tag">敬请期待</span>
        <!-- ② 标题改成带中文引号的“五环绿能「天梁平台」” -->
        <h1>五环绿能<span class="tl">「天梁平台」</span></h1>
      </div>
      <div class="desc-text">
        <p>聚焦建设期的智能监理场景，通过AI数字监理系统实现施工过程数据化采集、异常识别与智能预警，构建</p>
        <p>标准化、可视化、可回溯的工程管理体系。</p>
      </div>
      <div class="img-container">
        <div class="img-card"><img src="@/assets/img/tianliang/pic-1.jpg" /></div>
        <div class="img-card"><img src="@/assets/img/tianliang/pic-2.jpg" /></div>
        <div class="img-card"><img src="@/assets/img/tianliang/pic-3.jpg" /></div>
        <div class="img-card"><img src="@/assets/img/tianliang/pic-4.jpg" /></div>
      </div>
    </div>
  </div>
</template>
  
  <script setup>
  import { ref, computed, onMounted } from 'vue'
  import { useRouter } from 'vue-router'
  import { logout } from '@/api/modules/login'
  import { TTPlatform,TFPlatform } from '@/assets/js/static.js'
  const platFormPath = {
        wind: window.location.origin + '/styleAI/home',
        light: window.location.origin + '/light/home',
        // weather: window.location.origin + '/weather/home',
        weather: TTPlatform[process.env.NODE_ENV] + '?origin=wh',
    };

    const platFormPath2 = {
        wind: window.location.origin + '/styleAI/home',
        light: window.location.origin + '/light/home',
        // weather: window.location.origin + '/weather/home',
        weather: TFPlatform[process.env.NODE_ENV] + '?origin=wh',
    };
  const router = useRouter()
  const popOpen = ref(false)
  const dropShow = ref(false)
  const userName = ref('')
  const isTestUser = ref(false);
  
  // 渐变背景、固定满屏高度
  const bgStyle = computed(() => ({
    background: 'linear-gradient(#B6CDFA, #ffffff)',
    height: '100vh'
  }))
  
  // 跳转
  const goHome = () => {
    router.push({
        path: '/styleAI/home',
    });
  }

  const goPlatFrom2 = (item) => {
        console.log(item)
        targetWindow = window.open(platFormPath2[item]);
    };
  const goTianTong = () => window.open(TTPlatform[process.env.NODE_ENV] + '?origin=wh')
  
  // 退出登录
  const logoutHandle = () => {
    logout().then(() => {
      sessionStorage.clear()
      router.push('/wh/login')
    })
  }
  
  onMounted(() => {
    userName.value = sessionStorage.getItem('userName') || ''
    isTestUser.value = sessionStorage.getItem('userName') == 'WHLN-YANSHI';

  })
  </script>
  
  <style scoped lang="scss">
  $header-height: 50px;
  
  // 整体容器：撑满视口，禁止滚动条
  .tianliang-wrap {
    overflow: hidden;
  }
  
  // ─── 顶部导航 ────────────────────────────────────────────────────────────────
  .top-header {
    height: $header-height;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 0 24px;
  
    .header-left {
      display: flex;
      align-items: center;
      gap: 30px;
  
      .logo {
        height: 34px;
        cursor: pointer;
      }
      .platform-select {
        display: flex;
        align-items: center;
        gap: 4px;
        cursor: pointer;
        img { height: 16px; }
      }
    }
    .header-right {
      .user-name { cursor: pointer; }
    }
  }
  
  // ─── 下拉弹窗 ────────────────────────────────────────────────────────────────
  .pop-list {
    padding: 6px;
    .pop-item {
      width: 80px;
      height: 38px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      img { height: 14px; }
    }
  }
  
// ─── 主体 ───
.main-box {
  height: calc(100vh - #{$header-height});
  width: 100%;
  box-sizing: border-box;
  padding: clamp(10px, 1.5vh, 20px) clamp(24px, 4vw, 80px) clamp(10px, 1.5vh, 20px);
  overflow: hidden;

  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;

  // ── 标题行 ──
  // ③ 改为纵向排列：tag 在上，h1 在下，居中
  .title-row {
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: clamp(4px, 0.6vh, 10px);
    margin-bottom: clamp(8px, 1.2vh, 15px);
    width: 100%;

    .tl{
      color: rgba(84,142,252,1);
    }

    // ④ “敬请期待”标签样式：蓝底白字、圆角
    .tag {
      flex-shrink: 0;
      background: #4A7CF7;
      color: #fff;
      border: none;
      padding: 4px 18px;
      border-radius: 20px;
      font-size: clamp(12px, 0.9vw, 14px);
      font-weight: 500;
      letter-spacing: 1px;
      white-space: nowrap;
      line-height: 1.6;
    }

    // ⑤ 标题字体调大，保留中文引号「」
    h1 {
      font-size: clamp(28px, 3.4vw, 42px);
      margin: 0;
      font-weight: 500;
      line-height: 1.2;
      white-space: nowrap;
      color: #1a2a4a;
    }
  }

  // ── 描述文字 ──
  .desc-text {
    flex-shrink: 0;
    font-size: clamp(13px, 1.1vw, 16px);
    line-height: 1.7;
    margin-bottom: clamp(10px, 2vh, 35px);
    width: 100%;
    color: #2c3e50;

    p {
      margin: 0;
    }
  }

  // ── 图片区 ──
  .img-container {
    flex: 1;
    min-height: 0;
    width: 100%;
    max-width: 1260px;

    display: grid;
    grid-template-columns: 1fr 1fr;
    grid-template-rows: 1fr 1fr;
    gap: clamp(10px, 1.5vh, 26px);

    .img-card {
      min-height: 0;
      overflow: hidden;

      &:nth-child(odd) {
        padding-left: 5%;
      }
      &:nth-child(even) {
        padding-right: 5%;
      }

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        border-radius: 8px;
        display: block;
      }
    }
  }
}
  </style>