import {
    createRouter,
    createWebHistory
} from 'vue-router';
import {
    routes
} from '@/router/config';
let toPath 
const routers = createRouter({
    history: createWebHistory('/'),
    routes: routes,
});
routers.beforeEach(async (to, from, next) => {
    toPath = to;
    // console.log(to,'路由周期',from);
    next();
});
routers.onError(error => {
    if (error.message.includes("Failed to fetch dynamically imported module")) {
        window.location.href = window.location.origin + toPath.fullPath;
    }
});
export default routers;