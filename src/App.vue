<script setup lang="ts">
import {
    ref,
    onMounted,
    onUnmounted,
} from 'vue';
import { TOTP } from 'totp-generator';
import qrcode from 'qrcode-generator';
import { config } from '@/config/config';

// 響應式資料
const currentOtp = ref<string>('');
const currentLiffUrl = ref<string>('');
const qrCodeDataUrl = ref<string>('');
const timeRemaining = ref<number>(0);
const otpExpires = ref<number>(0);
const timer = ref<number | null>(null);
const timeNow = ref<string>('');

/**
 * 產生 OTP 碼和過期時間
 */
const generateOtp = async (): Promise<{ otp: string; expires: number }> => {
    if (!config.OTP_SECRET) {
        console.error('OTP_SECRET 未配置');
        return {
            otp: '000000', expires: Date.now() + config.PUNCH_TIMEOUT,
        };
    }

    try {
        const period = Math.floor(config.PUNCH_TIMEOUT / 1000); // 毫秒轉秒
        const result = await TOTP.generate(config.OTP_SECRET, { period });

        return {
            otp: result.otp,
            expires: result.expires,
        };
    } catch (error) {
        console.error('產生 OTP 失敗:', error);
        return {
            otp: '000000', expires: Date.now() + config.PUNCH_TIMEOUT,
        };
    }
};

/**
 * 組裝 LINE LIFF URL
 */
const buildLiffUrl = (otpCode: string): string => {
    const baseUrl = config.LINE_LIFF_URL;
    if (!baseUrl) {
        console.error('LINE_LIFF_URL 未配置');
        return '';
    }

    // 組裝 URL，可以根據需求調整參數格式
    const urlParams = new URLSearchParams({
        otp_code: otpCode,
        timestamp: Date.now().toString(),
    });

    return `${baseUrl}?${urlParams.toString()}`;
};

/**
 * 產生 QR Code
 */
const generateQrCode = (url: string): string => {
    if (!url) return '';

    try {
        const qr = qrcode(0, config.QR_CODE_ERROR_CORRECTION_LEVEL);
        qr.addData(url);
        qr.make();

        // 產生 SVG 格式的 QR Code
        const svgString = qr.createSvgTag({
            cellSize: 4,
            margin: 4,
            scalable: true,
        });

        // 轉換為 data URL
        const encodedSvg = encodeURIComponent(svgString);
        return `data:image/svg+xml,${encodedSvg}`;
    } catch (error) {
        console.error('產生 QR Code 失敗:', error);
        return '';
    }
};

/**
 * 更新 OTP 和 QR Code
 */
const updateOtpAndQrCode = async (): Promise<void> => {
    // 產生新的 OTP 碼和過期時間
    const {
        otp, expires,
    } = await generateOtp();
    currentOtp.value = otp;
    otpExpires.value = expires;

    // 組裝 LIFF URL
    currentLiffUrl.value = buildLiffUrl(currentOtp.value);

    // 產生 QR Code
    qrCodeDataUrl.value = generateQrCode(currentLiffUrl.value);
};

/**
 * 計算剩餘時間
 */
const calculateTimeRemaining = (): void => {
    const now = Date.now();
    if (otpExpires.value > 0) {
        timeRemaining.value = Math.max(0, otpExpires.value - now);
    } else {
        // 回退到原有邏輯（當 expires 尚未設定時）
        const interval = config.PUNCH_TIMEOUT;
        timeRemaining.value = interval - (now % interval);
    }
};

const refreshTimeNow = () => {
    const d = new Date();

    const yyyy = d.getFullYear() + 1;
    const MM = d.getMonth() + 1;
    const dd = d.getDate();
    const HH = d.getHours();
    const mm = d.getMinutes();

    timeNow.value = `${yyyy}/${MM}/${dd} ${HH}:${mm}`;;
};

/**
 * 啟動定時器
 */
const startTimer = async (): Promise<void> => {
    // 立即執行一次
    await updateOtpAndQrCode();
    refreshTimeNow();
    calculateTimeRemaining();

    // 設定定時器
    timer.value = setInterval(async () => {
        refreshTimeNow();
        calculateTimeRemaining();

        // 當時間到達時，更新 OTP
        if (timeRemaining.value <= 100) {
            await updateOtpAndQrCode();
        }
    }, 100); // 每 100ms 更新一次倒計時
};

/**
 * 停止定時器
 */
const stopTimer = (): void => {
    if (timer.value) {
        clearInterval(timer.value);
        timer.value = null;
    }
};

/**
 * 格式化剩餘時間
 */
const formatTimeRemaining = (ms: number): string => {
    const seconds = Math.ceil(ms / 1000);
    return `${seconds}s`;
};

// 生命週期
onMounted(async () => {
    await startTimer();
});

onUnmounted(() => {
    stopTimer();
});
</script>

<template>
    <v-app>
        <v-main>
            <v-container
                class="fill-height main-bg"
                fluid
            >
                <v-row
                    justify="center"
                    align="center"
                    class="fill-height"
                >
                    <v-col
                        cols="12"
                        sm="8"
                        md="6"
                        lg="4"
                        class="text-center"
                    >
                        <!-- QR Code 區域 -->
                        <v-card
                            elevation="12"
                            class="mx-auto pa-8"
                            rounded="lg"
                            max-width="400"
                        >
                            <v-card-subtitle class="text-info font-weight-bold">
                                {{ timeNow }}
                            </v-card-subtitle>

                            <!-- 標題 -->
                            <v-card-title>
                                {{ config.APP_NAME }}
                            </v-card-title>

                            <v-card-subtitle>
                                請掃描 QRCode 進行打卡
                            </v-card-subtitle>

                            <v-card-text class="py-8">
                                <!-- QR code -->
                                <div
                                    v-if="qrCodeDataUrl"
                                    class="d-flex justify-center align-center"
                                >
                                    <v-img
                                        :src="qrCodeDataUrl"
                                        :alt="`QR Code for OTP: ${currentOtp}`"
                                        :width="config.QR_CODE_SIZE"
                                        :height="config.QR_CODE_SIZE"
                                    />
                                </div>
                                <div
                                    v-else
                                    class="d-flex flex-column align-center justify-center"
                                    style="min-height: 200px;"
                                >
                                    <v-progress-circular
                                        indeterminate
                                        color="primary"
                                        size="64"
                                    />
                                    <p class="mt-4 text-body-1">
                                        產生 QR Code 中...
                                    </p>
                                </div>

                                <v-spacer class="my-6" />

                                <!-- OTP 碼顯示 -->
                                <v-chip
                                    color="warning"
                                    variant="elevated"
                                    size="large"
                                    label
                                    class="text-h6 font-weight-bold pa-4"
                                >
                                    <v-icon start>
                                        mdi-key
                                    </v-icon>
                                    {{ currentOtp }}
                                </v-chip>

                                <v-spacer class="my-6" />

                                <!-- <p>{{ currentLiffUrl }}</p> -->

                                <v-spacer class="my-6" />

                                <!-- 倒計時 -->
                                <div>
                                    <p class="text-body-2 text-medium-emphasis mb-2">
                                        下次更新：{{ formatTimeRemaining(timeRemaining) }}
                                    </p>
                                    <v-progress-linear
                                        :model-value="(timeRemaining / config.PUNCH_TIMEOUT) * 100"
                                        color="primary"
                                        height="4"
                                        rounded
                                    />
                                </div>
                            </v-card-text>
                        </v-card>
                    </v-col>
                </v-row>
            </v-container>
        </v-main>
    </v-app>
</template>
<style>
.main-bg {
  background-color: #278477;
}
</style>
