"use client";

import {AlertTriangle, PhoneOutgoing} from 'lucide-react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import {Button} from '@/components/ui/button';
import {useToast} from '@/hooks/use-toast';

export function SOSButton() {
  const {toast} = useToast();

  const handleSOS = () => {
    toast({
      title: 'SOS Signal Sent!',
      description:
        'Your live location and details have been shared with emergency services and your contacts.',
      variant: 'destructive',
    });
  };

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button className="fixed bottom-6 right-6 z-50 h-16 w-16 rounded-full !bg-accent text-accent-foreground shadow-2xl ring-4 ring-accent/30 ring-offset-2 ring-offset-background transition-transform hover:scale-110 hover:!bg-accent/90">
          <div className="flex flex-col items-center">
            <PhoneOutgoing className="h-6 w-6" />
            <span className="text-sm font-bold">SOS</span>
          </div>
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-6 w-6 text-destructive" />
              <span>Confirm SOS Emergency Alert?</span>
            </div>
          </AlertDialogTitle>
          <AlertDialogDescription>
            This will immediately send your current location and personal
            details to the nearest authorities and your emergency contacts. Use
            only in a genuine emergency.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleSOS}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            Yes, Send Alert
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
