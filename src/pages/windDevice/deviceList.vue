<template>
    <div class="device-list-c">
        <div class="project-tabs">
            <ul class="project-tabs-ul">
                <li
                    class="project-tabs-li"
                    @click="chooseTabs(1)"
                    :class="activeKey == 1 ? 'active' : ''"
                    >风机设备
                </li>
            </ul>
        </div>
        <div class="project-content">
            <wind-device-list :itemType="activeKey" v-if="activeKey == 1"></wind-device-list>
        </div>
    </div>
</template>
<script setup>
    import {
        ref,
    } from 'vue';
    import WindDeviceList from './components/WindDeviceList.vue';
    const activeKey = ref(1);
</script>
<style scoped lang="scss">
    $primary-color: var(--theme);
    $illustrate-color: #7c8294;
    .device-list-c {
        background: #ffff;
        margin: 8px 0 0 16px;
        height: 100vh;
        border-radius: 16px 0 0 0;
        box-shadow: 0px 0px 6px 6px rgba(235, 235, 235, 0.1);
        .project-tabs {
            padding: 16px 24px 0 24px;
            border-bottom: 1px solid #e8ebf6;
            .project-tabs-ul {
                display: flex;
                .project-tabs-li {
                    font-size: 14px;
                    color: #363b4d;
                    line-height: 18px;
                    cursor: pointer;
                    margin-left: 36px;
                    &:hover {
                        color: $primary-color;
                        font-weight: 600;
                        &::after {
                            // background: $primary-color;
                            // animation: fadeIn 0.3s ease-in-out;
                        }
                    }
                    &::after {
                        content: '';
                        display: block;
                        height: 4px;
                        background: transparent;
                        border-radius: 2px;
                        margin-top: 12px;
                    }
                    &:first-child {
                        margin-left: 0;
                    }
                }
                .active {
                    color: $primary-color;
                    font-weight: 600;
                    &::after {
                        background: $primary-color;
                        animation: fadeIn 0.3s ease-in-out;
                    }
                }
            }
        }
        .project-content {
            padding: 16px 24px 30px 24px;
        }
    }
</style>
