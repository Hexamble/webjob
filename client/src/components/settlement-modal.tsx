import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { SettlementData } from "@/types/massage-record";
import { Banknote, CreditCard, QrCode, Users, DollarSign, Calculator, UserCheck } from "lucide-react";

interface SettlementModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: SettlementData;
}

export default function SettlementModal({ isOpen, onClose, data }: SettlementModalProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Calculator className="w-5 h-5" />
            <span>End of Day Settlement</span>
          </DialogTitle>
          <p className="text-sm text-muted-foreground">{formatDate(data.date)}</p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-muted rounded-lg p-4 text-center">
              <div data-testid="text-total-customers" className="text-2xl font-bold text-primary">
                {data.totalCustomers}
              </div>
              <div className="text-sm text-muted-foreground flex items-center justify-center mt-1">
                <Users className="w-4 h-4 mr-1" />
                Customers
              </div>
            </div>
            <div className="bg-muted rounded-lg p-4 text-center">
              <div data-testid="text-total-sales" className="text-2xl font-bold text-green-600 dark:text-green-400">
                RM{data.totalSales}
              </div>
              <div className="text-sm text-muted-foreground flex items-center justify-center mt-1">
                <DollarSign className="w-4 h-4 mr-1" />
                Total Sales
              </div>
            </div>
          </div>

          {/* Payment Breakdown */}
          <div>
            <h4 className="font-medium text-foreground mb-3">Payment Method Breakdown</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-accent rounded-full flex items-center justify-center">
                    <Banknote className="w-4 h-4 text-accent-foreground" />
                  </div>
                  <span className="font-medium text-foreground">Cash</span>
                </div>
                <span data-testid="text-cash-total" className="font-semibold text-foreground">
                  RM{data.paymentBreakdown.cash}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                    <CreditCard className="w-4 h-4 text-primary-foreground" />
                  </div>
                  <span className="font-medium text-foreground">Credit Card</span>
                </div>
                <span data-testid="text-credit-total" className="font-semibold text-foreground">
                  RM{data.paymentBreakdown.creditCard}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
                    <QrCode className="w-4 h-4 text-secondary-foreground" />
                  </div>
                  <span className="font-medium text-foreground">QR Code</span>
                </div>
                <span data-testid="text-qr-total" className="font-semibold text-foreground">
                  RM{data.paymentBreakdown.qrCode}
                </span>
              </div>
            </div>
          </div>

          {/* Staff Income Breakdown */}
          {(data.staffBreakdown?.regularStaffIncome || data.staffBreakdown?.freelancerIncome) && (
            <div>
              <h4 className="font-medium text-foreground mb-3">Staff Income Breakdown</h4>
              <div className="space-y-3">
                {data.staffBreakdown.regularStaffIncome > 0 && (
                  <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                        <UserCheck className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <span className="font-medium text-foreground">Regular Staff</span>
                        <div className="text-xs text-muted-foreground">
                          {data.staffBreakdown.regularStaffCount} sessions
                        </div>
                      </div>
                    </div>
                    <span className="font-semibold text-blue-600 dark:text-blue-400">
                      RM{data.staffBreakdown.regularStaffIncome.toFixed(2)}
                    </span>
                  </div>
                )}

                {data.staffBreakdown.freelancerIncome > 0 && (
                  <div className="flex items-center justify-between p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                        <DollarSign className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <span className="font-medium text-foreground">Freelancers</span>
                        <div className="text-xs text-muted-foreground">
                          {data.staffBreakdown.freelancerCount} sessions
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-semibold text-purple-600 dark:text-purple-400">
                        RM{data.staffBreakdown.freelancerIncome.toFixed(2)}
                      </span>
                      {data.staffBreakdown.totalCashPayouts > 0 && (
                        <div className="text-xs text-red-600 dark:text-red-400">
                          💰 RM{data.staffBreakdown.totalCashPayouts.toFixed(2)} paid cash
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex space-x-3">
            <Button 
              variant="outline" 
              className="flex-1"
              data-testid="button-export-report"
            >
              Export Report
            </Button>
            <Button 
              className="flex-1 bg-accent hover:bg-accent/90"
              data-testid="button-close-day"
              onClick={onClose}
            >
              Close Day
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
