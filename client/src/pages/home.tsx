import { useState, useEffect } from "react";
import { massageRecordStorage } from "@/lib/storage";
import { MassageRecord } from "@shared/schema";
import { SettlementData } from "@/types/massage-record";
import AddRecordForm from "@/components/add-record-form";
import RecordsTable from "@/components/records-table";
import SettlementModal from "@/components/settlement-modal";
import StaffStatusPanel from "@/components/staff-status-panel";
import ExpenseModal from "@/components/expense-modal";
import StaffManagementModal from "@/components/staff-management-modal";
import { Button } from "@/components/ui/button";
import { Sparkles, Calculator } from "lucide-react";

export default function Home() {
  const [todayRecords, setTodayRecords] = useState<MassageRecord[]>([]);
  const [isSettlementOpen, setIsSettlementOpen] = useState(false);
  const [isExpenseOpen, setIsExpenseOpen] = useState(false);
  const [isStaffManagementOpen, setIsStaffManagementOpen] = useState(false);
  const [settlementData, setSettlementData] = useState<SettlementData>({
    totalCustomers: 0,
    totalSales: 0,
    paymentBreakdown: { cash: 0, creditCard: 0, qrCode: 0 },
    date: new Date().toISOString().split('T')[0]
  });

  const loadTodayRecords = () => {
    const records = massageRecordStorage.getTodayRecords();
    setTodayRecords(records);
    
    // Update settlement data
    const paymentBreakdown = massageRecordStorage.getTodayPaymentBreakdown();
    const staffBreakdown = massageRecordStorage.getTodayStaffBreakdown();
    const totalSales = massageRecordStorage.getTodayTotalSales();
    
    // Load expenses
    const expenseData = localStorage.getItem("massage-expenses");
    const allExpenses = expenseData ? JSON.parse(expenseData) : [];
    const today = new Date().toISOString().split('T')[0];
    const todayExpenses = allExpenses.filter((expense: any) => expense.date === today);
    
    const expenseBreakdown = {
      total: todayExpenses.reduce((sum: number, expense: any) => sum + expense.amount, 0),
      byCategory: todayExpenses.reduce((breakdown: any, expense: any) => {
        breakdown[expense.category] = (breakdown[expense.category] || 0) + expense.amount;
        return breakdown;
      }, {})
    };
    
    const netCash = paymentBreakdown.cash - expenseBreakdown.total;
    
    setSettlementData({
      totalCustomers: records.length,
      totalSales,
      paymentBreakdown,
      staffBreakdown,
      expenseBreakdown,
      netCash,
      date: new Date().toISOString().split('T')[0]
    });
  };

  useEffect(() => {
    loadTodayRecords();
  }, []);

  const getCurrentDate = () => {
    const today = new Date();
    return today.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="bg-card border-b border-border sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">MassagePro</h1>
                <p data-testid="text-current-date" className="text-sm text-muted-foreground">
                  Today: {getCurrentDate()}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsStaffManagementOpen(true)}
                className="text-blue-600 border-blue-300 hover:bg-blue-50 dark:text-blue-400 dark:border-blue-600 dark:hover:bg-blue-900/20"
              >
                👥 Manage Staff
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsExpenseOpen(true)}
                className="text-red-600 border-red-300 hover:bg-red-50 dark:text-red-400 dark:border-red-600 dark:hover:bg-red-900/20"
              >
                💰 Add Expense
              </Button>
              <Button
                data-testid="button-settlement"
                onClick={() => setIsSettlementOpen(true)}
                className="bg-accent text-accent-foreground hover:bg-accent/90"
              >
                <Calculator className="w-4 h-4 mr-2" />
                Settlement
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6 max-w-6xl">
        <StaffStatusPanel onStaffUpdated={loadTodayRecords} />
        <AddRecordForm onRecordAdded={loadTodayRecords} />
        <RecordsTable records={todayRecords} onRecordUpdated={loadTodayRecords} />
      </div>

      {/* Settlement Modal */}
      <SettlementModal
        isOpen={isSettlementOpen}
        onClose={() => setIsSettlementOpen(false)}
        data={settlementData}
      />
      
      <ExpenseModal
        isOpen={isExpenseOpen}
        onClose={() => setIsExpenseOpen(false)}
        onExpenseAdded={loadTodayRecords}
      />
      
      <StaffManagementModal
        isOpen={isStaffManagementOpen}
        onClose={() => setIsStaffManagementOpen(false)}
        onStaffUpdated={loadTodayRecords}
      />
    </div>
  );
}
