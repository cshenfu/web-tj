<template>
    <div
        class="customerService"
        :style="{ top: customEleStyle.top, left: customEleStyle.left }"
        ref="customerServiceRef"
        @mousedown="startDrag"
        @mouseenter="checkMouseEnter"
        @mouseleave="checkMouseLeave"
    >
        <div
            :class="isLeft ? 'service serviceLeft' : 'service'"
            ref="serviceRef"
            v-show="showService"
            :style="{ left: serviceEleStyle.left }"
        >
            <h5>平台客服电话</h5>
            <h3>400-8067-888</h3>
            <h6>( 工作日 9:00~18:00 )</h6>
            <h5 v-if="customerInfo.phone">专属客户经理</h5>
            <h3 v-if="customerInfo.phone">{{customerInfo.phone}}</h3>
            <h5>官方企业微信客服支持</h5>
            <img src="../../assets/img/index/wxcode.png" alt="" />
        </div>
        <div class="customer">
            <iconpark-icon name="kefu" class="customer-icon"></iconpark-icon>
            <span>客服</span>
        </div>
    </div>
</template>
<script setup>
    import { ref, onMounted, onUnmounted, onUpdated } from 'vue';
    import {getCustomer} from '@/api/modules/base.js';
    // 元素变量
    const customerServiceRef = ref(null);
    const serviceRef = ref(null);
    // 客服信息显隐变量
    const showService = ref(false);
    // 是否是拖拽状态
    const isDragging = ref(false);
    // 元素是否在左半边屏幕
    const isLeft = ref(false);
    // 父级元素样式变量
    const customEleStyle = ref({
        top: 0,
        left: 0,
    });
    // 客服信息
    const customerInfo = ref({
        name: '',
        phone: ''
    })
    // 客服信息元素样式变量
    const serviceEleStyle = ref({
        left: -180,
    });
    // 是否首次显示内容
    const isFirstShow = ref(true);
    onMounted(() => {
        resizeStyle();
        window.addEventListener('resize', () => {
            resizeStyle();
        });
        console.log(111);
    });
    onUpdated(() => {
        console.log(222);
        if (isFirstShow.value) {
            if (sessionStorage.getItem('userId')) {
                isFirstShow.value = false;
                getCustomer().then(res => {
                    console.log(res);
                    if (res && res.code == 200) {
                        customerInfo.value.phone = res.data.customerManagerPhone;
                        customerInfo.value.name = res.data.customerManagerName;
                    }
                })
            }
        } else {
            if (!sessionStorage.getItem('userId')) {
                customerInfo.value.phone = '';
                customerInfo.value.name = '';
            }
        }
    });

    onUnmounted(() => {
        window.removeEventListener('resize', () => {
            resizeStyle();
        });
    });
    const resizeStyle = () => {
        customEleStyle.value = {
            top: window.innerHeight - 77 + 'px',
            left: window.innerWidth - 94 + 'px',
        };
        if (customEleStyle.value.left < window.innerWidth / 2) {
            serviceEleStyle.value.left = 180 + 'px';
        } else {
            serviceEleStyle.value.left = -180 + 'px';
        }
    };
    const checkMouseEnter = () => {
        if (isDragging.value) {
            showService.value = false;
        } else {
            showService.value = true;
        }
    };
    const checkMouseLeave = () => {
        showService.value = false;
    };
    const startDrag = (e) => {
        // 初始化偏移值和拖拽状态
        let offsetX = 0;
        let offsetY = 0;
        isDragging.value = false;
        // 鼠标按下事件
        document.addEventListener('mousedown', (ev) => {
            // 记录鼠标按下时的位置
            offsetX = ev.clientX - customerServiceRef.value.offsetLeft;
            offsetY = ev.clientY - customerServiceRef.value.offsetTop;
            // 记录拖拽状态
            if (
                ev.clientY > customerServiceRef.value.offsetTop &&
                ev.clientY <
                    customerServiceRef.value.offsetTop + customerServiceRef.value.offsetHeight &&
                ev.clientX > customerServiceRef.value.offsetLeft &&
                ev.clientX <
                    customerServiceRef.value.offsetLeft + customerServiceRef.value.offsetWidth
            ) {
                isDragging.value = true;
            }
        });
        // 鼠标移动事件
        document.addEventListener('mousemove', (ev) => {
            if (isDragging.value) {
                // 卧槽为啥
                let left = ev.clientX - offsetX;
                if (left < 20) {
                    left = 20;
                } else if (left > window.innerWidth - customerServiceRef.value.clientWidth - 20) {
                    left = window.innerWidth - customerServiceRef.value.clientWidth - 20;
                }
                let top = ev.clientY - offsetY;
                if (top < 0) {
                    top = 0;
                } else if (top > window.innerHeight - customerServiceRef.value.clientHeight) {
                    top = window.innerHeight - customerServiceRef.value.clientHeight;
                }
                customEleStyle.value = {
                    top: top + 'px',
                    left: left + 'px',
                };
                if (left < window.innerWidth / 2) {
                    isLeft.value = true;
                    serviceEleStyle.value.left = 80 + 'px';
                } else {
                    isLeft.value = false;
                    serviceEleStyle.value.left = -180 + 'px';
                }
            }
        });
        // 鼠标抬起事件
        document.addEventListener('mouseup', (ev) => {
            if (isDragging.value) {
                let left = ev.clientX - offsetX;
                if (left < window.innerWidth / 2) {
                    left = 20;
                } else {
                    left = window.innerWidth - customerServiceRef.value.clientWidth - 20;
                }
                customerServiceRef.value.style.transition = 'left ease-in-out 0.3s';
                customEleStyle.value.left = left + 'px';
                isDragging.value = false;
                setTimeout(() => {
                    customerServiceRef.value.style.transition = 'none';
                }, 300);
            }
        });
    };
