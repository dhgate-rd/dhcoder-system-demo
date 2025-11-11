/**
 * API通用类型定义
 */

/**
 * 通用API响应结构
 */
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

/**
 * 分页响应结构
 */
export interface PaginatedResponse<T = any> {
  items: T[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
}

/**
 * 分页请求参数
 */
export interface PaginationParams {
  page?: number;
  limit?: number;
}

/**
 * 时间范围查询参数
 */
export interface DateRangeParams {
  start_date?: string;
  end_date?: string;
}

/**
 * 排序参数
 */
export interface SortParams {
  sort_by?: string;
  sort_order?: 'asc' | 'desc';
}

/**
 * 通用查询参数
 */
export interface BaseQueryParams
  extends PaginationParams,
    DateRangeParams,
    SortParams {
  keyword?: string;
}

/**
 * 文件上传响应
 */
export interface UploadResponse {
  url: string;
  filename: string;
  size: number;
  mime_type: string;
}

/**
 * 批量操作响应
 */
export interface BatchOperationResponse {
  success_count: number;
  fail_count: number;
  failed_ids?: number[];
  errors?: Array<{
    id: number;
    error: string;
  }>;
}
