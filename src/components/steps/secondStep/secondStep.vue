<template>
  <div class="second-step">
    <a-form
      class="second-step-form"
      ref="formRef"
      :colon="false"
      :model="formState"
      :rules="rules"
      :label-col="labelCol"
      :wrapper-col="wrapperCol"
      :scrollToFirstError="true"
    >
        <a-form-item label="拟接入变电站额定电压" name="value1">
            <a-radio-group v-model:value="formState.value1">
                <a-radio value="110kV">110kV</a-radio>
                <a-radio value="220kV">220kV</a-radio>
            </a-radio-group>
        </a-form-item>
        <a-form-item label="测风塔数据" name="value2">
            <a-radio-group v-model:value="formState.value2" :class="formState.value2==1?'position-margin':''">
                <a-radio value="1">有</a-radio>
                <a-radio value="0">暂无</a-radio>
            </a-radio-group>
            <a-form-item label="" name="value4" v-if="formState.value2 ==1" class="input-margin">
                <div class="upload-tower-content">
                        <Upload
                            :showUploadList ="false"
                            :defaultFiles= "defaultFiles"
                            :fileTypes="'txt'" 
                            :fileSize="100"
                            :dataObj="dataObj"
                            :maxCount="maxCount"
                            :fileTypeMessage="'请选择正确的文件类型'"
                            fileSizeMessage="请选择大小限制的"
                            @upFileList ="getTowerUploadFileList"
                            >
                            <template #tip>
                                <div class="tip">目前支持NRG导出 txt格式的测风塔数据。<br/>
                                    一个txt仅包含一个测风塔的数据，单个文件最大100M
                                </div>
                            </template>
                    </Upload>
                    <anemometer-tower-upload
                        :filesList="formState.value4"
                        @upImgList="uploadTowerImgList"
                        @deleteTowerUploadFileItem="deleteTowerUploadFileItem"
                        @deleteTowerImgItem="deleteTowerImgItem"
                    ></anemometer-tower-upload>
                </div>
               
            </a-form-item>
        </a-form-item>
        <a-form-item label="地质勘查报告" name="value5">
            <a-radio-group v-model:value="formState.value5" :class="formState.value5==1?'position-margin':''">
                <a-radio value="1">有</a-radio>
                <a-radio value="0">暂无</a-radio>
            </a-radio-group>
            <template v-if="formState.value5 ==1">
                <a-form-item label="是否本场区" name="value6" class="input-margin">
                    <a-radio-group v-model:value="formState.value6">
                        <a-radio value="1">有</a-radio>
                        <a-radio value="0">暂无</a-radio>
                    </a-radio-group>
                </a-form-item>
                <a-form-item label="" name="value7" class="input-margin">
                    <Upload 
                    :fileTypes="FILE_TYPES" 
                    :fileSize="500"
                    :dataObj="dataObj"
                    :maxCount="1"
                    :fileTypeMessage="'文件类型只支持doc、docx、pdf'"
                    fileSizeMessage="文件最大200M"
                    @upFileList="getGeoReport"
                    >
                        <template #tip>
                            <div class="tip">目前支持 doc、docx、pdf 格式<br/>
                                pdf需非拍摄、扫描照片/图片，最多上传1个文件
                            </div>
                        </template>
                    </Upload>
                </a-form-item>
            </template>
        </a-form-item>
        <a-form-item label="地形图" name="value8">
            <a-radio-group v-model:value="formState.value8" :class="formState.value8==1?'position-margin':''">
                <a-radio value="1">有</a-radio>
                <a-radio value="0">暂无</a-radio>
            </a-radio-group>
            <a-form-item label="" name="value9" v-if="formState.value8 == 1" class="input-margin">
                <Upload
                    :fileTypes="'tif,shp'" 
                    :fileSize="500"
                    :dataObj="dataObj"
                    :maxCount="1"
                    fileTypeMessage="请选择正确的文件类型"
                    fileSizeMessage="请选择大小限制的"
                     @upFileList ="getTerrainMap"
                    >
                    <template #tip>
                    <div class="tip">目前支持 tif、shp 格式，<br/>
                        最多上传一个文件，文件最大500M。如有更大文件请联系客服处理</div>
                    </template>
                </Upload>
            </a-form-item>
        </a-form-item>
        <a-form-item label="接入系统报告" name="value10">
            <a-radio-group v-model:value="formState.value10" class="position-margin position-margin-bottom">
                <a-radio value="1">有</a-radio>
                <a-radio value="0">暂无</a-radio>
            </a-radio-group>
            <a-form-item label="拟接入变电站名称" name="value11">
                <a-input v-model:value="formState.value11" placeholder="请输入拟接入变电站名称" class="public-input-large " />
            </a-form-item>
            <a-form-item label="拟接入变电站位置" >
                <a-input-group compact>
                    <a-input-number placeholder="请输入经度坐标" max="135.05" min="73.33"  :controls="false" v-model:value="formState.value12" style="width: 138px" />
                    <a-input-number placeholder="请输入纬度坐标" max="53.33" min="3.51" :controls="false" v-model:value="formState.value13" style="width: 138px" />
                </a-input-group>
            </a-form-item>
            <template v-if="formState.value10 == 1">
                <a-form-item label="" name="value14" >
                    <Upload 
                        :fileTypes="FILE_TYPES" 
                        :fileSize="200"
                        :dataObj="dataObj"
                        :maxCount="1"
                        fileTypeMessage="文件类型只支持doc、docx、pdf"
                        fileSizeMessage="文件最大200M"
                        @upFileList= "getSystemReport"
                        >
                        <template #tip>
                        <div class="tip">目前支持 doc、docx、pdf 格式，<br/>
                            pdf需非拍摄、扫描的纯照片/图片格式，最多上传1个文件，文件最大200M
                        </div>
                        </template>
                    </Upload>
                </a-form-item>
            </template>
        </a-form-item>
        <a-form-item ref="name"  name="value15">
            <template v-slot:label>
            <div class="custom-bable">
                <span>气象站相关数据 </span>
                <a-popover  trigger="hover" style="width: 400px;">
                    <template #content>
                    <ClimateTip></ClimateTip>
                    </template>
                    <iconpark-icon name="bangzhu" size="14" class="tip-data"></iconpark-icon>
                </a-popover>
            </div>
            </template>
            <a-radio-group v-model:value="formState.value15" :class="formState.value15==1?'position-margin':''">
            <a-radio value="1">有</a-radio>
            <a-radio value="0">暂无</a-radio>
            </a-radio-group>
            <a-form-item label="" name="resource2" v-if="formState.value15 ==1">
                <div class="custom-content">
                    <div class="custom-btn">
                        <a>点击这里先</a><span>下载导入模版.xlsx</span>
                    </div>
                    <Upload
                        class="weather-file-content"
                        fileTypes="xlsx,xls" 
                        :fileSize="200"
                        :dataObj="dataObj"
                        :maxCount="1"
                        fileTypeMessage="文件类型只支持xlsx"
                        fileSizeMessage="文件最大200M"
                        >
                        <template #tip>
                            <div class="tip">目前支持 xlsx,xls格式<br/>
                               最多上传1个文件，文件最大200M
                            </div>
                        </template>
                    </Upload>
                </div>
            </a-form-item>
            <a-form-item label="气象图片" v-if="formState.value15 ==1">
                <div class="weather-content">
                    <Upload
                        :showUploadList="false"
                        class="input-margin-top"
                        fileTypes="jpg,jpeg,png" 
                        :fileSize="5"
                        :dataObj="dataObj"
                        :maxCount="2"
                        fileTypeMessage="文件类型只支持jpg,jpeg,png"
                        fileSizeMessage="文件最大5M"
                        @upFileList="getWeatherImg"
                    >
                    </Upload>
                    <ul class="img-list">
                        <li v-for="(item,childrenIndex) in formState.value20" :key="childrenIndex" @mouseover="showImgDelteBtn(item)" @mouseleave="hideImgDelteBtn()">
                            <img :src="item" alt="" >
                            <iconpark-icon v-show="imgShowBtnIndex === item"  name="guanbi" size="14" class="upload-img-shanchu" @click="deleteWeatherImgItem(childrenIndex)"></iconpark-icon>
                        </li>
                    </ul>
                </div>
                <div class="tip weather-tip">目前支持jpg、jpeg、png 格式，最多上传2个文件，文件最大5M</div>
            </a-form-item>
        </a-form-item>
        <a-divider />
        <a-flex :justify="'center'" :align="'center'" v-if="!showContent" >
            <div class="show-more" v-show="!showContent" @click="changeAdvanced">
                 <span>高级参数设置</span>
                <iconpark-icon :size="10" name="shuangjiantoushouqi"></iconpark-icon>
                <div class="show-more-illustrate">
                    <i>!</i>
                    <span>点击这里可进行更详细数据参数设置</span> 
                </div>
            </div>
        </a-flex>
      <template v-if="showContent">
        <a-form-item label="环评报告" name="value16">
            <a-radio-group v-model:value="formState.value16">
                <a-radio value="1">有</a-radio>
                <a-radio value="0">暂无</a-radio>
            </a-radio-group>
            <a-form-item label="" name="value17" v-if="formState.value16 ==1">
                <Upload 
                    :fileTypes="FILE_TYPES" 
                    :fileSize="200"
                    :dataObj="dataObj"
                    :maxCount="1"
                    :fileTypeMessage="'目前支持 doc、docx、pdf 格式'"
                    fileSizeMessage="文件最大200M"
                    @upFileList="getEIA"
                    >
                    <template #tip>
                    <div class="tip">目前支持 doc、docx、pdf 格式<br/>
                        pdf需非拍摄、扫描的纯照片/图片格式，最多上传1个文件，文件最大200M
                    </div>
                    </template>
                </Upload>
            </a-form-item>
        </a-form-item>
        <a-form-item label="水保报告" name="value18">
            <a-radio-group v-model:value="formState.value18">
                <a-radio value="1">有</a-radio>
                <a-radio value="0">暂无</a-radio>
            </a-radio-group>
            <a-form-item label="" name="value19" v-if="formState.value18 ==1">
                <Upload 
                :action=action
                :fileTypes="fileType" 
                :fileSize="fileSize"
                :dataObj="dataObj"
                :maxCount="maxCount"
                :fileTypeMessage="'请选择正确的文件类型'"
                fileSizeMessage="请选择大小限制的"
                >
                <template #tip>
                    <div class="tip">目前支持 doc、docx、pdf 格式<br/>
                    pdf需非拍摄、扫描照片/图片，最多上传1个文件
                    </div>
                </template>
                </Upload>
            </a-form-item>
        </a-form-item>
      </template>
      <a-flex :justify="'center'" :align="'center'" v-if="showContent">
        <div class="put-away-btn" @click="changeAdvanced">收起 <iconpark-icon name="shuangjiantoushouqi" size="12" class="advanced-icon put-away-icon"></iconpark-icon></div>
      </a-flex>
      <a-form-item :wrapper-col="{  span: 22, offset: 8}">
        <a-button @click="onSubmit" class="save-btn" html-type="submit">保存</a-button>
        <a-button class="next-step" @click="resetForm"  type="primary">下一步</a-button>
      </a-form-item>
    </a-form>
  </div>
