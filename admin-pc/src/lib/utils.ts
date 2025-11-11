/**
 * 工具函数库
 */

import dayjs from 'dayjs';

/**
 * 格式化金额
 * @param amount - 金额
 * @param precision - 精度，默认2位小数
 * @returns 格式化后的金额字符串
 */
export function formatCurrency(amount: number, precision: number = 2): string {
  if (typeof amount !== 'number' || isNaN(amount)) {
    return '¥0.00';
  }
  return `¥${amount.toFixed(precision).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;
}

/**
 * 格式化日期时间
 * @param date - 日期字符串或Date对象
 * @param format - 格式，默认 'YYYY-MM-DD HH:mm:ss'
 * @returns 格式化后的日期字符串
 */
export function formatDate(
  date: string | Date,
  format: string = 'YYYY-MM-DD HH:mm:ss'
): string {
  if (!date) return '-';
  return dayjs(date).format(format);
}

/**
 * 格式化文件大小
 * @param bytes - 字节数
 * @returns 格式化后的文件大小字符串
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
}

/**
 * 格式化手机号（脱敏）
 * @param phone - 手机号
 * @returns 脱敏后的手机号
 */
export function maskPhone(phone: string): string {
  if (!phone || phone.length !== 11) return phone;
  return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
}

/**
 * 格式化身份证号（脱敏）
 * @param idCard - 身份证号
 * @returns 脱敏后的身份证号
 */
export function maskIdCard(idCard: string): string {
  if (!idCard || idCard.length < 10) return idCard;
  const len = idCard.length;
  return idCard.substring(0, 6) + '********' + idCard.substring(len - 4);
}

/**
 * 格式化银行卡号（脱敏）
 * @param cardNo - 银行卡号
 * @returns 脱敏后的银行卡号
 */
export function maskBankCard(cardNo: string): string {
  if (!cardNo || cardNo.length < 8) return cardNo;
  const len = cardNo.length;
  return cardNo.substring(0, 4) + ' **** **** ' + cardNo.substring(len - 4);
}

/**
 * 防抖函数
 * @param func - 需要防抖的函数
 * @param wait - 等待时间（毫秒）
 * @returns 防抖后的函数
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  return function (...args: Parameters<T>) {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

/**
 * 节流函数
 * @param func - 需要节流的函数
 * @param wait - 等待时间（毫秒）
 * @returns 节流后的函数
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let lastTime = 0;
  return function (...args: Parameters<T>) {
    const now = Date.now();
    if (now - lastTime >= wait) {
      func(...args);
      lastTime = now;
    }
  };
}

/**
 * 下载文件
 * @param blob - Blob对象
 * @param filename - 文件名
 */
export function downloadFile(blob: Blob, filename: string): void {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

/**
 * 复制文本到剪贴板
 * @param text - 要复制的文本
 * @returns Promise
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    // 降级方案
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    const success = document.execCommand('copy');
    document.body.removeChild(textarea);
    return success;
  }
}

/**
 * 验证手机号
 * @param phone - 手机号
 * @returns 是否有效
 */
export function isValidPhone(phone: string): boolean {
  return /^1[3-9]\d{9}$/.test(phone);
}

/**
 * 验证邮箱
 * @param email - 邮箱
 * @returns 是否有效
 */
export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * 验证身份证号
 * @param idCard - 身份证号
 * @returns 是否有效
 */
export function isValidIdCard(idCard: string): boolean {
  return /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/.test(idCard);
}

/**
 * 生成随机字符串
 * @param length - 长度
 * @returns 随机字符串
 */
export function randomString(length: number = 8): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

/**
 * 获取URL参数
 * @param name - 参数名
 * @returns 参数值
 */
export function getQueryParam(name: string): string | null {
  if (typeof window === 'undefined') return null;
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

/**
 * 设置URL参数
 * @param params - 参数对象
 */
export function setQueryParams(params: Record<string, any>): void {
  if (typeof window === 'undefined') return;
  const searchParams = new URLSearchParams(window.location.search);
  Object.entries(params).forEach(([key, value]) => {
    if (value === null || value === undefined || value === '') {
      searchParams.delete(key);
    } else {
      searchParams.set(key, String(value));
    }
  });
  const newUrl = `${window.location.pathname}?${searchParams.toString()}`;
  window.history.pushState({}, '', newUrl);
}

/**
 * 深拷贝
 * @param obj - 对象
 * @returns 拷贝后的对象
 */
export function deepClone<T>(obj: T): T {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj) as any;
  if (obj instanceof Array) return obj.map((item) => deepClone(item)) as any;
  const cloned = {} as T;
  Object.keys(obj).forEach((key) => {
    (cloned as any)[key] = deepClone((obj as any)[key]);
  });
  return cloned;
}

/**
 * 数组去重
 * @param arr - 数组
 * @param key - 对象数组的唯一键
 * @returns 去重后的数组
 */
export function uniqueArray<T>(arr: T[], key?: keyof T): T[] {
  if (!key) return Array.from(new Set(arr));
  const seen = new Set();
  return arr.filter((item) => {
    const val = item[key];
    if (seen.has(val)) return false;
    seen.add(val);
    return true;
  });
}

/**
 * 延迟执行
 * @param ms - 毫秒数
 * @returns Promise
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * 计算百分比
 * @param value - 值
 * @param total - 总数
 * @param precision - 精度
 * @returns 百分比字符串
 */
export function toPercent(
  value: number,
  total: number,
  precision: number = 2
): string {
  if (!total) return '0%';
  return `${((value / total) * 100).toFixed(precision)}%`;
}

/**
 * 获取状态标签颜色
 * @param status - 状态值
 * @returns Arco Design 颜色
 */
export function getStatusColor(
  status: number | string
): 'blue' | 'green' | 'red' | 'orange' | 'gray' {
  const colorMap: Record<string, any> = {
    0: 'orange', // 待处理
    1: 'blue', // 进行中
    2: 'green', // 成功/已完成
    3: 'red', // 失败/已取消
    pending: 'orange',
    processing: 'blue',
    success: 'green',
    error: 'red',
    default: 'gray',
  };
  return colorMap[status] || colorMap.default;
}
