#!/bin/bash

# 聚好吃项目 - 服务器一键部署脚本
# 适用于: Ubuntu 24.04
# 使用方法: sudo bash setup-server.sh

set -e  # 遇到错误立即退出

echo "=========================================="
echo "  聚好吃项目 - 服务器自动化部署脚本"
echo "=========================================="
echo ""

# 颜色输出
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查是否为root用户
if [ "$EUID" -ne 0 ]; then
    error "请使用root权限运行此脚本"
    echo "使用: sudo bash setup-server.sh"
    exit 1
fi

# 收集配置信息
echo "请输入以下配置信息:"
echo ""

read -p "项目域名 (例如: juhaochi.yourdomain.com): " DOMAIN_NAME
read -p "部署用户名 (默认: juhaochi): " DEPLOY_USER
DEPLOY_USER=${DEPLOY_USER:-juhaochi}

read -p "Git仓库地址 (可选，回车跳过): " GIT_REPO

echo ""
info "配置信息确认:"
echo "  域名: $DOMAIN_NAME"
echo "  部署用户: $DEPLOY_USER"
echo "  Git仓库: ${GIT_REPO:-手动上传}"
echo ""

read -p "确认以上信息? (y/n): " CONFIRM
if [ "$CONFIRM" != "y" ]; then
    error "部署已取消"
    exit 1
fi

echo ""
info "开始部署..."
echo ""

# ==================== 第一步: 系统更新 ====================
info "步骤 1/10: 更新系统..."
apt update -y
apt upgrade -y
apt install -y curl wget git vim build-essential

# ==================== 第二步: 创建用户 ====================
info "步骤 2/10: 创建部署用户..."
if id "$DEPLOY_USER" &>/dev/null; then
    warn "用户 $DEPLOY_USER 已存在，跳过创建"
else
    adduser --disabled-password --gecos "" $DEPLOY_USER
    usermod -aG sudo $DEPLOY_USER
    info "用户 $DEPLOY_USER 创建成功"
fi

# ==================== 第三步: 安装Node.js ====================
info "步骤 3/10: 安装 Node.js 20.x LTS..."
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    warn "Node.js 已安装: $NODE_VERSION"
else
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    apt install -y nodejs
    info "Node.js 安装成功: $(node -v)"
fi

# ==================== 第四步: 安装pnpm ====================
info "步骤 4/10: 安装 pnpm..."
if command -v pnpm &> /dev/null; then
    PNPM_VERSION=$(pnpm -v)
    warn "pnpm 已安装: $PNPM_VERSION"
else
    npm install -g pnpm
    info "pnpm 安装成功: $(pnpm -v)"
fi

# ==================== 第五步: 安装PM2 ====================
info "步骤 5/10: 安装 PM2..."
if command -v pm2 &> /dev/null; then
    PM2_VERSION=$(pm2 -v)
    warn "PM2 已安装: $PM2_VERSION"
else
    npm install -g pm2
    # 配置开机自启
    env PATH=$PATH:/usr/bin pm2 startup systemd -u $DEPLOY_USER --hp /home/$DEPLOY_USER
    info "PM2 安装成功: $(pm2 -v)"
fi

# ==================== 第六步: 安装Nginx ====================
info "步骤 6/10: 安装 Nginx..."
if command -v nginx &> /dev/null; then
    NGINX_VERSION=$(nginx -v 2>&1 | cut -d '/' -f 2)
    warn "Nginx 已安装: $NGINX_VERSION"
else
    apt install -y nginx
    systemctl start nginx
    systemctl enable nginx
    info "Nginx 安装成功: $(nginx -v 2>&1)"
fi

# ==================== 第七步: 配置防火墙 ====================
info "步骤 7/10: 配置防火墙..."
if command -v ufw &> /dev/null; then
    ufw --force enable
    ufw allow 22/tcp   # SSH
    ufw allow 80/tcp   # HTTP
    ufw allow 443/tcp  # HTTPS
    info "防火墙配置完成"
