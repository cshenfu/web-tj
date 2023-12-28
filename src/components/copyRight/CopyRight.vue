<template>
    <div class="copyRight">
        <span>©2023 五环绿能（北京）工程科技有限</span>
        <i></i>
        <span>ICP备案号：京ICP备2023040731号-1</span>
        <i></i>
        <span>
            <img class="police-icon" src="../../assets/img/police.png" alt="">
            公安备案号：4403050200XXXX</span>
    </div>
</template>
<style scoped lang="scss">
.copyRight{
    display: flex;
    justify-content: center;
    align-items: center;
    background: #F2F2F2;
    height: 44px;
    color: #7C8294;
    font-size: 12px;
    i{
        display: inline-block;
        height: 12px;
        width: 1px;
        margin: 0 10px;
        background-color: #7C8294;
    }
    span{
        display: flex;
        align-items: center;
    }
    .police-icon{
        margin-right: 5px;
    }
}
</style>