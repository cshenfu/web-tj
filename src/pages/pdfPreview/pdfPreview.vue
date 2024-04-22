<script setup>
    import { computed, onMounted, ref, reactive, nextTick } from 'vue';
    import WaterMark from '@/components/waterMark/WaterMark.vue';
    import VuePdfApp from 'vue3-pdf-app';
    import 'vue3-pdf-app/dist/icons/main.css';

    const props = reactive({
        src: 'https://support.huaweicloud.com/productdesc-obs/obs-productdesc-zh.pdf',
        width: '100%',
        height: '100vh',
        pageScale: 'page-fit', // 默认自适应展示一页
        theme: 'dark',
        fileName: '',
    });
    const pdfUrl = ref('');
    const viewerWidth = computed(() => {
        if (typeof props.width === 'number') {
            return props.width + 'px';
        } else {
            return props.width;
        }
    });
    const viewerHeight = computed(() => {
        if (typeof props.height === 'number') {
            return props.height + 'px';
        } else {
            return props.height;
        }
    });
    const pdfKey = ref(false);

    onMounted(() => {
        console.log(pdfUrl);
        pdfUrl.value = 'https://support.huaweicloud.com/productdesc-obs/obs-productdesc-zh.pdf';
    });
    // emitted only once when Pdfjs library is binded to vue component
    // Can be used to set Pdfjs config before pdf document opening.
    // function afterCreated (pdfApp: any) {
    //   console.log('afterCreated pdfApp:', pdfApp)
    // }
    // emitted when pdf is opened but pages are not rendered
    // function openHandler (pdfApp: any) {
    //   console.log('open pdfApp:', pdfApp)
    // }
    const emit = defineEmits(['loaded']);
    // emitted when pdf document pages are rendered. Can be used to set default pages scale
    function pagesRendered(pdfApp) {
        emit('loaded', pdfApp);
    }
    const closePdf = () => {
        console.log('关闭预览');
    };
</script>
<template>
    <!-- viewer.properties: 该文件已放置本地，使用相对路径引入，亦可放置cdn上，使用网络路径引入 -->
    <link rel="resource" type="application/l10n" href="/src/assets/viewer.properties" />
    <WaterMark :text="'Wuhuan Greenenergy'" :fontSize="12">
        <VuePdfApp
            oncontextmenu="return false;"
            class="vuePdfApp"
            :config="{
                toolbar: {
                    toolbarViewerRight: {
                      presentationMode: false,
                        download: false,
                        print: false,
                        viewBookmark: false,
                        openFile: false,
                    },
                },
            }"
            :page-scale="props.pageScale"
            :theme="props.theme"
            :style="`width: ${viewerWidth}; height: ${viewerHeight};`"
            :pdf="props.src"
            :fileName="props.fileName"
            @pages-rendered="pagesRendered"
            v-bind="$attrs"
        >
            <!-- <template #viewer-prepend>
      <span @click="$emit('closePdf')" :id="'cursorHandToolId'">
          <iconpark-icon class="close-icon" name="cha"></iconpark-icon>
      </span>
    </template> -->
        </VuePdfApp>
    </WaterMark>
