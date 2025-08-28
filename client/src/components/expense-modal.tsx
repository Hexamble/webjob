import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { shops } from "@shared/schema";
import { Trash2, Plus } from "lucide-react";

interface ExpenseModalProps {
  isOpen: boolean;
  onClose: () => void;
  onExpenseAdded: () => void;
}

interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string;
  shop: string;
}

const EXPENSES_KEY = "massage-expenses";

const expenseCategories = [
  "Grab",
  "Gas", 
  "Commission",
  "Staff Meal",
  "Supplies",
  "Other"
];

export default function ExpenseModal({ isOpen, onClose, onExpenseAdded }: ExpenseModalProps) {
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [shop, setShop] = useState(shops[0]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const { toast } = useToast();

  // Load today's expenses when modal opens
  useState(() => {
    if (isOpen) {
      loadTodayExpenses();
    }
  });

  const loadTodayExpenses = () => {
    try {
      const data = localStorage.getItem(EXPENSES_KEY);
      const allExpenses: Expense[] = data ? JSON.parse(data) : [];
      const today = new Date().toISOString().split('T')[0];
      const todayExpenses = allExpenses.filter(expense => expense.date === today);
      setExpenses(todayExpenses);
    } catch (error) {
      console.error("Error loading expenses:", error);
      setExpenses([]);
    }
  };

  const addExpense = () => {
    if (!description.trim() || !amount || !category) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum <= 0) {
      toast({
        title: "Error", 
        description: "Please enter a valid amount greater than 0",
        variant: "destructive"
      });
      return;
    }

    try {
      const data = localStorage.getItem(EXPENSES_KEY);
      const allExpenses: Expense[] = data ? JSON.parse(data) : [];
      
      const newExpense: Expense = {
        id: crypto.randomUUID(),
        description: description.trim(),
        amount: amountNum,
        category,
        date: new Date().toISOString().split('T')[0],
        shop
      };

      allExpenses.push(newExpense);
      localStorage.setItem(EXPENSES_KEY, JSON.stringify(allExpenses));
      
      // Update local state
      const today = new Date().toISOString().split('T')[0];
      const todayExpenses = allExpenses.filter(expense => expense.date === today);
      setExpenses(todayExpenses);

      // Reset form
      setDescription("");
      setAmount("");
      setCategory("");

      toast({
        title: "Expense Added",
        description: `RM${amountNum.toFixed(2)} expense recorded`,
      });

      onExpenseAdded();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add expense. Please try again.",
        variant: "destructive"
      });
    }
  };

  const deleteExpense = (expenseId: string) => {
    try {
      const data = localStorage.getItem(EXPENSES_KEY);
      const allExpenses: Expense[] = data ? JSON.parse(data) : [];
      const updatedExpenses = allExpenses.filter(expense => expense.id !== expenseId);
      
      localStorage.setItem(EXPENSES_KEY, JSON.stringify(updatedExpenses));
      
      // Update local state
      const today = new Date().toISOString().split('T')[0];
      const todayExpenses = updatedExpenses.filter(expense => expense.date === today);
      setExpenses(todayExpenses);

      toast({
        title: "Expense Deleted",
        description: "The expense has been removed",
      });

      onExpenseAdded();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete expense",
        variant: "destructive"
      });
    }
  };

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <span>💰 Cash Expenses</span>
          </DialogTitle>
          <p className="text-sm text-muted-foreground">Track cash deductions for today</p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Add Expense Form */}
          <div className="space-y-4 p-4 bg-muted rounded-lg">
            <h4 className="font-medium text-foreground">Add New Expense</h4>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g., Staff lunch"
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="amount">Amount (RM)</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  min="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="mt-1"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Category</Label>
                <Select value={category} onValueChange={setCategory}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {expenseCategories.map((cat) => (
                      <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Shop</Label>
                <Select value={shop} onValueChange={setShop}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {shops.map((shopName) => (
                      <SelectItem key={shopName} value={shopName}>{shopName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button onClick={addExpense} className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Add Expense
            </Button>
          </div>

          {/* Today's Expenses */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-foreground">Today's Expenses</h4>
              {totalExpenses > 0 && (
                <span className="text-lg font-bold text-red-600 dark:text-red-400">
                  -RM{totalExpenses.toFixed(2)}
                </span>
              )}
            </div>
            
            {expenses.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">No expenses recorded today</p>
            ) : (
              <div className="space-y-2 max-h-60 overflow-y-auto">
                {expenses.map((expense) => (
                  <div key={expense.id} className="flex items-center justify-between p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{expense.description}</span>
                        <span className="px-2 py-1 bg-red-100 dark:bg-red-800 text-red-800 dark:text-red-200 text-xs rounded">
                          {expense.category}
                        </span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {expense.shop}
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-red-600 dark:text-red-400">
                        -RM{expense.amount.toFixed(2)}
                      </span>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteExpense(expense.id)}
                        className="h-8 w-8 p-0 hover:bg-red-200 dark:hover:bg-red-800"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <Button 
            onClick={onClose}
            className="w-full"
            variant="outline"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}