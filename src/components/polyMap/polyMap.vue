<template>
    <div class="poly-map-components">
        <div id="container"></div>
    </div>
</template>
<style scoped lang="scss">
    #container {
        width: 100%;
        height: 300px;
        margin: 15px 0;
    }
</style>
<script setup>
    import AMapLoader from '@amap/amap-jsapi-loader';
    import { ref, onMounted } from 'vue';
    window._AMapSecurityConfig = {
        // 设置安全密钥
        securityJsCode: '1fe1e89c28475996d45057c40ef74f1f',
    };
    onMounted(() => {
        onInitMap();
    });
    let map = null;
    const onInitMap = () => {
        AMapLoader.load({
            key: '8a6b5ec84c2007823f0f19fcd6e8829b',
            version: '2.0',
            plugins: ['AMap.Polygon', 'AMap.Text'],
        }).then((AMap) => {
            map = new AMap.Map('container', {
                resizeEnable: true,
            });
            let path = [
                [116.403322, 39.920255],
                [116.410703, 39.897555],
                [116.402292, 39.892353],
                [116.389846, 39.891365],
            ];
            var polygon = new AMap.Polygon({
                path: path,
                strokeColor: 'red',
                strokeWeight: 2,
                strokeOpacity: 1,
                fillOpacity: 0.01,
                fillColor: '',
                zIndex: 50,
            });
            var mark1 = new AMap.Text({
                text: '[116.403322, 39.920255]',
                position: [116.403322, 39.920255],
                style: {
                    'text-align': 'center',
                    'background-color': 'rgba(255,255,255,0.8)',
                    'margin-top': '-2rem',
                    'margin-left': '-2rem',
                    'font-weight': 'bold',
                    color: '#333',
                    border: 'none',
                },
            });
            mark1.setMap(map);
            map.add([polygon]);
            map.setFitView();
            // 去除logo及水印
            const copyRightEle = document.querySelector('.amap-copyright');
            const logoEle = document.querySelector('.amap-logo');
            if (copyRightEle.parentNode) {
                copyRightEle.parentNode.removeChild(logoEle);
                copyRightEle.parentNode.removeChild(copyRightEle);
            }
        });
    };
</script>
