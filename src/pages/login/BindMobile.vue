<template>
    <div class="bind-mobile-template">
        <h2>绑定手机号</h2>
        <div class="login-form">
            <a-form
                :model="form"
                :rules="rules"
                @finish="onFinish"
                ref="formRef"
                @finishFailed="onFinishFailed"
                layout="vertical"
            >
                <a-form-item name="phone">
                    <p class="form-title">手机号</p>
                    <a-input size="large" v-model:value="form.phone" placeholder="请输入手机号" />
                </a-form-item>
                <a-form-item name="code">
                    <p class="form-title">验证码</p>
                    <div class="code-box">
                        <a-input
                            size="large"
                            v-model:value="form.code"
                            placeholder="请输入验证码"
                        />
                        <span
                            type="text"
                            size="small"
                            :disabled="btnDisabled"
                            class="code-btn"
                            :class="btnDisabled ? 'disabled' : ''"
                            @click="sendCodeEvent"
                        >
                            {{ codeMsg }}
                        </span>
                    </div>
                </a-form-item>
                <a-form-item>
                    <a-button
                        type="primary"
                        class="submit-btn"
                        html-type="submit"
                        :disabled="!(form.phone && form.code)"
                        >提交绑定</a-button
                    >
                </a-form-item>
            </a-form>
            <p class="back-login" @click="emit('checkLogin')">
                <iconpark-icon
                    name="shuangjiantoushouqi"
                    size="10"
                    style="transform: rotate(90deg); color: #036b64"
                ></iconpark-icon>
                <span>返回登录</span>
            </p>
        </div>
    </div>
</template>
<script setup>
    import { ref } from 'vue';
    import { checkPersonalPhone, sendPersonalPhoneCode } from '@/api/modules/login';
    import { message } from 'ant-design-vue';
    const emit = defineEmits(['checkLogin', 'loginSuccess']);
    const props = defineProps({
        openId: { type: String, default: '' },
    });
    const formRef = ref();
    const form = ref({
        phone: '',
        code: '',
    });
    const codeMsg = ref('获取验证码');
    const btnDisabled = ref(false);
    const rules = ref({
        phone: [
            {
                required: true,
                message: '请输入手机号',
                trigger: 'blur',
            },
            {
                pattern: /^1[3456789]\d{9}$/,
                message: '请输入正确的手机号',
                trigger: 'blur',
            },
        ],
        code: [
            {
                required: true,
                message: '请输入验证码',
                trigger: 'blur',
            },
        ],
    });
    const onFinish = (values) => {
        console.log('Success:', values);
        sendPersonalPhoneCode({
            phone: form.value.phone,
            verifyCode: form.value.code,
            openId: props.openId,
            wechatName: '',
        }).then((res) => {
            if (res.code === 200) {
                sessionStorage.setItem('accessToken', res.data?.accessToken);
                sessionStorage.setItem('refreshToken', res.data?.refreshToken);
                sessionStorage.setItem('userId', res.data?.userId);
                sessionStorage.setItem('userName', loginForm.username);
                emit('loginSuccess', res);
            } else {
                message.error(res.msg);
            }
        });
    };

    const sendCodeEvent = () => {
        if (!form.value.phone) {
            const result = formRef.value.validateFields(['phone']);
            result;
            return false;
        }
        checkPersonalPhone({ phone: form.value.phone }).then((res) => {
            if (res.code === 200) {
                if (res.data) {
                    btnDisabled.value = true;
                    console.log('发送验证码');
                    // 发送验证码，按钮禁用，倒计时60秒，每秒减一
                    codeMsg.value = '（' + 60 + 's）后重新获取';
                    let time = 60;
                    const timer = setInterval(() => {
                        time--;
                        codeMsg.value = '（' + time + 's）后重新获取';
                        if (time <= 0) {
                            clearInterval(timer);
                            btnDisabled.value = false;
                            codeMsg.value = '获取验证码';
                        }
                    }, 1000);
                } else {
                    message.error(res.msg);
                    // message.warning('该手机号已在本平台绑定，请更换其他手机号重试');
                }
            } else {
                console.log('发送验证码失败');
                message.error(res.msg);
            }
        });
    };
</script>
<style scoped lang="scss">
    .bind-mobile-template {
        h2 {
            font-size: 18px;
            color: #363c4c;
            font-family:
                PingFangSC,
                PingFang SC;
            font-weight: 600;
            height: 116px;
            line-height: 116px;
            text-align: center;
        }
        .form-title {
            color: #666666;
            margin-bottom: 10px;
        }
        .code-box {
            position: relative;
            span {
                position: absolute;
                top: 0;
                bottom: 0;
                right: 0;
                padding: 0 12px;
                line-height: 42px;
                font-size: 12px;
                cursor: pointer;
                color: #036b64;
                font-weight: 500;
                &.disabled {
                    opacity: 0.5;
                    pointer-events: none;
                }
            }
        }
        .submit-btn {
            width: 100%;
            border: none;
            height: 44px;
            font-size: 15px;
            letter-spacing: 1px;
            font-weight: 600;
            background: linear-gradient(90deg, #0f9b90 0%, #34b280 100%);
            box-shadow: none;
        }
        .back-login {
            cursor: pointer;
            display: flex;
            align-items: center;
            span {
                margin-left: 8px;
                color: #036b64;
                font-size: 12px;
                font-weight: 500;
            }
        }
        :deep(.ant-btn-primary:disabled) {
            opacity: 1;
            background: #f2f4f7;
            box-shadow: none;
            span {
                color: #7c8294;
            }
        }
        :deep(.ant-input) {
            // background: #F2F4F7;
            border-color: #f2f4f7;
            border-width: 2px;
            box-shadow: none;
            &:hover {
                border-color: #036b64;
                background: #ffffff;
            }
            .ant-input {
                background: transparent;
                font-size: 14px;
                height: 30px;
            }
        }
        :deep(.ant-input:focus) {
            border-color: #036b64;
            background: #ffffff;
        }
        :deep(.ant-input-affix-wrapper-status-error) {
            background: #ffffff;
            border-color: #ff4d4f;
            border-width: 2px;
            &:hover {
                border-color: #ff4d4f;
            }
        }
        :deep(.ant-form-item-explain-error) {
            font-size: 12px;
        }
        :deep(.ant-form) {
            width: 380px;
        }
    }
</style>
