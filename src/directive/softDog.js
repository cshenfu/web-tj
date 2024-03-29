import axios from "axios";
import {
    h
} from 'vue';
import {
    Modal
} from 'ant-design-vue';
const errorMsg = {
    '9001': 'Ukey设备未认证',
    '9002': '未检测到UKey设备插入，请插入UKey设备。',
    '9003': '参数长度有误，超出范围',
    '9004': '验证用户PIN失败',
    '9005': '输入的参数名称pbData有误',
    '9006': 'PSA签名失败',
    '9007': '检测到UKey设备与当前账号未能有效匹配，请重新插入与账号匹配的UKey设备。'
}
const checkEffectiveness = (callback, params, HashData) => {
    // 后端验证HashData与用户是否匹对
    if (true) {
        callback(params);
    } else {
        Modal.error({
            title: '安全提示',
            content: h('div', {
                class: 'softdog-modal-content'
            }, [h('p', errorMsg['9007']), h('p', {
                class: 'softdog-modal-description'
            }, '如有问题可联系您的客户经理：王经理 18900000000，平台客服：xxx-xxxxxx'), h('span', '点击此处可'), h('a', {
                onClick: () => window.open('https://www.baidu.com')
            }, '下载加密驱动程序')]),
        });
    }
}
export default {
    // 在绑定元素的父组件 及他自己的所有子节点都挂载完成后调用
    beforeMount: (el, binding) => {
        console.log(el);
        console.log(binding.value);
        const {
            callback,
            params
        } = binding.value;
        el.addEventListener('click', (event) => {
            event.preventDefault();
            event.stopPropagation();
            axios.post('http://127.0.0.1:1300/api/GetRSASignData', {
                pbData: '12323322'
            }).then(res => {
                if (res.status == 200) {
                    if (res.data.code == 0) {
                        // 获取私钥签名成功
                        checkEffectiveness(callback, params, res.data.HashData);
                    } else {
                        Modal.error({
                            title: '安全提示',
                            content: h('div', {
                                class: 'softdog-modal-content'
                            }, [h('p', errorMsg[res.data.code]), h('p', {
                                class: 'softdog-modal-description'
                            }, '如有问题可联系您的客户经理：王经理 18900000000，平台客服：010-12345678'), h('span', '点击此处可'), h('a', {
                                onClick: () => window.open('https://www.baidu.com')
                            }, '下载加密驱动程序')]),
                        });
                    }
                }
            }).catch(err => {
                console.log(err);
                // UKey设备没有插入
                Modal.error({
                    title: '安全提示',
                    content: h('div', {
                        class: 'softdog-modal-content'
                    }, [h('p', '未检测到UKey设备驱动程序运行，请打开UKey驱动程序，保持正常运行。'), h('p', {
                        class: 'softdog-modal-description'
                    }, '如有问题可联系您的客户经理：王经理 18900000000，平台客服：xxx-xxxxxx'), h('span', '点击此处可'), h('a', {
                        onClick: () => window.open('https://www.baidu.com')
                    }, '下载加密驱动程序')]),
                });
            })

        })
    },
}