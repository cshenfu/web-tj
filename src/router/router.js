import { createRouter, createWebHistory } from 'vue-router';
import { routes } from '@/router/config';
import axios from 'axios';

const routers = createRouter({
    history: createWebHistory('/'),
    routes,
});

const WHITE_LIST = ['/wh/login', '/guide', '/tianliang'];

const PASS_THROUGH = [
    // 天机跳天同的调整页
    { path: '/costEstimate/set', required: ['id', 'fromType'] },
    { path: '/financeEval/create', required: ['projectId', 'fromType'] },

    // 天府/天同跳天机的入口（origin + to 双字段）
    { path: '/styleAI/home', required: ['origin', 'to'] },
    { path: '/light/home', required: ['origin', 'to'] },

    // 天机自己的首页（如果有）
    { path: '/platform/home', required: ['origin'] },
];

const getToken = () => {
    return (
        localStorage.getItem('accessToken') ||
        sessionStorage.getItem('accessToken') ||
        ''
    );
};

const matchPassThrough = (to) => {
    return PASS_THROUGH.find((rule) => {
        if (rule.path !== to.path) return false;
        return rule.required.every((key) => {
            const val = to.query[key];
            return val !== undefined && val !== null && val !== '';
        });
    });
};

const versionCheck = async (to) => {
    try {
        const response = await axios.get(
            window.location.origin + '/version.json',
            { params: { t: Date.now() } }
        );
        if (__APP_VERSION__ !== response.data.version) {
            window.location.href = window.location.origin + to.fullPath;
        }
    } catch (e) {}
};

let toPath;

routers.beforeEach(async (to, from, next) => {
    toPath = to;

    console.log('[天机守卫] 进入:', to.path, 'query:', JSON.stringify(to.query));

    if (getToken() && to.path === '/wh/login') {
        return next('/platform/home');
    }

    if (WHITE_LIST.includes(to.path)) {
        return next();
    }

    if (matchPassThrough(to)) {
        console.log('[天机守卫] 命中放行规则:', to.path, to.query);
        return next();
    }

    if (!getToken()) {
        return next({
            path: '/wh/login',
            query: { redirect: to.fullPath },
        });
    }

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