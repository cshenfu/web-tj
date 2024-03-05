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
        <a-form-item label="拟接入变电站额定电压" name="substationRatedVoltage" class="form-item-margin">
            <a-radio-group v-model:value="formState.substationRatedVoltage">
                <a-radio value="110kV">110kV</a-radio>
                <a-radio value="220kV">220kV</a-radio>
            </a-radio-group>
        </a-form-item>
        <a-form-item label="测风塔数据" name="isAnemometerTowerData"  class="form-item-margin">
            <a-radio-group v-model:value="formState.isAnemometerTowerData" :class="formState.isAnemometerTowerData==1?'position-margin':''" @change="changeTower('value4')">
                <a-radio :value=1>有</a-radio>
                <a-radio :value=0>暂无</a-radio>
            </a-radio-group>
            <!-- ToDo 需要更改变量 -->
            <a-form-item label="" name="value4" v-if="formState.isAnemometerTowerData ==1" class="input-margin">
                <div class="upload-tower-content">
                        <Upload
                            :showUploadList ="false"
                            :defaultFiles= "formState.value4"
                            :fileTypes="'txt'" 
                            :fileSize="100"
                            :dataObj="dataObj"
                            :maxCount="20"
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
        <a-form-item label="地质勘查报告" name="isGeologicalSurveyReport"  class="form-item-margin">
            <a-radio-group v-model:value="formState.isGeologicalSurveyReport" :class="formState.isGeologicalSurveyReport==1?'position-margin form-item-margin':''">
                <a-radio :value=1>有</a-radio>
                <a-radio :value=0>暂无</a-radio>
            </a-radio-group>
            <template v-if="formState.isGeologicalSurveyReport ==1">
                <a-form-item label="是否本场区" name="geologicalReportType" class="input-margin">
                    <a-radio-group v-model:value="formState.geologicalReportType">
                        <a-radio :value=1>是本场区</a-radio>
                        <a-radio :value=2>临近场区</a-radio>
                    </a-radio-group>
                </a-form-item>
                <!-- ToDo 需要更改变量 -->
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
        <a-form-item label="地形图" name="isTopographicMap"  class="form-item-margin">
            <a-radio-group v-model:value="formState.isTopographicMap" :class="formState.isTopographicMap==1?'position-margin':''">
                <a-radio :value=1>有</a-radio>
                <a-radio :value=0>暂无</a-radio>
            </a-radio-group>
            <a-form-item label="" name="value9" v-if="formState.isTopographicMap == 1" class="input-margin">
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
        <a-form-item label="接入系统报告" name="isSystemReport" class="form-item-margin">
            <a-radio-group v-model:value="formState.isSystemReport" class="position-margin position-margin-bottom">
                <a-radio :value=1>有</a-radio>
                <a-radio :value=0>暂无</a-radio>
            </a-radio-group>
            <a-form-item label="拟接入变电站名称" name="accessSubstationName">
                <a-input v-model:value="formState.accessSubstationName" placeholder="请输入拟接入变电站名称" class="public-input-large " />
            </a-form-item>
            <a-form-item label="拟接入变电站位置" class="form-item-margin-zero">
                <a-input-group compact>
                    <a-input-number placeholder="请输入经度坐标" max="135.05" min="73.33"  :controls="false" v-model:value="formState.accessSubstationLat" style="width: 138px" />
                    <a-input-number placeholder="请输入纬度坐标" max="53.33" min="3.51" :controls="false" v-model:value="formState.accessSubstationLng" style="width: 138px" />
                </a-input-group>
            </a-form-item>
            <template v-if="formState.isSystemReport == 1">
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
        <a-form-item ref="name"  name="isWeatherStationData">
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
            <a-radio-group v-model:value="formState.isWeatherStationData" :class="formState.isWeatherStationData==1?'position-margin':''">
                <a-radio :value=1>有</a-radio>
                <a-radio :value=0>暂无</a-radio>
            </a-radio-group>
            <a-form-item label="" name="resource2" v-if="formState.isWeatherStationData ==1">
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
            <a-form-item label="气象图片" v-if="formState.isWeatherStationData ==1" class="form-item-margin-zero">
                <div class="weather-content">
                    <Upload
                        name="pic"
                        :showUploadList="false"
                        class="input-margin-top"
                        fileTypes="jpg,jpeg,png" 
                        :fileSize="5"
                        :dataObj="dataObj"
                        :maxCount="1"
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
                <div class="tip weather-tip">目前支持jpg、jpeg、png 格式，最多上传1个文件，文件最大5M</div>
            </a-form-item>
        </a-form-item>
        <a-divider  />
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
        <a-form-item label="环评报告" name="isEiaReport"  class="form-item-margin">
            <a-radio-group v-model:value="formState.isEiaReport" :class="formState.isEiaReport==1?'position-margin':''">
                <a-radio :value=1>有</a-radio>
                <a-radio :value=0>暂无</a-radio>
            </a-radio-group>
            <a-form-item label="" name="value17" v-if="formState.isEiaReport ==1">
                <Upload 
                    :fileTypes="FILE_TYPES" 
                    :fileSize="200"
                    :dataObj="dataObj"
                    :maxCount="1"
                    fileTypeMessage="目前支持 doc、docx、pdf 格式"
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
        <a-form-item label="水保报告" name="isWaterConservationReport" >
            <a-radio-group v-model:value="formState.isWaterConservationReport" :class="formState.isWaterConservationReport==1?'position-margin':''">
                <a-radio :value=1>有</a-radio>
                <a-radio :value=0>暂无</a-radio>
            </a-radio-group>
            <a-form-item label="" name="value19" v-if="formState.isWaterConservationReport ==1">
                <Upload 
                :fileTypes="FILE_TYPES" 
                :fileSize="200"
                :dataObj="dataObj"
                :maxCount="1"
                fileTypeMessage="目前支持 doc、docx、pdf 格式"
                fileSizeMessage="文件最大200M"
                @upFileList="getWaterReport"
                >
                <template #tip>
                    <div class="tip">目前支持 doc、docx、pdf 格式<br/>
                        pdf需非拍摄、扫描的纯照片/图片格式，最多上传1个文件，文件最大200M
                    </div>
                </template>
                </Upload>
            </a-form-item>
        </a-form-item>
      </template>
      <a-flex :justify="'center'" :align="'center'" v-if="showContent">
        <div class="put-away-btn" @click="changeAdvanced">收起 <iconpark-icon name="shuangjiantoushouqi" size="12" class="advanced-icon put-away-icon"></iconpark-icon></div>
      </a-flex>
      <a-form-item class="form-btn-footer" :wrapperCol="{style:{width:'100%'}}">
        <a-button @click="onSubmit" class="save-btn" html-type="submit" v-if="isEditOrAdd">保存草稿</a-button>
        <a-button class="next-step" @click="nexThreetStep"  type="primary">下一步</a-button>
      </a-form-item>
    </a-form>
  </div>
