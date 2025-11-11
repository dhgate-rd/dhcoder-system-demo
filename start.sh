#!/bin/bash

# 用工薪酬系统 - 快速启动脚本

echo "========================================"
echo "  用工薪酬系统 - 快速启动"
echo "========================================"
echo ""

# 检查Node.js是否安装
if ! command -v node &> /dev/null; then
    echo "❌ Node.js 未安装，请先安装 Node.js >= 18.17.0"
    exit 1
fi

# 检查pnpm是否安装
if ! command -v pnpm &> /dev/null; then
    echo "⚠️  pnpm 未安装，正在安装..."
    npm install -g pnpm
fi

echo "✅ 环境检查通过"
echo ""

# 询问用户要启动哪个服务
echo "请选择要启动的服务："
echo "1) 客户端H5 (端口: 3000)"
echo "2) 管理端PC (端口: 3001)"
echo "3) 同时启动两个服务"
read -p "请输入选项 (1/2/3): " choice

case $choice in
    1)
        echo ""
        echo "🚀 正在启动客户端H5..."
        cd client-h5
        
        # 检查是否已安装依赖
        if [ ! -d "node_modules" ]; then
            echo "📦 正在安装依赖..."
            pnpm install
        fi
        
        # 检查环境变量文件
        if [ ! -f ".env.local" ]; then
            echo "⚙️  正在创建环境变量文件..."
            cp .env.example .env.local
            echo "⚠️  请编辑 client-h5/.env.local 文件配置环境变量"
        fi
        
        echo "✨ 启动开发服务器..."
        pnpm dev
        ;;
    
    2)
        echo ""
        echo "🚀 正在启动管理端PC..."
        cd admin-pc
        
        # 检查是否已安装依赖
        if [ ! -d "node_modules" ]; then
            echo "📦 正在安装依赖..."
            pnpm install
        fi
        
        # 检查环境变量文件
        if [ ! -f ".env.local" ]; then
            echo "⚙️  正在创建环境变量文件..."
            cp .env.example .env.local
            echo "⚠️  请编辑 admin-pc/.env.local 文件配置环境变量"
        fi
        
        echo "✨ 启动开发服务器..."
        pnpm dev
        ;;
    
    3)
        echo ""
        echo "🚀 正在启动所有服务..."
        
        # 安装客户端H5依赖
        echo "📦 安装客户端H5依赖..."
        cd client-h5
        if [ ! -d "node_modules" ]; then
            pnpm install
        fi
        if [ ! -f ".env.local" ]; then
            cp .env.example .env.local
        fi
        cd ..
        
        # 安装管理端PC依赖
        echo "📦 安装管理端PC依赖..."
        cd admin-pc
        if [ ! -d "node_modules" ]; then
            pnpm install
        fi
        if [ ! -f ".env.local" ]; then
            cp .env.example .env.local
        fi
        cd ..
        
        echo ""
        echo "✨ 启动服务..."
        echo "  - 客户端H5: http://localhost:3000"
        echo "  - 管理端PC: http://localhost:3000"
        echo ""
        
        # 使用并发方式启动（需要安装concurrently）
        if ! command -v concurrently &> /dev/null; then
            echo "正在安装 concurrently..."
            npm install -g concurrently
        fi
        
        concurrently \
            -n "CLIENT,ADMIN" \
            -c "cyan,green" \
            "cd client-h5 && pnpm dev" \
            "cd admin-pc && pnpm dev"
        ;;
    
    *)
        echo "❌ 无效的选项"
        exit 1
        ;;
esac
