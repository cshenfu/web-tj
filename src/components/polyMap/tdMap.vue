<template>
    <div id="tianditu" style="width: 100%; height: 100%"></div>
</template>
<script setup>
    import { ref, onMounted, nextTick, watch, onUnmounted, reactive } from 'vue';
    import iconImg from '@/assets/img/address.png';
    let map;
    let marker;
    let T = window.T;
    const LatLngData = reactive([]);
    const props = defineProps({
        height: {
            type: Number,
            default: 400,
        },
        sourceData: {
            type: Array,
            default: () => [],
        },
        markerData: {
            type: Array,
            default: () => [],
        },
    });
    const onInitMap = () => {
        map = new T.Map('tianditu');
        map.centerAndZoom(new T.LngLat(104.40769, 37.19945), 14);
        map.enableScrollWheelZoom();
        // let imageURL =
        //     'http://t0.tianditu.gov.cn/vec_w/wmts?' +
        //     'SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=img&STYLE=default&TILEMATRIXSET=w&FORMAT=tiles' +
        //     '&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}&tk=bab41127cab528c9581bde04ecb4b614';
        // let lay = new T.TileLayer(imageURL, { minZoom: 1, maxZoom: 18 });
        // map.addLayer(lay);
        addPolygon();
    };
    const formatPolygonData = (data) => {
        const result = [];
        data &&
            data.length &&
            data.map((ele, eleIndex) => {
                console.log(ele);
                result[eleIndex] = [];
                ele.map((p) => {
                    result[eleIndex].push(new T.LngLat(p[1], p[0]));
                });
            });
        console.log(result, '处理完的数据');
        return result;
    };
    const addPolygon = () => {
        const points = formatPolygonData(props.sourceData);
        const polygon = new T.Polygon(points, {
            color: 'red',
            weight: 2,
            fillColor: '#fff',
            fillOpacity: 0.1,
        });
        map.addOverLay(polygon);
        map.setViewport(points[0]);
    };
    watch(
        [() => props.sourceData, () => props.markerData],
        ([source, mark], [sourceOld, markOld]) => {
            if (typeof props.markerData !== 'string' && props.markerData.length) {
                // 后期为了测试验证风机坐标点是否在场区范围内
                // checkMarkerData(props.markerData);
                const icon = new T.Icon({
                    iconUrl: iconImg,
                    iconSize: new T.Point(30, 30),
                })
                props.markerData.forEach((ele, eleIndex) => {
                    const point = new T.LngLat(ele.longitude, ele.latitude);
                    marker = new T.Marker(point , {
                        type: 'point',
                        icon: icon,
                    });
                    map.addOverLay(marker);
                });
            } else {
                try {
                    const allMarkers = map.getOverLays();
                    allMarkers.length && allMarkers.forEach((item) => {
                        if (item.options && item.options.type === 'point') {
                            map.removeOverLay(item);
                        }
                    });
                } catch (error) {
                    
                }
            }
        },
        { deep: true, immediate: true },
    );
    onMounted(() => {
        nextTick(() => {
            onInitMap();
            document.getElementsByClassName('tdt-control-container')[0].style.display = 'none';
        });
    });
    onUnmounted(() => {
        map && (map = null);
    });
</script>
