#!/bin/bash

# ====================================================================
# MySQL 数据库连接服务 - 安装脚本
# ====================================================================

echo "======================================================================"
echo "  用工薪酬系统 - MySQL 数据库连接服务安装"
echo "======================================================================"
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 检查 pnpm 是否安装
check_pnpm() {
    if ! command -v pnpm &> /dev/null; then
        echo -e "${RED}✗ pnpm 未安装${NC}"
        echo "请先安装 pnpm: npm install -g pnpm"
        exit 1
    fi
    echo -e "${GREEN}✓ pnpm 已安装${NC}"
}

# 检查 MySQL 是否安装
check_mysql() {
    if ! command -v mysql &> /dev/null; then
        echo -e "${YELLOW}⚠ MySQL 客户端未安装，跳过数据库检查${NC}"
        return 1
    fi
    echo -e "${GREEN}✓ MySQL 客户端已安装${NC}"
    return 0
}

# 安装依赖
install_dependencies() {
    echo ""
    echo "======================================================================"
    echo "  1. 安装依赖"
    echo "======================================================================"
    
    # 管理端
    echo ""
    echo "安装管理端依赖..."
    cd admin-pc
    if pnpm add mysql2; then
        echo -e "${GREEN}✓ 管理端依赖安装成功${NC}"
    else
        echo -e "${RED}✗ 管理端依赖安装失败${NC}"
        exit 1
    fi
    cd ..
    
    # 客户端
    echo ""
    echo "安装客户端依赖..."
    cd client-h5
    if pnpm add mysql2; then
        echo -e "${GREEN}✓ 客户端依赖安装成功${NC}"
    else
        echo -e "${RED}✗ 客户端依赖安装失败${NC}"
        exit 1
    fi
    cd ..
}

# 配置环境变量
configure_env() {
    echo ""
    echo "======================================================================"
    echo "  2. 配置环境变量"
    echo "======================================================================"
    
    # 管理端
    echo ""
    echo "配置管理端环境变量..."
    if [ ! -f "admin-pc/.env.local" ]; then
        cp admin-pc/.env.example admin-pc/.env.local
        echo -e "${GREEN}✓ 已创建 admin-pc/.env.local${NC}"
        echo -e "${YELLOW}⚠ 请编辑 admin-pc/.env.local 配置数据库连接信息${NC}"
    else
        echo -e "${YELLOW}⚠ admin-pc/.env.local 已存在，跳过${NC}"
    fi
    
    # 客户端
    echo ""
    echo "配置客户端环境变量..."
    if [ ! -f "client-h5/.env.local" ]; then
        if [ -f "client-h5/.env.example" ]; then
            cp client-h5/.env.example client-h5/.env.local
            echo -e "${GREEN}✓ 已创建 client-h5/.env.local${NC}"
            echo -e "${YELLOW}⚠ 请编辑 client-h5/.env.local 配置数据库连接信息${NC}"
        fi
    else
        echo -e "${YELLOW}⚠ client-h5/.env.local 已存在，跳过${NC}"
    fi
}

# 初始化数据库
init_database() {
    echo ""
    echo "======================================================================"
    echo "  3. 初始化数据库（可选）"
    echo "======================================================================"
    echo ""
    
    if ! check_mysql; then
        echo -e "${YELLOW}跳过数据库初始化${NC}"
        return
    fi
    
    read -p "是否要初始化数据库？(y/N) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "跳过数据库初始化"
        return
    fi
    
    echo ""
    read -p "请输入 MySQL root 密码: " -s DB_PASSWORD
    echo ""
    
    if [ -d "database" ]; then
        cd database
        
        echo "创建数据库..."
        if mysql -u root -p"$DB_PASSWORD" < 00_create_database.sql 2>/dev/null; then
            echo -e "${GREEN}✓ 数据库创建成功${NC}"
        else
            echo -e "${RED}✗ 数据库创建失败${NC}"
        fi
        
        echo "创建表结构..."
        if mysql -u root -p"$DB_PASSWORD" < 01_create_tables.sql 2>/dev/null; then
            echo -e "${GREEN}✓ 表结构创建成功${NC}"
        else
            echo -e "${RED}✗ 表结构创建失败${NC}"
        fi
        
        echo "创建索引..."
        if mysql -u root -p"$DB_PASSWORD" < 02_create_indexes.sql 2>/dev/null; then
            echo -e "${GREEN}✓ 索引创建成功${NC}"
        else
            echo -e "${RED}✗ 索引创建失败${NC}"
        fi
        
        echo "初始化数据..."
        if mysql -u root -p"$DB_PASSWORD" < 03_init_data.sql 2>/dev/null; then
            echo -e "${GREEN}✓ 数据初始化成功${NC}"
        else
            echo -e "${RED}✗ 数据初始化失败${NC}"
        fi
        
        cd ..
    else
        echo -e "${RED}✗ database 目录不存在${NC}"
    fi
}

# 验证安装
verify_installation() {
    echo ""
    echo "======================================================================"
    echo "  4. 验证安装"
    echo "======================================================================"
    echo ""
    
    # 检查文件是否存在
    files_to_check=(
        "admin-pc/src/lib/db/mysql.ts"
        "admin-pc/src/lib/db/dataSource.ts"
        "admin-pc/src/lib/repositories/BaseRepository.ts"
        "admin-pc/src/lib/repositories/OrderRepository.ts"
        "admin-pc/src/lib/services/OrderService.ts"
        "admin-pc/src/app/api/health/route.ts"
    )
    
    all_exists=true
    for file in "${files_to_check[@]}"; do
        if [ -f "$file" ]; then
            echo -e "${GREEN}✓ $file${NC}"
        else
            echo -e "${RED}✗ $file 不存在${NC}"
            all_exists=false
        fi
    done
    
    if [ "$all_exists" = true ]; then
        echo ""
        echo -e "${GREEN}✓ 所有必需文件已就绪${NC}"
    else
        echo ""
        echo -e "${RED}✗ 部分文件缺失，请检查${NC}"
    fi
}

# 显示下一步
show_next_steps() {
    echo ""
    echo "======================================================================"
    echo "  🎉 安装完成！"
    echo "======================================================================"
    echo ""
    echo "下一步操作："
    echo ""
    echo "1. 配置数据库连接信息："
    echo "   编辑 admin-pc/.env.local"
    echo "   编辑 client-h5/.env.local"
    echo ""
    echo "2. 选择数据源模式："
    echo "   开发模式（Mock 数据）："
    echo "     DATA_SOURCE=mock"
    echo ""
    echo "   数据库模式："
    echo "     DATA_SOURCE=database"
    echo ""
    echo "3. 启动项目："
    echo "   cd admin-pc && pnpm dev    # 管理端"
    echo "   cd client-h5 && pnpm dev   # 客户端"
    echo ""
    echo "4. 验证服务："
    echo "   访问 http://localhost:3001/api/health"
    echo ""
    echo "5. 查看文档："
    echo "   DATABASE_SETUP_GUIDE.md"
    echo "   admin-pc/src/lib/db/README.md"
    echo ""
    echo "======================================================================"
}

# 主流程
main() {
    check_pnpm
    install_dependencies
    configure_env
    init_database
    verify_installation
    show_next_steps
}

# 运行主流程
main
