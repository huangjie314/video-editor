export interface CommonResult<T> {
  code: number;
  message: string;
  data: T;
}

export interface ListResult<T> {
  list: T[];
  total: number;
}

export interface PageParam {
  pageIndex?: number;
  pageSize?: number;
}
