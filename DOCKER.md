## Docker Deployment

### Prerequisites

確保已安裝 Docker:
- [Docker](https://docs.docker.com/get-docker/)

### Environment Configuration

1. 複製環境變數範例檔案：
```sh
cp .env.example .env
```

2. 編輯 `.env` 檔案，設定您的參數：
```sh
# 基本設定
VITE_APP_NAME=Punch QR Code Generator
VITE_APP_VERSION=1.0.0

# QR Code 設定
VITE_QR_CODE_SIZE=256
VITE_QR_CODE_ERROR_CORRECTION_LEVEL=M

# 打卡相關設定
VITE_PUNCH_TIMEOUT=5000

# OTP 密鑰
VITE_OTP_SECRET=your-otp-secret-here

# LINE LIFF 設定
VITE_LINE_LIFF_URL=https://liff.line.me/your-liff-id
```

### Docker Compose Commands

#### 啟動服務
```sh
docker compose up -d
```

#### 查看服務狀態
```sh
docker compose ps
```

#### 查看服務日誌
```sh
docker compose logs -f punch-qrcode-generator
```

#### 重新建置並啟動
```sh
docker compose up --build -d
```

#### 停止服務
```sh
docker compose down
```

#### 完全清理（包含 image）
```sh
docker compose down --rmi all
```

### 存取應用程式

服務啟動後，可透過以下網址存取應用程式：
- **本地存取**：http://localhost:8080

### Troubleshooting

1. **Port 衝突**：如果 8080 port 已被佔用，請修改 `docker-compose.yml` 中的 port mapping
2. **環境變數問題**：確認 `.env` 檔案格式正確且無多餘空格
