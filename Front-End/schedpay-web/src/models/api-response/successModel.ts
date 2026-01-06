export type SuccessModel = {
  success: boolean;
  message: string;
};

export type SuccessModelWithData<T> = SuccessModel & {
  data?: T;
};
