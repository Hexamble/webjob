import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { insertMassageRecordSchema, courseNames, predefinedMasseurs, shops } from "@shared/schema";
import { calculatePrice, calculateEndTime, calculateStaffIncome, calculateFreelancerIncome } from "@/lib/pricing";
import { massageRecordStorage } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface AddRecordFormProps {
  onRecordAdded: () => void;
}

export default function AddRecordForm({ onRecordAdded }: AddRecordFormProps) {
  const [isFormVisible, setIsFormVisible] = useState(true);
  const [selectedDuration, setSelectedDuration] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("");
  const [startTime, setStartTime] = useState("");
  const [showCustomMasseur, setShowCustomMasseur] = useState(false);
  const { toast } = useToast();

  // Create a custom form schema that makes customMasseur truly optional
  const formSchema = insertMassageRecordSchema.omit({ masseur: true }).extend({
    masseur: z.string().optional(),
    customMasseur: z.string().optional()
  });

  const form = useForm({
    resolver: zodResolver(formSchema),
    mode: "onChange",
    defaultValues: {
      masseur: "",
      customMasseur: "",
      course: "",
      duration: "",
      startTime: "",
      paymentMethod: "Cash",
      date: new Date().toISOString().split('T')[0],
      shop: shops[0],
      staffType: "regular"
    }
  });

  useEffect(() => {
    const now = new Date();
    const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
    setStartTime(currentTime);
    form.setValue("startTime", currentTime);
  }, [form]);

  const calculatedEndTime = calculateEndTime(startTime, selectedDuration);
  const calculatedPrice = calculatePrice(selectedDuration, selectedCourse);
  const staffType = form.watch("staffType") || "regular";
  const calculatedStaffIncome = staffType === "freelancer" 
    ? calculateFreelancerIncome(selectedDuration, selectedCourse)
    : calculateStaffIncome(selectedDuration, selectedCourse);

  const onSubmit = (data: any) => {
    try {
      const masseur = data.masseur === "other" ? data.customMasseur : data.masseur;
      
      if (!masseur) {
        toast({
          title: "Error",
          description: "Please enter a masseur name",
          variant: "destructive"
        });
        return;
      }
      
      if (!data.course || !data.duration || !data.startTime || !data.shop) {
        toast({
          title: "Error",
          description: "Please fill in all required fields",
          variant: "destructive"
        });
        return;
      }

      massageRecordStorage.addRecord({
        masseur,
        course: data.course,
        duration: data.duration,
        startTime: data.startTime,
        paymentMethod: data.paymentMethod,
        date: data.date,
        shop: data.shop,
        staffType: data.staffType
      });

      toast({
        title: "Record Added",
        description: "Massage record has been successfully added",
      });

      // Reset form
      form.reset({
        masseur: "",
        customMasseur: "",
        course: "",
        duration: "",
        startTime: "",
        paymentMethod: "Cash",
        date: new Date().toISOString().split('T')[0],
        shop: shops[0],
        staffType: "regular"
      });
      setSelectedDuration("");
      setSelectedCourse("");
      setShowCustomMasseur(false);

      // Set current time again
      const now = new Date();
      const currentTime = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
      setStartTime(currentTime);
      form.setValue("startTime", currentTime);

      onRecordAdded();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to add record. Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="bg-card rounded-xl shadow-sm border border-border p-6 mb-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-foreground">Add New Record</h2>
        <Button
          data-testid="button-toggle-form"
          onClick={() => setIsFormVisible(!isFormVisible)}
          size="sm"
          className="w-12 h-12 rounded-full"
        >
          <Plus className={cn("w-5 h-5 transition-transform", isFormVisible && "rotate-45")} />
        </Button>
      </div>

      {isFormVisible && (
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Shop Selection */}
              <FormField
                control={form.control}
                name="shop"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Shop Location</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger data-testid="select-shop" className="h-12">
                          <SelectValue placeholder="Select Shop" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {shops.map((shop) => (
                          <SelectItem key={shop} value={shop}>
                            {shop}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              {/* Staff Type Selection */}
              <FormField
                control={form.control}
                name="staffType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Staff Type</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger data-testid="select-staff-type" className="h-12">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="regular">Regular Staff</SelectItem>
                        <SelectItem value="freelancer">Freelancer</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {/* Masseur Selection */}
              <FormField
                control={form.control}
                name="masseur"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Masseur</FormLabel>
                    <Select
                      data-testid="select-masseur"
                      value={field.value}
                      onValueChange={(value) => {
                        field.onChange(value);
                        setShowCustomMasseur(value === "other");
                      }}
                    >
                      <FormControl>
                        <SelectTrigger className="h-12">
                          <SelectValue placeholder="Select Masseur" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {predefinedMasseurs.map((masseur) => (
                          <SelectItem key={masseur} value={masseur}>
                            {masseur}
                          </SelectItem>
                        ))}
                        <SelectItem value="other">Other (Type below)</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Custom Masseur Input */}
              {showCustomMasseur && (
                <FormField
                  control={form.control}
                  name="customMasseur"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Custom Masseur Name</FormLabel>
                      <FormControl>
                        <Input
                          data-testid="input-custom-masseur"
                          placeholder="Enter masseur name"
                          className="h-12"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Course Type */}
              <FormField
                control={form.control}
                name="course"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Massage Course</FormLabel>
                    <Select
                      data-testid="select-course"
                      value={field.value}
                      onValueChange={(value) => {
                        field.onChange(value);
                        setSelectedCourse(value);
                      }}
                    >
                      <FormControl>
                        <SelectTrigger className="h-12">
                          <SelectValue placeholder="Select Course" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {Object.entries(courseNames).map(([code, name]) => (
                          <SelectItem key={code} value={code}>
                            {code} - {name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Duration */}
              <FormField
                control={form.control}
                name="duration"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duration</FormLabel>
                    <div className="grid grid-cols-4 gap-2">
                      {["30", "60", "90", "120"].map((duration) => (
                        <Button
                          key={duration}
                          type="button"
                          variant="outline"
                          data-testid={`button-duration-${duration}`}
                          className={cn(
                            "h-12",
                            selectedDuration === duration && "border-primary bg-primary/10 text-primary"
                          )}
                          onClick={() => {
                            field.onChange(duration);
                            setSelectedDuration(duration);
                          }}
                        >
                          {duration}m
                        </Button>
                      ))}
                    </div>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Start Time */}
              <FormField
                control={form.control}
                name="startTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Time</FormLabel>
                    <FormControl>
                      <Input
                        type="time"
                        data-testid="input-start-time"
                        className="h-12"
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          setStartTime(e.target.value);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Auto-calculated fields */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-muted rounded-lg p-4">
              <div>
                <Label className="text-sm text-muted-foreground">End Time</Label>
                <div data-testid="text-end-time" className="text-lg font-semibold text-foreground">
                  {calculatedEndTime || "--:--"}
                </div>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">Customer Price</Label>
                <div data-testid="text-price" className="text-lg font-semibold text-green-600 dark:text-green-400">
                  RM {calculatedPrice || "--"}
                </div>
              </div>
              <div>
                <Label className="text-sm text-muted-foreground">
                  {staffType === "freelancer" ? "Freelancer Income" : "Staff Income"}
                </Label>
                <div data-testid="text-staff-income" className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                  RM {calculatedStaffIncome || "--"}
                </div>
                {staffType === "freelancer" && calculatedStaffIncome > 0 && (
                  <div className="text-xs text-red-600 dark:text-red-400">
                    💰 Pay cash now!
                  </div>
                )}
              </div>
              <FormField
                control={form.control}
                name="paymentMethod"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Payment Method</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger data-testid="select-payment-method">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Cash">Cash</SelectItem>
                        <SelectItem value="Credit card">Credit Card</SelectItem>
                        <SelectItem value="QR code">QR Code</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <Button
              type="submit"
              data-testid="button-add-record"
              className="w-full h-12 text-lg font-semibold"
            >
              <Plus className="w-5 h-5 mr-2" />
              Add Record
            </Button>
          </form>
        </Form>
      )}
    </div>
  );
}
