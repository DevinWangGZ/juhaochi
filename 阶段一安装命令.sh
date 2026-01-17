#!/bin/bash
# 聚好吃项目 - 阶段一：服务器环境准备
# 预计耗时：30分钟

set -e  # 遇到错误立即退出

echo "=========================================="
echo "🍜 聚好吃项目 - 阶段一：服务器环境准备"
echo "=========================================="
echo ""

# ============================================
# 1. 系统更新和基础软件安装
# ============================================
echo "📦 步骤 1/7: 更新系统并安装基础软件..."
sudo apt update
sudo apt upgrade -y
sudo apt install -y curl wget git vim build-essential

echo "✅ 步骤 1 完成"
echo ""

# ============================================
# 2. 创建部署用户（推荐）
# ============================================
echo "👤 步骤 2/7: 创建部署用户..."
# 如果用户已存在，跳过
if ! id "juhaochi" &>/dev/null; then
    sudo adduser juhaochi
    sudo usermod -aG sudo juhaochi
    echo "✅ 用户 juhaochi 创建成功"
    echo "⚠️  请切换到新用户: su - juhaochi"
else
    echo "✅ 用户 juhaochi 已存在"
fi
echo ""

# ============================================
# 3. 安装 Node.js 20.x LTS
# ============================================
echo "📦 步骤 3/7: 安装 Node.js 20.x LTS..."
if ! command -v node &> /dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt install -y nodejs
    echo "✅ Node.js 安装成功"
else
    echo "✅ Node.js 已安装: $(node -v)"
fi

# 验证安装
node -v
npm -v
echo ""

# ============================================
# 4. 安装 pnpm
# ============================================
echo "📦 步骤 4/7: 安装 pnpm..."
if ! command -v pnpm &> /dev/null; then
    echo "尝试方法 1: 使用 npm 安装 pnpm..."
    if sudo npm install -g pnpm; then
        echo "✅ pnpm 安装成功（通过 npm）"
    else
        echo "方法 1 失败，尝试方法 2: 使用官方安装脚本..."
        if curl -fsSL https://get.pnpm.io/install.sh | sh -; then
            # 重新加载 shell 配置
            export PNPM_HOME="$HOME/.local/share/pnpm"
            export PATH="$PNPM_HOME:$PATH"
            echo "✅ pnpm 安装成功（通过官方脚本）"
        else
            echo "方法 2 失败，尝试方法 3: 使用 corepack（Node.js 内置）..."
            sudo corepack enable
            sudo corepack prepare pnpm@latest --activate
            echo "✅ pnpm 安装成功（通过 corepack）"
        fi
    fi
else
    echo "✅ pnpm 已安装: $(pnpm -v)"
fi

# 验证安装
if command -v pnpm &> /dev/null; then
    pnpm -v
else
    echo "❌ pnpm 安装失败，请手动安装"
    echo "   可以尝试: sudo npm install -g pnpm"
fi
echo ""

# ============================================
# 5. 安装 Nginx
# ============================================
echo "🌐 步骤 5/7: 安装 Nginx..."
if ! command -v nginx &> /dev/null; then
    sudo apt install -y nginx
    sudo systemctl start nginx
    sudo systemctl enable nginx
    echo "✅ Nginx 安装成功"
else
    echo "✅ Nginx 已安装: $(nginx -v 2>&1 | head -n 1)"
fi

# 验证状态
sudo systemctl status nginx --no-pager | head -n 5
echo ""

# ============================================
# 6. 安装 PM2
# ============================================
echo "🔄 步骤 6/7: 安装 PM2..."
if ! command -v pm2 &> /dev/null; then
    sudo npm install -g pm2
    echo "✅ PM2 安装成功"
    echo "⚠️  请运行以下命令设置开机自启:"
    echo "   pm2 startup systemd"
    echo "   (然后执行输出的命令)"
else
    echo "✅ PM2 已安装: $(pm2 -v)"
fi

# 验证安装
pm2 -v
echo ""

# ============================================
# 7. 配置防火墙
# ============================================
echo "🔥 步骤 7/7: 配置防火墙..."
# 检查 ufw 是否已安装
if command -v ufw &> /dev/null; then
    # 允许必要端口
    sudo ufw allow 22/tcp comment 'SSH'
    sudo ufw allow 80/tcp comment 'HTTP'
    sudo ufw allow 443/tcp comment 'HTTPS'
    sudo ufw allow 3000/tcp comment 'Next.js (临时调试)'
    
    # 启用防火墙（如果未启用）
    if ! sudo ufw status | grep -q "Status: active"; then
        echo "y" | sudo ufw enable
    fi
    
    echo "✅ 防火墙配置完成"
    sudo ufw status numbered
else
    echo "⚠️  ufw 未安装，跳过防火墙配置"
fi
echo ""

# ============================================
# 完成提示
# ============================================
echo "=========================================="
echo "✅ 阶段一完成！"
echo "=========================================="
echo ""
echo "📋 下一步操作："
echo "1. 如果创建了新用户，请切换到: su - juhaochi"
echo "2. 设置 PM2 开机自启: pm2 startup systemd"
echo "3. 在腾讯云控制台配置安全组（开放 22, 80, 443, 3000 端口）"
echo "4. 继续执行阶段二：应用部署"
echo ""
echo "🔍 验证安装："
echo "  node -v    # 应显示 v20.x.x"
echo "  npm -v     # 应显示 10.x.x"
echo "  pnpm -v    # 应显示 9.x.x"
echo "  nginx -v   # 应显示版本号"
echo "  pm2 -v     # 应显示版本号"
echo ""
