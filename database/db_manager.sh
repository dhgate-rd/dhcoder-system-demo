#!/bin/bash

# ====================================================================
# 数据库管理工具
# 提供备份、恢复、优化等常用功能
# 用法: ./db_manager.sh
# ====================================================================

set -e

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# 配置
DB_NAME="employment_system"
DB_HOST="localhost"
DB_PORT="3306"
BACKUP_DIR="backup"

# 打印函数
print_info() { echo -e "${GREEN}[INFO]${NC} $1"; }
print_warn() { echo -e "${YELLOW}[WARN]${NC} $1"; }
print_error() { echo -e "${RED}[ERROR]${NC} $1"; }
print_blue() { echo -e "${BLUE}$1${NC}"; }

# 显示菜单
show_menu() {
    clear
    echo "======================================================================"
    echo "              用工薪酬系统 - 数据库管理工具"
    echo "======================================================================"
    echo ""
    print_blue "1. 备份数据库"
    print_blue "2. 恢复数据库"
    print_blue "3. 优化数据库"
    print_blue "4. 查看表状态"
    print_blue "5. 查看数据库大小"
    print_blue "6. 导出数据字典"
    print_blue "7. 执行SQL文件"
    print_blue "8. 清理旧备份"
    print_blue "9. 查看慢查询"
    print_blue "0. 退出"
    echo ""
    echo "======================================================================"
}

# 获取数据库凭证
get_credentials() {
    if [ -z "$DB_USER" ]; then
        read -p "数据库用户名 [root]: " input_user
        DB_USER=${input_user:-root}
        
        read -sp "数据库密码: " DB_PASSWORD
        echo ""
    fi
}

# 备份数据库
backup_database() {
    print_info "开始备份数据库..."
    
    # 创建备份目录
    mkdir -p "$BACKUP_DIR"
    
    # 备份文件名
    backup_file="$BACKUP_DIR/${DB_NAME}_$(date +%Y%m%d_%H%M%S).sql"
    
    # 执行备份
    mysqldump -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" -p"$DB_PASSWORD" \
        --single-transaction \
        --routines \
        --triggers \
        --events \
        "$DB_NAME" > "$backup_file"
    
    if [ $? -eq 0 ]; then
        # 压缩备份文件
        gzip "$backup_file"
        print_info "备份成功: ${backup_file}.gz"
        
        # 显示文件大小
        size=$(du -h "${backup_file}.gz" | cut -f1)
        print_info "文件大小: $size"
    else
        print_error "备份失败"
    fi
}

