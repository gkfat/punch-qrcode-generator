/**
 * 應用程式配置檔案
 * 載入環境變數並提供型別安全的配置物件
 */

interface AppConfig {
    readonly APP_NAME: string
    readonly APP_VERSION: string
    readonly QR_CODE_SIZE: number
    readonly QR_CODE_ERROR_CORRECTION_LEVEL: 'L' | 'M' | 'Q' | 'H'
    readonly PUNCH_TIMEOUT: number
    readonly OTP_SECRET: string
    readonly LINE_LIFF_URL: string
}

/**
 * 取得環境變數，提供預設值
 */
const getEnvVar = (key: string, defaultValue: string = ''): string => {
    return import.meta.env[key] || defaultValue;
};

/**
 * 取得數字環境變數
 */
const getEnvNumber = (key: string, defaultValue: number = 0): number => {
    const value = import.meta.env[key];
    if (value === undefined) return defaultValue;
    const parsed = Number(value);
    return isNaN(parsed) ? defaultValue : parsed;
};

/**
 * 應用程式配置物件
 */
export const config: AppConfig = {
    APP_NAME: getEnvVar('VITE_APP_NAME', 'Punch QR Code Generator'),
    APP_VERSION: getEnvVar('VITE_APP_VERSION', '1.0.0'),
    QR_CODE_SIZE: getEnvNumber('VITE_QR_CODE_SIZE', 256),
    QR_CODE_ERROR_CORRECTION_LEVEL: getEnvVar('VITE_QR_CODE_ERROR_CORRECTION_LEVEL', 'M') as 'L' | 'M' | 'Q' | 'H',
    PUNCH_TIMEOUT: getEnvNumber('VITE_PUNCH_TIMEOUT', 5000),
    OTP_SECRET: getEnvVar('VITE_OTP_SECRET', ''),
    LINE_LIFF_URL: getEnvVar('VITE_LINE_LIFF_URL', ''),
};

/**
 * 開發模式檢查
 */
export const isDevelopment = import.meta.env.DEV;

/**
 * 生產模式檢查
 */
export const isProduction = import.meta.env.PROD;

/**
 * 應用程式模式
 */
export const mode = import.meta.env.MODE;

export default config;
