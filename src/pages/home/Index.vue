<template>
    <div class="align-center">
        <h2>
            <img src="../../assets/img/index/title-left-icon.png" alt="" />
            <span>一键生成新能源工程投资可行性研究报告</span>
            <img src="../../assets/img/index/title-right-icon.png" alt="" />
        </h2>
        <h4>
            <span>专业</span>
            <span>智能</span>
            <span>高效</span>
            <span>极致</span>
            <span>便捷</span>
        </h4>
        <div class="flex-horizontal">
            <div>
                <h4>风电场</h4>
                <h6>可行性研究报告</h6>
                <p>陆上</p>
                <a-button @click="reporting()" type="primary" shape="round" size="large"> 一键生成报告 </a-button>
            </div>
            <div>
                <h4>模板名称</h4>
                <h6>模板类型</h6>
                <p>陆上</p>
                <a-button class="close-button" type="primary" shape="round" size="large">
                    一键生成报告
                    <img src="../../assets/img/index/beta.png" alt="" />
                </a-button>
            </div>
            <div>
                <h4>光伏电站</h4>
                <h6>可行性研究报告</h6>
                <p>陆上</p>
                <a-button
                    class="close-button"
                    type="primary"
                    shape="round"
                    size="large"
                >
                    一键生成报告
                    <img src="../../assets/img/index/beta.png" alt="" />
                </a-button>
            </div>
        </div>
    </div>
</template>
<style scoped lang="scss">
    @import './Index.scss';
</style>
<script setup>
    // 生成报告
    import { useRouter } from 'vue-router';
    const route = useRouter();
    const reporting = () => {
        console.log(999);
        route.push({
            path: '/home',
        });
    };
</script>