else
    warn "ufw 未安装，跳过防火墙配置"
fi

# ==================== 第八步: 创建目录结构 ====================
info "步骤 8/10: 创建项目目录..."
mkdir -p /var/www/juhaochi
mkdir -p /var/db/juhaochi
mkdir -p /var/log/juhaochi
mkdir -p /var/backups/juhaochi

chown -R $DEPLOY_USER:$DEPLOY_USER /var/www/juhaochi
chown -R $DEPLOY_USER:$DEPLOY_USER /var/db/juhaochi
chown -R $DEPLOY_USER:$DEPLOY_USER /var/log/juhaochi
chown -R $DEPLOY_USER:$DEPLOY_USER /var/backups/juhaochi

info "目录创建完成"

# ==================== 第九步: 克隆代码 ====================
if [ -n "$GIT_REPO" ]; then
    info "步骤 9/10: 克隆代码仓库..."
    cd /var/www
    if [ -d "juhaochi/.git" ]; then
        warn "代码仓库已存在，跳过克隆"
    else
        rm -rf juhaochi
        sudo -u $DEPLOY_USER git clone $GIT_REPO juhaochi
        info "代码克隆成功"
    fi
else
    info "步骤 9/10: 跳过代码克隆（需手动上传）"
    warn "请使用以下命令上传代码:"
    echo "  scp -r ./juhaochi $DEPLOY_USER@your-server:/var/www/"
fi

# ==================== 第十步: 安装Certbot ====================
info "步骤 10/10: 安装 Certbot (SSL证书工具)..."
if command -v certbot &> /dev/null; then
    CERTBOT_VERSION=$(certbot --version 2>&1 | cut -d ' ' -f 2)
    warn "Certbot 已安装: $CERTBOT_VERSION"
else
    apt install -y certbot python3-certbot-nginx
    info "Certbot 安装成功"
fi

# ==================== 创建Nginx配置 ====================
info "创建Nginx配置文件..."
cat > /etc/nginx/sites-available/juhaochi << EOF
# HTTP配置
server {
    listen 80;
    listen [::]:80;
    server_name $DOMAIN_NAME;

    access_log /var/log/nginx/juhaochi-access.log;
    error_log /var/log/nginx/juhaochi-error.log;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;
    }

    location /_next/static {
        proxy_pass http://localhost:3000;
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    location /uploads {
        alias /var/www/juhaochi/public/uploads;
        expires 30d;
        add_header Cache-Control "public";
    }

    client_max_body_size 10M;
    
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml;
}
EOF

# 启用配置
ln -sf /etc/nginx/sites-available/juhaochi /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default

# 测试配置
nginx -t

# 重启Nginx
systemctl reload nginx

info "Nginx配置完成"

# ==================== 创建备份脚本 ====================
info "创建备份脚本..."
mkdir -p /var/www/juhaochi/scripts

cat > /var/www/juhaochi/scripts/backup.sh << 'EOF'
#!/bin/bash
BACKUP_DIR="/var/backups/juhaochi"
DB_FILE="/var/db/juhaochi/database.db"
UPLOAD_DIR="/var/www/juhaochi/public/uploads"
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_NAME="juhaochi_backup_$DATE"

mkdir -p $BACKUP_DIR/$BACKUP_NAME

echo "📦 备份数据库..."
if [ -f "$DB_FILE" ]; then
    cp $DB_FILE $BACKUP_DIR/$BACKUP_NAME/database.db
fi

echo "📦 备份上传文件..."
if [ -d "$UPLOAD_DIR" ]; then
    cp -r $UPLOAD_DIR $BACKUP_DIR/$BACKUP_NAME/uploads
fi

echo "📦 压缩备份..."
cd $BACKUP_DIR
tar -czf $BACKUP_NAME.tar.gz $BACKUP_NAME
rm -rf $BACKUP_NAME

