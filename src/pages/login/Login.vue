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
            <img src="@/assets/img/login/login-logo-new.png" alt="" />
            <!-- <img src="@/assets/img/login/login-logo.png" alt="" /> -->
            <!-- <span> 中国大唐集团有限公司 </span> -->
        </div>
        <div class="login-content">
            <div class="title">
                <iconpark-icon name="xitongzhuangshi"></iconpark-icon>
                <span>风范AI平台</span>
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
                        :disabled="btnDisabled"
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
    import { ref, reactive, toRefs, onBeforeMount, onMounted, onBeforeUnmount, watchEffect, computed } from 'vue';
    import { login } from '@/api/modules/login';
    import { getObsToken } from '@/api/modules/base';

    import { useRoute, useRouter } from 'vue-router';
    import { verifyPhone, verifyPwd } from '@/utils/verify';
    import CopyRight from '../../components/copyRight/CopyRight.vue';
    import { message } from 'ant-design-vue';
    import { getSerialNumber, errorCode, getECCSignData } from '@/api/modules/deviceAuthentication';
    import { getCertificate, getCustomer } from '@/api/modules/base.js';
    import { obsClientInfo, dogKey, path } from '@/assets/js/static.js';
    import axios from 'axios';
    import { h } from 'vue';
    import { Modal } from 'ant-design-vue';
    import softDog from '../../directive/softDog';
    import eventBus from '../../utils/eventBus';
    const btnDisabled = ref(false);
    const errorMsg = {
        9001: 'Ukey设备未认证',
        9002: '未检测到UKey设备插入，请插入UKey设备。',
        9003: '参数长度有误，超出范围',
        9004: '验证用户PIN失败',
        9005: '输入的参数名称pbData有误',
        9006: 'PSA签名失败',
        9007: '检测到UKey设备与当前账号未能有效匹配，请重新插入与账号匹配的UKey设备。',
    };
    let CPU = 1;

    const checkCPU = () => {
        const agent = navigator.userAgent.toLowerCase();
        const isMac = (function () {
            return /macintosh|mac os x/i.test(navigator.userAgent);
        })();
        if (agent.indexOf('win32') >= 0 || agent.indexOf('wow32') >= 0) {
            // console("32位");
            CPU = 1;
        } else if (agent.indexOf('win64') >= 0 || agent.indexOf('wow64') >= 0) {
            // console("64位");
            CPU = 2;
        }
        if (isMac) {
            CPU = 3;
            // console("这是mac系统");
        }
        sessionStorage.setItem('userCpu', CPU);
    };

    checkCPU();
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
    // 如果加密狗验证失败，需要重新开启登录按钮
    const updateLoginResult = (result) => {
        btnDisabled.value = false;
    }
    onMounted(async () => {
        sessionStorage.setItem('dogKey', dogKey);
        window.addEventListener('resize', handleResize);
        eventBus.on('loginResult', updateLoginResult);
        //console.log('3.-组件挂载到页面之后执行-------onMounted')
    });
    onBeforeUnmount(() => {
        eventBus.off('loginResult', updateLoginResult);
    })
    watchEffect(() => {});

    const customLogin = useDebounceFn(() => {
        let data = {
            isUserSide: true,
            password: loginForm.password,
            username: loginForm.username,
        };
        loginFormRef.value
            .validateFields()
            .then(() => {
                formLoading.value = true;
                btnDisabled.value = true;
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
                                        expiresAt: res.data.expiresAt,
                                    };
                                    sessionStorage.setItem('obsInfo', JSON.stringify(infos));
                                }
                            });
                            // 获取用户专属客服
                            getCustomer().then((res) => {
                                if (res && res.code == 200) {
                                    const customerInfo = {
                                        name: res.data.customerManagerName,
                                        phone: res.data.customerManagerPhone,
                                    };
                                    sessionStorage.setItem(
                                        'customerInfo',
                                        JSON.stringify(customerInfo),
                                    );
                                    // 如果是试用套餐加密狗就不拦截
                                    // checkPackage().then((res) => {
                                    //     console.log('验证结果', res);
                                    //     if (res) {
                                    //         // 试用套餐直接通过
                                    //         router.push({
                                    //             path: '/index',
                                    //         });
                                    //     } else {
                                    //         if (dogKey) {
                                    //             axios
                                    //                 .post('http://127.0.0.1:1300/api/GenRandom', {
                                    //                     length: 32,
                                    //                 })
                                    //                 .then((req) => {
                                    //                     btnDisabled.value = false;
                                    //                     if (req.status == 200) {
                                    //                         if (req.data.code == 0) {
                                    //                             router.push({
                                    //                                 path: '/index',
                                    //                             });
                                    //                         } else {
                                    //                             // Modal.error({
                                    //                             //     title: '安全提示',
                                    //                             //     content: h('div', {
                                    //                             //         class: 'softdog-modal-content'
                                    //                             //     }, [h('p', '系统未检测到"加密狗"设备，请确保您的电脑已插入"加密狗"设备 ，并能正常运行。'), h('p', {
                                    //                             //         class: 'softdog-modal-description'
                                    //                             //     }, ['如有问题可联系您的客户经理：' + res.data.customerManagerName + ' ' + res.data.customerManagerPhone,h('div',['或平台客服：', h('span',{ class: 'self-bar' }, '155-6259-8617 / 133-3115-8355')])]), h('span', '点击此处可'), h('a', {
                                    //                             //         onClick: () => window.open(path[CPU])
                                    //                             //     }, '下载加密驱动程序')]),
                                    //                             // });
                                    //                             Modal.error({
                                    //                                 title: '安全提示',
                                    //                                 content: h(
                                    //                                     'div',
                                    //                                     {
                                    //                                         class: 'softdog-modal-content',
                                    //                                     },
                                    //                                     [
                                    //                                         h(
                                    //                                             'p',
                                    //                                             '系统未检测到"加密狗"设备，请确保您的电脑已插入"加密狗"设备 ，并能正常运行。',
                                    //                                         ),
                                    //                                         h(
                                    //                                             'p',
                                    //                                             {
                                    //                                                 class: 'softdog-modal-description',
                                    //                                             },
                                    //                                             [
                                    //                                                 h(
                                    //                                                     'span',
                                    //                                                     {},
                                    //                                                     '如有问题可联系',
                                    //                                                 ),
                                    //                                                 h('div', {}, [
                                    //                                                     h(
                                    //                                                         'span',
                                    //                                                         {},
                                    //                                                         '平台客服：',
                                    //                                                     ),
                                    //                                                     h(
                                    //                                                         'span',
                                    //                                                         {
                                    //                                                             class: 'self-bar',
                                    //                                                         },
                                    //                                                         '155-6259-8617 / 133-3115-8355',
                                    //                                                     ),
                                    //                                                 ]),
                                    //                                             ],
                                    //                                         ),
                                    //                                         h('span', '点击此处可'),
                                    //                                         h(
                                    //                                             'a',
                                    //                                             {
                                    //                                                 onClick: () =>
                                    //                                                     window.open(
                                    //                                                         path[
                                    //                                                             CPU
                                    //                                                         ],
                                    //                                                     ),
                                    //                                             },
                                    //                                             '下载加密驱动程序',
                                    //                                         ),
                                    //                                     ],
                                    //                                 ),
                                    //                             });
                                    //                         }
                                    //                     }
                                    //                 })
                                    //                 .catch((err) => {
                                    //                     btnDisabled.value = false;
                                    //                     console.log(err, '锁雾信息');
                                    //                     // UKey设备没有插入
                                    //                     // Modal.error({
                                    //                     //     title: '安全提示',
                                    //                     //     content: h('div', {
                                    //                     //         class: 'softdog-modal-content'
                                    //                     //     }, [h('p', '未检测到UKey设备驱动程序运行，请打开UKey驱动程序，保持正常运行。'), h('p', {
                                    //                     //         class: 'softdog-modal-description'
                                    //                     //     }, ['如有问题可联系您的客户经理：' + res.data.customerManagerName + ' ' + res.data.customerManagerPhone,h('div','或平台客服：', h('span',{ class: 'self-bar' }, '155-6259-8617 / 133-3115-8355'))]), h('span', '点击此处可'), h('a', {
                                    //                     //         onClick: () => window.open(path[CPU])
                                    //                     //     }, '下载加密驱动程序')]),
                                    //                     // });

                                    //                     Modal.error({
                                    //                         title: '安全提示',
                                    //                         content: h(
                                    //                             'div',
                                    //                             {
                                    //                                 class: 'softdog-modal-content',
                                    //                             },
                                    //                             [
                                    //                                 h(
                                    //                                     'p',
                                    //                                     '未检测到UKey设备驱动程序运行，请打开UKey驱动程序，保持正常运行。',
                                    //                                 ),
                                    //                                 h(
                                    //                                     'p',
                                    //                                     {
                                    //                                         class: 'softdog-modal-description',
                                    //                                     },
                                    //                                     [
                                    //                                         h(
                                    //                                             'span',
                                    //                                             {},
                                    //                                             '如有问题可联系',
                                    //                                         ),
                                    //                                         h('div', {}, [
                                    //                                             h(
                                    //                                                 'span',
                                    //                                                 {},
                                    //                                                 '平台客服：',
                                    //                                             ),
                                    //                                             h(
                                    //                                                 'span',
                                    //                                                 {
                                    //                                                     class: 'self-bar',
                                    //                                                 },
                                    //                                                 '155-6259-8617 / 133-3115-8355',
                                    //                                             ),
                                    //                                         ]),
                                    //                                     ],
                                    //                                 ),
                                    //                                 h('span', '点击此处可'),
                                    //                                 h(
                                    //                                     'a',
                                    //                                     {
                                    //                                         onClick: () =>
                                    //                                             window.open(
                                    //                                                 path[CPU],
                                    //                                             ),
                                    //                                     },
                                    //                                     '下载加密驱动程序',
                                    //                                 ),
                                    //                             ],
                                    //                         ),
                                    //                     });
                                    //                 });
                                    //         } else {
                                    //             router.push({
                                    //                 path: '/index',
                                    //             });
                                    //         }
                                    //     }
                                    // });
                                }
                            });
                            // 加密狗业务逻辑验证
                            softDog.beforeMount(null, {
                                value: {
                                    callback: () => {
                                        router.push({
                                            path: '/index',
                                        });
                                    },
                                },
                            });
                        } else {
                            formLoading.value = false;
                            btnDisabled.value = false;
                        }
                    })
                    .catch((err) => {
                        formLoading.value = false;
                        btnDisabled.value = false;
                    });
            })
            .catch((error) => {
                formLoading.value = false;
                btnDisabled.value = false;
                // message.error('用户名或密码错误，请重新输入');
            });
    });
</script>
<style scoped lang="scss">
    @import './Login.scss';
    :deep(.ant-btn-primary:disabled) {
        opacity: 0.25;
        color: #fff !important;
    }
</style>
