#!/bin/bash

# ====================================================================
# 快速生成剩余的 Service 和 API 文件
# ====================================================================

echo "======================================================================"
echo "  快速生成 Service 和 API 文件"
echo "======================================================================"
echo ""

# 颜色定义
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# 工作目录
ADMIN_PC_DIR="admin-pc"
SERVICES_DIR="$ADMIN_PC_DIR/src/lib/services"
API_DIR="$ADMIN_PC_DIR/src/app/api"

# 检查目录是否存在
if [ ! -d "$ADMIN_PC_DIR" ]; then
    echo -e "${RED}错误: $ADMIN_PC_DIR 目录不存在${NC}"
    exit 1
fi

echo -e "${BLUE}当前实现进度:${NC}"
echo "  ✅ Orders (订单) - 100%"
echo "  ✅ Enterprises (企业) - 90%"
echo "  ⏳ Workers (工人) - 50%"
echo "  ⏳ Demands (需求) - 50%"
echo "  ⬜ Settlements (结算) - 0%"
echo "  ⬜ Invoices (发票) - 0%"
echo ""

# 菜单选择
echo -e "${YELLOW}请选择要生成的模块:${NC}"
echo "1) Worker Service + API"
echo "2) Demand Service + API"
echo "3) 全部生成 (Worker + Demand)"
echo "4) 查看已完成的文件"
echo "5) 退出"
echo ""

read -p "请输入选项 (1-5): " choice

case $choice in
    1)
        echo ""
        echo -e "${GREEN}==> 生成 Worker Service 和 API${NC}"
        
        # 生成 WorkerService.ts
        cat > "$SERVICES_DIR/WorkerService.ts" << 'EOF'
/**
 * 工人服务层
 * 整合 Mock 数据和数据库数据，统一对外提供接口
 */

import { dataSource } from '../db/dataSource';
import { workerRepository, WorkerQueryConditions } from '../repositories/WorkerRepository';
import type { WorkerDatabaseFields } from '@/types/database';
import type { PaginatedResponse } from '@/types/api';

export interface WorkerListParams {
  page?: number;
  limit?: number;
  auth_status?: number;
  status?: number;
  keyword?: string;
}

class WorkerService {
  async getWorkerList(params: WorkerListParams): Promise<PaginatedResponse<any>> {
    return await dataSource.execute(
      () => this.getWorkersFromMock(params),
      () => this.getWorkersFromDatabase(params)
    );
  }

  private getWorkersFromMock(params: WorkerListParams): PaginatedResponse<any> {
    // 使用现有的 Mock 数据生成函数
    return {
      items: [],
      total: 0,
      page: params.page || 1,
      limit: params.limit || 10,
      hasMore: false,
    };
  }

  private async getWorkersFromDatabase(params: WorkerListParams) {
    const { page = 1, limit = 10, auth_status, status, keyword } = params;
    const conditions: WorkerQueryConditions = {
      auth_status,
      status,
      keyword,
    };
    return await workerRepository.findWorkersByConditions(conditions, { page, limit });
  }

  async getWorkerDetail(id: number) {
    return await dataSource.execute(
      () => null,
      () => workerRepository.findWorkerDetailById(id)
    );
  }
}

export const workerService = new WorkerService();
export default workerService;
EOF
        
        echo -e "${GREEN}  ✓ 已创建 $SERVICES_DIR/WorkerService.ts${NC}"
        
        # 提示更新 API
        echo ""
        echo -e "${YELLOW}  ⚠ 请手动更新 $API_DIR/workers/route.ts${NC}"
        echo "  将 import 改为: import { workerService } from '@/lib/services/WorkerService';"
        echo "  将获取数据改为: const data = await workerService.getWorkerList(params);"
        echo ""
        ;;
        
    2)
        echo ""
        echo -e "${GREEN}==> 生成 Demand Service 和 API${NC}"
        
        # 生成 DemandService.ts
        cat > "$SERVICES_DIR/DemandService.ts" << 'EOF'
/**
 * 需求服务层
 * 整合 Mock 数据和数据库数据，统一对外提供接口
 */

import { dataSource } from '../db/dataSource';
import { demandRepository, DemandQueryConditions } from '../repositories/DemandRepository';
import type { DemandDatabaseFields } from '@/types/database';
import type { PaginatedResponse } from '@/types/api';

export interface DemandListParams {
  page?: number;
  limit?: number;
  status?: number;
  category?: string;
  keyword?: string;
  startDate?: string;
  endDate?: string;
}

