"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MoreHorizontal,
  Edit,
  Trash2,
  Shield,
  Mail,
  UserX,
  UserCheck,
} from "lucide-react";
import type { AuthUsers } from "@/lib/db/types";

interface UserActionsCellProps {
  user: AuthUsers;
}

// The user actions are disabled until user management is built on pbx_users
// and the tenant's Firebase users (VGT-30, VGT-32). The server actions they
// used were removed with the old auth tables (VGT-10).
export function UserActionsCell({ user }: UserActionsCellProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          className="h-8 w-8 p-0 opacity-70 group-hover:opacity-100"
        >
          <span className="sr-only">Open menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuItem disabled>
          <Edit className="mr-2 h-4 w-4" />
          Edit User
        </DropdownMenuItem>
        <DropdownMenuItem disabled>
          <Mail className="mr-2 h-4 w-4" />
          Change Role
        </DropdownMenuItem>
        <DropdownMenuItem disabled>
          <Shield className="mr-2 h-4 w-4" />
          Manage Permissions
        </DropdownMenuItem>
        {user.disabled ? (
          <DropdownMenuItem disabled>
            <UserCheck className="mr-2 h-4 w-4" />
            Enable User
          </DropdownMenuItem>
        ) : (
          <DropdownMenuItem disabled>
            <UserX className="mr-2 h-4 w-4" />
            Disable User
          </DropdownMenuItem>
        )}
        <DropdownMenuSeparator />
        <DropdownMenuItem disabled className="text-destructive">
          <Trash2 className="mr-2 h-4 w-4" />
          Delete User
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <p className="px-2 py-1.5 text-xs text-muted-foreground">
          Coming soon
        </p>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
