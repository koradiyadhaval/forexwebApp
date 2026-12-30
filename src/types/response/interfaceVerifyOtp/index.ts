export interface InterfaceVerifyOtp {
  data?: DataInterfaceVerifyOtp;
  code: number;
  status: boolean;
  error?: string | string[];
}

export interface DataInterfaceVerifyOtp {
  active: boolean;
  id: number;
  token: string;
  refreshtoken: string;
  username: string;
  fullname: string;
}
