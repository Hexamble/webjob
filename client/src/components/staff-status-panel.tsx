import { useState, useEffect } from "react";
import { massageRecordStorage } from "@/lib/storage";
import { StaffStatus, shops } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Clock, Coffee, UserCheck, Building } from "lucide-react";

interface StaffStatusPanelProps {
  onStaffUpdated: () => void;
}

export default function StaffStatusPanel({ onStaffUpdated }: StaffStatusPanelProps) {
  const [staffByShop, setStaffByShop] = useState<{[shop: string]: StaffStatus[]}>({});
  const [selectedShop, setSelectedShop] = useState<string>("all");

  const loadStaffStatus = () => {
    // Auto-complete expired sessions first
    massageRecordStorage.autoCompleteExpiredSessions();
    
    if (selectedShop === "all") {
      const allStaff = massageRecordStorage.getStaffByShop();
      const grouped = shops.reduce((acc, shop) => {
        acc[shop] = allStaff.filter(staff => staff.shop === shop);
        return acc;
      }, {} as {[shop: string]: StaffStatus[]});
      setStaffByShop(grouped);
    } else {
      const shopStaff = massageRecordStorage.getStaffByShop(selectedShop);
      setStaffByShop({[selectedShop]: shopStaff});
    }
  };

  useEffect(() => {
    loadStaffStatus();
    const interval = setInterval(loadStaffStatus, 30000); // Refresh every 30 seconds
    return () => clearInterval(interval);
  }, [selectedShop]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "available":
        return <UserCheck className="w-4 h-4" />;
      case "busy":
        return <Clock className="w-4 h-4" />;
      case "break":
        return <Coffee className="w-4 h-4" />;
      default:
        return <Users className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200";
      case "busy":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200";
      case "break":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200";
    }
  };

  const handleStatusChange = (staffName: string, newStatus: "available" | "busy" | "break") => {
    massageRecordStorage.updateStaffStatus(staffName, newStatus);
    loadStaffStatus();
    onStaffUpdated();
  };

  const completeSession = (recordId: string) => {
    massageRecordStorage.completeSession(recordId);
    loadStaffStatus();
    onStaffUpdated();
  };

  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center space-x-2">
            <Building className="w-5 h-5" />
            <span>Staff Status</span>
          </CardTitle>
          <Select value={selectedShop} onValueChange={setSelectedShop}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Shops</SelectItem>
              {shops.map(shop => (
                <SelectItem key={shop} value={shop}>{shop}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardHeader>
      <CardContent>
        {Object.entries(staffByShop).map(([shop, staff]) => (
          <div key={shop} className="mb-6 last:mb-0">
            <h4 className="font-medium text-sm text-muted-foreground mb-3 flex items-center space-x-2">
              <Building className="w-4 h-4" />
              <span>{shop}</span>
            </h4>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {staff.map((member) => (
                <div 
                  key={member.name}
                  data-testid={`staff-card-${member.name}`}
                  className="bg-muted rounded-lg p-3"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm">{member.name}</span>
                    <Badge 
                      className={`text-xs ${getStatusColor(member.status)}`}
                      data-testid={`status-${member.name}`}
                    >
                      <span className="flex items-center space-x-1">
                        {getStatusIcon(member.status)}
                        <span className="capitalize">{member.status}</span>
                      </span>
                    </Badge>
                  </div>
                  
                  {member.status === "busy" && member.sessionEndTime && (
                    <div className="mb-2">
                      <div className="text-xs text-muted-foreground mb-1">
                        Ends at: {member.sessionEndTime}
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-6 text-xs"
                        onClick={() => member.currentSessionId && completeSession(member.currentSessionId)}
                        data-testid={`complete-session-${member.name}`}
                      >
                        Complete Session
                      </Button>
                    </div>
                  )}
                  
                  <div className="flex space-x-1">
                    {member.status !== "available" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 text-xs"
                        onClick={() => handleStatusChange(member.name, "available")}
                        data-testid={`set-available-${member.name}`}
                      >
                        Available
                      </Button>
                    )}
                    {member.status !== "break" && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-6 text-xs"
                        onClick={() => handleStatusChange(member.name, "break")}
                        data-testid={`set-break-${member.name}`}
                      >
                        Break
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}