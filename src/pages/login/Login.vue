<template>
    <!-- <div class="login-component" v-loading="[formLoading, true]"> -->
    <div class="login-component">
        <img
            :style="{ left: loginBgLeft + 'px' }"
            src="../../assets/img/login/login-bg.png"
            alt=""
            class="login-bg"
        />
        <div class="logo-box">
            <img src="@/assets/img/login/login-logo.png" alt="" />
            <!-- <span> 中国大唐集团有限公司 </span> -->
        </div>
        <div class="login-content">
            <div class="title">
                <iconpark-icon name="xitongzhuangshi"></iconpark-icon>
                <span>风电可研Ai平台</span>
                <iconpark-icon name="xitongzhuangshi"></iconpark-icon>
            </div>
            <h2></h2>
            <a-form ref="loginFormRef" :model="loginForm" :rules="rules">
                <a-form-item label="" name="username" class="input-mobile">
                    <!-- <a-input
                        :allowClear="true"
                        autocomplete="off"
                        v-model:value="loginForm.username"
                        :maxlength="11"
                        placeholder="请输入手机号"
                        size="large"
                    /> -->
                    <a-input
                        :allowClear="true"
                        autocomplete="off"
                        v-model:value.trim="loginForm.username"
                        placeholder="请输入用户名"
                        size="large"
                    />
                </a-form-item>
                <a-form-item label="" name="password">
                    <a-input
                        autocomplete="off"
                        :type="isPassword ? 'password' : 'text'"
                        size="large"
                        v-model:value.trim="loginForm.password"
                        placeholder="请输入密码"
                    >
                        <template #suffix>
                            <iconpark-icon
                                style="cursor: pointer"
                                @click="isPassword = !isPassword"
                                :name="isPassword ? 'yincang' : 'xianshi'"
                            ></iconpark-icon>
                        </template>
                    </a-input>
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
    import { useDebounceFn } from '@vueuse/core';
    import { ref, reactive, toRefs, onBeforeMount, onMounted, watchEffect, computed } from 'vue';
    import { login } from '@/api/modules/login';
    import { getObsToken } from '@/api/modules/base';

    import { useRoute, useRouter } from 'vue-router';
    import { verifyPhone, verifyPwd } from '@/utils/verify';
    import CopyRight from '../../components/copyRight/CopyRight.vue';
    import { message } from 'ant-design-vue';
    import { getSerialNumber, errorCode, getECCSignData } from '@/api/modules/deviceAuthentication';
    import { getCertificate, getCustomer } from '@/api/modules/base.js';
    import {obsClientInfo, dogKey} from '@/assets/js/static.js';
    const formLoading = ref(false);
    /**
     * 登录信息
     */
    const loginFormRef = ref(null);
    const loginForm = reactive({
        username: '',
        password: '',
    });
    /**
     * 验证规则
     */
    const rules = reactive({
        username: [
            { required: true, message: '用户名不能为空', trigger: 'change' },
            // { required: true, message: '手机号不能为空', trigger: 'change' },
            // { pattern: verifyPhone(), message: '手机号格式错误', trigger: 'change' },
        ],
        password: [{ required: true, message: '密码不能为空', trigger: 'change' }],
    });
    const isPassword = ref(true);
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
    const loginBgLeft = ref(0);
    const handleResize = () => {
        if (window.innerWidth < 1400) {
            loginBgLeft.value = window.innerWidth - 1400;
        }
    };
    onMounted(async () => {
        sessionStorage.setItem('dogKey', dogKey);
        window.addEventListener('resize', handleResize);
        // login().then((res) => {
        //     console.log('打印', res);
        // });
        //console.log('3.-组件挂载到页面之后执行-------onMounted')
    });
    watchEffect(() => {});
    const customLogin = useDebounceFn(() => {
        // getSerialNumber().then(res => {
        //     console.log('res', res);
        //     if(res.data.msg === "Success"){
        //         console.log('data', data);
        //     }else{
        //         message.error(errorCode[`${res.data.code}`]);
        //     }
        // })
        let data = {
            isUserSide: true,
            password: loginForm.password,
            username: loginForm.username,
        };
        loginFormRef.value
            .validateFields()
            .then(() => {
                formLoading.value = true;
                login(data)
                    .then((res) => {
                        sessionStorage.setItem('accessToken', res.data?.accessToken);
                        sessionStorage.setItem('refreshToken', res.data?.refreshToken);
                        sessionStorage.setItem('userId', res.data?.userId);
                        sessionStorage.setItem('userName', loginForm.username);
                        formLoading.value = false;
                        if (res.code === 200) {
                            // 获取用户OBS的临时token
                            getCertificate().then((res) => {
                                if (res && res.data) {
                                    const infos = {
                                        ak: res.data.access,
                                        sk: res.data.secret,
                                        securityToken: res.data.securityToken,
                                        endPoint: obsClientInfo.endPoint,
                                    };
                                    sessionStorage.setItem('obsInfo', JSON.stringify(infos));
                                }
                            });
                            // 获取用户专属客服
                            getCustomer().then(res => {
                                console.log(res);
                                if (res && res.code == 200) {
                                    const customerInfo= {
                                        name: res.data.customerManagerName,
                                        phone: res.data.customerManagerPhone
                                    }
                                    sessionStorage.setItem('customerInfo', JSON.stringify(customerInfo));
                                }
                            })
                            router.push({
                                path: '/index',
                            });
                        }
                    })
                    .catch((err) => {
                        formLoading.value = false;
                    });
            })
            .catch((error) => {
                formLoading.value = false;
                // message.error('用户名或密码错误，请重新输入');
            });
        // loginFormRef.value
        //     .validateFields()
        //     .then(() => {
        //         const params = {
        //             captchaVerification:
        //                 'PfcH6mgr8tpXuMWFjvW6YVaqrswIuwmWI5dsVZSg7sGpWtDCUbHuDEXl3cFB1+VvCC/rAkSwK8Fad52FSuncVg==',
        //             isUserSide: true,
        //             password: '123456',
        //             socialCode: 1024,
        //             socialState: '9b2ffbc1-7425-4155-9894-9d5c08541d62',
        //             socialType: 10,
        //             username: 'liushengpeng',
        //         };
        //         login(params).then((res) => {
        //             console.log(res);
        //         });
        //         router.push({
        //             path: '/index',
        //         });
        //     })
        //     .catch((error) => {
        //         // message.error('用户名或密码错误，请重新输入');
        //     });
    });
</script>
<style scoped lang="scss">
    @import './Login.scss';
</style>
