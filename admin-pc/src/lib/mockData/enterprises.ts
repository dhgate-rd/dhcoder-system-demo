import type { Enterprise, PaginationResponse } from '@/types';

/**
 * 企业Mock数据
 */
export const mockEnterprises: Enterprise[] = [
  {
    id: 1,
    name: '上海科技有限公司',
    taxNumber: '91310115MA1K3B0B3G',
    address: '上海市浦东新区张江高科技园区科苑路100号',
    contactPerson: '张三',
    contactPhone: '13800138001',
    status: 1, // 正常
    createdAt: '2024-01-15T09:00:00Z',
    updatedAt: '2024-01-15T09:00:00Z',
  },
  {
    id: 2,
    name: '北京建设集团有限公司',
    taxNumber: '91110108MA01234567',
    address: '北京市朝阳区建国门外大街1号',
    contactPerson: '李四',
    contactPhone: '13900139002',
    status: 1,
    createdAt: '2024-01-16T10:30:00Z',
    updatedAt: '2024-01-16T10:30:00Z',
  },
  {
    id: 3,
    name: '深圳物流服务有限公司',
    taxNumber: '91440300MA5678901X',
    address: '深圳市南山区科技园南区高新南七道10号',
    contactPerson: '王五',
    contactPhone: '13700137003',
    status: 0, // 待审核
    createdAt: '2024-02-01T08:00:00Z',
    updatedAt: '2024-02-01T08:00:00Z',
  },
  {
    id: 4,
    name: '广州餐饮管理有限公司',
    taxNumber: '91440101MA234567890',
    address: '广州市天河区天河路123号',
    contactPerson: '赵六',
    contactPhone: '13600136004',
    status: 1,
    createdAt: '2024-01-20T14:20:00Z',
    updatedAt: '2024-01-20T14:20:00Z',
  },
  {
    id: 5,
    name: '杭州电商科技有限公司',
    taxNumber: '91330108MA345678901',
    address: '杭州市余杭区文一西路998号',
    contactPerson: '孙七',
    contactPhone: '13500135005',
    status: 0, // 待审核
    createdAt: '2024-02-02T11:00:00Z',
    updatedAt: '2024-02-02T11:00:00Z',
  },
  {
    id: 6,
    name: '成都制造业有限公司',
    taxNumber: '91510100MA456789012',
    address: '成都市高新区天府大道中段1号',
    contactPerson: '周八',
    contactPhone: '13400134006',
    status: 2, // 已冻结
    createdAt: '2024-01-10T09:30:00Z',
    updatedAt: '2024-02-05T16:00:00Z',
  },
  {
    id: 7,
    name: '武汉装修工程有限公司',
    taxNumber: '91420100MA567890123',
    address: '武汉市江汉区解放大道688号',
    contactPerson: '吴九',
    contactPhone: '13300133007',
    status: 3, // 审核不通过
    createdAt: '2024-01-25T15:40:00Z',
    updatedAt: '2024-01-26T10:00:00Z',
  },
  {
    id: 8,
    name: '南京仓储物流有限公司',
    taxNumber: '91320100MA678901234',
    address: '南京市江宁区秣周东路12号',
    contactPerson: '郑十',
    contactPhone: '13200132008',
    status: 1,
    createdAt: '2024-01-18T13:15:00Z',
    updatedAt: '2024-01-18T13:15:00Z',
  },
  {
    id: 9,
    name: '西安科技园区管理有限公司',
    taxNumber: '91610100MA789012345',
    address: '西安市高新区科技路48号',
    contactPerson: '冯十一',
    contactPhone: '13100131009',
    status: 0, // 待审核
    createdAt: '2024-02-03T09:45:00Z',
    updatedAt: '2024-02-03T09:45:00Z',
  },
  {
    id: 10,
    name: '青岛海运贸易有限公司',
    taxNumber: '91370200MA890123456',
    address: '青岛市市南区香港中路100号',
    contactPerson: '陈十二',
    contactPhone: '13000130010',
    status: 1,
    createdAt: '2024-01-12T10:20:00Z',
    updatedAt: '2024-01-12T10:20:00Z',
  },
];

/**
 * 获取企业列表（支持分页和筛选）
 */
export const getEnterpriseList = (params: {
  page?: number;
  limit?: number;
  keyword?: string;
  status?: number;
}): Promise<PaginationResponse<Enterprise>> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const { page = 1, limit = 10, keyword, status } = params;

      // 筛选数据
      let filteredData = [...mockEnterprises];

      if (keyword) {
        filteredData = filteredData.filter(
          (item) =>
            item.name.includes(keyword) ||
            item.taxNumber.includes(keyword) ||
            item.contactPerson?.includes(keyword) ||
            item.contactPhone.includes(keyword)
        );
      }

      if (status !== undefined) {
        filteredData = filteredData.filter((item) => item.status === status);
      }

      // 分页
      const total = filteredData.length;
      const start = (page - 1) * limit;
      const end = start + limit;
      const items = filteredData.slice(start, end);

      resolve({
        items,
        total,
        page,
        limit,
      });
    }, 500); // 模拟网络延迟
  });
};

/**
 * 获取企业详情
 */
export const getEnterpriseDetail = (id: number): Promise<Enterprise | null> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const enterprise = mockEnterprises.find((item) => item.id === id);
      resolve(enterprise || null);
    }, 300);
  });
};

/**
 * 审核企业
 */
export const reviewEnterprise = (params: {
  id: number;
  status: 1 | 3; // 1-通过, 3-不通过
  remark?: string;
}): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const enterprise = mockEnterprises.find((item) => item.id === params.id);
      if (enterprise) {
        enterprise.status = params.status;
        enterprise.updatedAt = new Date().toISOString();
        resolve(true);
      } else {
        resolve(false);
      }
    }, 500);
  });
};

/**
 * 冻结/解冻企业
 */
export const toggleEnterpriseStatus = (params: {
  id: number;
  status: 1 | 2; // 1-正常, 2-冻结
}): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const enterprise = mockEnterprises.find((item) => item.id === params.id);
      if (enterprise) {
        enterprise.status = params.status;
        enterprise.updatedAt = new Date().toISOString();
        resolve(true);
      } else {
        resolve(false);
      }
    }, 500);
  });
};

/**
 * 更新企业信息
 */
export const updateEnterprise = (
  id: number,
  data: Partial<Enterprise>
): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const enterprise = mockEnterprises.find((item) => item.id === id);
      if (enterprise) {
        Object.assign(enterprise, data, {
          updatedAt: new Date().toISOString(),
        });
        resolve(true);
      } else {
        resolve(false);
      }
    }, 500);
  });
};

/**
 * 删除企业
 */
export const deleteEnterprise = (id: number): Promise<boolean> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const index = mockEnterprises.findIndex((item) => item.id === id);
      if (index !== -1) {
        mockEnterprises.splice(index, 1);
        resolve(true);
      } else {
        resolve(false);
      }
    }, 500);
  });
};

/**
 * 获取待审核企业数量
 */
export const getPendingEnterpriseCount = (): Promise<number> => {
  return new Promise((resolve) => {
    setTimeout(() => {
      const count = mockEnterprises.filter((item) => item.status === 0).length;
      resolve(count);
    }, 100);
  });
};
