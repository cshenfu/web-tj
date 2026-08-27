import axios from 'axios';

import {
    configurationPath,
    PACKAGE_TYPE
} from '@/assets/js/static.js';

import {
    h
} from 'vue';

import {
    Modal
} from 'ant-design-vue';

import {
    verifySign
} from '@/api/modules/base.js';

import {
    checkPackageEffective
} from '@/api/modules/reportIndex.js';

import eventBus from '../utils/eventBus';


// ============================================================
// 基础配置
// ============================================================

// 本机加密狗服务地址
const DOG_API = 'http://127.0.0.1:1300/api';

// true：本机服务没启动时，也当作“没有加密狗”，直接放行
// false：本机服务没启动时，阻止功能并提示错误
//
// 如果你的业务规则是“没有加密狗就完全不影响使用”，可以设为 true。
// 如果正式用户必须安装驱动或服务，建议设为 false。
const SKIP_WHEN_DOG_SERVICE_UNAVAILABLE = true;


// ============================================================
// 错误码
// ============================================================

const errorMsg = {
    '9001': 'UKey设备未认证',
    '9002': '未检测到UKey设备插入，请插入UKey设备。',
    '9003': '参数长度有误，超出范围',
    '9004': '验证用户PIN失败',
    '9005': '输入的参数名称pbData有误',
    '9006': 'PSA签名失败',
    '9007': '检测到UKey设备与当前账号未能有效匹配，请重新插入与账号匹配的UKey设备。'
};

const notInitiateTypeMsg = {
    1: '您的套餐已到期，需重新购买后才能使用，请联系您的客户经理或平台客服进行套餐购买',
    2: '您未购买此功能的套餐，请联系您的客户经理或平台客服进行套餐购买',
    3: '当前功能受限访问，请联系您的客户经理或平台客服解除功能限制',
    4: '您的套餐次数已消耗完，需重新购买才能使用，请联系您的客户经理或平台客服进行套餐购买',
    5: '您的试用期会员服务已到期，请联系您的客户经理或平台客服进行套餐购买'
};


// ============================================================
// 操作系统 / CPU 判断
// ============================================================

const checkCPU = () => {
    const agent = navigator.userAgent.toLowerCase();

    // 1：Windows 32 位
    // 2：Windows 64 位
    // 3：macOS
    let result = 1;

    if (/macintosh|mac os x/i.test(navigator.userAgent)) {
        result = 3;
    } else if (
        /win64|wow64|x64|amd64|x86_64/i.test(agent)
    ) {
        result = 2;
    } else if (
        /win32|wow32|windows/i.test(agent)
    ) {
        result = 1;
    }

    sessionStorage.setItem('userCpu', String(result));

    return result;
};

const CPU = sessionStorage.getItem('userCpu') ||
    checkCPU();


// ============================================================
// 工具函数
// ============================================================

const normalizeCode = (code) => {
    if (code === undefined || code === null) {
        return '';
    }

    return String(code);
};

const isSuccessCode = (code) => {
    return normalizeCode(code) === '0';
};

const isNoDogCode = (code) => {
    // 9002：明确表示没有检测到加密狗
    return normalizeCode(code) === '9002';
};

const createDogError = (code, message) => {
    const normalizedCode = normalizeCode(code);

    const error = new Error(
        message ||
        errorMsg[normalizedCode] ||
        '加密狗服务异常'
    );

    // 给错误对象附加错误码，方便后面显示具体提示
    error.dogCode = normalizedCode;

    return error;
};

const isDogServiceUnavailable = (error) => {
    /*
     * 浏览器访问 127.0.0.1:1300 失败时，
     * Axios 通常没有 response。
     *
     * 可能原因：
     * 1. 没有安装加密狗驱动；
     * 2. 本地加密狗服务没有启动；
     * 3. 本地服务端口不正确；
     * 4. CORS 配置不正确；
     * 5. 防火墙拦截。
     */
    return !error.response;
};


// ============================================================
// 系统提示框
// ============================================================

