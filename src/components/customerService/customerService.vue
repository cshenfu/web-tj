<template>
    <div class="customerService">
        <div class="service">
            <h5>平台客服电话</h5>
            <h3>400-8067-888</h3>
            <h6>( 工作日 9:00~18:00 )</h6>
            <!-- <h5>专属客户经理</h5>
            <h3>400-8067-888</h3> -->
            <h5>官方企业微信客服支持</h5>
            <img src="../../assets/img/index/wxcode.png" alt="">
        </div>
        <div class="customer">
            <iconpark-icon name="kefu" class="customer-icon"></iconpark-icon>
            <span>客服</span>
        </div>
    </div>
</template>
<script setup>
import {ref, onMounted} from 'vue';
onMounted(() => {
    console.log(88888);
})
</script>
<style scoped lang="scss">
$primary-color: #036B64;
$font-color:#363B4D;
$font-light-color:#7C8294;
    .customerService {
        position: fixed;
        display: flex;
        align-items: flex-end;
        z-index: 999;
        bottom: 147px;
        right: 24px;
        *{
            margin: 0;
            padding: 0;
        }
        .service {
            background: linear-gradient(180deg, #f5f7fe 0%, #fefeff 100%);
            box-shadow: 0px 2px 25px 0px rgba(27, 51, 112, 0.1);
            padding: 18px 20px;
            margin-right: 24px;
            position: relative;
            transition: all linear 0.2s;
            display: none;
            &::after {
                content: '';
                position: absolute;
                border: 8px solid transparent;
                border-left-color: #fefefe;
                right: -16px;
                bottom: 20px;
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
            img{
                width: 72px;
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
            span{
                font-size: 12px;
                margin-top: 4px;
            }
        }
        &:hover {
            .service{
                display: block;
            }
            .customer {
                border-color: $primary-color;
            }
        }
        .customer-icon{
            font-size: 24px;
        }
    }
</style>
