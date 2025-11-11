#!/bin/bash

# ====================================================================
# 数据库一键部署脚本
# 用法: ./deploy.sh [dev|test|prod]
# ====================================================================

set -e  # 遇到错误立即退出

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 配置
DB_NAME="employment_system"
DB_HOST="localhost"
DB_PORT="3306"

# 打印带颜色的消息
print_info() {
    echo -e "${GREEN}[INFO]${NC} $1"
}

print_warn() {
    echo -e "${YELLOW}[WARN]${NC} $1"
}

print_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# 检查MySQL是否安装
check_mysql() {
    if ! command -v mysql &> /dev/null; then
        print_error "MySQL未安装，请先安装MySQL 8.0+"
        exit 1
    fi
    
    print_info "MySQL已安装: $(mysql --version)"
}

# 获取数据库凭证
get_credentials() {
    echo ""
    print_info "请输入MySQL数据库信息:"
    
    read -p "数据库主机 [localhost]: " input_host
    DB_HOST=${input_host:-localhost}
    
    read -p "数据库端口 [3306]: " input_port
    DB_PORT=${input_port:-3306}
    
    read -p "数据库用户名 [root]: " input_user
    DB_USER=${input_user:-root}
    
    read -sp "数据库密码: " DB_PASSWORD
    echo ""
}

# 测试数据库连接
test_connection() {
    print_info "测试数据库连接..."
    
    if mysql -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" -p"$DB_PASSWORD" -e "SELECT 1" &> /dev/null; then
        print_info "数据库连接成功"
    else
        print_error "数据库连接失败，请检查凭证"
        exit 1
    fi
}

# 创建数据库
create_database() {
    print_info "创建数据库..."
    
    mysql -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" -p"$DB_PASSWORD" < 00_create_database.sql
    
    if [ $? -eq 0 ]; then
        print_info "数据库创建成功"
    else
        print_error "数据库创建失败"
        exit 1
    fi
}

# 创建表结构
create_tables() {
    print_info "创建表结构..."
    
    mysql -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" < 01_create_tables.sql
    
    if [ $? -eq 0 ]; then
        print_info "表结构创建成功"
    else
        print_error "表结构创建失败"
        exit 1
    fi
}

# 创建索引
create_indexes() {
    print_info "创建索引..."
    
    mysql -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" < 02_create_indexes.sql
    
    if [ $? -eq 0 ]; then
        print_info "索引创建成功"
    else
        print_error "索引创建失败"
        exit 1
    fi
}

# 初始化数据
init_data() {
    print_info "初始化数据..."
    
    mysql -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" < 03_init_data.sql
    
    if [ $? -eq 0 ]; then
        print_info "数据初始化成功"
    else
        print_error "数据初始化失败"
        exit 1
    fi
}

# 验证部署
verify_deployment() {
    print_info "验证部署..."
    
    table_count=$(mysql -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" -sN -e "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = '$DB_NAME'")
    
    print_info "已创建表数量: $table_count"
    
    if [ "$table_count" -eq 24 ]; then
        print_info "部署验证成功！"
    else
        print_warn "预期24张表，实际创建了$table_count张表"
    fi
}

# 显示默认账号
show_accounts() {
    echo ""
    print_info "========================================"
    print_info "默认账号信息"
    print_info "========================================"
    echo ""
    
    print_info "管理员账号:"
    echo "  用户名: admin"
    echo "  密码: Admin@123456"
    echo "  角色: 超级管理员"
    echo ""
    
    print_info "测试企业账号:"
    echo "  税号: 91310115MA1K3B0B3G"
    echo "  密码: Password@123"
    echo "  企业: 示例科技有限公司"
    echo ""
    
    print_info "测试工人账号:"
    echo "  手机号: 13800138100"
    echo "  密码: Password@123"
    echo "  姓名: 赵六"
    echo ""
    
    print_warn "生产环境请务必修改默认密码！"
    echo ""
}

# 创建备份目录
create_backup_dir() {
    if [ ! -d "backup" ]; then
        mkdir -p backup
        print_info "备份目录创建成功: backup/"
    fi
}

# 备份数据库
backup_database() {
    if [ "$1" == "prod" ]; then
        print_warn "检测到生产环境部署，是否需要先备份现有数据库？"
        read -p "是否备份 (y/n): " backup_choice
        
        if [ "$backup_choice" == "y" ] || [ "$backup_choice" == "Y" ]; then
            create_backup_dir
            
            backup_file="backup/${DB_NAME}_$(date +%Y%m%d_%H%M%S).sql"
            print_info "开始备份到: $backup_file"
            
            mysqldump -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" -p"$DB_PASSWORD" \
                --single-transaction \
                --routines \
                --triggers \
                "$DB_NAME" > "$backup_file"
            
            if [ $? -eq 0 ]; then
                print_info "备份成功"
            else
                print_error "备份失败"
                exit 1
            fi
        fi
    fi
}

# 主函数
main() {
    clear
    echo "======================================================================"
    echo "              用工薪酬系统 - 数据库部署脚本"
    echo "======================================================================"
    echo ""
    
    # 获取环境参数
    ENV=${1:-dev}
    
    print_info "部署环境: $ENV"
    echo ""
    
    # 生产环境警告
    if [ "$ENV" == "prod" ]; then
        print_warn "警告：您正在部署到生产环境！"
        read -p "是否继续？ (yes/no): " confirm
        
        if [ "$confirm" != "yes" ]; then
            print_info "部署已取消"
            exit 0
        fi
    fi
    
    # 执行部署步骤
    check_mysql
    get_credentials
    test_connection
    backup_database "$ENV"
    
    echo ""
    print_info "开始部署数据库..."
    echo ""
    
    create_database
    create_tables
    create_indexes
    
    # 开发和测试环境初始化测试数据
    if [ "$ENV" != "prod" ]; then
        init_data
    else
        print_warn "生产环境跳过测试数据初始化"
    fi
    
    verify_deployment
    
    echo ""
    print_info "======================================================================"
    print_info "数据库部署完成！"
    print_info "======================================================================"
    
    if [ "$ENV" != "prod" ]; then
        show_accounts
    fi
    
    print_info "数据库: $DB_NAME"
    print_info "主机: $DB_HOST:$DB_PORT"
    print_info "部署时间: $(date '+%Y-%m-%d %H:%M:%S')"
    echo ""
    
    print_info "后续步骤:"
    echo "  1. 配置应用程序的数据库连接"
    echo "  2. 启动应用程序"
    echo "  3. 访问系统进行测试"
    echo ""
}

# 执行主函数
main "$@"
