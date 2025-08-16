import { AlertTriangle, Save, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

interface SavePromptDialogProps {
  isOpen: boolean;
  onSave: () => void;
  onCancel: () => void;
  onConfirmExit: () => void;
}

const SavePromptDialog = ({ isOpen, onSave, onCancel, onConfirmExit }: SavePromptDialogProps) => {
  return (
    <Dialog open={isOpen} onOpenChange={onCancel}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-5 h-5 text-red-600" />
            </div>
            <DialogTitle className="text-xl font-bold text-design-navy">
              Save Your Design?
            </DialogTitle>
          </div>
          <DialogDescription className="text-base text-design-navy/70">
            You haven't saved your design yet. If you leave now, your work will be lost.
          </DialogDescription>
        </DialogHeader>
        
        <div className="py-4">
          <div className="bg-gradient-to-r from-design-purple/10 to-design-gold/10 rounded-lg p-4 border border-design-purple/20">
            <div className="flex items-center gap-2 mb-2">
              <Save className="w-4 h-4 text-design-purple" />
              <span className="font-medium text-design-navy">Why save your design?</span>
            </div>
            <ul className="text-sm text-design-navy/70 space-y-1">
              <li>• Access it anytime from your portfolio</li>
              <li>• Share it with friends and family</li>
              <li>• Compare with future designs</li>
              <li>• Download high-resolution images</li>
            </ul>
          </div>
        </div>

        <DialogFooter className="flex flex-col sm:flex-row gap-3">
          <Button
            onClick={onConfirmExit}
            variant="outline"
            className="w-full sm:w-auto border-red-200 text-red-600 hover:bg-red-50 hover:text-red-700"
          >
            <X className="w-4 h-4 mr-2" />
            Leave Without Saving
          </Button>
          <Button
            onClick={onCancel}
            variant="outline"
            className="w-full sm:w-auto"
          >
            Cancel
          </Button>
          <Button
            onClick={onSave}
            className="w-full sm:w-auto bg-gradient-to-r from-design-purple to-design-gold text-white hover:from-design-purple/90 hover:to-design-gold/90"
          >
            <Save className="w-4 h-4 mr-2" />
            Save to Portfolio
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default SavePromptDialog; 