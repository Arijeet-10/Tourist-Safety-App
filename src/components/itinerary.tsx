"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { format } from "date-fns";
import {
  Calendar as CalendarIcon,
  MapPinned,
  Plus,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

// Enhanced Zod schema with a refinement to ensure endDate is after startDate
const itinerarySchema = z
  .object({
    destination: z
      .string()
      .min(2, "Destination must be at least 2 characters."),
    startDate: z.date({ required_error: "A start date is required." }),
    endDate: z.date({ required_error: "An end date is required." }),
  })
  .refine((data) => data.endDate >= data.startDate, {
    message: "End date must be on or after the start date.",
    path: ["endDate"], // Assign the error to the endDate field
  });

type ItineraryFormValues = z.infer<typeof itinerarySchema>;
type ItineraryItem = ItineraryFormValues & { id: number };

export function Itinerary() {
  const [itineraryList, setItineraryList] = useState<ItineraryItem[]>([]);

  const form = useForm<ItineraryFormValues>({
    resolver: zodResolver(itinerarySchema),
    defaultValues: {
      destination: "",
    },
  });

  // Watch for changes in the startDate field to provide better UX
  const startDate = form.watch("startDate");

  // EFFECT: Auto-clear endDate if it becomes invalid after startDate changes
  useEffect(() => {
    const { endDate } = form.getValues();
    if (startDate && endDate && endDate < startDate) {
      form.setValue("endDate", undefined, { shouldValidate: true });
    }
  }, [startDate, form]);

  function onSubmit(data: ItineraryFormValues) {
    setItineraryList((prevList) => [...prevList, { id: Date.now(), ...data }]);
    // Reset the entire form, including date fields
    form.reset({
      destination: "",
      startDate: undefined,
      endDate: undefined,
    });
  }

  function deleteItem(id: number) {
    setItineraryList((prevList) => prevList.filter((item) => item.id !== id));
  }

  return (
    <Card className="w-full max-w-lg mx-auto">
      <CardHeader>
        <CardTitle>Travel Itinerary</CardTitle>
        <CardDescription>
          Plan your trips for enhanced safety and organization.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="destination"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Destination</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Paris, France" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* Responsive container for date pickers */}
            <div className="flex flex-col gap-y-6 sm:flex-row sm:gap-x-4">
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem className="flex flex-1 flex-col">
                    <FormLabel>Start Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            className={cn(
                              "pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) =>
                            date < new Date(new Date().setHours(0, 0, 0, 0))
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem className="flex flex-1 flex-col">
                    <FormLabel>End Date</FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button
                            variant={"outline"}
                            disabled={!startDate} // Disable until a start date is chosen
                            className={cn(
                              "pl-3 text-left font-normal",
                              !field.value && "text-muted-foreground"
                            )}
                          >
                            {field.value ? (
                              format(field.value, "PPP")
                            ) : (
                              <span>Pick a date</span>
                            )}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          mode="single"
                          selected={field.value}
                          onSelect={field.onChange}
                          disabled={(date) =>
                            date <
                            (startDate ||
                              new Date(new Date().setHours(0, 0, 0, 0)))
                          }
                          initialFocus
                        />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <Button type="submit" className="w-full">
              <Plus className="mr-2 h-4 w-4" /> Add to Itinerary
            </Button>
          </form>
        </Form>
        <Separator className="my-6" />
        <ScrollArea className="h-48">
          <div className="space-y-3 pr-4">
            {itineraryList.length > 0 ? (
              itineraryList.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-lg border p-4"
                >
                  <div>
                    <p className="font-semibold">{item.destination}</p>
                    <p className="text-sm text-muted-foreground">
                      {format(item.startDate, "MMM d")} -{" "}
                      {format(item.endDate, "MMM d, yyyy")}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => deleteItem(item.id)}
                    aria-label={`Delete itinerary for ${item.destination}`}
                  >
                    <Trash2 className="h-4 w-4 text-red-500" />
                  </Button>
                </div>
              ))
            ) : (
              // Enhanced empty state display
              <div className="flex h-40 flex-col items-center justify-center space-y-2 rounded-lg border-2 border-dashed text-center">
                <MapPinned className="h-8 w-8 text-muted-foreground" />
                <p className="text-sm font-medium text-muted-foreground">
                  Your itinerary is empty.
                </p>
                <p className="text-xs text-muted-foreground">
                  Add a destination above to get started.
                </p>
              </div>
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
