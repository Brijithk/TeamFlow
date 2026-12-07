export interface Employee {
  id: number;
  username: string;
  email: string;
  account_status: "ACTIVE" | "PENDING_ACTIVATION" | "DEACTIVATED";
}