# 恢复数据库
restore_database() {
    print_info "可用备份文件:"
    echo ""
    
    # 列出备份文件
    if [ -d "$BACKUP_DIR" ]; then
        ls -lh "$BACKUP_DIR"/*.sql.gz 2>/dev/null || print_warn "没有找到备份文件"
    else
        print_warn "备份目录不存在"
        return
    fi
    
    echo ""
    read -p "请输入要恢复的备份文件名: " backup_file
    
    if [ ! -f "$backup_file" ]; then
        print_error "文件不存在: $backup_file"
        return
    fi
    
    # 确认操作
    print_warn "警告: 恢复操作将覆盖当前数据库！"
    read -p "是否继续？ (yes/no): " confirm
    
    if [ "$confirm" != "yes" ]; then
        print_info "操作已取消"
        return
    fi
    
    print_info "开始恢复数据库..."
    
    # 解压并恢复
    gunzip -c "$backup_file" | mysql -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" -p"$DB_PASSWORD" "$DB_NAME"
    
    if [ $? -eq 0 ]; then
        print_info "恢复成功"
    else
        print_error "恢复失败"
    fi
}

# 优化数据库
optimize_database() {
    print_info "开始优化数据库..."
    
    # 获取所有表
    tables=$(mysql -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" -sN -e "SHOW TABLES")
    
    for table in $tables; do
        print_info "优化表: $table"
        mysql -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" -e "OPTIMIZE TABLE $table"
    done
    
    print_info "优化完成"
}

# 查看表状态
show_table_status() {
    print_info "数据库表状态:"
    echo ""
    
    mysql -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" -e "
        SELECT 
            table_name AS '表名',
            table_rows AS '行数',
            ROUND(((data_length + index_length) / 1024 / 1024), 2) AS '大小(MB)',
            ROUND((data_free / 1024 / 1024), 2) AS '碎片(MB)'
        FROM information_schema.TABLES
        WHERE table_schema = '$DB_NAME'
        ORDER BY (data_length + index_length) DESC;
    "
}

# 查看数据库大小
show_database_size() {
    print_info "数据库大小统计:"
    echo ""
    
    mysql -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" -p"$DB_PASSWORD" -e "
        SELECT 
            table_schema AS '数据库',
            ROUND(SUM(data_length + index_length) / 1024 / 1024, 2) AS '总大小(MB)',
            ROUND(SUM(data_length) / 1024 / 1024, 2) AS '数据大小(MB)',
            ROUND(SUM(index_length) / 1024 / 1024, 2) AS '索引大小(MB)',
            ROUND(SUM(data_free) / 1024 / 1024, 2) AS '碎片大小(MB)'
        FROM information_schema.TABLES
        WHERE table_schema = '$DB_NAME'
        GROUP BY table_schema;
    "
}

# 导出数据字典
export_data_dictionary() {
    print_info "导出数据字典..."
    
    output_file="data_dictionary_$(date +%Y%m%d_%H%M%S).csv"
    
    mysql -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" -e "
        SELECT 
            table_name AS '表名',
            column_name AS '字段名',
            column_type AS '数据类型',
            is_nullable AS '允许空',
            column_key AS '键',
            column_default AS '默认值',
            column_comment AS '备注'
        FROM information_schema.columns
        WHERE table_schema = '$DB_NAME'
        ORDER BY table_name, ordinal_position;
    " > "$output_file"
    
    if [ $? -eq 0 ]; then
        print_info "导出成功: $output_file"
    else
        print_error "导出失败"
    fi
}

# 执行SQL文件
execute_sql_file() {
    read -p "请输入SQL文件路径: " sql_file
    
    if [ ! -f "$sql_file" ]; then
        print_error "文件不存在: $sql_file"
        return
    fi
    
    print_info "执行SQL文件: $sql_file"
    
    mysql -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" -p"$DB_PASSWORD" "$DB_NAME" < "$sql_file"
    
    if [ $? -eq 0 ]; then
        print_info "执行成功"
    else
        print_error "执行失败"
    fi
}

# 清理旧备份
clean_old_backups() {
    if [ ! -d "$BACKUP_DIR" ]; then
        print_warn "备份目录不存在"
        return
    fi
    
    read -p "保留最近几天的备份 [7]: " days
    days=${days:-7}
    
    print_info "删除${days}天前的备份文件..."
    
    find "$BACKUP_DIR" -name "*.sql.gz" -mtime +"$days" -delete
    
    print_info "清理完成"
    
    # 显示剩余备份
    remaining=$(ls -1 "$BACKUP_DIR"/*.sql.gz 2>/dev/null | wc -l)
    print_info "剩余备份文件数: $remaining"
}

# 查看慢查询
show_slow_queries() {
    print_info "最近的慢查询:"
    echo ""
    
    # 检查慢查询日志是否开启
    slow_log=$(mysql -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" -p"$DB_PASSWORD" -sN -e "SHOW VARIABLES LIKE 'slow_query_log'" | awk '{print $2}')
    
    if [ "$slow_log" != "ON" ]; then
        print_warn "慢查询日志未开启"
        echo ""
        print_info "开启慢查询日志:"
        echo "SET GLOBAL slow_query_log = 'ON';"
        echo "SET GLOBAL long_query_time = 1;"
        return
    fi
    
    # 获取慢查询日志文件路径
    slow_log_file=$(mysql -h"$DB_HOST" -P"$DB_PORT" -u"$DB_USER" -p"$DB_PASSWORD" -sN -e "SHOW VARIABLES LIKE 'slow_query_log_file'" | awk '{print $2}')
    
    if [ -f "$slow_log_file" ]; then
        tail -n 50 "$slow_log_file"
    else
        print_warn "慢查询日志文件不存在: $slow_log_file"
    fi
}

# 主循环
main() {
    get_credentials
    
    while true; do
        show_menu
        read -p "请选择操作 [0-9]: " choice
        
        case $choice in
            1)
                backup_database
                ;;
            2)
                restore_database
                ;;
            3)
                optimize_database
                ;;
            4)
                show_table_status
                ;;
            5)
                show_database_size
                ;;
            6)
                export_data_dictionary
                ;;
            7)
                execute_sql_file
                ;;
            8)
                clean_old_backups
                ;;
            9)
                show_slow_queries
                ;;
            0)
                print_info "退出程序"
                exit 0
                ;;
            *)
                print_error "无效的选择"
                ;;
        esac
        
        echo ""
        read -p "按Enter键继续..."
    done
}

# 执行主函数
main
