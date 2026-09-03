<template>
    <div class="ai-hero">
        <!-- 卫星地图仅作背景，禁用交互，避免和前景内容抢事件 -->
        <div class="ai-hero__map" aria-hidden="true">
            <TdMapNew />
        </div>

        <!-- 暗角渐变，保证文字在任意地形底图上都可读 -->
        <div class="ai-hero__scrim"></div>

        <main class="ai-hero__content">
            <h1 class="ai-hero__title">五环绿能苍穹AI</h1>

            <p class="ai-hero__desc">
                专注于新能源数字化前期工作，智能选址可一键自动选出指定区域的所有风机点位，<br
                    class="ai-hero__desc-break"
                />并自动划分场区计算项目收益率。支持一键生成项目建议书、可研报告
            </p>

            <form class="ai-hero__command" @submit.prevent="handleSubmit">
                <span class="ai-hero__mark" aria-hidden="true">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path
                            d="M12 3v4M12 17v4M12 7a5 5 0 0 1 5 5M12 7a5 5 0 0 0-5 5M12 17a5 5 0 0 0 5-5M12 17a5 5 0 0 1-5-5"
                            stroke="currentColor"
                            stroke-width="1.6"
                            stroke-linecap="round"
                        />
                        <circle cx="12" cy="12" r="1.4" fill="currentColor" />
                    </svg>
                </span>

                <input
                    v-model="query"
                    class="ai-hero__input"
                    type="text"
                    placeholder="如：帮我计算出张北县还可布置的风机点位，按照最大容量200MW规划"
                    autocomplete="off"
                    @keydown.enter.prevent="handleSubmit"
                />

                <button class="ai-hero__submit" type="submit" :disabled="!query.trim()" aria-label="发送">
                    <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M5 4.5 19.5 12 5 19.5 8.2 12 5 4.5Z" fill="currentColor" />
                    </svg>
                </button>
            </form>
        </main>

        <!-- 勘测坐标读数：呼应选址/测绘这一真实业务场景，而非纯装饰标签 -->
        <div class="ai-hero__coords" aria-hidden="true">
            <span>{{ coordLabel }}</span>
        </div>
    </div>
</template>

<script setup>
    import { ref, onMounted, onBeforeUnmount } from 'vue';
    import TdMapNew from '@/components/polyMap/tdMapNew.vue';

    const emit = defineEmits(['submit']);

    const query = ref('');
    const coordLabel = ref('N39°55′14″ E116°23′08″');

    const handleSubmit = () => {
        const value = query.value.trim();
        if (!value) return;
        emit('submit', value);
    };

    // 坐标读数缓慢漂移，营造"正在勘测"的氛围，幅度很小，不喧宾夺主
    let driftTimer = null;
    onMounted(() => {
        let lat = 39.9206;
        let lng = 116.3847;
        driftTimer = setInterval(() => {
            lat += (Math.random() - 0.5) * 0.004;
            lng += (Math.random() - 0.5) * 0.004;
            coordLabel.value = `${toDms(lat, 'N', 'S')} ${toDms(lng, 'E', 'W')}`;
        }, 2600);
    });
    onBeforeUnmount(() => {
        driftTimer && clearInterval(driftTimer);
    });

    const toDms = (value, posLabel, negLabel) => {
        const label = value >= 0 ? posLabel : negLabel;
        const abs = Math.abs(value);
        const deg = Math.floor(abs);
        const minFloat = (abs - deg) * 60;
        const min = Math.floor(minFloat);
        const sec = Math.round((minFloat - min) * 60);
        return `${label}${deg}°${String(min).padStart(2, '0')}′${String(sec).padStart(2, '0')}″`;
    };
</script>