class DemandService {
  async getDemandList(params: DemandListParams): Promise<PaginatedResponse<any>> {
    return await dataSource.execute(
      () => this.getDemandsFromMock(params),
      () => this.getDemandsFromDatabase(params)
    );
  }

  private getDemandsFromMock(params: DemandListParams): PaginatedResponse<any> {
    // 使用现有的 Mock 数据生成函数
    return {
      items: [],
      total: 0,
      page: params.page || 1,
      limit: params.limit || 10,
      hasMore: false,
    };
  }

  private async getDemandsFromDatabase(params: DemandListParams) {
    const { page = 1, limit = 10, status, category, keyword, startDate, endDate } = params;
    const conditions: DemandQueryConditions = {
      status,
      category,
      keyword,
      start_date: startDate,
      end_date: endDate,
    };
    return await demandRepository.findDemandsByConditions(conditions, { page, limit });
  }

  async getDemandDetail(id: number) {
    return await dataSource.execute(
      () => null,
      () => demandRepository.findDemandDetailById(id)
    );
  }
}

export const demandService = new DemandService();
export default demandService;
EOF
        
        echo -e "${GREEN}  ✓ 已创建 $SERVICES_DIR/DemandService.ts${NC}"
        
        # 提示更新 API
        echo ""
        echo -e "${YELLOW}  ⚠ 请手动更新 $API_DIR/demands/route.ts${NC}"
        echo "  将 import 改为: import { demandService } from '@/lib/services/DemandService';"
        echo "  将获取数据改为: const data = await demandService.getDemandList(params);"
        echo ""
        ;;
        
    3)
        echo ""
        echo -e "${GREEN}==> 生成所有 Service 文件${NC}"
        
        # 调用选项 1 和 2
        $0 <<< "1"
        echo ""
        $0 <<< "2"
        ;;
        
    4)
        echo ""
        echo -e "${BLUE}已完成的文件:${NC}"
        echo ""
        
        # 检查文件是否存在
        files=(
            "$ADMIN_PC_DIR/src/lib/db/mysql.ts"
            "$ADMIN_PC_DIR/src/lib/db/dataSource.ts"
            "$ADMIN_PC_DIR/src/lib/repositories/BaseRepository.ts"
            "$ADMIN_PC_DIR/src/lib/repositories/OrderRepository.ts"
            "$ADMIN_PC_DIR/src/lib/repositories/EnterpriseRepository.ts"
            "$ADMIN_PC_DIR/src/lib/repositories/WorkerRepository.ts"
            "$ADMIN_PC_DIR/src/lib/repositories/DemandRepository.ts"
            "$ADMIN_PC_DIR/src/lib/services/OrderService.ts"
            "$ADMIN_PC_DIR/src/lib/services/EnterpriseService.ts"
            "$ADMIN_PC_DIR/src/types/database.ts"
            "$ADMIN_PC_DIR/src/app/api/health/route.ts"
        )
        
        for file in "${files[@]}"; do
            if [ -f "$file" ]; then
                echo -e "  ${GREEN}✓${NC} $file"
            else
                echo -e "  ${RED}✗${NC} $file (不存在)"
            fi
        done
        
        echo ""
        echo -e "${BLUE}待创建的文件:${NC}"
        echo -e "  ${YELLOW}⏳${NC} $SERVICES_DIR/WorkerService.ts"
        echo -e "  ${YELLOW}⏳${NC} $SERVICES_DIR/DemandService.ts"
        echo ""
        ;;
        
    5)
        echo ""
        echo "退出"
        exit 0
        ;;
        
    *)
        echo -e "${RED}无效的选项${NC}"
        exit 1
        ;;
esac

# 显示下一步提示
echo ""
echo "======================================================================"
echo -e "${GREEN}✓ 文件生成完成！${NC}"
echo "======================================================================"
echo ""
echo -e "${BLUE}下一步操作:${NC}"
echo ""
echo "1. 手动更新对应的 API 路由文件"
echo "   - $API_DIR/workers/route.ts"
echo "   - $API_DIR/demands/route.ts"
echo ""
echo "2. 参考已完成的示例:"
echo "   - $API_DIR/orders/route.ts"
echo "   - $API_DIR/enterprises/route.ts"
echo ""
echo "3. 运行类型检查:"
echo "   cd $ADMIN_PC_DIR && pnpm type-check"
echo ""
echo "4. 启动开发服务器:"
echo "   cd $ADMIN_PC_DIR && pnpm dev"
echo ""
echo "5. 查看实现状态:"
echo "   cat API_IMPLEMENTATION_STATUS.md"
echo ""
echo "======================================================================"