const showDogError = (code, customMessage) => {
    const normalizedCode = normalizeCode(code);

    const message =
        customMessage ||
        errorMsg[normalizedCode] ||
        '加密狗校验失败，请检查加密狗、驱动和本地服务是否正常。';

    // 通知登录按钮或页面恢复状态
    eventBus.emit('loginResult', false);

    const children = [
        h('p', message),
        h(
            'p',
            {
                class: 'softdog-modal-description'
            },
            [
                '如有问题可联系平台客服：',
                h(
                    'span',
                    {
                        class: 'self-bar'
                    },
                    '155-6259-8617'
                )
            ]
        )
    ];

    // 如果有当前系统对应的驱动下载地址，则显示下载链接
    if (
        configurationPath &&
        configurationPath[CPU]
    ) {
        children.push(
            h('span', '点击此处可'),
            h(
                'a',
                {
                    onClick: () => {
                        window.open(
                            configurationPath[CPU],
                            '_blank'
                        );
                    }
                },
                '下载加密驱动程序'
            )
        );
    }

    Modal.error({
        title: '安全提示',
        autoFocusButton: 'cancel',
        content: h(
            'div',
            {
                class: 'softdog-modal-content'
            },
            children
        )
    });
};

const showPackageError = (notInitiateType) => {
    const type = normalizeCode(notInitiateType);

    const message =
        notInitiateTypeMsg[type] ||
        '当前账号没有权限使用此功能。';

    Modal.error({
        title: '服务购买提示',
        content: h(
            'div',
            {
                class: 'softdog-modal-content'
            },
            [
                h('p', message),
                h(
                    'p',
                    {
                        class: 'softdog-modal-description'
                    },
                    [
                        '如有问题可联系平台客服：',
                        h(
                            'span',
                            {
                                class: 'self-bar'
                            },
                            '155-6259-8617'
                        )
                    ]
                )
            ]
        )
    });
};


// ============================================================
// 调用本机加密狗服务
// ============================================================

const postDogRequest = async (url, data, timeout = 5000) => {
    try {
        return await axios.post(
            url,
            data,
            {
                timeout
            }
        );
    } catch (error) {
        /*
         * 如果配置为“没有加密狗就跳过”，
         * 那么本机服务无法连接时直接返回特殊标记。
         *
         * 注意：
         * 这也会把“驱动损坏、服务崩溃、CORS错误”
         * 当作没有加密狗。
         */
        if (
            SKIP_WHEN_DOG_SERVICE_UNAVAILABLE &&
            isDogServiceUnavailable(error)
        ) {
            return {
                __dogServiceUnavailable: true
            };
        }

        throw error;
    }
};


// ============================================================
// 获取加密狗签名
// ============================================================

const getDogSignature = async () => {
    /*
     * 第一步：
     * 请求本机服务生成随机字符串
     */
    const randomResponse = await postDogRequest(
        `${DOG_API}/GenRandom`,
        {
            length: 32
        },
        3000
    );

    /*
     * 本机服务没有启动或无法访问。
     * 在可选加密狗模式下，视为没有加密狗。
     */
    if (
        randomResponse &&
        randomResponse.__dogServiceUnavailable
    ) {
        return null;
    }

    const randomCode = normalizeCode(
        randomResponse?.data?.code
    );

    /*
     * 9002 表示明确没有检测到 UKey。
     * 这是唯一一个正常放行的加密狗错误码。
     */
    if (isNoDogCode(randomCode)) {
        return null;
    }

    /*
     * GenRandom 返回其他错误时不能直接放行。
     */
    if (
        randomResponse.status !== 200 ||
        !isSuccessCode(randomCode)
    ) {
        throw createDogError(randomCode);
    }

    const randomStr =
        randomResponse?.data?.data?.result;

    if (!randomStr) {
        throw createDogError(
            '9003',
            '本机加密狗服务没有返回有效的随机数。'
        );
    }

    /*
     * 第二步：
     * 让加密狗使用内部私钥对随机数进行 ECC 签名
     */
    const signResponse = await postDogRequest(
        `${DOG_API}/GetECCSignData`,
        {
            pbData: randomStr
        },
        5000
    );

    /*
     * 签名阶段也可能检测到没有插入加密狗
     */
    if (
        signResponse &&
        signResponse.__dogServiceUnavailable
    ) {
        return null;
    }

    const signCode = normalizeCode(
        signResponse?.data?.code
    );

    if (isNoDogCode(signCode)) {
        return null;
    }

    /*
     * 9001、9003、9004、9005、9006、9007
     * 都应该阻止功能继续执行。
     */
    if (
        signResponse.status !== 200 ||
        !isSuccessCode(signCode)
    ) {
        throw createDogError(signCode);
    }

    const hashData =
        signResponse?.data?.data?.HashData;

    if (!hashData) {
        throw createDogError(
            '9006',
            '加密狗没有返回有效的签名数据。'
        );
    }

    return {
        randomStr,
        hashData
    };
};


