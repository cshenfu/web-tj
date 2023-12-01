<template>
    <a-form
        ref="formRef"
        name="custom-validation"
        class="frist-step-form"
        :model="formState"
        :rules="rules"
        v-bind="layout"
        :label-col="labelCol"
        @finish="handleFinish"
        @validate="handleValidate"
        @finishFailed="handleFinishFailed"
    >
        <a-form-item has-feedback label="项目名称" name="pass">
            <a-input
                v-model:value="formState.pass"
                placeholder="请输入您的项目名称"
                autocomplete="off"
            />
        </a-form-item>
        <a-form-item has-feedback label="项目总规装机容量" name="checkPass">
            <a-input placeholder="请输入总装机容量" suffix="MW" v-model:value="formState.age" />
        </a-form-item>
        <a-form-item has-feedback label="本期规划装机容量" name="age">
            <a-input placeholder="请输入本期装机容量" suffix="MW" v-model:value="formState.age" />
        </a-form-item>
        <a-form-item has-feedback label="储能系统">
            <a-radio-group v-model:value="formState.storage" :options="storageOptions" />
        </a-form-item>
        <div class="left-indent">
            <p class="flex-horizontal form-item-p">
                <label>配置容量占本期比例</label>
                <a-select v-model:value="formState.select" placeholder="" style="width:270px;">
                    <a-select-option v-for="item in selectStorageRadio" :value="item['value']">{{
                        item['label']
                    }}</a-select-option>
                </a-select>
            </p>
        </div>
        <a-form-item has-feedback label="场区地形">
            <a-radio-group v-model:value="formState.site" :options="siteOptions" />
        </a-form-item>
        <!-- 其他类型逻辑 -->
        <div class="left-indent">
            <p class="flex-horizontal form-item-p">
                <label>其他类型</label>
                <a-input placeholder="请输入其他类型名称" v-model:value="formState.age" />
            </p>
            <p class="flex-horizontal form-item-p">
                <label>地形现场照片</label>
                <a-upload
                    v-model:file-list="fileList"
                    action="https://www.mocky.io/v2/5cc8019d300000980a055e76"
                    list-type="picture-card"
                    @preview="handlePreview"
                >
                    <div v-if="fileList.length < 2">
                        <plus-outlined />
                        <div style="margin-top: 8px">Upload</div>
                    </div>
                </a-upload>
                <a-modal
                    :visible="previewVisible"
                    :title="previewTitle"
                    :footer="null"
                    @cancel="handleCancel"
                >
                    <img alt="example" style="width: 100%" :src="previewImage" />
                </a-modal>
            </p>
            <p class="form-item-illustrate">非必填。支持JPG、PNG格式，最多上传2张照片，用于报告中展示。</p>
        </div>
        <a-form-item has-feedback label="场区坐标">
            <a-radio-group v-model:value="formState.point" :options="pointOptions" />
        </a-form-item>
        <!-- 批量导入逻辑 -->
        <div class="flex-horizontal left-indent">
            <div>
                <span>点击这里先</span>
                <a href="javascript:;">下载导入模板.xlsx</a>
            </div>
            <div>
                <a-upload
                    class="upload-file"
                    v-model:file-list="fileList"
                    name="file"
                    action="https://www.mocky.io/v2/5cc8019d300000980a055e76"
                    :headers="{
                        authorization: 'authorization-text',
                    }"
                    @change="handleChange"
                >
                    <span>
                        <iconpark-icon name="shangchuan"></iconpark-icon>
                        上传已填写模板数据
                    </span>
                </a-upload>
            </div>
        </div>
        <!-- 手动录入逻辑 -->
        <div class="left-indent">
            <handlePoint></handlePoint>
            <p class="form-item-illustrate">
                <span>说明：</span>
                <span
                    >手动输入暂不支持4个点以上点位数据，超过4个点请使用批量导入功能。请按照封闭区域点位顺序添加。经纬度需是基于CGCS
                    2000坐标系</span
                >
            </p>
        </div>
        <div class="left-indent">
            <PolyMap></PolyMap>
        </div>
        
        <!-- 高级参数设置 -->
        <div>
            <a-form-item label="倾向使用的风机类型">
               <fanClassify></fanClassify>
            </a-form-item>
            <a-form-item has-feedback label="风机点位">
                <a-radio-group v-model:value="formState.point" :options="fanPointOptions" />
            </a-form-item>
            <!-- 批量导入逻辑 -->
            <div class="flex-horizontal">
                <div>
                    <span>点击这里先</span>
                    <a href="javascript:;">下载导入模板.xlsx</a>
                </div>
                <div>
                    <a-upload
                        class="upload-file"
                        v-model:file-list="fileList"
                        name="file"
                        action="https://www.mocky.io/v2/5cc8019d300000980a055e76"
                        :headers="{
                            authorization: 'authorization-text',
                        }"
                        @change="handleChange"
                    >
                        <span>
                            <iconpark-icon name="shangchuan"></iconpark-icon>
                            上传已填写模板数据
                        </span>
                    </a-upload>
                </div>
            </div>
        </div>
        <div>
            <span>高级参数设置</span>
            <span>收起</span>
            <iconpark-icon name="shuangjiantoushouqi"></iconpark-icon>
        </div>
    </a-form>
