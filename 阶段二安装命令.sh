#!/bin/bash
# 聚好吃项目 - 阶段二：应用部署
# 预计耗时：20分钟

set -e  # 遇到错误立即退出

echo "=========================================="
echo "🍜 聚好吃项目 - 阶段二：应用部署"
echo "=========================================="
echo ""

# ============================================
# 检查前置条件
# ============================================
echo "🔍 检查前置条件..."

# 检查 Node.js
if command -v node >/dev/null 2>&1 || [ -f /usr/bin/node ] || [ -f /usr/local/bin/node ]; then
    NODE_VERSION=$(node -v 2>/dev/null || echo "unknown")
    echo "✅ Node.js: $NODE_VERSION"
else
    echo "❌ Node.js 未安装，请先完成阶段一"
    exit 1
fi

# 检查 pnpm
if command -v pnpm >/dev/null 2>&1 || [ -f "$HOME/.local/share/pnpm/pnpm" ]; then
    PNPM_VERSION=$(pnpm -v 2>/dev/null || echo "unknown")
    echo "✅ pnpm: $PNPM_VERSION"
    # 如果 pnpm 在非标准路径，添加到 PATH
    if [ -f "$HOME/.local/share/pnpm/pnpm" ]; then
        export PNPM_HOME="$HOME/.local/share/pnpm"
        export PATH="$PNPM_HOME:$PATH"
    fi
else
    echo "❌ pnpm 未安装，请先完成阶段一"
    exit 1
fi

# 检查 PM2
if command -v pm2 >/dev/null 2>&1 || [ -f /usr/local/bin/pm2 ]; then
    PM2_VERSION=$(pm2 -v 2>/dev/null || echo "unknown")
    echo "✅ PM2: $PM2_VERSION"
else
    echo "❌ PM2 未安装，请先完成阶段一"
    exit 1
fi

echo "✅ 前置条件检查通过"
echo ""

# ============================================
# 1. 创建项目目录结构
# ============================================
echo "📁 步骤 1/7: 创建项目目录结构..."
sudo mkdir -p /var/www/juhaochi
sudo mkdir -p /var/db/juhaochi
sudo mkdir -p /var/log/juhaochi
sudo mkdir -p /var/backups/juhaochi

# 获取当前用户名
CURRENT_USER=${SUDO_USER:-$USER}
if [ "$CURRENT_USER" = "root" ]; then
    CURRENT_USER="ubuntu"  # 默认用户
fi

# 设置目录权限
sudo chown -R $CURRENT_USER:$CURRENT_USER /var/www/juhaochi
sudo chown -R $CURRENT_USER:$CURRENT_USER /var/db/juhaochi
sudo chown -R $CURRENT_USER:$CURRENT_USER /var/log/juhaochi
sudo chown -R $CURRENT_USER:$CURRENT_USER /var/backups/juhaochi

echo "✅ 目录创建完成"
echo ""

# ============================================
# 2. 部署应用代码
# ============================================
echo "📦 步骤 2/7: 部署应用代码..."
cd /var/www

# 检查是否已有代码
if [ -d "juhaochi" ] && [ "$(ls -A juhaochi)" ]; then
    echo "⚠️  项目目录已存在，跳过克隆"
    cd juhaochi
else
    echo "请选择代码部署方式："
    echo "1) 从 Git 仓库克隆（推荐）"
    echo "2) 手动上传代码（已准备好代码包）"
    read -p "请选择 (1/2): " deploy_method
    
    if [ "$deploy_method" = "1" ]; then
        read -p "请输入 Git 仓库地址: " git_url
        if [ -n "$git_url" ]; then
            git clone $git_url juhaochi
            cd juhaochi
        else
            echo "❌ Git 地址不能为空"
            exit 1
        fi
    elif [ "$deploy_method" = "2" ]; then
        echo "请将代码包上传到 /var/www/ 目录"
        echo "然后运行: tar -xzf juhaochi.tar.gz -C juhaochi"
        read -p "代码包已上传？(y/n): " uploaded
        if [ "$uploaded" = "y" ]; then
            if [ -f "juhaochi.tar.gz" ]; then
                mkdir -p juhaochi
                tar -xzf juhaochi.tar.gz -C juhaochi
                cd juhaochi
            else
                echo "❌ 未找到 juhaochi.tar.gz"
                exit 1
            fi
        else
            echo "请先上传代码包，然后重新运行此脚本"
            exit 1
        fi
    else
        echo "❌ 无效的选择"
        exit 1
    fi
fi

echo "✅ 代码部署完成"
echo ""

# ============================================
# 3. 安装项目依赖
# ============================================
echo "📦 步骤 3/7: 安装项目依赖..."
if [ -f "package.json" ]; then
    pnpm install
    echo "✅ 依赖安装完成"
