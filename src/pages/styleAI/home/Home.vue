<template>
    <div class="style-home-content">
        <a-row :gutter="[18,0]">
            <a-col :span=12 >
                <div class="style-home">
                    <div class="style-home-left">
                        <img src="@/assets/img/index/wind-bg.png" alt="">
                        <div class="style-home-left-title">
                            <p>一键生成风电场可行性研究报告</p>
                            <span>陆上风电场</span>
                        </div>
                    </div>
                    <div class="style-home-right hove-bg"  v-softDog="{ callback: reporting, params: 1 }">
                        <img class="wind-btn" src="@/assets/img/index/wind-btn.png" alt="">
                    </div>
                </div>
            </a-col>
            <a-col :span=12>
                <div class="style-home">
                    <div class="style-home-left">
                        <img src="@/assets/img/index/wind-auto-bg.png" alt="">
                        <div class="style-home-left-title">
                            <p>自动布置风电机组</p>
                            <span>陆上风电场</span>
                        </div>
                    </div>
                    <div class="style-home-right hove-bg"  v-softDog="{ callback: reporting, params: 2 }">
                        <img class="wind-auto-btn" src="@/assets/img/index/wind-auto-btn.png" alt="">
                    </div>
                </div>
            </a-col>
        </a-row>
        <div class="home-project-title">
            <img src="@/assets/img/vertical.png" alt="">
            <h4>最近项目</h4>
        </div>
        <ul class="home-project-list">
            <a-row :gutter=[16,20]>
                <a-col :span="12" v-for="(item,index) in projectList" :key="index">
                    <li class="project-list-li">
                        <div class="list-li-title">
                            <span class="li-tag" :class="tagOptions[item.tagType].tagClass">{{ tagOptions[item.tagType].name }}</span>
                            <p> {{ item.projectName }}</p> 
                        </div>
                        <div class="li-memo">
                            <span><iconpark-icon name="shijian" class="memo-icon"></iconpark-icon> {{ item.createTime }}</span>
                            <span><iconpark-icon name="weizhi"  class="memo-icon"></iconpark-icon> {{ item.areaName }}</span>
                        </div>
                        <ul class="state-btns"  v-if="item.projectStatus == 1 || item.projectStatus == 5 || item.projectStatus == 4">
                            <li v-for="(m,btnIndex) in getStatusBtns(item)" :key="btnIndex"  v-softDog="{ callback: m.clickEvents, params: item }">
                                <iconpark-icon :name="m.icon" class="btn-icon" :class="m.specialClass?m.specialClass:''"></iconpark-icon>
                                <span :class="m.specialClass?m.specialClass:''">{{ m.btnNme }}</span>
                            </li>
                        </ul>
                        
                        <div class="state-tag" :class="btnsList[item.projectStatus]['stateName']['class']">
                            {{ btnsList[item.projectStatus]['stateName']['name'] }}
                            <template v-if="btnsList[item.projectStatus]['stateName']['infoIcon']">
                                <a-popover placement="topRight" v-if="item.reason">
                                    <template #content>
                                        <p class="error-reason">{{ item.reason }}</p>
                                    </template>
                                    <iconpark-icon class="info-icon" :name="btnsList[item.projectStatus]['stateName']['infoIcon']"></iconpark-icon>
                                </a-popover>
                            </template>
                        </div>
                    </li>
                </a-col>
            </a-row>
        </ul>
    </div>
    <!-- <div class="align-center">
        <h2>
            <img src="../../assets/img/index/title-left-icon.png" alt="" />
            <span>一键生成风电场可行性研究报告</span>
            <img src="../../assets/img/index/title-right-icon.png" alt="" />
        </h2>
        <h4>
            <span>专业</span>
            <span>智能</span>
            <span>高效</span>
            <span>极致</span>
            <span>便捷</span>
        </h4>
        <div class="flex-horizontal">
            <div v-loading="[isShowLoading, false]">
                <h4>风电场</h4>
                <h6>可行性研究报告</h6>
                <p>陆上</p>
                <a-button
                    v-softDog="{ callback: reporting, params: 1 }"
                    type="primary"
                    shape="round"
                    size="large"
                >
                    一键生成报告
                    <img src="../../assets/img/index/beta.png" alt="" />
                </a-button>
            </div>
        </div>
    </div> -->
    <projectPackage
        :TipsDialogVisible="TipsDialogVisible"
        :messageType="messageType"
        @changeShowKey="TipsDialogVisible = false"
    ></projectPackage>
