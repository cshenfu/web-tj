<template>
  <div class="second-step">
    <a-form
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
          <a-radio-group v-model:value="formState.value2" class="position-margin">
            <a-radio value="1">有</a-radio>
            <a-radio value="0">暂无</a-radio>
          </a-radio-group>
          <a-form-item label="" name="value4" v-if="formState.value2 ==1">
            <Upload 
              :defaultFiles= "defaultFiles"
              :action=action
              :fileTypes="fileType" 
              :fileSize="fileSize"
              :dataObj="dataObj"
              :maxCount="maxCount"
              :fileTypeMessage="'请选择正确的文件类型'"
              fileSizeMessage="请选择大小限制的"
              @upFileList ="upFileList"
            >
            <template #tip>
              <div class="tip">支持 txt、excel 格式<br/>
                一个txt或excel文件需仅包含一个测风塔的数据。
              </div>
            </template>
          </Upload>
          </a-form-item>
      </a-form-item>
      <a-form-item label="地质勘查报告" name="resource2">
          <a-radio-group v-model:value="formState.resource2" class="position-margin">
            <a-radio value="1">有</a-radio>
            <a-radio value="0">暂无</a-radio>
          </a-radio-group>
          <a-form-item label="是否本场区" name="resource1">
            <a-radio-group v-model:value="formState.resource2">
            <a-radio value="1">有</a-radio>
            <a-radio value="0">暂无</a-radio>
          </a-radio-group>
          </a-form-item>
          <a-form-item label="" name="resource2">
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
      <a-form-item label="地形图" name="resource2">
          <a-radio-group v-model:value="formState.resource2">
            <a-radio value="1">有</a-radio>
            <a-radio value="0">暂无</a-radio>
          </a-radio-group>
          <a-form-item label="" name="resource2">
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
              <div class="tip">目前支持 tiff、shp 格式</div>
            </template>
          </Upload>
          </a-form-item>
      </a-form-item>
      <a-form-item label="接入系统报告" name="resource4">
        <a-radio-group v-model:value="formState.resource2">
          <a-radio value="1">有</a-radio>
          <a-radio value="0">暂无</a-radio>
        </a-radio-group>
        <a-form-item label="拟接入变电站名称" name="resource11">
          <a-input v-model:value="formState.resource11" />
        </a-form-item>
        <!-- <a-flex justify="flex-start"  align="flex-start">
          <a-form-item label="拟接入变电站位置" name="resource11">
          <a-input v-model:value="formState.value1" />
          </a-form-item>
          <a-form-item label="" name="resource11">
            <a-input v-model:value="formState.value2"/>
          </a-form-item>
        </a-flex> -->
        <a-form-item label="拟接入变电站名称"   :validate-status="validateStatus"
        :help="help">
          <a-input-group compact>
            <a-input v-model:value="formState.value1" style="width: 50%" />
            <a-input v-model:value="formState.value2" style="width: 50%" />
          </a-input-group>
        </a-form-item>
        <a-form-item label="" name="resource21">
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
              <div class="tip">目前支持 tiff、shp 格式</div>
            </template>
          </Upload>
          </a-form-item>
      </a-form-item>
      <a-form-item ref="name"  name="name">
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
        <a-radio-group v-model:value="formState.resource2">
          <a-radio value="1">有</a-radio>
          <a-radio value="0">暂无</a-radio>
        </a-radio-group>
        <a-form-item label="" name="resource2">
            <div class="custom-content">
              <div class="custom-btn">
                  <a>点击这里先</a><span>下载导入模版.xlsx</span>
              </div>
              <Upload 
                :action=action
                :fileTypes="fileType" 
                :fileSize="fileSize"
                :dataObj="dataObj"
                :maxCount="maxCount"
                :fileTypeMessage="'请选择正确的文件类型'"
                fileSizeMessage="请选择大小限制的"
                >
                <template #customBtn>
                    <div class="custom-btn">
                      <iconpark-icon name="shangchuan" size="20"></iconpark-icon><span>上传已填写模版数据</span>
                    </div>
                </template>
              </Upload>
            </div>
        </a-form-item>
      </a-form-item>
      <a-divider />
      <a-flex :justify="'center'" :align="'center'" v-if="!showContent">
        <div class="advanced-btn" @click="changeAdvanced">高级参数 <iconpark-icon name="shuangjiantoushouqi" size="12" class="advanced-icon"></iconpark-icon></div>
      </a-flex>
      <template v-if="showContent">
        <a-form-item label="环评报告" name="resource2">
          <a-radio-group v-model:value="formState.resource2">
            <a-radio value="1">有</a-radio>
            <a-radio value="0">暂无</a-radio>
          </a-radio-group>
          <a-form-item label="" name="resource2">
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
        <a-form-item label="水保报告" name="resource2">
          <a-radio-group v-model:value="formState.resource2">
            <a-radio value="1">有</a-radio>
            <a-radio value="0">暂无</a-radio>
          </a-radio-group>
          <a-form-item label="" name="resource2">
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
      <a-form-item :wrapper-col="{  span: 22, offset: 6}">
        <a-button @click="onSubmit" class="save-btn" html-type="submit">保存</a-button>
        <a-button class="next-step" @click="resetForm"  type="primary">下一步</a-button>
      </a-form-item>
    </a-form>
  </div>
</template>
<script setup>
import { reactive, ref, toRaw } from 'vue';
import Upload from '@/components/upload/Upload.vue';
import ClimateTip from '@/components/ClimateTip.vue';



const action = "https://www.mocky.io/v2/5cc8019d300000980a055e76"
const fileSize = 0.09
const fileType = "xlsx,xls"
const maxCount = 2
const defaultFiles = []
const dataObj = ref({
  id:1,
  val:2
})

const formRef = ref();
const labelCol = {
  span: 8,
};
const wrapperCol = {
  span: 20,
};
// 展开收起
const showContent =ref(false)
const changeAdvanced = ()=> {
  showContent.value = !showContent.value
}
//form表单字段
const formState = reactive({
  value1: '110kV',
  value2:'1',
  value3: '',
  value4: [],
  region: undefined,
  date1: undefined,
  delivery: false,
  type: [],
  resource: '',
  desc: '',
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
      trigger: ['change', 'blur'],
      message: '请上传测风塔文件',
     }
  ],
  region: [
    {
      required: true,
      message: 'Please select Activity zone',
      trigger: 'blur',
    },
  ],
  date1: [
    {
      required: true,
      message: 'Please pick a date',
      trigger: 'change',
      type: 'object',
    },
  ],
  type: [
    {
      type: 'array',
      required: true,
      message: 'Please select at least one activity type',
      trigger: 'change',
    },
  ],
  resource: [
    {
      required: true,
      message: 'Please select activity resource',
      trigger: 'change',
    },
  ],
  desc: [
    {
      required: true,
      message: 'Please input activity form',
      trigger: 'blur',
    },
  ],
};
const upFileList = (val)=> {
  formState.value4 = val;
  console.log(formState,'获取上传文件数据',val);

  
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
  width: 1440px;
  margin:  0 auto;
  // display: flex;
  // justify-content: center;
  .tip {
    font-size: 12px;
    font-family: PingFangSC, PingFang SC;
    color: #7C8294;
    line-height: 20px;
  }
  .custom-content {
    display: flex;
    align-items: self-start;
    .custom-btn {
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
}
.position-margin {
  margin-top: 5px;
}
</style>