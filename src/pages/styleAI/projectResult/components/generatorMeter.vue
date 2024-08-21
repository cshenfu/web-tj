<template>
    <div class="generator-meter-template">
        <ul>
            <li>
                <span v-for="th in dataIndexThArr" v-html="th.name"></span>
            </li>
        </ul>
        <ul>
            <li v-for="(data, dataIndex) in dataArr" @click="activeIndex = activeIndex == dataIndex ? null : dataIndex" :class="activeIndex == dataIndex ? 'activeLi' : ''">
                <span v-for="th in dataIndexThArr">
                    {{ data[th.dataIndex] }}
                </span>
            </li>
        </ul>
    </div>
</template>
<style scoped lang="scss">
    .generator-meter-template {
        padding: 16px;
        ul {
            color: #363B4D;
            font-size: 12px;
            font-weight: 500;
            &:first-child {
                background: #F2F7F7;
            }
            &:last-child {
                max-height: calc(100% - 60px);
                overflow: auto;
            }
            li {
                display: flex;
                border-top: 1px solid #e4e6ee;
                cursor: pointer;
                &.activeLi{
                    background: #E4EFEF;
                    color: #036B64;
                    font-weight: 500;
                }
                span {
                    flex: none;
                    width: 60px;
                    border-left: 1px solid #e4e6ee;
                    padding: 10px 0 10px 12px;
                    display: flex;
                    align-items: center;
                    &:last-child {
                        border-right: 1px solid #e4e6ee;
                    }
                    &:nth-child(2) {
                        width: 80px;
                    }
                    &:nth-child(3) {
                        width: 75px;
                    }
                    &:nth-child(5) {
                        width: 90px;
                    }
                    &:nth-child(6) {
                        width: 90px;
                    }
                    &:nth-child(7) {
                        width: 80px;
                    }
                }
            }
            &:last-child {
                border-bottom: 1px solid #e4e6ee;
            }
        }
    }
</style>
<script setup>
    import { ref, watch } from 'vue';
    const activeIndex = ref();
    const dataIndexThArr = ref([
        {
            name: '标签',
            dataIndex: 'a',
        },
        {
            name: 'X',
            dataIndex: 'b',
        },
        {
            name: 'Y',
            dataIndex: 'c',
        },
        {
            name: 'Z',
            dataIndex: 'd',
        },
        {
            name: '年上网电量<br/>(万kwh)',
            dataIndex: 'e',
        },
        {
            name: '满发小时数<br/>(h)',
            dataIndex: 'f',
        },
        {
            name: '平均风速<br/>(m/s)',
            dataIndex: 'g',
        },
    ]);
    const dataArr = ref([
        {
            a: 'XZ01',
            b: '34567889',
            c: '3456788',
            d: '120',
            e: '140',
            f: '140',
            g: '140',
        },
        {
            a: 'XZ01',
            b: '34567889',
            c: '3456788',
            d: '120',
            e: '140',
            f: '140',
            g: '140',
        },
        {
            a: 'XZ01',
            b: '34567889',
            c: '3456788',
            d: '120',
            e: '140',
            f: '140',
            g: '140',
        },
        {
            a: 'XZ01',
            b: '34567889',
            c: '3456788',
            d: '120',
            e: '140',
            f: '140',
            g: '140',
        },
        {
            a: 'XZ01',
            b: '34567889',
            c: '3456788',
            d: '120',
            e: '140',
            f: '140',
            g: '140',
        },
        {
            a: 'XZ01',
            b: '34567889',
            c: '3456788',
            d: '120',
            e: '140',
            f: '140',
            g: '140',
        },
        {
            a: 'XZ01',
            b: '34567889',
            c: '3456788',
            d: '120',
            e: '140',
            f: '140',
            g: '140',
        },
        {
            a: 'XZ01',
            b: '34567889',
            c: '3456788',
            d: '120',
            e: '140',
            f: '140',
            g: '140',
        },
        {
            a: 'XZ01',
            b: '34567889',
            c: '3456788',
            d: '120',
            e: '140',
            f: '140',
            g: '140',
        },
        {
            a: 'XZ01',
            b: '34567889',
            c: '3456788',
            d: '120',
            e: '140',
            f: '140',
            g: '140',
        },
        {
            a: 'XZ01',
            b: '34567889',
            c: '3456788',
            d: '120',
            e: '140',
            f: '140',
            g: '140',
        },
        {
            a: 'XZ01',
            b: '34567889',
            c: '3456788',
            d: '120',
            e: '140',
            f: '140',
            g: '140',
        },
        {
            a: 'XZ01',
            b: '34567889',
            c: '3456788',
            d: '120',
            e: '140',
            f: '140',
            g: '140',
        },
        {
            a: 'XZ01',
            b: '34567889',
            c: '3456788',
            d: '120',
            e: '140',
            f: '140',
            g: '140',
        },
        {
            a: 'XZ01',
            b: '34567889',
            c: '3456788',
            d: '120',
            e: '140',
            f: '140',
            g: '140',
        },
        {
            a: 'XZ01',
            b: '2',
            c: '3',
            d: '4',
            e: '5',
            f: '6',
            g: '7',
        },
        {
            a: 'XZ01',
            b: '2',
            c: '3',
            d: '4',
            e: '5',
            f: '6',
            g: '7',
        },
        {
            a: '1',
            b: '2',
            c: '3',
            d: '4',
            e: '5',
            f: '6',
            g: '7',
        },
        {
            a: '1',
            b: '2',
            c: '3',
            d: '4',
            e: '5',
            f: '6',
            g: '7',
        },
        {
            a: '1',
            b: '2',
            c: '3',
            d: '4',
            e: '5',
            f: '6',
            g: '7',
        },
        {
            a: '1',
            b: '2',
            c: '3',
            d: '4',
            e: '5',
            f: '6',
            g: '7',
        },
        {
            a: '1',
            b: '2',
            c: '3',
            d: '4',
            e: '5',
            f: '6',
            g: '7',
        },
        {
            a: '1',
            b: '2',
            c: '3',
            d: '4',
            e: '5',
            f: '6',
            g: '7',
        },
    ]);
    watch(() => activeIndex.value, (newVal) => {
        console.log('activeIndex', newVal);
    })
</script>
