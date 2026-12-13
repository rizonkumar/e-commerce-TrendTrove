import { Logout03Icon } from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { endSession } from "@/features/auth/session";
import { useSessionStore } from "@/features/auth/store";
import { ThemeSwitch } from "@/features/theme/ThemeSwitch";

/** Bottom of the sidebar and the mobile menu: theme, who is signed in, sign out. */
export const AccountPanel = () => {
  const email = useSessionStore((state) => state.email);
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="caption text-muted">Theme</p>
        <ThemeSwitch />
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-rule pt-4">
        <div className="min-w-0">
          <p className="caption text-muted">Signed in</p>
          <p className="truncate text-sm">{email ?? "Admin"}</p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="shrink-0 px-2.5"
          onClick={() => {
            endSession();
            toast.success("Signed out");
          }}
        >
          <Icon icon={Logout03Icon} size={16} />
          Sign out
        </Button>
      </div>
    </div>
  );
};
