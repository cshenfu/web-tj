import { createRouter, createWebHistory } from 'vue-router';
import { routes } from '@/router/config';

const routers = createRouter({
    history: createWebHistory('/'),
    routes: routes,
});
routers.beforeEach(async(to, from, next) => {
    // console.log(to,'路由周期',from);
    await versionCheck() // 版本监控
    next();
});
// 版本监控
const versionCheck = async () => {
    if (process.env.NODE_ENV === 'development') return
    const response = await axios.get('version.json')
    if (__APP_VERSION__ !== response.data.version) {
        // console.log('有新版本，刷新页面');
        setTimeout(() => {
            window.location.reload()
        }, 500)
    }
}
export default routers;
