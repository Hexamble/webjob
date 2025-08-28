import { useState } from "react";
import { MassageRecord, courseNames } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { massageRecordStorage } from "@/lib/storage";
import { useToast } from "@/hooks/use-toast";
import { CreditCard, QrCode, Banknote, Users, CalendarDays, Edit, Check, X, DollarSign, Trash2 } from "lucide-react";

interface RecordsTableProps {
  records: MassageRecord[];
  onRecordUpdated: () => void;
}

export default function RecordsTable({ records, onRecordUpdated }: RecordsTableProps) {
  const [editingPaymentId, setEditingPaymentId] = useState<string | null>(null);
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [tempPaymentMethod, setTempPaymentMethod] = useState<string>("");
  const [tempPrice, setTempPrice] = useState<string>("");
  const { toast } = useToast();
  
  const handleEditPayment = (recordId: string, currentMethod: string) => {
    setEditingPaymentId(recordId);
    setTempPaymentMethod(currentMethod);
  };

  const handleEditPrice = (recordId: string, currentPrice: number) => {
    setEditingPriceId(recordId);
    setTempPrice(currentPrice.toString());
  };

  const handleSavePayment = (recordId: string) => {
    const success = massageRecordStorage.updateRecordPaymentMethod(
      recordId, 
      tempPaymentMethod as "Cash" | "Credit card" | "QR code"
    );
    
    if (success) {
      toast({
        title: "Payment Updated",
        description: "Payment method has been successfully updated",
      });
      onRecordUpdated();
    } else {
      toast({
        title: "Error", 
        description: "Failed to update payment method",
        variant: "destructive"
      });
    }
    
    setEditingPaymentId(null);
    setTempPaymentMethod("");
  };

  const handleSavePrice = (recordId: string) => {
    const price = parseFloat(tempPrice);
    
    if (isNaN(price) || price < 0) {
      toast({
        title: "Error",
        description: "Please enter a valid price",
        variant: "destructive"
      });
      return;
    }
    
    const success = massageRecordStorage.updateRecordPrice(recordId, price);
    
    if (success) {
      toast({
        title: "Price Updated",
        description: "Price has been successfully updated",
      });
      onRecordUpdated();
    } else {
      toast({
        title: "Error", 
        description: "Failed to update price",
        variant: "destructive"
      });
    }
    
    setEditingPriceId(null);
    setTempPrice("");
  };

  const handleCancelPaymentEdit = () => {
    setEditingPaymentId(null);
    setTempPaymentMethod("");
  };

  const handleCancelPriceEdit = () => {
    setEditingPriceId(null);
    setTempPrice("");
  };

  const handleDeleteRecord = (recordId: string, masseurName: string) => {
    if (window.confirm(`Are you sure you want to delete this record for ${masseurName}? This action cannot be undone.`)) {
      const success = massageRecordStorage.deleteRecord(recordId);
      
      if (success) {
        toast({
          title: "Record Deleted",
          description: "The massage record has been deleted successfully",
        });
        onRecordUpdated();
      } else {
        toast({
          title: "Error",
          description: "Failed to delete record",
          variant: "destructive"
        });
      }
    }
  };

  const getPaymentIcon = (method: string) => {
    switch (method) {
      case "Cash":
        return <Banknote className="w-4 h-4 mr-1 text-muted-foreground" />;
      case "Credit card":
        return <CreditCard className="w-4 h-4 mr-1 text-muted-foreground" />;
      case "QR code":
        return <QrCode className="w-4 h-4 mr-1 text-muted-foreground" />;
      default:
        return null;
    }
  };

  if (records.length === 0) {
    return (
      <div className="bg-card rounded-xl shadow-sm border border-border p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-foreground">Today's Records</h2>
          <div className="flex items-center space-x-2 text-sm text-muted-foreground">
            <Users className="w-4 h-4" />
            <span data-testid="text-record-count">0 customers</span>
          </div>
        </div>

        <div className="text-center py-12">
          <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
            <CalendarDays className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-medium text-foreground mb-2">No records yet today</h3>
          <p className="text-muted-foreground">Add your first massage record to get started.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card rounded-xl shadow-sm border border-border p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-foreground">Today's Records</h2>
        <div className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Users className="w-4 h-4" />
          <span data-testid="text-record-count">{records.length} customer{records.length !== 1 ? 's' : ''}</span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Shop</th>
              <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Masseur</th>
              <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Course</th>
              <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Duration</th>
              <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Time</th>
              <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Customer Price</th>
              <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Staff Income</th>
              <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Payment</th>
              <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Type</th>
              <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Status</th>
              <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Actions</th>
            </tr>
          </thead>
          <tbody>
            {records.map((record) => (
              <tr 
                key={record.id} 
                data-testid={`row-record-${record.id}`}
                className="border-b border-border/50 hover:bg-muted/50 transition-colors"
              >
                <td className="py-4 px-2">
                  <div data-testid={`text-shop-${record.id}`} className="text-xs text-muted-foreground">
                    {record.shop?.split(' - ')[0] || 'N/A'}
                  </div>
                </td>
                <td className="py-4 px-2">
                  <div data-testid={`text-masseur-${record.id}`} className="font-medium text-foreground">
                    {record.masseur}
                  </div>
                </td>
                <td className="py-4 px-2">
                  <Badge 
                    data-testid={`badge-course-${record.id}`}
                    variant="secondary" 
                    className="text-xs"
                  >
                    {record.course}
                  </Badge>
                </td>
                <td className="py-4 px-2">
                  <span data-testid={`text-duration-${record.id}`} className="text-foreground">
                    {record.duration}m
                  </span>
                </td>
                <td className="py-4 px-2">
                  <div data-testid={`text-time-${record.id}`} className="text-sm text-foreground">
                    {record.startTime} - {record.endTime}
                  </div>
                </td>
                <td className="py-4 px-2">
                  {editingPriceId === record.id ? (
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={tempPrice}
                      onChange={(e) => setTempPrice(e.target.value)}
                      className="w-20 h-8 px-2 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-primary bg-background text-foreground"
                      data-testid={`input-price-${record.id}`}
                    />
                  ) : (
                    <div data-testid={`text-price-${record.id}`} className="font-semibold text-green-600 dark:text-green-400">
                      RM{record.price}
                    </div>
                  )}
                </td>
                <td className="py-4 px-2">
                  <div className="text-blue-600 dark:text-blue-400 font-semibold">
                    <div>RM{(record.staffIncome || 0).toFixed(2)}</div>
                    {record.staffType === "freelancer" && record.cashPayout && record.cashPayout > 0 && (
                      <div className="text-xs text-red-600 dark:text-red-400">
                        💰 Cash paid
                      </div>
                    )}
                  </div>
                </td>
                <td className="py-4 px-2">
                  {editingPaymentId === record.id ? (
                    <Select
                      value={tempPaymentMethod}
                      onValueChange={setTempPaymentMethod}
                    >
                      <SelectTrigger className="w-32 h-8">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Cash">Cash</SelectItem>
                        <SelectItem value="Credit card">Credit Card</SelectItem>
                        <SelectItem value="QR code">QR Code</SelectItem>
                      </SelectContent>
                    </Select>
                  ) : (
                    <div data-testid={`text-payment-${record.id}`} className="text-sm text-foreground flex items-center">
                      {getPaymentIcon(record.paymentMethod)}
                      {record.paymentMethod}
                    </div>
                  )}
                </td>
                <td className="py-4 px-2">
                  <Badge 
                    variant={record.staffType === "freelancer" ? "outline" : "secondary"}
                    className={`text-xs ${
                      record.staffType === "freelancer" 
                        ? "border-purple-300 text-purple-700 dark:border-purple-600 dark:text-purple-300"
                        : "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300"
                    }`}
                  >
                    {record.staffType === "freelancer" ? "Freelancer" : "Regular"}
                  </Badge>
                </td>
                <td className="py-4 px-2">
                  <Badge 
                    data-testid={`badge-status-${record.id}`}
                    variant={record.status === "active" ? "default" : "secondary"}
                    className="text-xs"
                  >
                    {record.status === "active" ? "🔴 Active" : "✅ Done"}
                  </Badge>
                </td>
                <td className="py-4 px-2">
                  <div className="flex items-center space-x-1">
                    {/* Payment Edit Controls */}
                    {editingPaymentId === record.id ? (
                      <>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0"
                          onClick={() => handleSavePayment(record.id)}
                          data-testid={`button-save-payment-${record.id}`}
                        >
                          <Check className="w-4 h-4 text-green-600" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0"
                          onClick={handleCancelPaymentEdit}
                          data-testid={`button-cancel-payment-${record.id}`}
                        >
                          <X className="w-4 h-4 text-red-600" />
                        </Button>
                      </>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0"
                        onClick={() => handleEditPayment(record.id, record.paymentMethod)}
                        data-testid={`button-edit-payment-${record.id}`}
                        title="Edit Payment Method"
                      >
                        <CreditCard className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    )}
                    
                    {/* Price Edit Controls */}
                    {editingPriceId === record.id ? (
                      <>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0"
                          onClick={() => handleSavePrice(record.id)}
                          data-testid={`button-save-price-${record.id}`}
                        >
                          <Check className="w-4 h-4 text-green-600" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-8 w-8 p-0"
                          onClick={handleCancelPriceEdit}
                          data-testid={`button-cancel-price-${record.id}`}
                        >
                          <X className="w-4 h-4 text-red-600" />
                        </Button>
                      </>
                    ) : (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-8 w-8 p-0"
                        onClick={() => handleEditPrice(record.id, record.price)}
                        data-testid={`button-edit-price-${record.id}`}
                        title="Edit Price"
                      >
                        <DollarSign className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    )}
                    
                    {/* Delete Button */}
                    <Button
                      size="sm"
                      variant="ghost"
                      className="h-8 w-8 p-0 hover:bg-red-100 dark:hover:bg-red-900/20"
                      onClick={() => handleDeleteRecord(record.id, record.masseur)}
                      data-testid={`button-delete-${record.id}`}
                      title="Delete Record"
                    >
                      <Trash2 className="w-4 h-4 text-red-600 dark:text-red-400" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}