else
    echo "❌ 未找到 package.json，请检查代码是否正确部署"
    exit 1
fi
echo ""

# ============================================
# 4. 配置环境变量
# ============================================
echo "⚙️  步骤 4/7: 配置环境变量..."
if [ ! -f ".env.production" ]; then
    echo "创建生产环境配置文件..."
    
    # 生成随机密钥
    NEXTAUTH_SECRET=$(openssl rand -base64 32)
    
    # 获取服务器IP或域名
    read -p "请输入域名（如：juhaochi.example.com，或直接回车使用IP）: " domain
    if [ -z "$domain" ]; then
        SERVER_IP=$(curl -s ifconfig.me || hostname -I | awk '{print $1}')
        NEXTAUTH_URL="http://$SERVER_IP"
        echo "使用 IP 地址: $NEXTAUTH_URL"
    else
        NEXTAUTH_URL="https://$domain"
        echo "使用域名: $NEXTAUTH_URL"
    fi
    
    cat > .env.production << EOF
# 应用环境
NODE_ENV=production

# 数据库配置
DATABASE_URL="file:/var/db/juhaochi/database.db"

# 认证配置
NEXTAUTH_URL="$NEXTAUTH_URL"
NEXTAUTH_SECRET="$NEXTAUTH_SECRET"

# 上传配置
UPLOAD_DIR="/var/www/juhaochi/public/uploads"
MAX_FILE_SIZE=5242880

# 日志配置
LOG_LEVEL="info"
EOF
    
    echo "✅ 环境变量配置完成"
    echo "⚠️  请检查 .env.production 文件，确保配置正确"
else
    echo "✅ 环境变量文件已存在，跳过创建"
fi
echo ""

# ============================================
# 5. 初始化数据库
# ============================================
echo "🗄️  步骤 5/7: 初始化数据库..."
if [ -d "prisma" ]; then
    # 生成 Prisma Client
    pnpm prisma generate
    
    # 运行数据库迁移
    pnpm prisma db push --accept-data-loss || pnpm prisma migrate deploy || true
    
    # 如果有 seed 脚本，运行它
    if grep -q '"seed"' package.json; then
        echo "运行数据库种子脚本..."
        pnpm db:seed || echo "⚠️  种子脚本执行失败（可选）"
    fi
    
    echo "✅ 数据库初始化完成"
else
    echo "⚠️  未找到 prisma 目录，跳过数据库初始化"
fi
echo ""

# ============================================
# 6. 构建生产版本
# ============================================
echo "🏗️  步骤 6/7: 构建生产版本..."
if [ -f "next.config.mjs" ] || [ -f "next.config.js" ]; then
    pnpm build
    if [ -d ".next" ]; then
        echo "✅ 构建完成"
    else
        echo "❌ 构建失败，.next 目录不存在"
        exit 1
    fi
else
    echo "⚠️  未找到 Next.js 配置文件，跳过构建"
fi
echo ""

# ============================================
# 7. 配置 PM2
# ============================================
echo "🔄 步骤 7/7: 配置 PM2..."
PROJECT_DIR="/var/www/juhaochi"
LOG_DIR="/var/log/juhaochi"

# 创建 PM2 配置文件
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [
    {
      name: 'juhaochi',
      script: 'node_modules/next/dist/bin/next',
      args: 'start',
      cwd: '$PROJECT_DIR',
      instances: 2,
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
      env_file: '.env.production',
      error_file: '$LOG_DIR/error.log',
      out_file: '$LOG_DIR/access.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
      merge_logs: true,
      autorestart: true,
      max_memory_restart: '500M',
      watch: false,
    },
  ],
};
EOF

# 停止旧进程（如果存在）
pm2 delete juhaochi 2>/dev/null || true

# 启动应用
pm2 start ecosystem.config.js

# 保存 PM2 配置
pm2 save

echo "✅ PM2 配置完成"
echo ""

# ============================================
# 完成提示
# ============================================
echo "=========================================="
echo "✅ 阶段二完成！"
echo "=========================================="
echo ""
echo "📋 应用状态："
pm2 status
echo ""
echo "📋 下一步操作："
echo "1. 查看应用日志: pm2 logs juhaochi"
echo "2. 查看应用状态: pm2 status"
echo "3. 测试应用: curl http://localhost:3000"
echo "4. 继续执行阶段三：Web服务器配置（Nginx）"
echo ""
echo "🔍 常用命令："
echo "  pm2 restart juhaochi  # 重启应用"
echo "  pm2 stop juhaochi    # 停止应用"
echo "  pm2 logs juhaochi    # 查看日志"
echo "  pm2 monit            # 监控面板"
echo ""