</template>
<style lang="less" scoped>
    @themeColor: #f5f5f5;
    .vuePdfApp {
        -webkit-user-select: none; /* Chrome和Safari中有效 */
        -moz-user-select: none; /* Firefox中有效 */
        -ms-user-select: none; /* IE10+中有效 */
        user-select: none; /* 其他浏览器中有效 */
        position: fixed;
        left: 0;
        right: 0;
        top: 0;
        bottom: 0;
        z-index: 99;
    }
    :deep(*) {
        box-sizing: content-box;
    }
    // 定制化主题色
    .pdf-app.dark {
        --pdf-app-background-color: rgb(83, 86, 89);
        --pdf-sidebar-content-color: rgb(51, 54, 57);
        --pdf-toolbar-sidebar-color: #24364e;
        --pdf-toolbar-color: rgb(50, 54, 57);
        --pdf-loading-bar-color: #606c88;
        --pdf-loading-bar-secondary-color: @themeColor;
        --pdf-find-results-count-color: #d9d9d9;
        --pdf-find-results-count-font-color: #525252;
        --pdf-find-message-font-color: #a6b7d0;
        --pdf-not-found-color: #f66;
        --pdf-split-toolbar-button-separator-color: #fff;
        --pdf-toolbar-font-color: #d9d9d9;
        --pdf-button-hover-font-color: @themeColor;
        --pdf-button-toggled-color: #606c88;
        --pdf-horizontal-toolbar-separator-color: #fff;
        --pdf-input-color: #606c88;
        --pdf-input-font-color: #d9d9d9;
        --pdf-find-input-placeholder-font-color: @themeColor;
        --pdf-thumbnail-selection-ring-color: hsla(0, 0%, 100%, 0.15);
        --pdf-thumbnail-selection-ring-selected-color: rgb(147, 179, 242);
        --pdf-error-wrapper-color: #f55;
        --pdf-error-more-info-color: #d9d9d9;
        --pdf-error-more-info-font-color: #000;
        --pdf-overlay-container-color: rgba(0, 0, 0, 0.2);
        --pdf-overlay-container-dialog-color: #24364e;
        --pdf-overlay-container-dialog-font-color: #d9d9d9;
        --pdf-overlay-container-dialog-separator-color: #fff;
        --pdf-dialog-button-font-color: #d9d9d9;
        --pdf-dialog-button-color: #606c88;
        :deep(.thumbnail.selected > .thumbnailSelectionRing) {
            background-color: rgb(147, 179, 242);
        }
    }
    /* for light theme */
    .pdf-app.light {
        --pdf-app-background-color: #f4f5f9;
        --pdf-sidebar-content-color: rgb(245, 245, 245);
        --pdf-toolbar-sidebar-color: rgb(22, 22, 22);
        --pdf-toolbar-color: rgb(225, 225, 225);
        --pdf-loading-bar-color: #125bba;
        --pdf-loading-bar-secondary-color: #666;
        --pdf-find-results-count-color: #35629e;
        --pdf-find-results-count-font-color: hsla(0, 0%, 100%, 0.87);
        --pdf-find-message-font-color: hsla(0, 0%, 100%, 0.87);
        --pdf-not-found-color: brown;
        --pdf-split-toolbar-button-separator-color: #000;
        --pdf-toolbar-font-color: rgb(68, 68, 68);
        --pdf-button-hover-font-color: #666;
        --pdf-button-toggled-color: #dfdfdf;
        --pdf-horizontal-toolbar-separator-color: #000;
        --pdf-input-color: #393939;
        --pdf-input-font-color: #d9d9d9;
        --pdf-find-input-placeholder-font-color: #666;
        --pdf-thumbnail-selection-ring-color: hsla(208, 7%, 46%, 0.7);
        --pdf-thumbnail-selection-ring-selected-color: #dfdfdf;
        --pdf-error-wrapper-color: #f55;
        --pdf-error-more-info-color: #d9d9d9;
        --pdf-error-more-info-font-color: #000;
        --pdf-overlay-container-color: hsla(208, 7%, 46%, 0.7);
        --pdf-overlay-container-dialog-color: #6c757d;
        --pdf-overlay-container-dialog-font-color: #d9d9d9;
        --pdf-overlay-container-dialog-separator-color: #000;
        --pdf-dialog-button-font-color: #d9d9d9;
        --pdf-dialog-button-color: #383838;
        :deep(.thumbnail.selected > .thumbnailSelectionRing) {
            background-color: rgb(105, 105, 105);
        }
    }
    #cursorHandToolId {
        position: absolute;
        left: 54px;
        top: 10px;
        z-index: 9999;
        color: #333;
        font-weight: bold;
        .close-icon {
            color: #333;
            cursor: pointer;
        }
    }
</style>
