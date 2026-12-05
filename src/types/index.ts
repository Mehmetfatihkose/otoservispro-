export {
  UserRole,
  FuelType,
  TransmissionType,
  WorkOrderStatus,
  Priority,
  ItemType,
  StockMovementType,
  TransactionType,
  SalaryStatus,
  FinanceType,
  PaymentMethod,
  InvoiceStatus,
  NotificationType,
} from '@prisma/client';

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: string;
}

export interface DashboardKPIs {
  todayRevenue: number;
  weekRevenue: number;
  monthRevenue: number;
  monthExpense: number;
  netProfit: number;
  openWorkOrders: number;
  todayVehicles: number;
  waitingDelivery: number;
  waitingParts: number;
  criticalStockCount: number;
  pendingSalariesCount: number;
}