</template>
<script setup>
import { reactive, ref, toRaw } from 'vue';
import {FILE_TYPES} from './secondStep'
import {useShowBtn} from '../step'
import Upload from '../../upload/Upload.vue';
import ClimateTip from '../components/ClimateTip.vue';
import AnemometerTowerUpload from '../components/AnemometerTowerUpload.vue';

const {imgShowBtnIndex,showImgDelteBtn,hideImgDelteBtn}  = useShowBtn()

const action = "https://www.mocky.io/v2/5cc8019d300000980a055e76"
const fileSize = 0.09
const fileType = "xlsx,xls"
const maxCount = 2
const defaultFiles = ref([])
const dataObj = ref({
  id:1,
  val:2
})
const formRef = ref();
const labelCol = {
    style: {
        width: '270px',
        marginRight: '6px'
    },
};
const wrapperCol = {
    style: {
        width: '534px',
    },
};
const secondStep = ref(null)
const getPopupContainer=  () => {  
      return secondStep.value;  
    };  
// 展开收起
const showContent =ref(false)
const changeAdvanced = ()=> {
  showContent.value = !showContent.value
}
//form表单字段
const formState = reactive({
    value1: '',
    value2: '1',
    value3: '1',
    value4: [],
    value5:'0',
    value6: '0',
    value7: [],
    value8:'0',
    value9: [],
    value10: '0',
    value11: '',
    value12: '',
    value13: '',
    value14: [],
    value15: '0',
    value16: '0',
    value17: [],
    value18: '0',
    value19: [],
    value20:[]
});
const validateStatus = ref('')
const help = ref('')
// 表单校验规则
const rules = {
    value1: [
        {
            required: true,
            message: '请选择拟接入变电站额定电压',
            trigger: 'change',
        },
    ],
    value2: [
        {
            required: true,
            message: '请选择测风塔数据',
            trigger: 'change',
        },
    ],
    value4: [
        {
            required: true,
            trigger: ['blur'],
            message: '请上传测风塔文件',
        }
    ],
    value5: [
        {
            required: true,
            trigger: ['change'],
            message: '请选择地质勘查报告',
        }
    ],
    value6: [
        {
            required: true,
            trigger: ['change'],
            message: '请选择是否本场区',
        }
    ],
    value7: [
        {
            required: true,
            trigger: ['blur'],
            message: '请上传地址勘察报告',
        }
    ],
    value8: [
        {
            required: true,
            trigger: ['change'],
            message: '请选择地形图',
        }
    ],
    value9: [
        {
            required: true,
            trigger: ['blur'],
            message: '请上传地形图',
        }
    ],
    value10: [
        {
            required: true,
            trigger: ['change'],
            message: '请选择接入系统报告',
        }
    ],
    value11: [
        {
            trigger: ['change'],
            message: '请选择拟接入变电站名称',
        }
    ],
    value12: [],
    value13: [],
    value14: [
        {
            required: true,
            trigger: ['blur'],
            message: '请上传接入系统报告',
        }
    ],
    value15: [
        {
            required: true,
            trigger: ['change'],
            message: '请选择气象站相关数据',
        }
    ],
    value16: [
        {
            required: true,
            trigger: ['change'],
            message: '请选择环评报告',
        }
    ],
    value17: [
        {
            required: true,
            trigger: ['blur'],
            message: '请上传环评报告',
        }
    ],
    value18: [
        {
            required: true,
            trigger: ['change'],
            message: '请选择水保报告',
        }
    ],
    value19: [
    {
            required: true,
            trigger: ['change', 'blur'],
            message: '请上传水保报告',
        }
    ]
};
// 获取测风塔数据文件
const getTowerUploadFileList = (val)=> {
    // 修改文件之后，需要重置一下图片
      formState.value4 =  [
        {
            name: val[0].name,
            status: 'sucess',
            path: 'https://wwww.baidu.com',
            message:''
        },
        {
            name: '222222' +val[0].name,
            status: 'sucess',
            path: 'https://wwww.qq.com',
        }
    ];
    formRef.value.validateFields(['value4'])
    console.log(defaultFiles,'获取上传文件数据', val);

}
// 删除测风塔数据文件
const deleteTowerUploadFileItem = (index)=> {
    formState.value4.splice(index, 1);
}