// ============================================================
// 后端验证加密狗签名
// ============================================================

const checkEffectiveness = async (
    callback,
    params,
    hashData,
    randomStr
) => {
    /*
     * 没有 hashData 代表没有检测到加密狗。
     * 这种情况下直接执行功能。
     */
    if (!hashData) {
        callback(params);
        return true;
    }

    let response;

    try {
        /*
         * 把随机数和加密狗签名提交给后端。
         *
         * 后端应该使用对应公钥验证：
         *
         * Verify(publicKey, randomStr, hashData)
         */
        response = await verifySign({
            content: randomStr,
            sign: hashData
        });
    } catch (error) {
        console.error(
            '后端验签接口调用失败：',
            error
        );

        showDogError(
            '',
            '加密狗验证服务暂时不可用，请稍后重试。'
        );

        return false;
    }

    /*
     * 后端返回：
     * code = 200
     * data = true
     *
     * 表示签名验证成功
     */
    if (
        response &&
        response.code === 200 &&
        response.data
    ) {
        callback(params);
        return true;
    }

    /*
     * code=200 但 data=false，
     * 通常表示签名不匹配或UKey不属于当前账号。
     */
    if (
        response &&
        response.code === 200 &&
        !response.data
    ) {
        showDogError('9007');
        return false;
    }

    /*
     * 其他后端返回值属于验证失败或服务异常。
     */
    showDogError(
        '',
        '加密狗签名验证失败，请稍后重试。'
    );

    return false;
};


// ============================================================
// 套餐检查
// ============================================================

const checkPackage = async (packageType) => {
    /*
     * 如果传入具体套餐类型，
     * 只检查当前功能对应的套餐。
     */
    if (packageType) {
        const response =
            await checkPackageEffective({
                companyId:
                    sessionStorage.getItem('userId'),

                // 例如：
                // 1：风电可研
                // 2：光伏可研
                itemType:
                    packageType ||
                    PACKAGE_TYPE.default
            });

        if (
            !response ||
            response.code !== 200
        ) {
            throw new Error(
                '套餐有效性接口返回异常。'
            );
        }

        return {
            isTry: response.data?.isTry == 1,
            notInitiateType:
                response.data?.notInitiateType
        };
    }

    /*
     * 没传具体套餐类型时，
     * 检查所有套餐。
     */
    const allPackage = Object.values(
        PACKAGE_TYPE || {}
    );

    let hasFormalPackage = false;
    let firstNotInitiateType = 0;

    for (let i = 0; i < allPackage.length; i++) {
        const response =
            await checkPackageEffective({
                companyId:
                    sessionStorage.getItem('userId'),

                itemType: allPackage[i]
            });

        if (
            !response ||
            response.code !== 200
        ) {
            throw new Error(
                '套餐有效性接口返回异常。'
            );
        }

        /*
         * 原代码中：
         * isTry == 0 代表正式套餐
         */
        if (response.data?.isTry == 0) {
            hasFormalPackage = true;
        }

        if (
            !firstNotInitiateType &&
            response.data?.notInitiateType
        ) {
            firstNotInitiateType =
                response.data.notInitiateType;
        }
    }

    return {
        isTry: !hasFormalPackage,
        notInitiateType: firstNotInitiateType
    };
};