</script>
<style scoped lang="scss">
    $primary-color: #036b64;
    $font-color: #363b4d;
    $font-light-color: #7c8294;
    .customerService {
        position: fixed;
        display: flex;
        align-items: flex-end;
        z-index: 1001;
        * {
            margin: 0;
            padding: 0;
        }
        .service {
            background: linear-gradient(180deg, #f5f7fe 0%, #fefeff 100%);
            box-shadow: 0px 2px 25px 0px rgba(27, 51, 112, 0.1);
            padding: 18px 20px;
            margin-right: 24px;
            position: absolute;
            // left: -180px;
            width: 160px;
            transition: all linear 0.2s;
            &::after {
                content: '';
                position: absolute;
                border: 8px solid transparent;
                border-left-color: #fefefe;
                right: -16px;
                left: auto;
                bottom: 20px;
                transform: rotateY(0deg);
            }
            h3 {
                height: 18px;
                font-size: 16px;
                color: $font-color;
                line-height: 18px;
                font-weight: 500;
                margin-bottom: 6px;
            }
            h5 {
                color: #333333;
                font-weight: 400;
                height: 12px;
                line-height: 12px;
                margin-bottom: 6px;
            }
            h6 {
                height: 12px;
                line-height: 12px;
                font-weight: 400;
                color: $font-light-color;
                margin-bottom: 16px;
                font-size: 12px;
            }
            img {
                width: 72px;
            }
        }
        .serviceLeft {
            &::after {
                content: '';
                position: absolute;
                border: 8px solid transparent;
                border-left-color: #fefefe;
                right: auto;
                bottom: 20px;
                left: -16px;
                transform: rotateY(180deg);
            }
        }
        .customer {
            width: 60px;
            height: 60px;
            background: #ffffff;
            box-shadow: 0px 2px 25px 0px rgba(27, 51, 112, 0.1);
            border-radius: 4px;
            border: 2px solid transparent;
            transition: all linear 0.2s;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
            span {
                font-size: 12px;
                margin-top: 4px;
            }
        }
        &:hover {
            // .service {
            //     display: block;
            // }
            .customer {
                border-color: $primary-color;
            }
        }
        .customer-icon {
            font-size: 24px;
        }
    }
</style>
