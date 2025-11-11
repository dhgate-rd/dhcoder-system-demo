#!/bin/bash

# ====================================================================
# 测试所有 API 接口
# ====================================================================

echo "======================================================================"
echo "  用工薪酬系统 - API 接口测试"
echo "======================================================================"
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# API 基础 URL
BASE_URL="${API_URL:-http://localhost:3001}"
API_BASE="$BASE_URL/api"

# 测试计数器
TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

# 测试函数
test_api() {
    local name="$1"
    local url="$2"
    local method="${3:-GET}"
    local data="$4"
    
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    
    echo -n "测试 $name ... "
    
    if [ "$method" = "POST" ]; then
        response=$(curl -s -w "\n%{http_code}" -X POST "$url" \
            -H "Content-Type: application/json" \
            -d "$data")
    else
        response=$(curl -s -w "\n%{http_code}" "$url")
    fi
    
    http_code=$(echo "$response" | tail -n 1)
    body=$(echo "$response" | head -n -1)
    
    if [ "$http_code" = "200" ]; then
        # 检查返回的 code 字段
        api_code=$(echo "$body" | grep -o '"code":[0-9]*' | head -1 | cut -d':' -f2)
        
        if [ "$api_code" = "0" ] || [ "$api_code" = "200" ]; then
            echo -e "${GREEN}✓ 通过${NC}"
            PASSED_TESTS=$((PASSED_TESTS + 1))
        else
            echo -e "${RED}✗ 失败 (API错误码: $api_code)${NC}"
            FAILED_TESTS=$((FAILED_TESTS + 1))
        fi
    else
        echo -e "${RED}✗ 失败 (HTTP $http_code)${NC}"
        FAILED_TESTS=$((FAILED_TESTS + 1))
    fi
}

echo -e "${BLUE}开始测试 API 接口...${NC}"
echo ""

# 1. 健康检查
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "1. 系统健康检查"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
test_api "健康检查" "$API_BASE/health"
echo ""

# 2. 认证模块
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "2. 认证模块"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
test_api "管理员登录" "$API_BASE/auth/login" "POST" '{"account":"admin","password":"123456"}'
echo ""

# 3. 订单模块
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "3. 订单模块"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
test_api "订单列表" "$API_BASE/orders?page=1&limit=10"
test_api "订单统计" "$API_BASE/orders/statistics"
echo ""

# 4. 企业模块
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "4. 企业模块"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
test_api "企业列表" "$API_BASE/enterprises?page=1&limit=10"
test_api "企业列表(筛选)" "$API_BASE/enterprises?page=1&limit=10&status=1"
echo ""

# 5. 工人模块
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "5. 工人模块"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
test_api "工人列表" "$API_BASE/workers?page=1&limit=10"
test_api "工人列表(已认证)" "$API_BASE/workers?page=1&limit=10&authStatus=2"
echo ""

# 6. 需求模块
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "6. 需求模块"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
test_api "需求列表" "$API_BASE/demands?page=1&limit=10"
test_api "需求列表(筛选)" "$API_BASE/demands?page=1&limit=10&status=1&category=搬运"
echo ""

# 7. 结算模块
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "7. 结算模块"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
test_api "结算列表" "$API_BASE/settlements?page=1&limit=10"
test_api "结算列表(筛选)" "$API_BASE/settlements?page=1&limit=10&status=2"
echo ""

# 8. 发票模块
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "8. 发票模块"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
test_api "发票列表" "$API_BASE/invoices?page=1&limit=10"
test_api "发票列表(筛选)" "$API_BASE/invoices?page=1&limit=10&status=2"
echo ""

# 9. 统计模块
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "9. 统计模块"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
test_api "仪表盘统计" "$API_BASE/statistics/dashboard"
test_api "需求统计" "$API_BASE/statistics/demands"
echo ""

# 10. 报表模块
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "10. 报表模块"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
test_api "工人薪酬报表" "$API_BASE/reports/worker-salary?month=2024-07"
echo ""

# 显示测试结果
echo "======================================================================"
echo -e "${BLUE}测试结果汇总${NC}"
echo "======================================================================"
echo ""
echo "总测试数: $TOTAL_TESTS"
echo -e "通过: ${GREEN}$PASSED_TESTS${NC}"
echo -e "失败: ${RED}$FAILED_TESTS${NC}"
echo ""

if [ $FAILED_TESTS -eq 0 ]; then
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${GREEN}✓ 所有测试通过！${NC}"
    echo -e "${GREEN}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo "🎉 API 数据库连接服务工作正常！"
    echo ""
    echo "数据源状态:"
    curl -s "$API_BASE/health" | grep -o '"type":"[^"]*"' | cut -d'"' -f4
    echo ""
    exit 0
else
    echo -e "${RED}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo -e "${RED}✗ 有 $FAILED_TESTS 个测试失败${NC}"
    echo -e "${RED}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
    echo ""
    echo "请检查:"
    echo "1. 开发服务器是否正常运行"
    echo "2. 端口 3001 是否可访问"
    echo "3. 查看控制台日志了解详情"
    echo ""
    exit 1
fi
