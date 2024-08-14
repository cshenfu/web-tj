export const routes = [
    {
        path: '/',
        name: 'layout',
        component: () => import('@/layout/Layout.vue'),
        redirect: '/wh/login',
        children:[
            {
                path: '/styleAI',
                name: 'styleAI',
                component: () => import('@/pages/styleAI/Index.vue'),
                redirect: '/styleAI/home',
                meta: {
                    title: '风范AI',
                    activeKey:'wind' // head选中标识
                },
                children:[
                    {
                        path: '/styleAI/home',
                        name: 'Home',
                        component: () => import('@/pages/styleAI/home/Home.vue'),
                        meta: {
                            title: '风范首页',
                            parentActiveKey:'wind',
                            iconActive:'shouyexuanzhong',
                            icon:'shouyemoren',
                            leftMenu: true //左侧菜单标识
                        },
                    },
                    {
                        path: '/styleAI/create',
                        name: 'createProject',
                        component: () => import('@/pages/styleAI/home/createProject.vue'),
                        meta: {
                            title: '创建项目',
                            isShowLeftMenu: 'no', // 是否展示左侧菜单
                            parentActiveKey:'wind',
                        },
                    },
                    {
                        path: '/styleAI/project',
                        name: 'project',
                        component: () => import('@/pages/project/Project.vue'),
                        meta: {
                            title: '我的项目',
                            leftMenu: true,
                            iconActive:'wodexiangmuxuanzhong',
                            icon:'wodexiangmumoren',
                            parentActiveKey:'wind',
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
                path: '/pv',
                name: 'pvHome',
                component: () => import('@/pages/photovoltaicAI/Index.vue'),
                meta: {
                    title: '光御AI',
                    activeKey:'light',
                    disabled:   true
                },
                children: [
                    {
                        path: '/pv/home',
                        name: 'pvHome',
                        component: () => import('@/pages/photovoltaicAI/home/Home.vue'),
                        meta: {
                            title: '首页',
                            parentActiveKey:'pv',
                            leftMenu: true
                        },
                    }
                ]
            }, 
            {
                path: '/myPackage',
                name: 'myPackage',
                component: () => import('@/pages/myPackage/MyPackage.vue'),
                meta: {
                    title: '我的服务',
                    isShowHeadMenu: 'no', // head菜单
                    isShowLeftMenu: 'no', // 是否展示左侧菜单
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
    {
        path: '/wh/login',
        name: 'login',
        component: () => import('@/pages/login/Login.vue'),
    }
];
