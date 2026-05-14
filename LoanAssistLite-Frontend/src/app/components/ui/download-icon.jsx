import { Download } from "lucide-react";
import { Button } from "./button";

export function DownloadIcon({ className = "w-5 h-5", onClick, ...props }) {
  return (
    <Button
      variant="ghost"
      size="icon"
      onClick={onClick}
      {...props}
    >
      <Download className={className} />
    </Button>
  );
}
