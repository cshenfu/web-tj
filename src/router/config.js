export const routes = [
    {
        path: '/',
        name: 'layout',
        component: () => import('@/layout/Layout.vue'),
        redirect: '/wh/login',
        children:[
            {
                path: '/home',
                name: 'home',
                component: () => import('@/pages/home/Home.vue'),
                meta: {
                    title: '首页',
                },
            },
            {
                path: '/index',
                name: 'index',
                component: () => import('@/pages/home/Index.vue'),
                meta: {
                    title: '首页',
                },
            },
            {
                path: '/project',
                name: 'project',
                component: () => import('@/pages/project/Project.vue'),
                meta: {
                    title: '我的项目',
                },
            },
            {
                path: '/historical',
                name: 'historicalVersion',
                component: () => import('@/pages/project/HistoricalVersion.vue'),
                meta: {
                    title: '历史版本',
                },
            },
            {
                path: '/reportResult',
                name: 'reportResult',
                component: () => import('@/pages/resultReport/ReportResult.vue'),
                meta: {
                    title: '项目生成中',
                },
            },
            {
                path: '/reportResultNew',
                name: 'reportResultNew',
                component: () => import('@/pages/resultReport/ReportResultNew.vue'),
                meta: {
                    title: '项目生成中',
                },
            },
            {
                path: '/myPackage',
                name: 'myPackage',
                component: () => import('@/pages/myPackage/MyPackage.vue'),
                meta: {
                    title: '项目生成中',
                },
            },{
                path: '/resourceMap',
                name: 'resourceMap',
                component: () => import('@/pages/resourceMap/ResourceMap.vue'),
                meta: {
                    title: '项目生成中',
                },
            },
        ]
    },
    {
        path: '/pdfPreview',
        name: 'pdfPreview',
        component: () => import('@/pages/pdfPreview/pdfPreview.vue'),
        meta: {
            title: '项目预览',
        },
    },
    // {
    //     path: '/tripartiteAuthorization',
    //     name: 'tripartiteAuthorization',
    //     component: () => import('@/pages/tripartiteAuthorization/index.vue'),
    //     meta: {
    //         title: '项目预览',
    //     },
    // },
    // {
    //     path: '/children',
    //     name: 'children',
    //     component: () => import('@/pages/tripartiteAuthorization/children.vue'),
    //     meta: {
    //         title: '项目预览',
    //     },
    // },
    {
        path: '/wh/login',
        name: 'login',
        component: () => import('@/pages/login/Login.vue'),
    }
];
