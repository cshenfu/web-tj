import { createRouter, createWebHistory } from 'vue-router';
import { routes } from '@/router/config';
import axios from 'axios';

const routers = createRouter({
    history: createWebHistory('/'),
    routes,
});

// 免登录白名单
const WHITE_LIST = [
    '/wh/login',
    '/guide',
    '/tianliang',
    // '/pdfPreview',
    // '/wordPreview',
    // '/costEstimate/templatePreview',
];

// token 与登录页写入的 key 一致
const getToken = () => sessionStorage.getItem('accessToken') || '';

const versionCheck = async (to) => {
    try {
        const response = await axios.get(
            window.location.origin + '/version.json',
            { params: { t: Date.now() } }
        );
        if (__APP_VERSION__ !== response.data.version) {
            window.location.href = window.location.origin + to.fullPath;
        }
    } catch (e) {
        // 拉不到版本文件不阻塞
    }
};

let toPath;

routers.beforeEach(async (to, from, next) => {
    toPath = to;

    const token = getToken();

    // 1. 已登录访问登录页 → 回首页
    if (token && to.path === '/wh/login') {
        return next('/platform/home');
    }

    // 2. 白名单直接放行
    if (WHITE_LIST.includes(to.path)) {
        return next();
    }

    // 3. 未登录 → 去登录页，带原目标
    if (!token) {
        return next({
            path: '/wh/login',
            query: { redirect: to.fullPath },
        });
    }

    // 4. 已登录才做版本检测
    await versionCheck(to);

    next();
});

routers.onError((error) => {
    if (
        toPath &&
        error.message.includes('Failed to fetch dynamically imported module')
    ) {
        window.location.href = window.location.origin + toPath.fullPath;
    }
});

export default routers;