// ============================================================
// 统一执行逻辑
// ============================================================

const runWithOptionalDog = async (
    callback,
    params
) => {
    try {
        /*
         * 尝试检测加密狗并获取签名
         */
        const dogResult =
            await getDogSignature();

        /*
         * dogResult 为 null：
         * 1. 没有插入加密狗；
         * 2. 或者本机服务不可用且配置为跳过。
         *
         * 直接执行功能。
         */
        if (!dogResult) {
            callback(params);
            return;
        }

        /*
         * 检测到了加密狗，
         * 必须携带签名走后端验签。
         */
        await checkEffectiveness(
            callback,
            params,
            dogResult.hashData,
            dogResult.randomStr
        );
    } catch (error) {
        console.error(
            '加密狗校验失败：',
            error
        );

        const dogCode =
            error?.dogCode ||
            error?.response?.data?.code;

        showDogError(
            dogCode,
            error?.message
        );
    }
};


// ============================================================
// Vue 自定义指令
// ============================================================

export default {
    /*
     * 在元素挂载之前执行
     */
    beforeMount: (el, binding) => {
        const bindingValue =
            binding?.value || {};

        const {
            callback,
            params,
            packageType,
            isExistPackage
        } = bindingValue;

        /*
         * 防止调用方没有传 callback
         */
        if (typeof callback !== 'function') {
            console.error(
                'softdog 指令缺少有效的 callback。'
            );

            return;
        }

        const checkEvent = async () => {
            /*
             * 这个变量只能作为开发测试开关。
             *
             * 注意：
             * sessionStorage 可以被用户手动修改，
             * 不能作为正式安全控制依据。
             */
            if (
                sessionStorage.getItem('dogKey') === '0'
            ) {
                callback(params);
                return;
            }

            /*
             * 如果这个功能明确不需要套餐，
             * 仍然可以执行“可选加密狗”流程。
             */
            const packageNotRequired =
                isExistPackage === false ||
                isExistPackage === 'false';

            if (packageNotRequired) {
                await runWithOptionalDog(
                    callback,
                    params
                );

                return;
            }

            let packageInfo;

            /*
             * 检查套餐
             */
            try {
                packageInfo =
                    await checkPackage(packageType);
            } catch (error) {
                console.error(
                    '套餐检查失败：',
                    error
                );

                Modal.error({
                    title: '服务提示',
                    content:
                        '套餐服务暂时不可用，请稍后重试。'
                });

                return;
            }

            /*
             * 没有购买当前功能套餐。
             *
             * 这里保留原代码的主要行为：
             * notInitiateType == 2 时阻止操作。
             */
            if (
                Number(packageInfo.notInitiateType) === 2
            ) {
                showPackageError(
                    packageInfo.notInitiateType
                );

                return;
            }

            /*
             * 关键逻辑：
             *
             * 不再因为 isTry 直接跳过加密狗。
             * 不论是试用套餐还是正式套餐，
             * 都统一执行：
             *
             * 有狗 -> 验签
             * 无狗 -> 直接放行
             */
            await runWithOptionalDog(
                callback,
                params
            );
        };

        /*
         * 点击元素时执行检查
         */
        const clickHandler = (event) => {
            event.preventDefault();
            event.stopPropagation();

            void checkEvent();
        };

        /*
         * 保存事件函数，方便 unmounted 时移除
         */
        el.__softdogClickHandler__ =
            clickHandler;

        el.addEventListener(
            'click',
            clickHandler
        );
    },

    /*
     * 组件卸载时移除事件监听，
     * 避免重复绑定和内存泄漏。
     */
    unmounted: (el) => {
        const clickHandler =
            el.__softdogClickHandler__;

        if (clickHandler) {
            el.removeEventListener(
                'click',
                clickHandler
            );

            delete el.__softdogClickHandler__;
        }
    }
};