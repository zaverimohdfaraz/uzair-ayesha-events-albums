import Admin from "@/components/Admin";
import { isAdmin } from "@/lib/auth";

export const metadata = { title: "Admin" };
export default async function Page() {
  return <Admin signedIn={await isAdmin()} />;
}
