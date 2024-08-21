<template>
    <div class="style-home-content">
        <a-row :gutter="[18,0]">
            <a-col :span=12 >
                <div class="style-home">
                    <div class="style-home-left">
                        <img src="@/assets/img/index/wind-bg.png" alt="">
                        <div class="style-home-left-title">
                            <p>一键生成风电场可行性研究报告</p>
                            <span>陆上风电场</span>
                        </div>
                    </div>
                    <div class="style-home-right hove-bg"  v-softDog="{ callback: reporting, params: 1,packageType:PACKAGE_TYPE.default }">
                        <img class="wind-btn" src="@/assets/img/index/wind-btn.png" alt="">
                    </div>
                </div>
            </a-col>
            <a-col :span=12>
                <div class="style-home">
                    <div class="style-home-left">
                        <img src="@/assets/img/index/wind-auto-bg.png" alt="">
                        <div class="style-home-left-title">
                            <p>自动布置风电机组</p>
                            <span>陆上风电场</span>
                        </div>
                    </div>
                    <div class="style-home-right hove-bg"  v-softDog="{ callback: reporting, params: 2,packageType:PACKAGE_TYPE.auto }">
                        <img class="wind-auto-btn" src="@/assets/img/index/wind-auto-btn.png" alt="">
                    </div>
                </div>
            </a-col>
        </a-row>
        <current-project></current-project>
    </div>
    <projectPackage
        :TipsDialogVisible="TipsDialogVisible"
        :messageType="messageType"
        @changeShowKey="TipsDialogVisible = false"
    ></projectPackage>
</template>

<script setup>
    // 生成报告
    import { useDebounceFn } from '@vueuse/core';
    import { onMounted, ref } from 'vue';
    import { useRouter } from 'vue-router';
    import { checkPackageEffective } from '@/api/modules/reportIndex.js';
    import projectPackage from '../../../components/projectPackage/projectPackage.vue';
    import CurrentProject from './components/CurrentProject.vue';
    import {PACKAGE_TYPE,} from '@/assets/js/static.js';
    const router = useRouter();
    const messageType = ref(4);
    const customInfos = ref();
    const isShowLoading = ref(false);
    const TipsDialogVisible = ref(false);
    const reporting = useDebounceFn(async (type) => {
        // 用户行为日志--创建项目
        gtag('event', 'create_project', {
            user_info_id: sessionStorage.getItem('userId'),
        });
        isShowLoading.value = true;
        // 进入前验证用户服务是否失效，失效给出相应提示
        const params = {
            companyId: sessionStorage.getItem('userId'),
            itemType: type, // 字符串类型 1风电可研 2自动布机
        };
        try {
            const data = await checkPackageEffective(params);
            if (data && data.code == 200) {
                sessionStorage.setItem('isInitiate', data.data.isInitiate);
                if (data.data.isInitiate) {
                    // 可以去创建模板
                    // Todo 切换路由
                    let path = type ==1?'/styleAI/create':'/styleAI/createAuto';
                    router.push({
                        path:path,
                    });
                } else {
                    if (data.data.notInitiateType) {
                        messageType.value = data.data.notInitiateType;
                        TipsDialogVisible.value = true;
                    }
                }
                isShowLoading.value = false;
            } else {
                isShowLoading.value = false;
            }
        } catch (error) {
            isShowLoading.value = false;
        }
        // 验证服务有效情况
    }, 300);
    onMounted(() => {
        if (sessionStorage.getItem('customerInfo')) {
            customInfos.value = JSON.parse(sessionStorage.getItem('customerInfo'));
        }
    });
</script>
<style scoped lang="scss">
 @import './home.scss';
</style>
