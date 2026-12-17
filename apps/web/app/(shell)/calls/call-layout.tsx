import { CallService } from "@/app/(shell)/calls/call-service";
import type { UserData, CallerInfo } from "@/app/(shell)/type";

interface CallLayoutProps {
  userData: UserData;
  onCall: (
    phoneNumber: string,
    callerInfo: CallerInfo,
    calleeInfo: CallerInfo
  ) => void;
}

export function CallLayout({ userData, onCall }: CallLayoutProps) {
  return (
    <div className="flex h-full">
      <CallService userData={userData} onCall={onCall} />
    </div>
  );
}
