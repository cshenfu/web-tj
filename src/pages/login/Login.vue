<template>
    <div class="login-component">
        <div class="logo-box">
            <img src="@/assets/img/login/login-logo.png" alt="">
            <span>
                中国大唐集团有限公司
            </span>
        </div>
        <div class="login-content">
            <div class="title">
                <iconpark-icon name="xitongzhuangshi"></iconpark-icon>
                <span>新能源投资智能评估平台</span>
                <iconpark-icon name="xitongzhuangshi"></iconpark-icon>
            </div>
            <h2></h2>
            <a-form ref="loginFormRef" :model="loginForm" :rules="rules">
                <a-form-item label="" name="mobile" class="input-mobile">
                    <a-input
                        :allowClear="true"
                        v-model:value="loginForm.mobile"
                        maxlength="11"
                        placeholder="请输入手机号"
                        size="large"
                    />
                </a-form-item>
                <a-form-item label="" name="password">
                    <a-input-password
                        v-model:value="loginForm.password"
                        placeholder="请输入密码"
                        size="large"
                    />
                </a-form-item>
                <a-form-item>
                    <a-button
                        class="submit-btn"
                        html-type="submit"
                        size="large"
                        style="width: 100%"
                        type="primary"
                        @click="customLogin()"
                        >登录
                    </a-button>
                </a-form-item>
            </a-form>
        </div>    
    </div>
    <CopyRight></CopyRight>
</template>

<script setup>
    import { ref, reactive, toRefs, onBeforeMount, onMounted, watchEffect, computed } from 'vue';
    import { login } from '@/api/modules/login';

    import { useRoute, useRouter } from 'vue-router';
    import { verifyPhone, verifyPwd } from '@/utils/verify';
    import CopyRight from '../../components/copyRight/CopyRight.vue';
    /**
     * 登录信息
     */
    const loginForm = reactive({
        mobile: '',
        password: '',
    });
    /**
     * 验证规则
     */
    const rules = reactive({
        mobile: [
            { required: true, message: '手机号不能为空', trigger: 'change' },
            { pattern: verifyPhone(), message: '手机号格式错误', trigger: 'change' },
        ],
        password: [{ required: true, message: '密码不能为空', trigger: 'change' }],
    });
    /**
     * 路由对象
     */
    const route = useRoute();
    /**
     * 路由实例
     */
    const router = useRouter();
    //console.log('1-开始创建组件-setup')
    /**
     * 数据部分
     */
    const data = reactive({});
    onBeforeMount(() => {
        //console.log('2.组件挂载页面之前执行----onBeforeMount')
    });
    onMounted(() => {
        login().then((res) => {
            console.log('打印', res);
        });
        //console.log('3.-组件挂载到页面之后执行-------onMounted')
    });
    watchEffect(() => {});
    const customLogin = () => {
        router.push({
            path: '/index'
        })
    }
</script>
<style scoped lang="scss">
@import './Login.scss';
</style>