</template>
<script setup>
import { reactive, ref, toRaw } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import eventBus from '../../../utils/eventBus';
import {FILE_TYPES} from './secondStep'
import {useShowBtn} from '../step'
import Upload from '../../upload/Upload.vue';
import ClimateTip from '../components/ClimateTip.vue';
import AnemometerTowerUpload from '../components/AnemometerTowerUpload.vue';
import { message  } from 'ant-design-vue';
import {checkWindTowerFileData} from '@/api/modules/secondStep'

const {imgShowBtnIndex,showImgDelteBtn,hideImgDelteBtn}  = useShowBtn()

const route = useRoute()
const router = useRouter()
console.log('==route==',route);

const maxCount = 2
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
const isEditOrAdd = ref(route.query.id ? false : true) 
// 展开收起
const showContent =ref(false)
const changeAdvanced = ()=> {
  showContent.value = !showContent.value
}
//form表单字段
const formState = reactive({
    substationRatedVoltage: '110kV',
    isAnemometerTowerData: 0,
    value4: [],
    isGeologicalSurveyReport:0,
    geologicalReportType: 1,
    value7: [],
    isTopographicMap:0,
    value9: [],
    isSystemReport: 0,
    accessSubstationName: '',
    accessSubstationLat: '',
    accessSubstationLng: '',
    value14: [],
    isWeatherStationData: 0,
    isEiaReport: 0,
    value17: [],
    isWaterConservationReport: 0,
    value19: [],
    value20:[]
});
// 表单校验规则
const rules = {
    substationRatedVoltage: [
        {
            required: true,
            message: '请选择拟接入变电站额定电压',
            trigger: 'change',
        },
    ],
    isAnemometerTowerData: [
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
    isGeologicalSurveyReport: [
        {
            required: true,
            trigger: ['change'],
            message: '请选择地质勘查报告',
        }
    ],
    geologicalReportType: [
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
    isTopographicMap: [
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
    isSystemReport: [
        {
            required: true,
            trigger: ['change'],
            message: '请选择接入系统报告',
        }
    ],
    accessSubstationName: [
        {
            trigger: ['change'],
            message: '请选择拟接入变电站名称',
        }
    ],
    accessSubstationLat: [],
    accessSubstationLng: [],
    value14: [
        {
            required: true,
            trigger: ['blur'],
            message: '请上传接入系统报告',
        }
    ],
    isWeatherStationData: [
        {
            required: true,
            trigger: ['change'],
            message: '请选择气象站相关数据',
        }
    ],
    isEiaReport: [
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
    isWaterConservationReport: [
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
    // const formData = new FormData();
    // formData.append('file', val);
    // checkWindTowerFileData(formData).then(res => {
    //     console.log('获取测风塔数据文件',res);
    //     formState.value4 = res.data
    // }).catch(err => {
    //     console.log('获取测风塔数据文件',err);
    // })
    formState.value4.push(val)
    // 修改文件之后，需要重置一下图片
    //   formState.value4 =  [
    //     {
    //         name: val[0].name,
    //         path: 'https://wwww.baidu.com',
    //         message:''
    //     },
    //     {
    //         name: '222222' +val[0].name,
    //         path: 'https://wwww.qq.com',
    //     }
    // ];
    formRef.value.validateFields(['value4'])
    console.log( formState.value4,'获取上传文件数据', val);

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
// 单选按钮更改时，需要变更数据
const changeTower = (e)=>{
    console.log('更改数据',e);
    formState[e]= []
}
// 获取地质勘查报告
const getGeoReport = (val)=> {
    formState.value7 = val
    formRef.value.validateFields(['value7'])
}
// 获取地形图文件
const getTerrainMap = (val)=> {
    formState.value9 = val
    formRef.value.validateFields(['value9'])
}
// 获取接入系统报告文件
const getSystemReport = (val)=> {
    formState.value14 = val
    formRef.value.validateFields(['value14'])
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
    formState.value19 = val
    formRef.value.validateFields(['value19'])
}
// 获取水保报告
const getWaterReport = (val)=> {
    formState.value17 = val
    formRef.value.validateFields(['value17'])
}
// 校验表单数据
const validateForm= async()=> {
    let flag = false
    return formRef.value.validate().then(() => {
            flag = true
            console.log('values', formState, toRaw(formState));
            return flag
        }).catch(error => {
            flag = false
            formRef.value.scrollToField(error.errorFields[0].name) // 滚动到对应字段位置
            console.log('error', error);
            message.error(error.errorFields[0].errors[0])
            return flag
    });

}
// 保存数据为草稿
const onSubmit = async() => {
    let result = await validateForm()
    if(!result) return
    router.push({
        name: 'threeStep',
        params: {
            formState: formState,
            formRef: formRef
        }
    })
};
// 进入第三步
const nexThreetStep = async() => {
    let result = await validateForm() 
    console.log('---22222--',result);
    if(!result) return
    eventBus.emit('validateStep', 3);
};
</script>
<style scoped lang="scss">
@import "./second.scss"

</style>