// 获取测风塔图片数据
const uploadTowerImgList = (val) => {
    // {
    //         name: '222.txt',
    //         status: 'sucess',
    //         path: 'https://wwww.baidu.com',
    //         message:'',
    //         children:['https://gimg2.baidu.com/image_search/src=http%3A%2F%2Fsafe-img.xhscdn.com%2Fbw1%2F72ce0dcb-c2a3-49fd-933d-85c7e5c4533d%3FimageView2%2F2%2Fw%2F1080%2Fformat%2Fjpg&refer=http%3A%2F%2Fsafe-img.xhscdn.com&app=2002&size=f9999,10000&q=a80&n=0&g=0n&fmt=auto?sec=1704247365&t=2d9ac186bcc7238a474130a0137e9af0','https://img2.baidu.com/it/u=3853878988,4291081217&fm=253&fmt=auto&app=138&f=JPEG?w=500&h=722']
    //     },
    //     {
    //         name: '3333.txt',
    //         status: 'sucess',
    //         path: 'https://wwww.qq.com',
    //     }
    // 需要拼接数据 
    // formState.value4[val.index]['children']= val.result 
    if(val.index === 0) {
        formState.value4[val.index]['children']= ['https://img1.baidu.com/it/u=673970852,2464579181&fm=253&fmt=auto&app=138&f=JPEG?w=500&h=750'] 
    }else {
        formState.value4[val.index]['children']= ['https://gimg2.baidu.com/image_search/src=http%3A%2F%2Fsafe-img.xhscdn.com%2Fbw1%2F72ce0dcb-c2a3-49fd-933d-85c7e5c4533d%3FimageView2%2F2%2Fw%2F1080%2Fformat%2Fjpg&refer=http%3A%2F%2Fsafe-img.xhscdn.com&app=2002&size=f9999,10000&q=a80&n=0&g=0n&fmt=auto?sec=1704247365&t=2d9ac186bcc7238a474130a0137e9af0','https://img2.baidu.com/it/u=3853878988,4291081217&fm=253&fmt=auto&app=138&f=JPEG?w=500&h=722']
    }
   
    console.log(formState.value4,'顶层获取图片地址', val);
};
// 删除测风塔图片数据
const deleteTowerImgItem = (index,childrenIndex)=> {
    console.log(index,'删除图片',childrenIndex);
    formState.value4[index]['children'].splice(childrenIndex,1);
}
// 获取地质勘查报告
const getGeoReport = (val)=> {
    formState.value7 = val
}
// 获取地形图文件
const getTerrainMap = (val)=> {
    formState.value9 = val
}
// 获取接入系统报告文件
const getSystemReport = (val)=> {
    formState.value14 = val
}
// 获取气候图片
const getWeatherImg = (val)=> {
    formState.value20 = val
    formState.value20 = ['https://gimg2.baidu.com/image_search/src=http%3A%2F%2Fsafe-img.xhscdn.com%2Fbw1%2F72ce0dcb-c2a3-49fd-933d-85c7e5c4533d%3FimageView2%2F2%2Fw%2F1080%2Fformat%2Fjpg&refer=http%3A%2F%2Fsafe-img.xhscdn.com&app=2002&size=f9999,10000&q=a80&n=0&g=0n&fmt=auto?sec=1704247365&t=2d9ac186bcc7238a474130a0137e9af0','https://img2.baidu.com/it/u=3853878988,4291081217&fm=253&fmt=auto&app=138&f=JPEG?w=500&h=722']
    console.log('获取气候',val);
}
// 删除气候图片
const deleteWeatherImgItem = (index)=>{
    formState.value20.splice(index,1);
}
// 获取环评报告
const getEIA = (val)=> {
    formState.value17 = val
    formRef.value.validateFields(['value17'])
}
const onSubmit = () => {
  formRef.value.validate().then(() => {
   console.log('values', formState, toRaw(formState));
}).catch(error => {
  formRef.value.scrollToField(error.errorFields[0].name) // 滚动到对应字段位置
  console.log('error', error);
  });
};
const resetForm = () => {
  formRef.value.resetFields();
};
</script>
<style scoped lang="scss">
.second-step {
  width: 820px;
  margin:  0 auto;

  .tip {
    font-size: 12px;
    font-family: PingFangSC, PingFang SC;
    color: #7C8294;
    line-height: 20px;
  }
  .custom-content {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
   justify-items: center;
    margin-top: 20px;
    .custom-btn {
        // margin-top: 20px;
        display: flex;
        align-items: center;
        font-size: 14px;
        cursor: pointer;
        &:first-child {
            margin-right: 10px;
        }
        span {
            font-family: PingFangSC, PingFang SC;
            font-weight: 500;
            margin-left: 6px;
            color: #036B64;
            line-height: 20px;
        }
        a {
            color: #363B4D;
        }
    }
}
  .custom-bable {
    display: flex;
    align-items: flex-start;
    // line-height: 32px;
    span {
      line-height: 14px;
      margin-right: 5px;
    }
    .tip-data {
      &:hover {
        color: #036B64;
        cursor: pointer;
      }
    }
  }
    .weather-content {
        display: flex;
        .img-list {
            display: flex;
            li {
                position: relative;
                margin-right: 12px;
                cursor: pointer;
                .upload-img-shanchu {
                    position: absolute;
                    top: -10px;
                    right: -10px;
                }
            }
            img {
                width: 52px;
                height: 52px;
                border-radius: 4px;
                border: 1px solid #036B64;
            }
        }
    }
    .weather-file-content {
        margin-left: 65px;
    }
    .weather-tip {
        margin-top: 12px;
    }
    .show-more{
        width: 240px;
        height: 30px;
        margin: 8px auto 40px auto;
        border-radius: 15px;
        border: 1px solid #036B64;
        color: #036B64;
        font-size: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        cursor: pointer;
        span{
            margin-right: 4px;
        }
        .show-more-illustrate{
            position: absolute;
            width: 172px;
            height: 84px;
            display: flex;
            background: url(@/assets/img/tip.png) no-repeat;
            background-size: 172px 84px;
            background-position: left top;
            align-items: flex-start;
            right: -170px;
            top: -40px;
            color: #363B4D;
            font-size: 12px;
            padding: 22px 20px 22px 28px;
            i{
                flex: none;
                width: 14px;
                height: 14px;
                border-radius: 100%;
                display: flex;
                align-items: center;
                justify-content: center;
                background: #036B64;
                color: #ffffff;
                font-style: normal;
                margin-right: 5px;
                margin-top: 3px;
                font-size: 10px;
            }
        }
    }
    .retract-more{
        width: 240px;
        height: 30px;
        margin: 0 auto 40px auto;
        border-radius: 15px;
        background: #F5F6F9;
        color: #363B4D;
        font-size: 14px;
        display: flex;
        align-items: center;
        justify-content: center;
        position: relative;
        cursor: pointer;
        span{
            margin-right: 4px;
        }
        .retract-icon{
            color: #363B4D;
            transform: rotate(180deg);
        }
    }
}
.save-btn {
  width: 200px;
  height: 44px;
  background: #FFFFFF;
  border-radius: 4px;
  border: 2px solid #036B64;
 
}
.next-step {
  width: 200px;
  height: 44px;
  background: linear-gradient(90deg, #3FAFA8 0%, #036B64 100%);
  box-shadow: 0px 5px 18px 0px #9AC4C1;
  border-radius: 4px;
  margin-left: 24px;
  border: none;
}
.position-margin {
  margin-top: 5px;
}
.position-margin-bottom {
    margin-bottom: 20px;
}
.input-margin {
    margin-bottom: 0;
}
.input-margin-top {
    margin-top: 0;
}
.upload-tower-content {
    display: flex;
    flex-direction: column;
}

</style>