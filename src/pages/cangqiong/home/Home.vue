<template>
    <div class="ai-hero">
        <!-- 背景地图图片，禁用交互 -->
        <div class="ai-hero__map" aria-hidden="true">
            <img src="@/assets/img/index/mapbg.jpg" alt="背景地图" />
        </div>

        <!-- 半屏蓝色渐变遮罩，保证底部文字可读 -->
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
                    <img src="@/assets/img/index/zhineng.png" alt="智能" />智能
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
                        <path d="M3 12H21M21 12L15 6M21 12L15 18" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
                    </svg>
                </button>
            </form>
        </main>
    </div>
</template>

<script setup>
    import { ref } from 'vue';

    const emit = defineEmits(['submit']);

    const query = ref('');

    const handleSubmit = () => {
        const value = query.value.trim();
        if (!value) return;
        emit('submit', value);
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
        pointer-events: none;
        user-select: none;

        img {
            width: 100%;
            height: 94%;
            object-fit: cover;
            display: block;
            position: absolute;
            // top: -30px;
        }
    }

    .ai-hero__scrim {
        position: absolute;
        inset: 0;
        z-index: 1;
        // 半屏渐变，从底部往上占 70% 高度
        top: 0;
        height: 70%;
        background: linear-gradient(0deg, rgba(3, 137, 234, 0.0504) 0%, rgba(91, 184, 255, 0.84) 100%);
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
        color: #ffffff;
        text-shadow: 0 2px 24px rgba(0, 0, 0, 0.45);
    }

    .ai-hero__desc {
        margin: 0;
        max-width: 620px;
        font-size: 14.5px;
        line-height: 1.9;
        color: rgba(255, 255, 255, 0.92);
        text-shadow: 0 1px 12px rgba(0, 0, 0, 0.4);
    }

    .ai-hero__command {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        max-width: 620px;
        margin-top: 8px;
        padding: 6px 6px 6px 18px;
        background: rgba(255, 255, 255, 0.59);
        border: 1px solid rgba(255, 255, 255, 0.59);
        border-radius: 30px;
        backdrop-filter: blur(12px);
        box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35);
        transition: border-color 0.2s ease, box-shadow 0.2s ease;

        &:focus-within {
            border-color: rgba(255, 255, 255, 0.4);
            box-shadow: 0 18px 40px rgba(0, 0, 0, 0.35), 0 0 0 3px rgba(91, 184, 255, 0.2);
        }
    }

    .ai-hero__mark {
        display: flex;
        align-items: center;
        justify-content: center;
        flex: none;
        color: #2b7fff;
        font-weight: 600;
        cursor: pointer;

        img {
            width: 20px;
            height: 20px;
            display: block;
            object-fit: contain;
        }
        
    }

    .ai-hero__input {
        flex: 1;
        min-width: 0;
        border: none;
        outline: none;
        background: transparent;
        font-size: 13.5px;
        color: #6a6a6a;
        font-family: inherit;
        padding: 10px 0;

        &::placeholder {
            color: rgba(230, 238, 232, 0.6);
        }
    }

    .ai-hero__submit {
        display: flex;
        align-items: center;
        justify-content: center;
        flex: none;
        width: 35px;
        height: 35px;
        border: none;
        border-radius: 50%;
        background: #2b7fff;
        color: #ffffff;
        cursor: pointer;
        transition: opacity 0.2s ease, transform 0.2s ease, background 0.2s ease;

        svg {
            width: 20px;
            height: 20px;
        }

        &:hover:not(:disabled) {
            transform: scale(1.05);
            background: #4a90ff;
        }

        &:disabled {
            opacity: 0.35;
            cursor: default;
            background: #4a5568;
        }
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

        .ai-hero__command {
            padding: 4px 4px 4px 14px;
        }

        .ai-hero__submit {
            width: 36px;
            height: 36px;

            svg {
                width: 18px;
                height: 18px;
            }
        }
    }
</style>