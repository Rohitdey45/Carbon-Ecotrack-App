export type ApiSuccess<TData> = {
  data: TData;
  ok: true;
};

export type ApiFailure = {
  error: {
    code: string;
    message: string;
  };
  ok: false;
};

export type ApiResult<TData> = ApiSuccess<TData> | ApiFailure;
