import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { shops } from "@shared/schema";
import { Trash2, Plus, Edit2, Save, X, Users } from "lucide-react";

interface StaffMember {
  name: string;
  shop: string;
  status: "Available" | "In Session" | "Off Duty";
}

interface StaffManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onStaffUpdated: () => void;
}

const STAFF_KEY = "staff-members";

export default function StaffManagementModal({ isOpen, onClose, onStaffUpdated }: StaffManagementModalProps) {
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>([]);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [newStaffName, setNewStaffName] = useState("");
  const [newStaffShop, setNewStaffShop] = useState(shops[0]);
  const [editName, setEditName] = useState("");
  const [editShop, setEditShop] = useState("");
  const { toast } = useToast();

  // Load staff members when modal opens
  useEffect(() => {
    if (isOpen) {
      loadStaffMembers();
    }
  }, [isOpen]);

  const loadStaffMembers = () => {
    try {
      // Load from staff status storage
      const statusData = localStorage.getItem("staff-status");
      const statusMap = statusData ? JSON.parse(statusData) : {};
      
      const members: StaffMember[] = [];
      for (const [name, data] of Object.entries(statusMap)) {
        members.push({
          name,
          shop: (data as any).shop || shops[0],
          status: (data as any).status || "Available"
        });
      }
      
      setStaffMembers(members);
    } catch (error) {
      console.error("Error loading staff:", error);
      setStaffMembers([]);
    }
  };

  const saveStaffMembers = (members: StaffMember[]) => {
    try {
      // Update staff status storage
      const statusMap: any = {};
      members.forEach(member => {
        statusMap[member.name] = {
          shop: member.shop,
          status: member.status
        };
      });
      
      localStorage.setItem("staff-status", JSON.stringify(statusMap));
      setStaffMembers(members);
      onStaffUpdated();
      
      toast({
        title: "Staff Updated",
        description: "Staff information has been saved",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save staff information",
        variant: "destructive"
      });
    }
  };

  const addStaffMember = () => {
    if (!newStaffName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a staff name",
        variant: "destructive"
      });
      return;
    }

    if (staffMembers.some(member => member.name.toLowerCase() === newStaffName.trim().toLowerCase())) {
      toast({
        title: "Error",
        description: "Staff member with this name already exists",
        variant: "destructive"
      });
      return;
    }

    const newMember: StaffMember = {
      name: newStaffName.trim(),
      shop: newStaffShop,
      status: "Available"
    };

    const updatedMembers = [...staffMembers, newMember];
    saveStaffMembers(updatedMembers);
    
    setNewStaffName("");
    setNewStaffShop(shops[0]);
  };

  const startEdit = (index: number) => {
    setEditingIndex(index);
    setEditName(staffMembers[index].name);
    setEditShop(staffMembers[index].shop);
  };

  const saveEdit = () => {
    if (!editName.trim()) {
      toast({
        title: "Error",
        description: "Please enter a valid name",
        variant: "destructive"
      });
      return;
    }

    if (editingIndex === null) return;

    const updatedMembers = [...staffMembers];
    const oldName = updatedMembers[editingIndex].name;
    
    updatedMembers[editingIndex] = {
      ...updatedMembers[editingIndex],
      name: editName.trim(),
      shop: editShop
    };

    // If name changed, update all massage records
    if (oldName !== editName.trim()) {
      updateMassageRecordsStaffName(oldName, editName.trim());
    }

    saveStaffMembers(updatedMembers);
    setEditingIndex(null);
    setEditName("");
    setEditShop("");
  };

  const updateMassageRecordsStaffName = (oldName: string, newName: string) => {
    try {
      const recordsData = localStorage.getItem("massage-records");
      if (!recordsData) return;

      const records = JSON.parse(recordsData);
      let hasChanges = false;

      const updatedRecords = records.map((record: any) => {
        if (record.masseur === oldName) {
          hasChanges = true;
          return { ...record, masseur: newName };
        }
        return record;
      });

      if (hasChanges) {
        localStorage.setItem("massage-records", JSON.stringify(updatedRecords));
      }
    } catch (error) {
      console.error("Error updating massage records:", error);
    }
  };

  const cancelEdit = () => {
    setEditingIndex(null);
    setEditName("");
    setEditShop("");
  };

  const deleteStaffMember = (index: number) => {
    const memberName = staffMembers[index].name;
    
    // Check if staff has active sessions
    const recordsData = localStorage.getItem("massage-records");
    if (recordsData) {
      const records = JSON.parse(recordsData);
      const hasActiveSessions = records.some((record: any) => 
        record.masseur === memberName && record.status === "active"
      );
      
      if (hasActiveSessions) {
        toast({
          title: "Cannot Delete",
          description: "Staff member has active massage sessions",
          variant: "destructive"
        });
        return;
      }
    }

    const updatedMembers = staffMembers.filter((_, i) => i !== index);
    saveStaffMembers(updatedMembers);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <Users className="w-5 h-5" />
            <span>Staff Management</span>
          </DialogTitle>
          <p className="text-sm text-muted-foreground">
            Manage staff names and shop assignments
          </p>
        </DialogHeader>

        <div className="space-y-6">
          {/* Add New Staff */}
          <div className="space-y-4 p-4 bg-muted rounded-lg">
            <h4 className="font-medium text-foreground">Add New Staff Member</h4>
            
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label htmlFor="new-staff-name">Staff Name</Label>
                <Input
                  id="new-staff-name"
                  value={newStaffName}
                  onChange={(e) => setNewStaffName(e.target.value)}
                  placeholder="Enter staff name"
                  className="mt-1"
                />
              </div>
              <div>
                <Label>Assigned Shop</Label>
                <Select value={newStaffShop} onValueChange={setNewStaffShop}>
                  <SelectTrigger className="mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {shops.map((shop) => (
                      <SelectItem key={shop} value={shop}>{shop}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button onClick={addStaffMember} className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Add Staff Member
            </Button>
          </div>

          {/* Current Staff List */}
          <div>
            <h4 className="font-medium text-foreground mb-3">Current Staff ({staffMembers.length})</h4>
            
            {staffMembers.length === 0 ? (
              <p className="text-center py-8 text-muted-foreground">
                No staff members yet. Add some above!
              </p>
            ) : (
              <div className="space-y-2 max-h-80 overflow-y-auto">
                {staffMembers.map((member, index) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                    {editingIndex === index ? (
                      <div className="flex-1 grid grid-cols-2 gap-2 mr-3">
                        <Input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="Staff name"
                        />
                        <Select value={editShop} onValueChange={setEditShop}>
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {shops.map((shop) => (
                              <SelectItem key={shop} value={shop}>{shop}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    ) : (
                      <div className="flex-1">
                        <div className="font-medium">{member.name}</div>
                        <div className="text-sm text-muted-foreground flex items-center space-x-2">
                          <span>{member.shop}</span>
                          <span className={`px-2 py-1 rounded text-xs ${
                            member.status === "Available" ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" :
                            member.status === "In Session" ? "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" :
                            "bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-400"
                          }`}>
                            {member.status}
                          </span>
                        </div>
                      </div>
                    )}
                    
                    <div className="flex items-center space-x-1">
                      {editingIndex === index ? (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={saveEdit}
                            className="h-8 w-8 p-0 hover:bg-green-200 dark:hover:bg-green-800"
                          >
                            <Save className="h-4 w-4 text-green-600" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={cancelEdit}
                            className="h-8 w-8 p-0 hover:bg-gray-200 dark:hover:bg-gray-800"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => startEdit(index)}
                            className="h-8 w-8 p-0 hover:bg-blue-200 dark:hover:bg-blue-800"
                          >
                            <Edit2 className="h-4 w-4 text-blue-600" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => deleteStaffMember(index)}
                            className="h-8 w-8 p-0 hover:bg-red-200 dark:hover:bg-red-800"
                            disabled={member.status === "In Session"}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Close Button */}
          <Button onClick={onClose} variant="outline" className="w-full">
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}