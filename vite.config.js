import {
    defineConfig
} from 'vite';
import vue from '@vitejs/plugin-vue';
import viteCompression from 'vite-plugin-compression';
import visualizer from 'rollup-plugin-visualizer';
import * as path from 'path';
import vitePluginRequire from 'vite-plugin-require';

import { fileURLToPath, URL } from 'node:url';
import writeVersion from './src/utils/versionUpdatePlugin';

const now = new Date().getTime();

// https://vitejs.dev/config/
const env = process.env.NODE_ENV;

module.exports = defineConfig({
    base: './',
    server: {
        // open: 'http://localhost:3200',
        port: 3200,
        host: true,
        // https: true,
        proxy: {
            '/api': {
                target: 'https://testapi.wh-ge.com/',
                // target: 'http://120.46.205.206:10001/',
                changeOrigin: true,
                rewrite: (path) => path.replace(/^\/api/, '')
                // secure: true, // 是否是https接口
                // pathRewrite: {  
                //     '^/api': '' // 将路径中的'/api'重写为空字符串  
                // }  
            }
        }
    },
    css: {
        preprocessorOptions: {
            less: {
                javascriptEnabled: true,
                // additionalData: '@root-entry-name: default;',

            },
            sass: {},
        },
    },
    resolve: {
        extensions: ['.ts', '.js', '.vue', '.json'],
        alias: [{
            find: '@',
            replacement: path.resolve(__dirname, './src')
        }],
    },
    plugins: [
        // commonjs(),
        vue({
            template: {
                compilerOptions: {
                    isCustomElement: tag => tag.startsWith('iconpark-')
                }
            }
        }),
        visualizer({
            open: false,
            gzipSize: true,
            brotliSize: true,
            filename: 'stats.html',
        }),
        viteCompression({
            threshold: 50e3,
            deleteOriginFile: false,
        }),
        vitePluginRequire({
            filters: '/.js$|.jsx$|.vue$'
        }),
        writeVersion({
            version: now
        })
    ],
    build: {
        chunkSizeWarningLimit: 3000,
        sourcemap: env !== 'production',
        // sourcemap:true,
        minify: 'terser',
        manifest: false,
        terserOptions: {
            compress: {
                // drop_console: env === 'production',
                // drop_console: env === false,
                drop_debugger:env === 'production',
                // drop_debugger: env === false,
            },
        },
        rollupOptions: {
            onwarn(warning, warn) {
                if (
                    warning.code == 'EVAL' &&
                    /[\\/]node_modules[\\/]firebase[\\/]/.test(warning.id)
                )
                    return;
                warn(warning);
            },
            output: {
                manualChunks(id) {
                    if (id.includes('node_modules')) {
                        return id.toString().split('node_modules/')[1].split('/')[0].toString();
                        // return 'vendor';
                    }
                },
                chunkFileNames: (chunkInfo) => {
                    const facadeModuleId = chunkInfo.facadeModuleId ?
                        chunkInfo.facadeModuleId.split('/') : [];
                    const fileName1 = facadeModuleId[facadeModuleId.length - 2] || '[name]';
                    return `js/${fileName1}/[name].[hash].js`;
                },
                entryFileNames: 'js/[name].[hash].js',
                assetFileNames: '[ext]/[name].[hash:4].[ext]',
                // chunkFileNames: (chunkInfo) => {
                //     const facadeModuleId = chunkInfo.facadeModuleId ?
                //         chunkInfo.facadeModuleId.split('/') : [];
                //     const fileName1 = facadeModuleId[facadeModuleId.length - 2] || '[name]';
                //     return `js/${fileName1}/[name].js`;
                // },
                // entryFileNames: 'js/[name].js',
                // assetFileNames: '[ext]/[name].[ext]',
            },
        },
    },
    define: {
        __APP_VERSION__: JSON.stringify(now),
    }
});