</template>
<style scoped lang="scss">
.style-home-content{
    margin: 18px;
    .style-home {
        width: 100%;
        height: 144px;
        background: linear-gradient( 180deg, #FBFFFF 0%, #FFFFFF 100%);
        box-shadow: 0px 0px 30px 0px rgba(111,121,157,0.18);
        border-radius: 4px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-right: 18px;
        .style-home-left {
            display: flex;
            align-items: center;

            img{
                width: 144px;
                height: 144px;
            }
            .style-home-left-title {
                height: 100%;
                p {
                    font-weight: bold;
                    font-size: 18px;
                    color: #363B4D;
                    line-height: 25px;
                    margin-bottom: 14px
                }
                span {
                    font-size: 14px;
                    color: #7C8294;
                    line-height: 14px;
                }
            }
            
        }
        .style-home-right{
            display: flex;
            align-items: center;
            justify-content: flex-end;
            width: 30%;
            height: 100%;
            padding-right: 24px;
            cursor: pointer;
            .wind-btn{
                width: 102px;
                height: 20px;
            }
            .wind-auto-btn {
                width: 74px;
                height: 20px;
               
            }
        }
        .hove-bg {
            &:hover {
                background: url(../../../assets/img/index/wind-bg-hover.png) no-repeat;
                background-position: center;
                background-size: 100% 100%;
            }
        }
    }
    .home-project-title{
        display: flex;
        align-items: center;
        margin: 21px 0;
        img {
        width: 4px;
        height: 14px;
        }

        h4 {
            font-weight: bold;
            font-size: 18px;
            color: #3D435D;
            line-height: 18px;
            margin-left: 7px;
        }
    }
    .home-project-list {
        .project-list-li {
            width: 100%;
            height: 140px;
            background: #FFFFFF;
            border-radius: 4px;
            padding: 24px 24px 15px 24px;
            position: relative;
            .list-li-title{
                display: flex;
                align-items: center;
                margin-bottom: 16px;
                .li-tag {
                    padding:5px 8px;
                    border-radius: 2px;
                    color:#fff
                }
                .wind-defaut {
                    background: linear-gradient( 90deg, #0F9B90 0%, #34B280 100%);
                }
                .wind-auto {
                    background: linear-gradient( 270deg, #68BBF0 0%, #6E8EFC 100%);
                }
                p {
                    font-weight: bold;
                    font-size: 16px;
                    color: #363B4D;
                    margin-left: 8px
                }
            }
            .li-memo {
                display: flex;
                align-items: center;
                justify-content: flex-start;
                margin-bottom: 23px;
                span{
                    display: flex;
                    align-items: center;
                    font-size: 14px;
                    color: #7C8294;
                    line-height: 14px;
                    margin-right: 32px;
                    &:last-child{
                        margin-right: 0;
                    }
                    .memo-icon {
                        margin-right: 8px;
                    }
                }
            }
            .state-btns {
                width: 100%;
                height: 40px;
                display: flex;
                border-top: 1px solid #F0F0F0;
                justify-content: space-around;

                li {
                    font-size: 14px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    flex:1;
                    border-right:1px solid #F0F0F0;
                    text-align: center;
                    line-height: 40px;
                    cursor: pointer;
                    color: #036B64;
                    .btn-icon{
                        margin-right:8px
                    }
                    .delete-icon{
                        color: #7C8294;
                    }
                    &:last-child{
                        border-right: none;
                    }
                }
            }
            .state-tag {
                display: flex;
                align-items: center;
                position: absolute;
                top:0;
                right: 0;
                padding: 0 17px;
                height: 24px;
                line-height: 24px;
                text-align: center;
                font-size: 14px;
                border-radius: 2px 2px 2px 10px;
                .info-icon {
                    margin-left: 8px;
                    cursor: pointer;
                }
            }
            .computed-state {
                background: #E5F0EF;
                color: #036B64;
            }
            .draft-state {
                background: #EEEFF2;
                color: #7C8294;
            }
            .finish-state {
                background: #E8F7E3;
                color: #50B72A
            }
            .stop-state {
                background: #FEE9E9;
                color: #FF3E3E;
            }
            .wait-state {
                background: #FEF1DF;
                color: #FF8411;
            }
        }
    }
}
</style>
<script setup>
    // 生成报告
    import { useDebounceFn } from '@vueuse/core';
    import { onMounted, ref } from 'vue';
    import { useRouter } from 'vue-router';
    import { checkPackageEffective } from '@/api/modules/reportIndex.js';
    import projectPackage from '../../../components/projectPackage/projectPackage.vue';
    const router = useRouter();
    const messageType = ref(4);
    const customInfos = ref();
    const isShowLoading = ref(false);
    const TipsDialogVisible = ref(false);
    // 项目类型tag
    const tagOptions =  {
        1: {
            tagClass: 'wind-defaut',
            name:'一键可研'
        },
        2: {
            tagClass: 'wind-auto',
            name:'自动布机'
        }
    }
    // 编辑
    const  editFile = (val)=> {
        console.log('一键可研编辑',val);
    }
    // 删除
    const handleDeleteFile = (val)=> {
        console.log('一键可研删除',val);
    }
    // 调整
    const handleChangeFile = (val) =>{
        console.log('一键可研调整',val);
    }
    // 预览
    const checkFile = (data) => {
        // 用户行为日志--预览报告
        gtag('event', 'report_preview', {
            user_info_id: sessionStorage.getItem('userId'),
            project_info_id: data.id
        });
        if (!data.pdfReportObjectKey) {
            message.error('暂无生成报告');
            return;
        }
        sessionStorage.setItem('pdfReportObjectKey', data.pdfReportObjectKey || '');
        window.open(location.origin + '/pdfPreview');
    };
    // 下载
    const downFile = (val)=> {
        console.log('一键可研下载',val);
    }
    // 打印文件
    const printFile = (val)=> {

    }
    // 操作按钮数据 1草稿 2排队中 3计算中 4计算终止 5已完成
    const btnsList = {
        1: {
            stateName: {
                class:'draft-state',
                name:'草稿'
            },
            autoBtns:[
                {
                    btnNme:'编辑',
                    icon:'bianji',
                    clickEvents: (e)=> editFile(e),
                },
                {
                    btnNme:'删除',
                    icon:'shanchu',
                    specialClass:'delete-icon',
                    clickEvents: (e)=> handleDeleteFile(e)
                }
            ],
            btns:[
                {
                    btnNme:'编辑',
                    icon:'bianji',
                    clickEvents: (e)=> editFile(e)
                },
                {
                    btnNme:'删除',
                    icon:'shanchu',
                    specialClass:'delete-icon',
                    clickEvents: (e)=> handleDeleteFile(e)
                }
            ]
        },
        2: {
            stateName: {
                class:'wait-state',
                name:'排队中'
            },
            btns:[]
        },
        3: {
            stateName: {
                class:'computed-state',
                name:'计算中'
            },
            btns:[]
        },
        4:{
            stateName: {
                class:'stop-state',
                name:'计算停止',
                infoIcon:'tishi'
            },
            autoBtns:[
                {
                    btnNme:'调整',
                    icon:'bianji',
                    clickEvents: (e)=> handleChangeFile(e),
                },
                {
                    btnNme:'删除',
                    icon:'shanchu',
                    specialClass:'delete-icon',
                    clickEvents: (e)=> handleDeleteFile(e)
                }
            ],
            btns:[
                {
                    btnNme:'调整',
                    icon:'bianji',
                    clickEvents: (e)=> handleChangeFile(e),
                },
                {
                    btnNme:'删除',
                    icon:'shanchu',
                    specialClass:'delete-icon',
                    clickEvents: (e)=> handleDeleteFile(e)
                }
            ]
           
        },
        5:{
            stateName: {
                class:'computed-state',
                name:'已完成'
            },
            autoBtns:[
                {
                    btnNme:'预览',
                    icon:'xianshi',
                    clickEvents: (e)=> checkFile(e),
                },
                {
                    btnNme:'调整',
                    icon:'shanchu',
                    specialClass:'delete-icon',
                    clickEvents: (e)=> handleChangeFile(e)
                }
            ],
            btns:[
                {
                    btnNme:'预览',
                    icon:'xianshi',
                    clickEvents: (e)=> checkFile(e)
                },
                {
                    btnNme:'下载',
                    icon:'xiazai',
                    clickEvents: (e)=> downFile(e)
                },
                {
                    btnNme:'调整',
                    icon:'bianji',
                    clickEvents: (e)=> handleChangeFile(e)
                },
                {
                    btnNme:'一键优化',
                    icon:'youhua',
                    clickEvents: (e)=> handleChangeAllFile(e)
                },
                {
                    btnNme:'打印',
                    icon:'dayin',
                    clickEvents: (e)=> printFile(e)
                },

            ]
           
        }
         
    }

    // 项目数据
    const projectList = ref([
        {
            tagType:1,
            projectName: '风电场可行性研究报告',
            projectStatus:1,
            createTime: '2024-09-09 09:00',
            areaName: '贵州省黔南布依族苗族自治州辖县'
        },
        {
            tagType:1,
            projectName: '风电场可行性研究报告',
            projectStatus:2,
            createTime: '2024-09-09 09:00',
            areaName: '贵州省黔南布依族苗族自治州辖县',
            reason:'错位试试少时诵诗书少时诵诗书是是是'
        },
        {
            tagType:1,
            projectName: '风电场可行性研究报告',
            projectStatus:3,
            createTime: '2024-09-09 09:00',
            areaName: '贵州省黔南布依族苗族自治州辖县'
        },
        {
            tagType:1,
            projectName: '风电场可行性研究报告',
            projectStatus:4,
            createTime: '2024-09-09 09:00',
            areaName: '贵州省黔南布依族苗族自治州辖县'
        },
        {
            tagType:1,
            projectName: '风电场可行性研究报告',
            projectStatus:5,
            createTime: '2024-09-09 09:00',
            areaName: '贵州省黔南布依族苗族自治州辖县'
        },
        {
            tagType:2,
            projectName: '风电场可行性研究报告',
            projectStatus:1,
            createTime: '2024-09-09 09:00',
            areaName: '贵州省黔南布依族苗族自治州辖县',
        },
        {
            tagType:2,
            projectName: '风电场可行性研究报告',
            projectStatus:2,
            createTime: '2024-09-09 09:00',
            areaName: '贵州省黔南布依族苗族自治州辖县',
        },
        {
            tagType:2,
            projectName: '风电场可行性研究报告',
            projectStatus:3,
            createTime: '2024-09-09 09:00',
            areaName: '贵州省黔南布依族苗族自治州辖县',
        },
        {
            tagType:2,
            projectName: '风电场可行性研究报告',
            projectStatus:4,
            createTime: '2024-09-09 09:00',
            areaName: '贵州省黔南布依族苗族自治州辖县',
        },
        {
            tagType:2,
            projectName: '风电场可行性研究报告',
            projectStatus:5,
            createTime: '2024-09-09 09:00',
            areaName: '贵州省黔南布依族苗族自治州辖县',
        },
       
    ])
    //获取项目状态对应的按钮
    const getStatusBtns =(val)=> {
        if(val.tagType === 1){
            return btnsList[val.projectStatus]['btns'];
        }else {
            return btnsList[val.projectStatus]['autoBtns'];
        }
    }
    const reporting = useDebounceFn(async (type) => {
        // 用户行为日志--创建项目
        gtag('event', 'create_project', {
            user_info_id: sessionStorage.getItem('userId'),
        });
        isShowLoading.value = true;
        // 进入前验证用户服务是否失效，失效给出相应提示
        const params = {
            companyId: sessionStorage.getItem('userId'),
            functionType: type, // 字符串类型 1风电可研 2自动布机
        };
        try {
            const data = await checkPackageEffective(params);
            if (data && data.code == 200) {
                sessionStorage.setItem('isInitiate', data.data.isInitiate);
                if (data.data.isInitiate) {
                    // 可以去创建模板
                    router.push({
                        path: '/styleAI/create',
                    });
                } else {
                    if (data.data.notInitiateType) {
                        messageType.value = data.data.notInitiateType;
                        TipsDialogVisible.value = true;
                    }
                }
                isShowLoading.value = false;
            } else {
                isShowLoading.value = false;
            }
        } catch (error) {
            isShowLoading.value = false;
        }
        // 验证服务有效情况
    }, 500);
    onMounted(() => {
        if (sessionStorage.getItem('customerInfo')) {
            customInfos.value = JSON.parse(sessionStorage.getItem('customerInfo'));
        }
    });
</script>