<style scoped lang="scss">
    @import url('https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@600;700&family=Noto+Sans+SC:wght@400;500&display=swap');

    .ai-hero {
        position: relative;
        width: 100%;
        height: 100vh;
        overflow: hidden;
        background: #060b10;
        font-family: 'Noto Sans SC', 'PingFang SC', 'Microsoft YaHei', sans-serif;
    }

    .ai-hero__map {
        position: absolute;
        inset: 0;
        z-index: 0;
        // 天地图内部瓦片/控件层会带很高的 z-index（通常几百），
        // isolate 让它们被“关”在这个容器自己的层叠上下文里，
        // 不会跑到外层盖住 scrim 和 content。
        isolation: isolate;
        // 地图纯粹作背景：屏蔽所有交互，避免拦截前景点击 / 被误触缩放
        pointer-events: none;
        user-select: none;

        :deep(.tdMap-template) {
            width: 100%;
            height: 100%;
        }
    }

    .ai-hero__scrim {
        position: absolute;
        inset: 0;
        z-index: 1;
        background: radial-gradient(
                120% 90% at 50% 8%,
                rgba(6, 11, 16, 0.15) 0%,
                rgba(6, 11, 16, 0.55) 55%,
                rgba(4, 8, 12, 0.78) 100%
            );
        pointer-events: none;
    }

    .ai-hero__content {
        position: relative;
        z-index: 2;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 22px;
        max-width: 720px;
        margin: 0 auto;
        padding: 128px 24px 0;
        text-align: center;
    }

    .ai-hero__title {
        margin: 0;
        font-family: 'Noto Serif SC', 'Songti SC', serif;
        font-weight: 700;
        font-size: 40px;
        letter-spacing: 0.06em;
        color: #f2f6f1;
        text-shadow: 0 2px 24px rgba(0, 0, 0, 0.45);
    }

    .ai-hero__desc {
        margin: 0;
        max-width: 620px;
        font-size: 14.5px;
        line-height: 1.9;
        color: rgba(238, 244, 236, 0.82);
        text-shadow: 0 1px 12px rgba(0, 0, 0, 0.4);
    }

    .ai-hero__command {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        max-width: 620px;
        margin-top: 8px;
        padding: 9px 10px 9px 14px;
        background: rgba(20, 26, 30, 0.55);
        border: 1px solid rgba(95, 227, 201, 0.28);
        border-radius: 999px;
        backdrop-filter: blur(14px);
        box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35);
        transition: border-color 0.2s ease, box-shadow 0.2s ease;

        &:focus-within {
            border-color: rgba(95, 227, 201, 0.65);
            box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35), 0 0 0 3px rgba(95, 227, 201, 0.14);
        }
    }

    .ai-hero__mark {
        display: flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        background: rgba(95, 227, 201, 0.14);
        color: #5fe3c9;

        svg {
            width: 17px;
            height: 17px;
        }
    }

    .ai-hero__input {
        flex: 1;
        min-width: 0;
        border: none;
        outline: none;
        background: transparent;
        font-size: 13.5px;
        color: #f2f6f1;
        font-family: inherit;

        &::placeholder {
            color: rgba(230, 238, 232, 0.48);
        }
    }

    .ai-hero__submit {
        display: flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 32px;
        height: 32px;
        border: none;
        border-radius: 50%;
        background: #5fe3c9;
        color: #06110e;
        cursor: pointer;
        transition: opacity 0.2s ease, transform 0.2s ease;

        svg {
            width: 14px;
            height: 14px;
        }

        &:hover:not(:disabled) {
            transform: scale(1.06);
        }

        &:disabled {
            opacity: 0.35;
            cursor: default;
        }
    }

    .ai-hero__coords {
        position: absolute;
        right: 20px;
        bottom: 18px;
        z-index: 2;
        font-family: 'Noto Sans SC', sans-serif;
        font-variant-numeric: tabular-nums;
        font-size: 11.5px;
        letter-spacing: 0.04em;
        color: rgba(95, 227, 201, 0.75);
        text-shadow: 0 1px 8px rgba(0, 0, 0, 0.5);
    }

    @media (max-width: 640px) {
        .ai-hero__content {
            padding-top: 96px;
            gap: 18px;
        }

        .ai-hero__title {
            font-size: 28px;
            letter-spacing: 0.03em;
        }

        .ai-hero__desc {
            font-size: 13px;
        }

        .ai-hero__coords {
            right: 12px;
            bottom: 12px;
            font-size: 10px;
        }
    }
</style>