</template>
<script setup>
    import { reactive, ref } from 'vue';
    import PolyMap from '@/components/polyMap/polyMap.vue';
    import handlePoint from './components/handlePoint/handlePoint.vue';
    import fanClassify from './components/fanClassify/fanClassify.vue';
    const formRef = ref();
    const labelCol = { style: { width: '170px',marginRight: '16px' } }
    const formState = reactive({
        pass: '',
        checkPass: '',
        age: undefined,
    });
    let checkAge = async (_rule, value) => {
        if (!value) {
            return Promise.reject('Please input the age');
        }
        if (!Number.isInteger(value)) {
            return Promise.reject('Please input digits');
        } else {
            if (value < 18) {
                return Promise.reject('Age must be greater than 18');
            } else {
                return Promise.resolve();
            }
        }
    };
    let validatePass = async (_rule, value) => {
        if (value === '') {
            return Promise.reject('Please input the password');
        } else {
            if (formState.checkPass !== '') {
                formRef.value.validateFields('checkPass');
            }
            return Promise.resolve();
        }
    };
    let validatePass2 = async (_rule, value) => {
        if (value === '') {
            return Promise.reject('Please input the password again');
        } else if (value !== formState.pass) {
            return Promise.reject("Two inputs don't match!");
        } else {
            return Promise.resolve();
        }
    };
    const rules = {
        pass: [
            {
                required: true,
                validator: validatePass,
                trigger: 'change',
            },
        ],
        checkPass: [
            {
                validator: validatePass2,
                trigger: 'change',
            },
        ],
        age: [
            {
                validator: checkAge,
                trigger: 'change',
            },
        ],
    };
    // 储能系统常量
    const storageOptions = [
        {
            label: '配置',
            value: 0,
        },
        {
            label: '不配置',
            value: 1,
        },
    ];
    // 储能下拉框常量
    const selectStorageRadio = [
        {
            value: 0,
            label: '占10%，1个小时储电',
        },
        {
            value: 1,
            label: '占10%，2个小时储电',
        },
        {
            value: 2,
            label: '占20%，1个小时储电',
        },
        {
            value: 3,
            label: '占20%，2个小时储电',
        },
    ];
    // 场区地形常量
    const siteOptions = [
        {
            label: '山地',
            value: 1,
        },
        {
            label: '丘陵',
            value: 2,
        },
        {
            label: '平原',
            value: 3,
        },
        {
            label: '其他',
            value: 4,
        },
    ];
    // 场区坐标常量
    const pointOptions = [
        {
            label: '批量导入',
            value: 0,
        },
        {
            label: '手动录入',
            value: 1,
        },
    ];
    // 上传模板文件常量
    const handleChange = (info) => {
        if (info.file.status !== 'uploading') {
            console.log(info.file, info.fileList);
        }
        if (info.file.status === 'done') {
            message.success(`${info.file.name} file uploaded successfully`);
        } else if (info.file.status === 'error') {
            message.error(`${info.file.name} file upload failed.`);
        }
    };
    // 风机点位常量
    const fanPointOptions = [
        {
            label: '有',
            value: 0,
        },
        {
            label: '暂无',
            value: 1,
        },
    ];
    const fileList = ref([]);
    const layout = {
        labelCol: {
            span: 4,
        },
        wrapperCol: {
            span: 14,
        },
    };
    const handleFinish = (values) => {
        console.log(values, formState);
    };
    const handleFinishFailed = (errors) => {
        console.log(errors);
    };
    const resetForm = () => {
        formRef.value.resetFields();
    };
    const handleValidate = (...args) => {
        console.log(args);
    };
</script>
<style scoped lang="scss">
    @import './FristStep.scss';
</style>