echo "🗑️  清理旧备份..."
find $BACKUP_DIR -name "juhaochi_backup_*.tar.gz" -mtime +7 -delete

echo "✅ 备份完成: $BACKUP_DIR/$BACKUP_NAME.tar.gz"
EOF

chmod +x /var/www/juhaochi/scripts/backup.sh
chown $DEPLOY_USER:$DEPLOY_USER /var/www/juhaochi/scripts/backup.sh

info "备份脚本创建完成"

# ==================== 创建部署脚本 ====================
info "创建部署脚本..."
cat > /var/www/juhaochi/scripts/deploy.sh << 'EOF'
#!/bin/bash
set -e

echo "🚀 开始部署..."
cd /var/www/juhaochi

echo "📦 备份数据库..."
./scripts/backup.sh

if [ -d ".git" ]; then
    echo "📥 拉取最新代码..."
    git pull origin main
fi

echo "📦 安装依赖..."
pnpm install

echo "🗄️  运行数据库迁移..."
pnpm prisma migrate deploy

echo "🔨 构建应用..."
pnpm build

echo "🔄 重启应用..."
pm2 reload juhaochi || pm2 start ecosystem.config.js

echo "✅ 部署完成！"
pm2 status juhaochi
EOF

chmod +x /var/www/juhaochi/scripts/deploy.sh
chown $DEPLOY_USER:$DEPLOY_USER /var/www/juhaochi/scripts/deploy.sh

info "部署脚本创建完成"

# ==================== 创建环境变量模板 ====================
info "创建环境变量模板..."
cat > /var/www/juhaochi/.env.example << EOF
# 应用环境
NODE_ENV=production

# 数据库配置
DATABASE_URL="file:/var/db/juhaochi/database.db"

# 认证配置
NEXTAUTH_URL="https://$DOMAIN_NAME"
NEXTAUTH_SECRET="$(openssl rand -base64 32)"

# 上传配置
UPLOAD_DIR="/var/www/juhaochi/public/uploads"
MAX_FILE_SIZE=5242880

# 日志配置
LOG_LEVEL="info"
EOF

chown $DEPLOY_USER:$DEPLOY_USER /var/www/juhaochi/.env.example

info "环境变量模板创建完成"

# ==================== 完成 ====================
echo ""
echo "=========================================="
echo "  🎉 服务器环境配置完成！"
echo "=========================================="
echo ""
info "接下来的步骤:"
echo ""
echo "1. 上传代码（如果未使用Git）:"
echo "   scp -r ./juhaochi $DEPLOY_USER@your-server:/var/www/"
echo ""
echo "2. 切换到部署用户:"
echo "   su - $DEPLOY_USER"
echo ""
echo "3. 进入项目目录:"
echo "   cd /var/www/juhaochi"
echo ""
echo "4. 复制环境变量文件:"
echo "   cp .env.example .env.production"
echo "   # 然后编辑 .env.production 配置正确的值"
echo ""
echo "5. 安装依赖:"
echo "   pnpm install"
echo ""
echo "6. 初始化数据库:"
echo "   pnpm prisma generate"
echo "   pnpm prisma migrate deploy"
echo "   pnpm db:seed"
echo ""
echo "7. 构建应用:"
echo "   pnpm build"
echo ""
echo "8. 启动应用:"
echo "   pm2 start ecosystem.config.js"
echo "   pm2 save"
echo ""
echo "9. 申请SSL证书:"
echo "   sudo certbot --nginx -d $DOMAIN_NAME"
echo ""
echo "10. 配置定时备份:"
echo "    crontab -e"
echo "    # 添加: 0 3 * * * /var/www/juhaochi/scripts/backup.sh"
echo ""
echo "=========================================="
info "部署文档: /var/www/juhaochi/部署规划.md"
echo "=========================================="
echo ""
